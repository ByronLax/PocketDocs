package com.pocketdocs.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.MimeTypeMap;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "PocketFileSaver")
public class PocketFileSaverPlugin extends Plugin {

    private static final String SUBFOLDER = "PocketDocs";
    private final ExecutorService ioExecutor = Executors.newSingleThreadExecutor();
    private final Map<String, SaveSession> sessions = new ConcurrentHashMap<>();

    private static final class SaveSession {
        final File tempFile;
        final OutputStream out;
        final String filename;
        final String mimeType;
        final String mode;

        SaveSession(File tempFile, OutputStream out, String filename, String mimeType, String mode) {
            this.tempFile = tempFile;
            this.out = out;
            this.filename = filename;
            this.mimeType = mimeType;
            this.mode = mode;
        }
    }

    private String sanitizeFilename(String raw) {
        String s = (raw == null) ? "" : raw.trim();
        int slash = Math.max(s.lastIndexOf('/'), s.lastIndexOf('\\'));
        if (slash >= 0) s = s.substring(slash + 1);
        s = s.replaceAll("[\\x00-\\x1f:*?\"<>|]+", "-").replaceAll("^-+|-+$", "");
        if (s.isEmpty()) s = "document.pdf";
        if (s.length() > 140) {
            int dot = s.lastIndexOf('.');
            if (dot > 0 && s.length() - dot <= 10) {
                s = s.substring(0, 140 - (s.length() - dot)) + s.substring(dot);
            } else {
                s = s.substring(0, 140);
            }
        }
        return s;
    }

