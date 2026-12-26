package com.pocketdocs.app;

import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.hardware.usb.UsbConstants;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbEndpoint;
import android.hardware.usb.UsbInterface;
import android.hardware.usb.UsbManager;
import android.os.Build;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "PocketUsbPrinter")
public class PocketUsbPrinterPlugin extends Plugin {

    private static final String ACTION_USB_PERMISSION = "com.pocketdocs.app.USB_PERMISSION";
    private static final int USB_CLASS_PRINTER = 7;
    private static final int USB_SUBCLASS_PRINTER = 1;
    private static final int USB_PROTOCOL_IPP_USB = 4;

    private static final Set<Integer> KNOWN_PRINTER_VIDS = new HashSet<>(Arrays.asList(
        0x04b8, // Epson
        0x03f0, // HP
        0x04a9, // Canon
        0x04f9, // Brother
        0x04e8, // Samsung
        0x0924, // Xerox
        0x043d, // Lexmark
        0x05ca, // Ricoh
        0x0482, // Kyocera
        0x04b9, // Pantum / Rainbow
        0x0fe6, // ICS / Thermal POS
        0x0519, // Star Micronics
        0x1504, // Bixolon
        0x0dd4, // Custom Engineering
        0x0416, // Winbond / Thermal POS
        0x28e9, // GigaDevice / Thermal POS
        0x0483, // STMicro / Thermal POS
        0x1fc9, // NXP / Thermal POS
        0x20d1, // Simba / Thermal POS
        0x1cb0  // Thermal POS
    ));

    private UsbManager usbManager;
    private UsbDevice activeDevice;
    private UsbDeviceConnection activeConnection;
    private UsbInterface activeInterface;
    private UsbEndpoint activeOutEndpoint;
    private UsbEndpoint activeInEndpoint;

    private PluginCall pendingPermissionCall;
    private int pendingPermissionDeviceId = -1;
    private boolean receiversRegistered = false;

    private final ExecutorService ioExecutor = Executors.newSingleThreadExecutor();

    private final BroadcastReceiver usbReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (intent == null || intent.getAction() == null) return;
            String action = intent.getAction();

            if (ACTION_USB_PERMISSION.equals(action)) {
                UsbDevice device = getUsbDeviceFromIntent(intent);
                boolean granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false);
                PluginCall call = pendingPermissionCall;
                int expectedId = pendingPermissionDeviceId;
                pendingPermissionCall = null;
                pendingPermissionDeviceId = -1;

