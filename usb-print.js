/*!
 * PocketDocs Direct USB & Wireless Print Module
 * Supports WebUSB wired printing (Epson ESC/P-R protocol, e.g. EcoTank L3210/L3212 series)
 * alongside Wireless / System Print (window.print) and Share-to-Print-App fallback.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'pocketdocs_print_prefs_v1';
  const EPSON_VID = 0x04b8;
  const USB_CLASS_PRINTER = 7;

  // Epson ESC/P-R Paper Sizes (width_mm, height_mm)
  const PAPER_SIZES = {
    a4:     { label: 'A4 (210 × 297 mm)',          w: 210.0,  h: 297.0 },
    letter: { label: 'Letter (216 × 279 mm)',      w: 215.9,  h: 279.4 },
    legal:  { label: 'Legal (216 × 356 mm)',       w: 215.9,  h: 355.6 },
    a5:     { label: 'A5 (148 × 210 mm)',          w: 148.0,  h: 210.0 },
    a6:     { label: 'A6 (105 × 148 mm)',          w: 105.0,  h: 148.0 },
    b5:     { label: 'B5 (176 × 250 mm)',          w: 176.0,  h: 250.0 },
    '4x6':  { label: '4×6" / 4R (102 × 152 mm)',   w: 101.6,  h: 152.4 },
    '5x7':  { label: '5×7" / 2L (127 × 178 mm)',   w: 127.0,  h: 177.8 }
  };

  // Epson ESC/P-R Media Types (MTID)
  const MEDIA_TYPES = {
    plain:      { label: 'Plain Paper',            mtid: 0 },
    matte:      { label: 'Matte Paper',            mtid: 5 },
    glossy:     { label: 'Glossy Photo Paper',     mtid: 43 },
    pgphoto:    { label: 'Premium Glossy Photo',   mtid: 11 },
    ultragloss: { label: 'Ultra Glossy Photo',     mtid: 19 },
    thick:      { label: 'Thick / Cardstock',      mtid: 47 },
    envelope:   { label: 'Envelope',               mtid: 25 }
  };

  // Print Quality / Clarity presets
  const QUALITIES = {
    draft:    { label: 'Draft (Fast, 360 DPI)',        mqid: 0, dpi: 360, ir: 0, pd: 0 },
    normal:   { label: 'Standard (Balanced, 360 DPI)', mqid: 1, dpi: 360, ir: 0, pd: 0 },
    high:     { label: 'High (Sharp, 360 DPI)',        mqid: 2, dpi: 360, ir: 0, pd: 1 },
    photo720: { label: 'Ultra / Photo (720 DPI)',      mqid: 2, dpi: 720, ir: 1, pd: 1 }
  };

  const DEFAULT_PREFS = {
    tab: 'auto',
    paper: 'a4',
    media: 'plain',
    quality: 'normal',
    color: 'color',       // 'color' | 'mono'
    margins: 'standard',  // 'standard' (3mm) | 'borderless' (0mm)
    scale: 'true',        // 'true' (real mm) | 'fit' (fit page)
    orient: 'auto',       // 'auto' | 'portrait' | 'landscape'
    copies: 1,
    brightness: 0,
    contrast: 0
  };

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_PREFS);
      return Object.assign({}, DEFAULT_PREFS, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }

  function savePrefs(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  // ---- Binary helpers ----
  function asciiBytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out;
  }

  function concatBytes(parts) {
    let total = 0;
    for (let i = 0; i < parts.length; i++) total += parts[i].length;
    const out = new Uint8Array(total);
    let off = 0;
    for (let i = 0; i < parts.length; i++) {
      out.set(parts[i], off);
      off += parts[i].length;
    }
    return out;
  }

  function clampSignedByte(val, min, max) {
    const n = Math.max(min, Math.min(max, Math.round(val || 0)));
    return n < 0 ? (256 + n) & 0xff : n & 0xff;
  }

  function u16le(v) { return new Uint8Array([v & 0xff, (v >>> 8) & 0xff]); }
  function u16be(v) { return new Uint8Array([(v >>> 8) & 0xff, v & 0xff]); }
  function u32le(v) { return new Uint8Array([v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff]); }
  function u32be(v) { return new Uint8Array([(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff]); }

  // ---- ESC/P-R Packet Builders ----
  function remote1Cmd(code2, data) {
    const payload = data || new Uint8Array(0);
    return concatBytes([asciiBytes(code2), u16le(payload.length + 1), new Uint8Array([0]), payload]);
  }

  function escprCmd(cmdChar, code4, data) {
    const payload = data || new Uint8Array(0);
    return concatBytes([
      new Uint8Array([0x1b, cmdChar.charCodeAt(0)]),
      u32le(payload.length),
      asciiBytes(code4),
      payload
    ]);
  }

  function buildJobStartPackets(opts) {
    const now = new Date();
    const tiData = new Uint8Array([
      (now.getFullYear() >>> 8) & 0xff,
      now.getFullYear() & 0xff,
      now.getMonth() + 1,
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
      now.getSeconds()
    ]);

    const jobName = asciiBytes('PocketDocs');
    const jhData = concatBytes([new Uint8Array([0]), u32be((Date.now() / 1000) >>> 0), jobName]);

    // Exit packet mode + Init printer
    const exitPacketMode = concatBytes([
      new Uint8Array([0x00, 0x00, 0x00, 0x1b, 0x01]),
      asciiBytes('@EJL 1284.4\n@EJL     \n')
    ]);
    const initPrinter = new Uint8Array([0x1b, 0x40]);

    // REMOTE1 block
    const enterRemote1 = concatBytes([new Uint8Array([0x1b, 0x28, 0x52, 0x08, 0x00, 0x00]), asciiBytes('REMOTE1')]);
    const exitRemote1 = new Uint8Array([0x1b, 0x00, 0x00, 0x00]);
    const remoteBlock = concatBytes([
      enterRemote1,
      remote1Cmd('TI', tiData),
      remote1Cmd('JS', new Uint8Array([0, 0, 0])),
      remote1Cmd('JH', jhData),
      remote1Cmd('HD', new Uint8Array([0x03, 0x04])),
      remote1Cmd('PP', new Uint8Array([0x01, 0x00])), // Rear feed (EcoTank L3210/L3212)
      exitRemote1
    ]);

    // Enter ESC/P-R Raster mode
    const enterEscpr = concatBytes([new Uint8Array([0x1b, 0x28, 0x52, 0x06, 0x00, 0x00]), asciiBytes('ESCPR')]);

    // setq (quality, media, color, tone)
    const setqData = new Uint8Array([
      opts.mtid & 0xff,
      opts.mqid & 0xff,
      opts.cm & 0xff,
      clampSignedByte(opts.brightness, -50, 50),
      clampSignedByte(opts.contrast, -50, 50),
      clampSignedByte(0, -50, 50), // saturation
      0x00, // CP.FULLCOLOR (24-bit RGB)
      0x00, 0x00 // palette length = 0
    ]);
    const setq = escprCmd('q', 'setq', setqData);

    // setj (paper dimensions, margins, printable area, resolution, direction)
    const setjData = concatBytes([
      u32be(opts.paperWidth),
      u32be(opts.paperHeight),
      u16be(opts.marginTop),
      u16be(opts.marginLeft),
      u32be(opts.printableWidth),
      u32be(opts.printableHeight),
      new Uint8Array([opts.ir & 0xff, opts.pd & 0xff])
    ]);
    const setj = escprCmd('j', 'setj', setjData);

    return concatBytes([exitPacketMode, initPrinter, remoteBlock, enterEscpr, setq, setj]);
  }

  function buildStartPagePackets(pageNum) {
    const sttp = escprCmd('p', 'sttp');
    const setn = escprCmd('p', 'setn', new Uint8Array([Math.min(99, Math.max(1, pageNum))]));
    return concatBytes([sttp, setn]);
  }

  function buildEndPagePacket(pagesRemaining) {
    return escprCmd('p', 'endp', new Uint8Array([Math.min(99, Math.max(0, pagesRemaining))]));
  }

  function buildJobEndPackets() {
    const endj = escprCmd('j', 'endj');
    const initPrinter = new Uint8Array([0x1b, 0x40]);
    const enterRemote1 = concatBytes([new Uint8Array([0x1b, 0x28, 0x52, 0x08, 0x00, 0x00]), asciiBytes('REMOTE1')]);
    const exitRemote1 = new Uint8Array([0x1b, 0x00, 0x00, 0x00]);
    return concatBytes([
      endj,
      initPrinter,
      enterRemote1,
      remote1Cmd('LD'),
      remote1Cmd('JE'),
      exitRemote1
    ]);
  }

  /**
   * Bug-free 3-byte-pixel PackBits RLE encoder for Epson ESC/P-R dsnd scanlines.
   * Each token is either:
   *  - Run of N identical RGB pixels (2 <= N <= 128): [257 - N, R, G, B]
   *  - Literal of N RGB pixels (1 <= N <= 128):       [N - 1, R0, G0, B0, ...]
   */
  function encodeRleRgb(rgb, width) {
    // Worst-case size is slightly larger than rgb.length; allocate safely
    const out = new Uint8Array(rgb.length + Math.ceil(width / 128) + 16);
    let o = 0;
    let i = 0; // pixel index

    while (i < width) {
      const p = i * 3;
      const r = rgb[p], g = rgb[p + 1], b = rgb[p + 2];

      // Count identical consecutive pixels (up to 128)
      let run = 1;
      while (i + run < width && run < 128) {
        const q = (i + run) * 3;
        if (rgb[q] === r && rgb[q + 1] === g && rgb[q + 2] === b) run++;
        else break;
      }

      if (run >= 2) {
        out[o++] = (257 - run) & 0xff;
        out[o++] = r;
        out[o++] = g;
        out[o++] = b;
        i += run;
      } else {
        // Collect literal pixels until a run of >= 2 starts or 128 pixels reached
        const litStart = i;
        let lit = 1;
        while (i + lit < width && lit < 128) {
          const cur = (i + lit) * 3;
          if (i + lit + 1 < width) {
            const nxt = cur + 3;
            if (rgb[cur] === rgb[nxt] && rgb[cur + 1] === rgb[nxt + 1] && rgb[cur + 2] === rgb[nxt + 2]) {
              break;
            }
          }
          lit++;
        }
        out[o++] = (lit - 1) & 0xff;
        const byteStart = litStart * 3;
        const byteLen = lit * 3;
        out.set(rgb.subarray(byteStart, byteStart + byteLen), o);
        o += byteLen;
        i += lit;
      }
    }
    return out.subarray(0, o);
  }

  function buildDsndPacket(y, rgbRow, width) {
    const rle = encodeRleRgb(rgbRow, width);
    const useRle = rle.length < rgbRow.length;
    const payload = useRle ? rle : rgbRow;
    const cmode = useRle ? 1 : 0;

    // 7-byte dsnd header: offsetX(u16be), offsetY(u16be), cmode(u8), dataLen(u16be)
    const totalDataLen = 7 + payload.length;
    const pkt = new Uint8Array(10 + totalDataLen);
    pkt[0] = 0x1b;
    pkt[1] = 0x64; // 'd'
    pkt[2] = totalDataLen & 0xff;
    pkt[3] = (totalDataLen >>> 8) & 0xff;
    pkt[4] = (totalDataLen >>> 16) & 0xff;
    pkt[5] = (totalDataLen >>> 24) & 0xff;
    pkt[6] = 0x64; // 'd'
    pkt[7] = 0x73; // 's'
    pkt[8] = 0x6e; // 'n'
    pkt[9] = 0x64; // 'd'
    pkt[10] = 0; // offsetX hi
    pkt[11] = 0; // offsetX lo
    pkt[12] = (y >>> 8) & 0xff;
    pkt[13] = y & 0xff;
    pkt[14] = cmode;
    pkt[15] = (payload.length >>> 8) & 0xff;
    pkt[16] = payload.length & 0xff;
    pkt.set(payload, 17);
    return pkt;
  }

  // ---- WebUSB Device Management ----
  const usbState = {
    device: null,
    ifaceNum: -1,
    outEp: -1,
    inEp: -1,
    printing: false,
    cancelRequested: false,
    listeners: new Set()
  };

  function isUsbSupported() {
    return typeof navigator !== 'undefined' && !!navigator.usb && !!window.isSecureContext;
  }

  function isPrinterDevice(dev) {
    if (!dev) return false;
    if (dev.vendorId === EPSON_VID) return true;
    try {
      const cfgs = dev.configurations || [];
      for (const cfg of cfgs) {
        for (const iface of (cfg.interfaces || [])) {
          for (const alt of (iface.alternates || [])) {
            if (alt.interfaceClass === USB_CLASS_PRINTER) return true;
          }
        }
      }
    } catch (e) {}
    return false;
  }

  function getDeviceLabel(dev) {
    if (!dev) return 'No USB printer';
    const mfg = (dev.manufacturerName || '').trim();
    const prod = (dev.productName || '').trim();
    if (prod && mfg && !prod.toLowerCase().includes(mfg.toLowerCase())) return mfg + ' ' + prod;
    if (prod) return prod;
    if (dev.vendorId === EPSON_VID) return 'Epson USB Printer';
    return 'USB Printer (' + dev.vendorId.toString(16).toUpperCase() + ':' + dev.productId.toString(16).toUpperCase() + ')';
  }

  function notifyUsbListeners() {
    usbState.listeners.forEach(fn => {
      try { fn(usbState.device); } catch (e) {}
    });
  }

  async function refreshConnectedUsb() {
    if (!isUsbSupported()) return null;
    try {
      const devs = await navigator.usb.getDevices();
      const found = devs.find(isPrinterDevice) || null;
      if (found !== usbState.device) {
        usbState.device = found;
        usbState.ifaceNum = -1;
        usbState.outEp = -1;
        usbState.inEp = -1;
        notifyUsbListeners();
      }
      return found;
    } catch (e) {
      return null;
    }
  }

  async function connectUsbPrinter() {
    if (!isUsbSupported()) {
      throw new Error('WebUSB requires Chrome or Edge over HTTPS (supported on Android).');
    }
    const dev = await navigator.usb.requestDevice({
      filters: [
        { classCode: USB_CLASS_PRINTER },
        { vendorId: EPSON_VID }
      ]
    });
    usbState.device = dev;
    usbState.ifaceNum = -1;
    usbState.outEp = -1;
    usbState.inEp = -1;
    notifyUsbListeners();
    return dev;
  }

  async function openUsbEndpoints(dev) {
    if (!dev) throw new Error('No USB printer connected.');
    if (!dev.opened) await dev.open();
    if (!dev.configuration) await dev.selectConfiguration(1);

    let ifaceNum = -1, altSetting = 0, outEp = -1, inEp = -1;
    const ifaces = dev.configuration.interfaces || [];
    for (const iface of ifaces) {
      for (const alt of (iface.alternates || [])) {
        if (alt.interfaceClass === USB_CLASS_PRINTER) {
          const out = (alt.endpoints || []).find(ep => ep.direction === 'out' && ep.type === 'bulk');
          const inp = (alt.endpoints || []).find(ep => ep.direction === 'in' && ep.type === 'bulk');
          if (out) {
            ifaceNum = iface.interfaceNumber;
            altSetting = alt.alternateSetting;
            outEp = out.endpointNumber;
            inEp = inp ? inp.endpointNumber : -1;
            break;
          }
        }
      }
      if (outEp !== -1) break;
    }

    // Fallback: any interface with a bulk OUT endpoint
    if (outEp === -1) {
      for (const iface of ifaces) {
        for (const alt of (iface.alternates || [])) {
          const out = (alt.endpoints || []).find(ep => ep.direction === 'out' && ep.type === 'bulk');
          if (out) {
            ifaceNum = iface.interfaceNumber;
            altSetting = alt.alternateSetting;
            outEp = out.endpointNumber;
            const inp = (alt.endpoints || []).find(ep => ep.direction === 'in' && ep.type === 'bulk');
            inEp = inp ? inp.endpointNumber : -1;
            break;
          }
        }
        if (outEp !== -1) break;
      }
    }

    if (outEp === -1) {
      throw new Error('Could not find a printable USB bulk endpoint on this device.');
    }

    await dev.claimInterface(ifaceNum);
    if (altSetting !== 0) {
      try { await dev.selectAlternateInterface(ifaceNum, altSetting); } catch (e) {}
    }

    usbState.ifaceNum = ifaceNum;
    usbState.outEp = outEp;
    usbState.inEp = inEp;
    return { ifaceNum, outEp, inEp };
  }

  async function closeUsbEndpoints(dev) {
    if (!dev) return;
    try {
      if (usbState.ifaceNum >= 0 && dev.opened) {
        await dev.releaseInterface(usbState.ifaceNum);
      }
    } catch (e) {}
    try {
      if (dev.opened) await dev.close();
    } catch (e) {}
    usbState.ifaceNum = -1;
    usbState.outEp = -1;
    usbState.inEp = -1;
  }

  async function usbWrite(dev, outEp, bytes) {
    const CHUNK = 16384;
    for (let off = 0; off < bytes.length; off += CHUNK) {
      const slice = bytes.subarray(off, Math.min(bytes.length, off + CHUNK));
      const res = await dev.transferOut(outEp, slice);
      if (res && res.status && res.status !== 'ok') {
        throw new Error('USB transfer error: ' + res.status);
      }
    }
  }

  // ---- Page Rendering ----
  function loadImageFromBlob(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = (err) => { URL.revokeObjectURL(url); reject(err || new Error('Image decode failed')); };
      img.src = url;
    });
  }

  async function ensurePagesFromDoc(docRec) {
    if (!docRec) return [];
    if (docRec.pages && docRec.pages.length) return docRec.pages;

    // Fallback 1: Render PDF using pdfjsLib
    if (docRec.pdf && window.pdfjsLib && (!docRec.ext || String(docRec.ext).toLowerCase() === 'pdf')) {
      const pdf = await window.pdfjsLib.getDocument({ data: await docRec.pdf.arrayBuffer() }).promise;
      try {
        const out = [];
        const lim = Math.min(pdf.numPages, 30);
        for (let i = 1; i <= lim; i++) {
          const pg = await pdf.getPage(i);
          const vp1 = pg.getViewport({ scale: 1 });
          const sc = Math.min(3, 2200 / Math.max(1, vp1.width, vp1.height));
          const vp = pg.getViewport({ scale: Math.max(1.5, sc) });
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(vp.width));
          cv.height = Math.max(1, Math.round(vp.height));
          const cx = cv.getContext('2d');
          cx.fillStyle = '#ffffff';
          cx.fillRect(0, 0, cv.width, cv.height);
          await pg.render({ canvasContext: cx, viewport: vp }).promise;
          const jb = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.94));
          const w = vp1.width * 25.4 / 72;
          const h = vp1.height * 25.4 / 72;
          out.push({ w, h, items: [{ blob: jb, x: 0, y: 0, w, h, line: false }] });
        }
        return out;
      } finally {
        pdf.destroy().catch(() => {});
      }
    }

    // Fallback 2: Plain text document
    if (docRec.text != null) {
      return [{ w: 210, h: 297, text: String(docRec.text), items: [] }];
    }

    return [];
  }

  async function renderPageToCanvas(page, jobOpts) {
    const cv = document.createElement('canvas');
    cv.width = jobOpts.printableWidth;
    cv.height = jobOpts.printableHeight;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);

    const pxPerMm = jobOpts.dpi / 25.4;
    const pageW = page.w || 210;
    const pageH = page.h || 297;

    // Decide whether to rotate 90deg clockwise to match paper orientation
    const paperIsPortrait = jobOpts.paperHeight >= jobOpts.paperWidth;
    const pageIsPortrait = pageH >= pageW;
    let rotate90 = false;
    if (jobOpts.orient === 'landscape') {
      rotate90 = pageIsPortrait;
    } else if (jobOpts.orient === 'portrait') {
      rotate90 = !pageIsPortrait;
    } else {
      // 'auto': rotate if page orientation differs from paper orientation
      rotate90 = (paperIsPortrait !== pageIsPortrait);
    }

    ctx.save();
    const targetW = rotate90 ? cv.height : cv.width;
    const targetH = rotate90 ? cv.width : cv.height;

    if (rotate90) {
      ctx.translate(cv.width, 0);
      ctx.rotate(Math.PI / 2);
    }

    if (page.text != null && (!page.items || !page.items.length)) {
      ctx.fillStyle = '#111111';
      const fontPx = Math.round(jobOpts.dpi * 11 / 72);
      ctx.font = fontPx + 'px sans-serif';
      const pad = Math.round(12 * pxPerMm);
      const maxW = targetW - pad * 2;
      const lineH = Math.round(fontPx * 1.45);
      let y = pad + fontPx;
      const lines = page.text.split(/\r?\n/);
      for (const rawLine of lines) {
        const words = rawLine.split(' ');
        let cur = '';
        for (const w of words) {
          const test = cur ? (cur + ' ' + w) : w;
          if (ctx.measureText(test).width > maxW && cur) {
            ctx.fillText(cur, pad, y);
            y += lineH;
            cur = w;
          } else {
            cur = test;
          }
        }
        ctx.fillText(cur, pad, y);
        y += lineH;
        if (y > targetH - pad) break;
      }
      ctx.restore();
      return cv;
    }

    // Compute coordinate mapping from page mm -> canvas px
    let scale = pxPerMm;
    let offX = -jobOpts.marginLeft;
    let offY = -jobOpts.marginTop;

    if (jobOpts.scale === 'fit') {
      scale = Math.min(targetW / pageW, targetH / pageH);
      offX = (targetW - pageW * scale) / 2;
      offY = (targetH - pageH * scale) / 2;
    } else {
      // True real-life mm scale: align page origin to paper origin (shifted by printable margin)
      if (rotate90) {
        // When rotated 90deg, center on printable area if page size differs significantly
        const fitSc = Math.min(targetW / pageW, targetH / pageH);
        if (pageW * pxPerMm > targetW + 6 || pageH * pxPerMm > targetH + 6) {
          scale = fitSc;
          offX = (targetW - pageW * scale) / 2;
          offY = (targetH - pageH * scale) / 2;
        } else {
          offX = (targetW - pageW * scale) / 2;
          offY = (targetH - pageH * scale) / 2;
        }
      } else {
        // If page is larger than selected paper, gently fit; otherwise preserve exact mm!
        if (pageW > jobOpts.paperMmW + 2 || pageH > jobOpts.paperMmH + 2) {
          scale = Math.min(targetW / pageW, targetH / pageH);
          offX = (targetW - pageW * scale) / 2;
          offY = (targetH - pageH * scale) / 2;
        }
      }
    }

    for (const it of (page.items || [])) {
      if (!it || !it.blob) continue;
      const img = await loadImageFromBlob(it.blob);
      const dx = offX + it.x * scale;
      const dy = offY + it.y * scale;
      const dw = it.w * scale;
      const dh = it.h * scale;
      ctx.drawImage(img, dx, dy, dw, dh);

      const isOut = it.line && it.line !== 'none' && it.line !== 'marks';
      if (isOut) {
        ctx.strokeStyle = '#999999';
        ctx.lineWidth = Math.max(1, 0.3 * scale);
        ctx.strokeRect(dx, dy, dw, dh);
      } else if (it.line === 'marks') {
        const mk = Math.min(3.5, it.w * 0.2, it.h * 0.2) * scale;
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = Math.max(1, 0.3 * scale);
        ctx.beginPath();
        // Top-left
        ctx.moveTo(dx, dy + mk); ctx.lineTo(dx, dy); ctx.lineTo(dx + mk, dy);
        // Top-right
        ctx.moveTo(dx + dw - mk, dy); ctx.lineTo(dx + dw, dy); ctx.lineTo(dx + dw, dy + mk);
        // Bottom-right
        ctx.moveTo(dx + dw, dy + dh - mk); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw - mk, dy + dh);
        // Bottom-left
        ctx.moveTo(dx + mk, dy + dh); ctx.lineTo(dx, dy + dh); ctx.lineTo(dx, dy + dh - mk);
        ctx.stroke();
      }
    }

    ctx.restore();
    return cv;
  }

  function buildTestPageCanvas(jobOpts, printerName) {
    const cv = document.createElement('canvas');
    cv.width = jobOpts.printableWidth;
    cv.height = jobOpts.printableHeight;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);

    const s = jobOpts.dpi / 360;
    const pad = Math.round(140 * s);
    const w = cv.width - pad * 2;

    // Header bar
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(pad, pad, w, Math.round(180 * s));
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(64 * s) + 'px sans-serif';
    ctx.fillText('PocketDocs USB Print Test', pad + Math.round(45 * s), pad + Math.round(112 * s));

    // Info block
    ctx.fillStyle = '#111827';
    ctx.font = Math.round(36 * s) + 'px sans-serif';
    let y = pad + Math.round(280 * s);
    const rows = [
      'Printer: ' + printerName,
      'Protocol: Epson ESC/P-R over WebUSB',
      'Paper: ' + (PAPER_SIZES[jobOpts.paperKey] ? PAPER_SIZES[jobOpts.paperKey].label : jobOpts.paperKey),
      'Media: ' + (MEDIA_TYPES[jobOpts.mediaKey] ? MEDIA_TYPES[jobOpts.mediaKey].label : jobOpts.mediaKey),
      'Quality: ' + (QUALITIES[jobOpts.qualityKey] ? QUALITIES[jobOpts.qualityKey].label : jobOpts.qualityKey),
      'Color: ' + (jobOpts.cm === 1 ? 'Black & White' : 'Full Color') + '   |   Resolution: ' + jobOpts.dpi + ' DPI',
      'Printable area: ' + jobOpts.printableWidth + ' × ' + jobOpts.printableHeight + ' px'
    ];
    for (const r of rows) {
      ctx.fillText(r, pad, y);
      y += Math.round(64 * s);
    }

    // Color & Grayscale test bars
    y += Math.round(40 * s);
    const colors = ['#000000', '#06b6d4', '#ec4899', '#eab308', '#2563eb', '#16a34a', '#dc2626', '#64748b'];
    const bw = Math.floor(w / colors.length);
    const bh = Math.round(140 * s);
    colors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(pad + idx * bw, y, bw - Math.round(12 * s), bh);
    });

    // 50mm ruler check
    y += bh + Math.round(120 * s);
    const ruler50mm = Math.round(50 * jobOpts.dpi / 25.4);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = Math.max(2, Math.round(3 * s));
    ctx.strokeRect(pad, y, ruler50mm, Math.round(40 * s));
    ctx.fillStyle = '#111827';
    ctx.font = Math.round(30 * s) + 'px sans-serif';
    ctx.fillText('← Exact 50 mm (5 cm) scale verification bar →', pad, y + Math.round(90 * s));

    // Outer border check
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(2, Math.round(3 * s));
    ctx.strokeRect(Math.round(18 * s), Math.round(18 * s), cv.width - Math.round(36 * s), cv.height - Math.round(36 * s));

    return cv;
  }

  // ---- Core USB Print Execution ----
  function computeJobOpts(prefs) {
    const paper = PAPER_SIZES[prefs.paper] || PAPER_SIZES.a4;
    const media = MEDIA_TYPES[prefs.media] || MEDIA_TYPES.plain;
    const qual = QUALITIES[prefs.quality] || QUALITIES.normal;
    const borderless = prefs.margins === 'borderless';
    const marginMm = borderless ? 0 : 3;
    const dpi = qual.dpi;
    const mm2in = 1.0 / 25.4;

    const paperWidth = Math.ceil(paper.w * mm2in * dpi);
    const paperHeight = Math.ceil(paper.h * mm2in * dpi);
    const marginLeft = Math.floor(marginMm * mm2in * dpi);
    const marginTop = Math.floor(marginMm * mm2in * dpi);
    const marginRight = Math.floor(marginMm * mm2in * dpi);
    const marginBottom = Math.floor(marginMm * mm2in * dpi);
    const printableWidth = Math.max(1, paperWidth - marginLeft - marginRight);
    const printableHeight = Math.max(1, paperHeight - marginTop - marginBottom);

    return {
      paperKey: prefs.paper,
      mediaKey: prefs.media,
      qualityKey: prefs.quality,
      paperMmW: paper.w,
      paperMmH: paper.h,
      mtid: media.mtid,
      mqid: qual.mqid,
      cm: prefs.color === 'mono' ? 1 : 0,
      dpi,
      ir: qual.ir,
      pd: qual.pd,
      paperWidth,
      paperHeight,
      marginLeft,
      marginTop,
      printableWidth,
      printableHeight,
      scale: prefs.scale || 'true',
      orient: prefs.orient || 'auto',
      copies: Math.max(1, Math.min(20, parseInt(prefs.copies, 10) || 1)),
      brightness: parseInt(prefs.brightness, 10) || 0,
      contrast: parseInt(prefs.contrast, 10) || 0
    };
  }

  async function sendCanvasesToUsbPrinter(canvases, jobOpts, onProgress) {
    const dev = usbState.device;
    if (!dev) throw new Error('No USB printer connected. Tap "Connect USB Printer" first.');
    if (usbState.printing) throw new Error('A print job is already in progress.');

    usbState.printing = true;
    usbState.cancelRequested = false;

    const totalPages = canvases.length * jobOpts.copies;
    let opened = false;
    let jobStarted = false;

    try {
      onProgress(2, 'Opening USB connection…');
      const { outEp } = await openUsbEndpoints(dev);
      opened = true;

      onProgress(5, 'Initializing Epson ESC/P-R job…');
      await usbWrite(dev, outEp, buildJobStartPackets(jobOpts));
      jobStarted = true;

      let sentPages = 0;
      const rgbRow = new Uint8Array(jobOpts.printableWidth * 3);
      const isMono = jobOpts.cm === 1;

      for (let c = 0; c < jobOpts.copies; c++) {
        for (let pIdx = 0; pIdx < canvases.length; pIdx++) {
          if (usbState.cancelRequested) break;
          sentPages++;
          const cv = canvases[pIdx];
          const ctx = cv.getContext('2d', { willReadFrequently: true });
          const imgData = ctx.getImageData(0, 0, cv.width, cv.height).data;
          const w = cv.width;
          const h = cv.height;

          await usbWrite(dev, outEp, buildStartPagePackets(sentPages));

          // Batch dsnd packets into ~32KB chunks for fast USB transfer
          let batch = [];
          let batchBytes = 0;
          const BATCH_LIMIT = 32768;

          for (let y = 0; y < h; y++) {
            if (usbState.cancelRequested) break;
            const rowOff = y * w * 4;
            if (isMono) {
              for (let x = 0; x < w; x++) {
                const si = rowOff + x * 4;
                const lum = Math.round(0.299 * imgData[si] + 0.587 * imgData[si + 1] + 0.114 * imgData[si + 2]);
                const di = x * 3;
                rgbRow[di] = lum;
                rgbRow[di + 1] = lum;
                rgbRow[di + 2] = lum;
              }
            } else {
              for (let x = 0; x < w; x++) {
                const si = rowOff + x * 4;
                const di = x * 3;
                rgbRow[di] = imgData[si];
                rgbRow[di + 1] = imgData[si + 1];
                rgbRow[di + 2] = imgData[si + 2];
              }
            }

            const pkt = buildDsndPacket(y, rgbRow, w);
            batch.push(pkt);
            batchBytes += pkt.length;

            if (batchBytes >= BATCH_LIMIT || y === h - 1) {
              await usbWrite(dev, outEp, concatBytes(batch));
              batch = [];
              batchBytes = 0;
            }

            if ((y & 63) === 0 || y === h - 1) {
              const pageFrac = (y + 1) / h;
              const overall = 5 + Math.round(((sentPages - 1 + pageFrac) / totalPages) * 90);
              onProgress(overall, 'Printing page ' + sentPages + ' of ' + totalPages + ' (' + Math.round(pageFrac * 100) + '%)…');
              await new Promise(r => setTimeout(r, 0));
            }
          }

          const rem = usbState.cancelRequested ? 0 : (totalPages - sentPages);
          await usbWrite(dev, outEp, buildEndPagePacket(rem));
        }
        if (usbState.cancelRequested) break;
      }

      onProgress(98, usbState.cancelRequested ? 'Cancelling job…' : 'Finishing print job…');
      await usbWrite(dev, outEp, buildJobEndPackets());
      onProgress(100, usbState.cancelRequested ? 'Print cancelled.' : 'Sent to printer!');
    } catch (err) {
      if (opened && jobStarted && usbState.outEp >= 0) {
        try { await usbWrite(dev, usbState.outEp, buildJobEndPackets()); } catch (e2) {}
      }
      throw err;
    } finally {
      if (opened) await closeUsbEndpoints(dev);
      usbState.printing = false;
      usbState.cancelRequested = false;
    }
  }

  // ---- Print Modal UI Controller ----
  let activeDocRec = null;
  let prefs = loadPrefs();
  let uiBound = false;

  const $id = id => document.getElementById(id);

  function updateUsbBannerUI() {
    const dot = $id('pm_usb_dot');
    const title = $id('pm_usb_title');
    const sub = $id('pm_usb_sub');
    const connBtn = $id('pm_usb_conn');
    const printBtn = $id('pm_usb_go');
    const testBtn = $id('pm_usb_test');
    const viewBadge = $id('vp_usb_dot');

    if (!dot) return;
    const supported = isUsbSupported();
    const dev = usbState.device;

    if (viewBadge) viewBadge.hidden = !dev;

    if (!supported) {
      dot.className = 'pdot off';
      title.textContent = 'Direct USB requires Chrome / Edge (HTTPS)';
      sub.textContent = 'Use the Wireless / System tab below on this browser.';
      if (connBtn) connBtn.hidden = true;
      if (printBtn) printBtn.disabled = true;
      if (testBtn) testBtn.disabled = true;
      return;
    }

    if (dev) {
      dot.className = 'pdot on';
      title.textContent = getDeviceLabel(dev);
      sub.textContent = 'Wired USB connected · Ready to print via ESC/P-R';
      if (connBtn) { connBtn.hidden = false; connBtn.textContent = 'Switch'; }
      if (printBtn) printBtn.disabled = usbState.printing;
      if (testBtn) testBtn.disabled = usbState.printing;
    } else {
      dot.className = 'pdot wait';
      title.textContent = 'No USB printer connected';
      sub.textContent = 'Plug your Epson L3212 into your USB hub, then tap Connect.';
      if (connBtn) { connBtn.hidden = false; connBtn.textContent = 'Connect USB'; }
      if (printBtn) printBtn.disabled = true;
      if (testBtn) testBtn.disabled = true;
    }
  }

  function setModalTab(tab) {
    const isUsb = tab === 'usb';
    const tUsb = $id('pm_tab_usb');
    const tNet = $id('pm_tab_net');
    const pUsb = $id('pm_pane_usb');
    const pNet = $id('pm_pane_net');
    if (tUsb) { tUsb.classList.toggle('on', isUsb); tUsb.setAttribute('aria-selected', isUsb ? 'true' : 'false'); }
    if (tNet) { tNet.classList.toggle('on', !isUsb); tNet.setAttribute('aria-selected', !isUsb ? 'true' : 'false'); }
    if (pUsb) pUsb.hidden = !isUsb;
    if (pNet) pNet.hidden = isUsb;
  }

  function setProgressUI(show, pct, msg, isErr) {
    const box = $id('pm_prog_box');
    const fill = $id('pm_prog_fill');
    const txt = $id('pm_prog_txt');
    const cancelBtn = $id('pm_usb_cancel');
    if (!box) return;
    box.hidden = !show;
    if (fill) fill.style.width = Math.max(0, Math.min(100, pct || 0)) + '%';
    if (txt) {
      txt.textContent = msg || '';
      txt.className = 'pm-prog-txt' + (isErr ? ' err' : '');
    }
    if (cancelBtn) cancelBtn.hidden = !usbState.printing;
  }

  function syncPrefsToForm() {
    const setVal = (id, v) => { const el = $id(id); if (el) el.value = String(v); };
    setVal('pm_paper', prefs.paper);
    setVal('pm_media', prefs.media);
    setVal('pm_quality', prefs.quality);
    setVal('pm_color', prefs.color);
    setVal('pm_margins', prefs.margins);
    setVal('pm_scale', prefs.scale);
    setVal('pm_orient', prefs.orient);
    setVal('pm_copies', prefs.copies);
    setVal('pm_bright', prefs.brightness);
    setVal('pm_contrast', prefs.contrast);
    if ($id('pm_bright_v')) $id('pm_bright_v').textContent = (prefs.brightness > 0 ? '+' : '') + prefs.brightness;
    if ($id('pm_contrast_v')) $id('pm_contrast_v').textContent = (prefs.contrast > 0 ? '+' : '') + prefs.contrast;
  }

  function readFormToPrefs() {
    const getVal = (id, fb) => { const el = $id(id); return el ? el.value : fb; };
    prefs.paper = getVal('pm_paper', 'a4');
    prefs.media = getVal('pm_media', 'plain');
    prefs.quality = getVal('pm_quality', 'normal');
    prefs.color = getVal('pm_color', 'color');
    prefs.margins = getVal('pm_margins', 'standard');
    prefs.scale = getVal('pm_scale', 'true');
    prefs.orient = getVal('pm_orient', 'auto');
    prefs.copies = Math.max(1, Math.min(20, parseInt(getVal('pm_copies', '1'), 10) || 1));
    prefs.brightness = parseInt(getVal('pm_bright', '0'), 10) || 0;
    prefs.contrast = parseInt(getVal('pm_contrast', '0'), 10) || 0;
    savePrefs(prefs);
  }

  function bindModalEvents() {
    if (uiBound) return;
    const modal = $id('print_modal');
    if (!modal) return;
    uiBound = true;

    const closeModal = () => {
      if (usbState.printing) return;
      modal.hidden = true;
    };

    $id('pm_close').onclick = closeModal;
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    $id('pm_tab_usb').onclick = () => setModalTab('usb');
    $id('pm_tab_net').onclick = () => setModalTab('net');

    ['pm_paper', 'pm_media', 'pm_quality', 'pm_color', 'pm_margins', 'pm_scale', 'pm_orient', 'pm_copies'].forEach(id => {
      const el = $id(id);
      if (el) el.onchange = readFormToPrefs;
    });

    if ($id('pm_bright')) {
      $id('pm_bright').oninput = () => {
        readFormToPrefs();
        if ($id('pm_bright_v')) $id('pm_bright_v').textContent = (prefs.brightness > 0 ? '+' : '') + prefs.brightness;
      };
    }
    if ($id('pm_contrast')) {
      $id('pm_contrast').oninput = () => {
        readFormToPrefs();
        if ($id('pm_contrast_v')) $id('pm_contrast_v').textContent = (prefs.contrast > 0 ? '+' : '') + prefs.contrast;
      };
    }

    $id('pm_usb_conn').onclick = async () => {
      setProgressUI(false, 0, '');
      try {
        await connectUsbPrinter();
        updateUsbBannerUI();
      } catch (err) {
        if (err && err.name === 'NotFoundError') return; // user cancelled picker
        setProgressUI(true, 0, 'USB connect failed: ' + (err && err.message ? err.message : err), true);
      }
    };

    $id('pm_usb_cancel').onclick = () => {
      usbState.cancelRequested = true;
      setProgressUI(true, 95, 'Stopping after current scanline…');
    };

    $id('pm_usb_go').onclick = async () => {
      readFormToPrefs();
      const jobOpts = computeJobOpts(prefs);
      setProgressUI(true, 1, 'Preparing pages…');
      updateUsbBannerUI();
      try {
        const pages = await ensurePagesFromDoc(activeDocRec);
        if (!pages.length) throw new Error('No printable pages found in this document.');
        const canvases = [];
        for (let i = 0; i < pages.length; i++) {
          setProgressUI(true, Math.round(((i + 0.5) / pages.length) * 4), 'Rendering page ' + (i + 1) + ' of ' + pages.length + '…');
          canvases.push(await renderPageToCanvas(pages[i], jobOpts));
        }
        await sendCanvasesToUsbPrinter(canvases, jobOpts, (pct, msg) => setProgressUI(true, pct, msg));
      } catch (err) {
        setProgressUI(true, 0, 'USB Print error: ' + (err && err.message ? err.message : err), true);
      } finally {
        updateUsbBannerUI();
      }
    };

    $id('pm_usb_test').onclick = async () => {
      readFormToPrefs();
      const jobOpts = computeJobOpts(prefs);
      jobOpts.copies = 1;
      setProgressUI(true, 2, 'Building test page…');
      updateUsbBannerUI();
      try {
        const testCv = buildTestPageCanvas(jobOpts, getDeviceLabel(usbState.device));
        await sendCanvasesToUsbPrinter([testCv], jobOpts, (pct, msg) => setProgressUI(true, pct, msg));
      } catch (err) {
        setProgressUI(true, 0, 'Test print error: ' + (err && err.message ? err.message : err), true);
      } finally {
        updateUsbBannerUI();
      }
    };

    $id('pm_net_go').onclick = () => {
      modal.hidden = true;
      setTimeout(() => window.print(), 80);
    };

    const shareBtn = $id('pm_net_share');
    if (shareBtn) {
      shareBtn.onclick = () => {
        if (!activeDocRec || !activeDocRec.pdf) return;
        const ext = String(activeDocRec.ext || 'pdf').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'pdf';
        const base = String(activeDocRec.title || activeDocRec.tool || 'print-ready-docs').trim().replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-') || 'print-ready-docs';
        const fname = base + '.' + ext;
        if (typeof window.shareDocBlob === 'function') {
          modal.hidden = true;
          window.shareDocBlob(activeDocRec.pdf, fname, ext);
        }
      };
    }

    if (isUsbSupported()) {
      navigator.usb.addEventListener('connect', e => {
        if (isPrinterDevice(e.device)) {
          usbState.device = e.device;
          notifyUsbListeners();
        }
      });
      navigator.usb.addEventListener('disconnect', e => {
        if (usbState.device && e.device === usbState.device) {
          usbState.device = null;
          usbState.ifaceNum = -1;
          usbState.outEp = -1;
          usbState.inEp = -1;
          notifyUsbListeners();
        }
      });
      usbState.listeners.add(updateUsbBannerUI);
      refreshConnectedUsb();
    }
  }

  async function openPrintModal(docRec) {
    bindModalEvents();
    activeDocRec = docRec || window._curViewerDoc || null;
    const modal = $id('print_modal');
    if (!modal) {
      window.print();
      return;
    }

    // Auto-detect page size from first page if available
    if (activeDocRec && activeDocRec.pages && activeDocRec.pages.length) {
      const p0 = activeDocRec.pages[0];
      const minD = Math.min(p0.w || 210, p0.h || 297);
      const maxD = Math.max(p0.w || 210, p0.h || 297);
      if (Math.abs(minD - 101.6) < 4 && Math.abs(maxD - 152.4) < 4) prefs.paper = '4x6';
      else if (Math.abs(minD - 127) < 4 && Math.abs(maxD - 177.8) < 4) prefs.paper = '5x7';
      else if (Math.abs(minD - 148) < 4 && Math.abs(maxD - 210) < 4) prefs.paper = 'a5';
      else if (Math.abs(minD - 215.9) < 4 && Math.abs(maxD - 279.4) < 4) prefs.paper = 'letter';
      else if (Math.abs(minD - 210) < 4 && Math.abs(maxD - 297) < 4) prefs.paper = 'a4';
    }

    await refreshConnectedUsb();
    syncPrefsToForm();
    updateUsbBannerUI();
    setProgressUI(false, 0, '');

    const pgCount = activeDocRec && activeDocRec.pages ? activeDocRec.pages.length : 1;
    if ($id('pm_doc_meta')) {
      $id('pm_doc_meta').textContent = (activeDocRec && (activeDocRec.title || activeDocRec.tool) ? (activeDocRec.title || activeDocRec.tool) : 'Document') + ' · ' + pgCount + (pgCount === 1 ? ' page' : ' pages');
    }

    const shareBtn = $id('pm_net_share');
    if (shareBtn) {
      shareBtn.hidden = !(activeDocRec && activeDocRec.pdf && typeof navigator.share === 'function');
    }

    // Default tab: Wired USB if a USB printer is connected OR on Android Chrome; else Wireless/System
    const isAndroid = /android/i.test(navigator.userAgent || '');
    if (usbState.device || (isAndroid && isUsbSupported())) {
      setModalTab('usb');
    } else {
      setModalTab('net');
    }

    modal.hidden = false;
  }

  window.PocketPrint = {
    open: openPrintModal,
    isUsbSupported,
    connectUsbPrinter,
    refreshConnectedUsb,
    getConnectedDevice: () => usbState.device,
    PAPER_SIZES,
    MEDIA_TYPES,
    QUALITIES
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bindModalEvents(); refreshConnectedUsb(); });
  } else {
    bindModalEvents();
    refreshConnectedUsb();
  }
})();