    private String resolveMime(String filename, String rawMime) {
        if (rawMime != null) {
            String m = rawMime.split(";")[0].trim().toLowerCase();
            if (!m.isEmpty() && !m.equals("application/octet-stream")) return m;
        }
        int dot = filename.lastIndexOf('.');
        if (dot > 0 && dot < filename.length() - 1) {
            String ext = filename.substring(dot + 1).toLowerCase();
            if (ext.equals("pdf")) return "application/pdf";
            if (ext.equals("jpg") || ext.equals("jpeg")) return "image/jpeg";
            if (ext.equals("png")) return "image/png";
            if (ext.equals("webp")) return "image/webp";
            if (ext.equals("svg")) return "image/svg+xml";
            if (ext.equals("zip")) return "application/zip";
            if (ext.equals("txt")) return "text/plain";
            if (ext.equals("csv")) return "text/csv";
            if (ext.equals("json")) return "application/json";
            if (ext.equals("docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            if (ext.equals("xlsx")) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            if (ext.equals("pptx")) return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            String guessed = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
            if (guessed != null && !guessed.isEmpty()) return guessed;
        }
        return "application/octet-stream";
    }

    private File makeUniqueFile(File dir, String filename) {
        File candidate = new File(dir, filename);
        if (!candidate.exists()) return candidate;
        int dot = filename.lastIndexOf('.');
        String base = (dot > 0) ? filename.substring(0, dot) : filename;
        String ext = (dot > 0) ? filename.substring(dot) : "";
        for (int i = 1; i < 1000; i++) {
            File next = new File(dir, base + " (" + i + ")" + ext);
            if (!next.exists()) return next;
        }
        return new File(dir, base + "-" + System.currentTimeMillis() + ext);
    }

    private void copyStream(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[65536];
        int n;
        while ((n = in.read(buf)) != -1) {
            out.write(buf, 0, n);
        }
        out.flush();
    }

    private JSObject persistTempToDownloads(File tempFile, String filename, String mimeType) throws IOException {
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentResolver resolver = ctx.getContentResolver();
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, filename);
            values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + File.separator + SUBFOLDER);
            values.put(MediaStore.Downloads.IS_PENDING, 1);

            Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) {
                throw new IOException("Could not create entry in Downloads.");
            }
            try {
                try (InputStream in = new BufferedInputStream(new FileInputStream(tempFile));
                     OutputStream out = resolver.openOutputStream(uri)) {
                    if (out == null) throw new IOException("Could not open Downloads output stream.");
                    copyStream(in, out);
                }
                ContentValues done = new ContentValues();
                done.put(MediaStore.Downloads.IS_PENDING, 0);
                resolver.update(uri, done, null, null);
            } catch (IOException err) {
                try { resolver.delete(uri, null, null); } catch (Exception ignored) {}
                throw err;
            }
            JSObject res = new JSObject();
            res.put("ok", true);
            res.put("uri", uri.toString());
            res.put("filename", filename);
            res.put("location", "Downloads/" + SUBFOLDER + "/" + filename);
            return res;
        }

        File pubDir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), SUBFOLDER);
        File targetDir = pubDir;
        if (!targetDir.exists() && !targetDir.mkdirs()) {
            File appExt = ctx.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            targetDir = (appExt != null) ? new File(appExt, SUBFOLDER) : new File(ctx.getFilesDir(), SUBFOLDER);
            if (!targetDir.exists()) targetDir.mkdirs();
        }
        File dest = makeUniqueFile(targetDir, filename);
        try (InputStream in = new BufferedInputStream(new FileInputStream(tempFile));
             OutputStream out = new BufferedOutputStream(new FileOutputStream(dest))) {
            copyStream(in, out);
        } catch (IOException err) {
            File appExt = ctx.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            File fallbackDir = (appExt != null) ? new File(appExt, SUBFOLDER) : new File(ctx.getFilesDir(), SUBFOLDER);
            if (!fallbackDir.exists()) fallbackDir.mkdirs();
            dest = makeUniqueFile(fallbackDir, filename);
            try (InputStream in = new BufferedInputStream(new FileInputStream(tempFile));
                 OutputStream out = new BufferedOutputStream(new FileOutputStream(dest))) {
                copyStream(in, out);
            }
        }
        try {
            MediaScannerConnection.scanFile(ctx, new String[] { dest.getAbsolutePath() }, new String[] { mimeType }, null);
        } catch (Exception ignored) {}

        JSObject res = new JSObject();
        res.put("ok", true);
        res.put("path", dest.getAbsolutePath());
        res.put("filename", dest.getName());
        res.put("location", "Downloads/" + SUBFOLDER + "/" + dest.getName());
        return res;
    }

    private JSObject shareTempFile(File tempFile, String filename, String mimeType) throws IOException {
        Context ctx = getContext();
        Uri shareUri = null;
        try {
            File shareDir = new File(ctx.getCacheDir(), "shared");
            if (!shareDir.exists()) shareDir.mkdirs();
            File shareFile = new File(shareDir, filename);
            try (InputStream in = new BufferedInputStream(new FileInputStream(tempFile));
                 OutputStream out = new BufferedOutputStream(new FileOutputStream(shareFile))) {
                copyStream(in, out);
            }
            shareUri = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", shareFile);
        } catch (Exception ignored) {
            shareUri = null;
        }
        if (shareUri == null) {
            JSObject saved = persistTempToDownloads(tempFile, filename, mimeType);
            String uriStr = saved.getString("uri");
            if (uriStr != null && !uriStr.isEmpty()) {
                shareUri = Uri.parse(uriStr);
            }
        }
        if (shareUri == null) {
            throw new IOException("Could not prepare shareable file URI.");
        }
        final Uri finalUri = shareUri;
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType(mimeType);
        send.putExtra(Intent.EXTRA_STREAM, finalUri);
        send.putExtra(Intent.EXTRA_SUBJECT, filename);
        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        Intent chooser = Intent.createChooser(send, "Share " + filename);
        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getActivity().runOnUiThread(() -> getActivity().startActivity(chooser));

        JSObject res = new JSObject();
        res.put("ok", true);
        res.put("shared", true);
        res.put("filename", filename);
        return res;
    }

    @PluginMethod
    public void beginSave(PluginCall call) {
        String filename = sanitizeFilename(call.getString("filename", "document.pdf"));
        String mimeType = resolveMime(filename, call.getString("mimeType", ""));
        String mode = "share".equalsIgnoreCase(call.getString("mode", "download")) ? "share" : "download";
        ioExecutor.execute(() -> {
            try {
                File tmpDir = new File(getContext().getCacheDir(), "pocketdocs_tmp");
                if (!tmpDir.exists()) tmpDir.mkdirs();
                String sessionId = UUID.randomUUID().toString();
                File tmpFile = new File(tmpDir, sessionId + ".part");
                OutputStream out = new BufferedOutputStream(new FileOutputStream(tmpFile), 65536);
                sessions.put(sessionId, new SaveSession(tmpFile, out, filename, mimeType, mode));
                JSObject res = new JSObject();
                res.put("sessionId", sessionId);
                call.resolve(res);
            } catch (Exception err) {
                call.reject("Could not start file save: " + err.getMessage());
            }
        });
    }

    @PluginMethod
    public void writeChunk(PluginCall call) {
        String sessionId = call.getString("sessionId", "");
        String b64 = call.getString("data", "");
        SaveSession sess = sessions.get(sessionId);
        if (sess == null) {
            call.reject("Save session not found.");
            return;
        }
        ioExecutor.execute(() -> {
            try {
                if (b64 != null && !b64.isEmpty()) {
                    byte[] raw = Base64.decode(b64, Base64.DEFAULT);
                    sess.out.write(raw);
                    JSObject res = new JSObject();
                    res.put("bytesWritten", raw.length);
                    call.resolve(res);
                } else {
                    JSObject res = new JSObject();
                    res.put("bytesWritten", 0);
                    call.resolve(res);
                }
            } catch (Exception err) {
                call.reject("Failed writing file chunk: " + err.getMessage());
            }
        });
    }

    @PluginMethod
    public void finishSave(PluginCall call) {
        String sessionId = call.getString("sessionId", "");
        SaveSession sess = sessions.remove(sessionId);
        if (sess == null) {
            call.reject("Save session not found.");
            return;
        }
        ioExecutor.execute(() -> {
            try {
                try {
                    sess.out.flush();
                    sess.out.close();
                } catch (Exception ignored) {}
                JSObject res = "share".equals(sess.mode)
                    ? shareTempFile(sess.tempFile, sess.filename, sess.mimeType)
                    : persistTempToDownloads(sess.tempFile, sess.filename, sess.mimeType);
                call.resolve(res);
            } catch (Exception err) {
                call.reject("Could not save file: " + err.getMessage());
            } finally {
                try { sess.tempFile.delete(); } catch (Exception ignored) {}
            }
        });
    }

    @PluginMethod
    public void abortSave(PluginCall call) {
        String sessionId = call.getString("sessionId", "");
        SaveSession sess = sessions.remove(sessionId);
        ioExecutor.execute(() -> {
            if (sess != null) {
                try { sess.out.close(); } catch (Exception ignored) {}
                try { sess.tempFile.delete(); } catch (Exception ignored) {}
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void saveFile(PluginCall call) {
        String filename = sanitizeFilename(call.getString("filename", "document.pdf"));
        String mimeType = resolveMime(filename, call.getString("mimeType", ""));
        String mode = "share".equalsIgnoreCase(call.getString("mode", "download")) ? "share" : "download";
        String b64 = call.getString("data", "");
        ioExecutor.execute(() -> {
            File tmpFile = null;
            try {
                File tmpDir = new File(getContext().getCacheDir(), "pocketdocs_tmp");
                if (!tmpDir.exists()) tmpDir.mkdirs();
                tmpFile = new File(tmpDir, UUID.randomUUID().toString() + ".part");
                byte[] raw = (b64 != null && !b64.isEmpty()) ? Base64.decode(b64, Base64.DEFAULT) : new byte[0];
                try (OutputStream out = new BufferedOutputStream(new FileOutputStream(tmpFile))) {
                    out.write(raw);
                    out.flush();
                }
                JSObject res = "share".equals(mode)
                    ? shareTempFile(tmpFile, filename, mimeType)
                    : persistTempToDownloads(tmpFile, filename, mimeType);
                call.resolve(res);
            } catch (Exception err) {
                call.reject("Could not save file: " + err.getMessage());
            } finally {
                if (tmpFile != null) {
                    try { tmpFile.delete(); } catch (Exception ignored) {}
                }
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        for (SaveSession sess : sessions.values()) {
            try { sess.out.close(); } catch (Exception ignored) {}
            try { sess.tempFile.delete(); } catch (Exception ignored) {}
        }
        sessions.clear();
        ioExecutor.shutdownNow();
        super.handleOnDestroy();
    }
}