                if (call == null) return;
                if (device == null && expectedId != -1) {
                    device = findDeviceById(expectedId);
                }
                if (granted && device != null) {
                    JSObject res = new JSObject();
                    res.put("device", serializeDevice(device, true));
                    call.resolve(res);
                } else {
                    call.reject("USB permission denied. Please tap OK when Android asks to allow USB printer access.");
                }
            } else if (UsbManager.ACTION_USB_DEVICE_ATTACHED.equals(action)) {
                UsbDevice device = getUsbDeviceFromIntent(intent);
                if (device != null && isPrinterDevice(device)) {
                    JSObject data = new JSObject();
                    data.put("device", serializeDevice(device, false));
                    notifyListeners("usbAttached", data);
                }
            } else if (UsbManager.ACTION_USB_DEVICE_DETACHED.equals(action)) {
                UsbDevice device = getUsbDeviceFromIntent(intent);
                if (device != null) {
                    if (activeDevice != null && activeDevice.getDeviceId() == device.getDeviceId()) {
                        closeActiveInternal();
                    }
                    JSObject data = new JSObject();
                    data.put("deviceId", device.getDeviceId());
                    notifyListeners("usbDetached", data);
                }
            }
        }
    };

    @SuppressWarnings("deprecation")
    private UsbDevice getUsbDeviceFromIntent(Intent intent) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return intent.getParcelableExtra(UsbManager.EXTRA_DEVICE, UsbDevice.class);
        }
        return intent.getParcelableExtra(UsbManager.EXTRA_DEVICE);
    }

    @Override
    public void load() {
        super.load();
        Context ctx = getContext();
        usbManager = (UsbManager) ctx.getSystemService(Context.USB_SERVICE);
        if (!receiversRegistered) {
            IntentFilter filter = new IntentFilter();
            filter.addAction(ACTION_USB_PERMISSION);
            filter.addAction(UsbManager.ACTION_USB_DEVICE_ATTACHED);
            filter.addAction(UsbManager.ACTION_USB_DEVICE_DETACHED);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ctx.registerReceiver(usbReceiver, filter, Context.RECEIVER_EXPORTED);
            } else {
                ctx.registerReceiver(usbReceiver, filter);
            }
            receiversRegistered = true;
        }
    }

    @Override
    protected void handleOnDestroy() {
        closeActiveInternal();
        if (receiversRegistered) {
            try {
                getContext().unregisterReceiver(usbReceiver);
            } catch (Exception ignored) {}
            receiversRegistered = false;
        }
        ioExecutor.shutdownNow();
        super.handleOnDestroy();
    }

    private boolean isPrinterDevice(UsbDevice dev) {
        if (dev == null) return false;
        if (dev.getDeviceClass() == USB_CLASS_PRINTER) return true;
        if (KNOWN_PRINTER_VIDS.contains(dev.getVendorId())) return true;
        int count = dev.getInterfaceCount();
        for (int i = 0; i < count; i++) {
            UsbInterface iface = dev.getInterface(i);
            if (iface != null && iface.getInterfaceClass() == USB_CLASS_PRINTER) {
                return true;
            }
        }
        return false;
    }

    private UsbDevice findDeviceById(int deviceId) {
        if (usbManager == null) return null;
        HashMap<String, UsbDevice> map = usbManager.getDeviceList();
        if (map == null) return null;
        for (UsbDevice dev : map.values()) {
            if (dev.getDeviceId() == deviceId) return dev;
        }
        return null;
    }

    private String safeDeviceLabel(UsbDevice dev) {
        String mfg = dev.getManufacturerName() != null ? dev.getManufacturerName().trim() : "";
        String prod = dev.getProductName() != null ? dev.getProductName().trim() : "";
        if (!prod.isEmpty() && !mfg.isEmpty() && !prod.toLowerCase().contains(mfg.toLowerCase())) {
            return mfg + " " + prod;
        }
        if (!prod.isEmpty()) return prod;
        return String.format("USB Printer (%04X:%04X)", dev.getVendorId(), dev.getProductId());
    }

    private String readDeviceId1284(UsbDeviceConnection conn, int ifaceNum) {
        if (conn == null) return "";
        try {
            byte[] buf = new byte[1024];
            int len = conn.controlTransfer(
                0xA1, // DIR_IN | TYPE_CLASS | RECIP_INTERFACE
                0x00, // GET_DEVICE_ID
                0x0000,
                (ifaceNum & 0xff) << 8,
                buf,
                buf.length,
                1500
            );
            if (len > 2) {
                int declared = ((buf[0] & 0xff) << 8) | (buf[1] & 0xff);
                int strLen = Math.min(len - 2, Math.max(0, declared - 2));
                if (strLen <= 0) strLen = len - 2;
                return new String(buf, 2, strLen, StandardCharsets.ISO_8859_1).trim();
            }
        } catch (Exception ignored) {}
        return "";
    }

    private JSObject serializeDevice(UsbDevice dev, boolean probe1284) {
        JSObject o = new JSObject();
        o.put("deviceId", dev.getDeviceId());
        o.put("vendorId", dev.getVendorId());
        o.put("productId", dev.getProductId());
        o.put("manufacturerName", dev.getManufacturerName() != null ? dev.getManufacturerName() : "");
        o.put("productName", dev.getProductName() != null ? dev.getProductName() : "");
        o.put("deviceName", dev.getDeviceName() != null ? dev.getDeviceName() : "");
        boolean hasPerm = usbManager != null && usbManager.hasPermission(dev);
        o.put("hasPermission", hasPerm);
        if (hasPerm) {
            try {
                String ser = dev.getSerialNumber();
                if (ser != null) o.put("serialNumber", ser);
            } catch (Exception ignored) {}
        }

        JSArray ifaces = new JSArray();
        boolean hasIppUsb = false;
        int firstPrinterIfaceNum = -1;
        for (int i = 0; i < dev.getInterfaceCount(); i++) {
            UsbInterface iface = dev.getInterface(i);
            int outEp = -1;
            int inEp = -1;
            for (int e = 0; e < iface.getEndpointCount(); e++) {
                UsbEndpoint ep = iface.getEndpoint(e);
                if (ep.getType() == UsbConstants.USB_ENDPOINT_XFER_BULK) {
                    if (ep.getDirection() == UsbConstants.USB_DIR_OUT && outEp == -1) {
                        outEp = ep.getEndpointNumber();
                    } else if (ep.getDirection() == UsbConstants.USB_DIR_IN && inEp == -1) {
                        inEp = ep.getEndpointNumber();
                    }
                }
            }
            if (iface.getInterfaceClass() == USB_CLASS_PRINTER) {
                if (firstPrinterIfaceNum == -1) firstPrinterIfaceNum = iface.getId();
                if (iface.getInterfaceSubclass() == USB_SUBCLASS_PRINTER
                    && iface.getInterfaceProtocol() == USB_PROTOCOL_IPP_USB
                    && outEp != -1 && inEp != -1) {
                    hasIppUsb = true;
                }
            }
            JSObject io = new JSObject();
            io.put("interfaceNumber", iface.getId());
            io.put("alternateSetting", iface.getAlternateSetting());
            io.put("interfaceClass", iface.getInterfaceClass());
            io.put("interfaceSubclass", iface.getInterfaceSubclass());
            io.put("interfaceProtocol", iface.getInterfaceProtocol());
            io.put("outEp", outEp);
            io.put("inEp", inEp);
            ifaces.put(io);
        }
        o.put("interfaces", ifaces);
        o.put("hasIppUsb", hasIppUsb);

        String id1284 = "";
        if (probe1284 && hasPerm && usbManager != null && firstPrinterIfaceNum >= 0) {
            UsbDeviceConnection tmp = null;
            try {
                tmp = usbManager.openDevice(dev);
                if (tmp != null) {
                    id1284 = readDeviceId1284(tmp, firstPrinterIfaceNum);
                }
            } catch (Exception ignored) {
            } finally {
                if (tmp != null) {
                    try { tmp.close(); } catch (Exception ignored) {}
                }
            }
        }
        o.put("deviceId1284", id1284);
        return o;
    }

    @PluginMethod
    public void listDevices(PluginCall call) {
        if (usbManager == null) {
            call.reject("Android USB Host service is not available on this device.");
            return;
        }
        JSArray arr = new JSArray();
        HashMap<String, UsbDevice> map = usbManager.getDeviceList();
        if (map != null) {
            for (UsbDevice dev : map.values()) {
                if (isPrinterDevice(dev)) {
                    arr.put(serializeDevice(dev, false));
                }
            }
        }
        JSObject res = new JSObject();
        res.put("devices", arr);
        call.resolve(res);
    }

    @PluginMethod
    public void requestPrinter(PluginCall call) {
        if (usbManager == null) {
            call.reject("Android USB Host service is not available on this device.");
            return;
        }
        List<UsbDevice> printers = new ArrayList<>();
        HashMap<String, UsbDevice> map = usbManager.getDeviceList();
        if (map != null) {
            for (UsbDevice dev : map.values()) {
                if (isPrinterDevice(dev)) {
                    printers.add(dev);
                }
            }
        }
        if (printers.isEmpty()) {
            call.reject("No USB printer detected. Plug your printer into your phone with a USB-OTG cable or USB hub and try again.");
            return;
        }

        if (printers.size() == 1) {
            requestPermissionForDevice(printers.get(0), call);
            return;
        }

        String[] labels = new String[printers.size()];
        for (int i = 0; i < printers.size(); i++) {
            labels[i] = safeDeviceLabel(printers.get(i));
        }

        getActivity().runOnUiThread(() -> {
            new AlertDialog.Builder(getActivity())
                .setTitle("Select USB Printer")
                .setItems(labels, (dialog, which) -> requestPermissionForDevice(printers.get(which), call))
                .setNegativeButton("Cancel", (dialog, which) -> call.reject("User cancelled USB selection.", "CANCELLED"))
                .setOnCancelListener(dialog -> call.reject("User cancelled USB selection.", "CANCELLED"))
                .show();
        });
    }

    private void requestPermissionForDevice(UsbDevice dev, PluginCall call) {
        if (usbManager.hasPermission(dev)) {
            ioExecutor.execute(() -> {
                JSObject res = new JSObject();
                res.put("device", serializeDevice(dev, true));
                call.resolve(res);
            });
            return;
        }

        if (pendingPermissionCall != null) {
            pendingPermissionCall.reject("Superseded by another USB permission request.");
        }
        pendingPermissionCall = call;
        pendingPermissionDeviceId = dev.getDeviceId();

        Intent permIntent = new Intent(ACTION_USB_PERMISSION);
        permIntent.setPackage(getContext().getPackageName());
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            flags |= PendingIntent.FLAG_MUTABLE;
        }
        PendingIntent pi = PendingIntent.getBroadcast(getContext(), dev.getDeviceId(), permIntent, flags);
        usbManager.requestPermission(dev, pi);
    }

    private synchronized void closeActiveInternal() {
        try {
            if (activeConnection != null && activeInterface != null) {
                activeConnection.releaseInterface(activeInterface);
            }
        } catch (Exception ignored) {}
        try {
            if (activeConnection != null) {
                activeConnection.close();
            }
        } catch (Exception ignored) {}
        activeConnection = null;
        activeInterface = null;
        activeOutEndpoint = null;
        activeInEndpoint = null;
        activeDevice = null;
    }

    @PluginMethod
    public void openDevice(PluginCall call) {
        Integer deviceId = call.getInt("deviceId");
        boolean preferIppUsb = Boolean.TRUE.equals(call.getBoolean("preferIppUsb", false));
        if (deviceId == null) {
            call.reject("Missing deviceId.");
            return;
        }

        ioExecutor.execute(() -> {
            synchronized (PocketUsbPrinterPlugin.this) {
                try {
                    closeActiveInternal();
                    UsbDevice dev = findDeviceById(deviceId);
                    if (dev == null) {
                        call.reject("USB printer is no longer connected.");
                        return;
                    }
                    if (!usbManager.hasPermission(dev)) {
                        call.reject("USB permission not granted. Tap Connect USB first.");
                        return;
                    }

                    UsbInterface chosen = null;
                    UsbEndpoint outEp = null;
                    UsbEndpoint inEp = null;

                    // Pass 1: If IPP-over-USB requested, prefer Class 7 / Subclass 1 / Protocol 4 with Bulk IN+OUT
                    if (preferIppUsb) {
                        for (int i = 0; i < dev.getInterfaceCount(); i++) {
                            UsbInterface iface = dev.getInterface(i);
                            if (iface.getInterfaceClass() == USB_CLASS_PRINTER
                                && iface.getInterfaceSubclass() == USB_SUBCLASS_PRINTER
                                && iface.getInterfaceProtocol() == USB_PROTOCOL_IPP_USB) {
                                UsbEndpoint[] eps = findBulkEndpoints(iface);
                                if (eps[0] != null && eps[1] != null) {
                                    chosen = iface;
                                    outEp = eps[0];
                                    inEp = eps[1];
                                    break;
                                }
                            }
                        }
                    }

                    // Pass 2: Standard USB Printer interface (Class 7, protocol 2 bidirectional or 1 unidirectional)
                    if (chosen == null) {
                        for (int i = 0; i < dev.getInterfaceCount(); i++) {
                            UsbInterface iface = dev.getInterface(i);
                            if (iface.getInterfaceClass() == USB_CLASS_PRINTER
                                && iface.getInterfaceProtocol() != USB_PROTOCOL_IPP_USB) {
                                UsbEndpoint[] eps = findBulkEndpoints(iface);
                                if (eps[0] != null) {
                                    chosen = iface;
                                    outEp = eps[0];
                                    inEp = eps[1];
                                    break;
                                }
                            }
                        }
                    }

                    // Pass 3: Any Class 7 interface with bulk OUT
                    if (chosen == null) {
                        for (int i = 0; i < dev.getInterfaceCount(); i++) {
                            UsbInterface iface = dev.getInterface(i);
                            if (iface.getInterfaceClass() == USB_CLASS_PRINTER) {
                                UsbEndpoint[] eps = findBulkEndpoints(iface);
                                if (eps[0] != null) {
                                    chosen = iface;
                                    outEp = eps[0];
                                    inEp = eps[1];
                                    break;
                                }
                            }
                        }
                    }

                    // Pass 4: Fallback to any interface with a bulk OUT endpoint
                    if (chosen == null) {
                        for (int i = 0; i < dev.getInterfaceCount(); i++) {
                            UsbInterface iface = dev.getInterface(i);
                            UsbEndpoint[] eps = findBulkEndpoints(iface);
                            if (eps[0] != null) {
                                chosen = iface;
                                outEp = eps[0];
                                inEp = eps[1];
                                break;
                            }
                        }
                    }

                    if (chosen == null || outEp == null) {
                        call.reject("Could not find a printable USB bulk endpoint on this device.");
                        return;
                    }

                    UsbDeviceConnection conn = usbManager.openDevice(dev);
                    if (conn == null) {
                        call.reject("Failed to open USB printer connection.");
                        return;
                    }
                    if (!conn.claimInterface(chosen, true)) {
                        conn.close();
                        call.reject("Could not claim USB printer interface (another app or system service may be using it).");
                        return;
                    }

                    activeDevice = dev;
                    activeConnection = conn;
                    activeInterface = chosen;
                    activeOutEndpoint = outEp;
                    activeInEndpoint = inEp;

                    String id1284 = readDeviceId1284(conn, chosen.getId());

                    JSObject res = new JSObject();
                    res.put("ifaceNum", chosen.getId());
                    res.put("interfaceClass", chosen.getInterfaceClass());
                    res.put("interfaceSubclass", chosen.getInterfaceSubclass());
                    res.put("interfaceProtocol", chosen.getInterfaceProtocol());
                    res.put("outEp", outEp.getEndpointNumber());
                    res.put("inEp", inEp != null ? inEp.getEndpointNumber() : -1);
                    res.put("deviceId1284", id1284);
                    call.resolve(res);
                } catch (Exception err) {
                    closeActiveInternal();
                    call.reject("USB open error: " + err.getMessage());
                }
            }
        });
    }

    private UsbEndpoint[] findBulkEndpoints(UsbInterface iface) {
        UsbEndpoint outEp = null;
        UsbEndpoint inEp = null;
        for (int e = 0; e < iface.getEndpointCount(); e++) {
            UsbEndpoint ep = iface.getEndpoint(e);
            if (ep.getType() == UsbConstants.USB_ENDPOINT_XFER_BULK) {
                if (ep.getDirection() == UsbConstants.USB_DIR_OUT && outEp == null) {
                    outEp = ep;
                } else if (ep.getDirection() == UsbConstants.USB_DIR_IN && inEp == null) {
                    inEp = ep;
                }
            }
        }
        return new UsbEndpoint[] { outEp, inEp };
    }

    @PluginMethod
    public void writeData(PluginCall call) {
        String b64 = call.getString("data", "");
        Integer timeoutObj = call.getInt("timeoutMs", 15000);
        int timeoutMs = timeoutObj != null ? timeoutObj : 15000;
        if (b64 == null || b64.isEmpty()) {
            JSObject res = new JSObject();
            res.put("bytesWritten", 0);
            call.resolve(res);
            return;
        }

        ioExecutor.execute(() -> {
            synchronized (PocketUsbPrinterPlugin.this) {
                if (activeConnection == null || activeOutEndpoint == null) {
                    call.reject("USB printer is not open.");
                    return;
                }
                try {
                    byte[] raw = Base64.decode(b64, Base64.DEFAULT);
                    int chunkLimit = 16384;
                    int total = 0;
                    while (total < raw.length) {
                        int len = Math.min(chunkLimit, raw.length - total);
                        byte[] slice = (total == 0 && len == raw.length)
                            ? raw
                            : Arrays.copyOfRange(raw, total, total + len);
                        int sent = activeConnection.bulkTransfer(activeOutEndpoint, slice, len, timeoutMs);
                        if (sent < 0) {
                            call.reject("USB write failed (bulkTransfer returned " + sent + ").");
                            return;
                        }
                        if (sent == 0) {
                            call.reject("USB write stalled (0 bytes transferred).");
                            return;
                        }
                        total += sent;
                    }
                    JSObject res = new JSObject();
                    res.put("bytesWritten", total);
                    call.resolve(res);
                } catch (Exception err) {
                    call.reject("USB write error: " + err.getMessage());
                }
            }
        });
    }

    @PluginMethod
    public void readData(PluginCall call) {
        Integer maxLenObj = call.getInt("maxLength", 16384);
        Integer timeoutObj = call.getInt("timeoutMs", 4000);
        int maxLength = Math.max(64, Math.min(65536, maxLenObj != null ? maxLenObj : 16384));
        int timeoutMs = Math.max(100, Math.min(30000, timeoutObj != null ? timeoutObj : 4000));

        ioExecutor.execute(() -> {
            synchronized (PocketUsbPrinterPlugin.this) {
                if (activeConnection == null || activeInEndpoint == null) {
                    call.reject("USB printer IN endpoint is not available.");
                    return;
                }
                try {
                    byte[] buf = new byte[maxLength];
                    int read = activeConnection.bulkTransfer(activeInEndpoint, buf, maxLength, timeoutMs);
                    JSObject res = new JSObject();
                    if (read <= 0) {
                        res.put("data", "");
                        res.put("length", 0);
                    } else {
                        res.put("data", Base64.encodeToString(buf, 0, read, Base64.NO_WRAP));
                        res.put("length", read);
                    }
                    call.resolve(res);
                } catch (Exception err) {
                    call.reject("USB read error: " + err.getMessage());
                }
            }
        });
    }

    @PluginMethod
    public void closeDevice(PluginCall call) {
        ioExecutor.execute(() -> {
            closeActiveInternal();
            call.resolve();
        });
    }
}
