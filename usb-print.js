/*!
 * PocketDocs Universal Direct USB & Wireless Print Module
 * Supports WebUSB (Chrome/Edge/Electron) AND Native Android USB Host (Capacitor APK).
 * Driverless USB protocols:
 *  - Auto-detect via USB Interface Class (IPP-over-USB 7/1/4) + IEEE 1284 Device ID
 *  - IPP-over-USB (PDF / PWG Raster / Apple URF / JPEG) — modern HP, Canon, Brother, Epson, Xerox, Lexmark, Ricoh, Kyocera, Pantum
 *  - Epson ESC/P-R — Epson EcoTank / L-series / Expression / WorkForce (e.g. L3210/L3212)
 *  - Universal PCL 3/5c/5e — HP DeskJet/OfficeJet/LaserJet, Brother, Samsung, Kyocera, Ricoh, Xerox, Lexmark
 *  - PCLm 1.0 — HP DeskJet/ENVY/LaserJet MFP, Canon, Brother
 *  - PostScript Level 2 — Office laser printers (HP, Brother BR-Script, Xerox, Lexmark, Kyocera KPDL, Ricoh)
 *  - Direct Raw PDF — PDF-direct laser/MFP printers
 *  - ESC/POS Thermal — 58mm & 80mm receipt & thermal printers (Epson TM, Star, Xprinter, Rongta, Bixolon, Munbyn)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'pocketdocs_print_prefs_v1';
  const EPSON_VID = 0x04b8;
  const USB_CLASS_PRINTER = 7;
  const USB_SUBCLASS_PRINTER = 1;
  const USB_PROTOCOL_IPP_USB = 4;

  const THERMAL_VIDS = new Set([
    0x0fe6, 0x0519, 0x1504, 0x0dd4, 0x0416, 0x28e9, 0x0483, 0x1fc9, 0x20d1, 0x1cb0
  ]);

  const PRINTER_VENDOR_FILTERS = [
    { classCode: USB_CLASS_PRINTER },
    { vendorId: 0x04b8 }, // Epson
    { vendorId: 0x03f0 }, // HP
    { vendorId: 0x04a9 }, // Canon
    { vendorId: 0x04f9 }, // Brother
    { vendorId: 0x04e8 }, // Samsung
    { vendorId: 0x0924 }, // Xerox
    { vendorId: 0x043d }, // Lexmark
    { vendorId: 0x05ca }, // Ricoh
    { vendorId: 0x0482 }, // Kyocera
    { vendorId: 0x04b9 }, // Pantum / Rainbow
    { vendorId: 0x0fe6 }, // Thermal POS
    { vendorId: 0x0519 }, // Star Micronics
    { vendorId: 0x1504 }, // Bixolon
    { vendorId: 0x0dd4 }, // Custom
    { vendorId: 0x0416 }, // Thermal POS
    { vendorId: 0x28e9 }, // Thermal POS
    { vendorId: 0x0483 }, // Thermal POS
    { vendorId: 0x1fc9 }, // Thermal POS
    { vendorId: 0x20d1 }  // Thermal POS
  ];

  const PROTOCOLS = {
    auto:       { label: 'Auto-detect (Recommended)' },
    'ipp-usb':  { label: 'IPP-over-USB (HP, Canon, Brother, Modern)' },
    escpr:      { label: 'Epson ESC/P-R (EcoTank / Inkjet)' },
    pcl:        { label: 'HP / Universal PCL (Laser & Inkjet)' },
    pclm:       { label: 'PCLm (HP DeskJet / Canon / Brother)' },
    postscript: { label: 'PostScript Level 2 (Office Laser)' },
    'pdf-raw':  { label: 'Direct Raw PDF (Laser / MFP)' },
    escpos:     { label: 'ESC/POS Thermal Receipt (58 / 80 mm)' }
  };

  // Paper Sizes (width_mm, height_mm, pwg media name, PCL page size code)
  const PAPER_SIZES = {
    a4:     { label: 'A4 (210 × 297 mm)',          w: 210.0,  h: 297.0, pwg: 'iso_a4_210x297mm',        pcl: 26 },
    letter: { label: 'Letter (216 × 279 mm)',      w: 215.9,  h: 279.4, pwg: 'na_letter_8.5x11in',      pcl: 2 },
    legal:  { label: 'Legal (216 × 356 mm)',       w: 215.9,  h: 355.6, pwg: 'na_legal_8.5x14in',       pcl: 3 },
    a5:     { label: 'A5 (148 × 210 mm)',          w: 148.0,  h: 210.0, pwg: 'iso_a5_148x210mm',        pcl: 25 },
    a6:     { label: 'A6 (105 × 148 mm)',          w: 105.0,  h: 148.0, pwg: 'iso_a6_105x148mm',        pcl: 24 },
    b5:     { label: 'B5 (176 × 250 mm)',          w: 176.0,  h: 250.0, pwg: 'jis_b5_182x257mm',        pcl: 45 },
    '4x6':  { label: '4×6" / 4R (102 × 152 mm)',   w: 101.6,  h: 152.4, pwg: 'na_index-4x6_4x6in',      pcl: 71 },
    '5x7':  { label: '5×7" / 2L (127 × 178 mm)',   w: 127.0,  h: 177.8, pwg: 'na_5x7_5x7in',            pcl: 72 },
    '80mm': { label: 'Receipt 80 mm (Thermal)',    w: 72.0,   h: 200.0, pwg: 'roll_max_80x297mm',       pcl: 26, thermalDots: 576 },
    '58mm': { label: 'Receipt 58 mm (Thermal)',    w: 48.0,   h: 200.0, pwg: 'roll_min_58x297mm',       pcl: 26, thermalDots: 384 }
  };

  // Media Types (Epson MTID + IPP/PWG media-type)
  const MEDIA_TYPES = {
    plain:      { label: 'Plain Paper',            mtid: 0,  pwg: 'stationery' },
    matte:      { label: 'Matte Paper',            mtid: 5,  pwg: 'photographic-matte' },
    glossy:     { label: 'Glossy Photo Paper',     mtid: 43, pwg: 'photographic-glossy' },
    pgphoto:    { label: 'Premium Glossy Photo',   mtid: 11, pwg: 'photographic-high-gloss' },
    ultragloss: { label: 'Ultra Glossy Photo',     mtid: 19, pwg: 'photographic-high-gloss' },
    thick:      { label: 'Thick / Cardstock',      mtid: 47, pwg: 'cardstock' },
    envelope:   { label: 'Envelope',               mtid: 25, pwg: 'envelope' }
  };

  // Print Quality / Clarity presets
  const QUALITIES = {
    draft:    { label: 'Draft (Fast)',          mqid: 0, dpi: 360, stdDpi: 300, ir: 0, pd: 0, ippQ: 3 },
    normal:   { label: 'Standard (Balanced)',   mqid: 1, dpi: 360, stdDpi: 300, ir: 0, pd: 0, ippQ: 4 },
    high:     { label: 'High (Sharp)',          mqid: 2, dpi: 360, stdDpi: 300, ir: 0, pd: 1, ippQ: 5 },
    photo720: { label: 'Ultra / Photo (High)',  mqid: 2, dpi: 720, stdDpi: 600, ir: 1, pd: 1, ippQ: 5 }
  };

  const DEFAULT_PREFS = {
    tab: 'auto',
    protocol: 'auto',
    paper: 'a4',
    media: 'plain',
    quality: 'normal',
    color: 'color',
    margins: 'standard',
    scale: 'true',
    orient: 'auto',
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

  // ---- Binary & Encoding Helpers ----
  function asciiBytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(String(str || ''));
    return asciiBytes(String(str || ''));
  }

  function bytesToAscii(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return s;
  }

  function bytesToBase64(bytes) {
    let bin = '';
    const CHUNK = 8192;
    for (let i = 0; i < bytes.length; i += CHUNK) {
      const sub = bytes.subarray(i, Math.min(bytes.length, i + CHUNK));
      bin += String.fromCharCode.apply(null, sub);
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    if (!b64) return new Uint8Array(0);
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) & 0xff;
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

  function applyToneToRgba(data, brightness, contrast, isMono) {
    if (!brightness && !contrast && !isMono) return data;
    const out = new Uint8ClampedArray(data.length);
    const b = (brightness || 0) * 2.4;
    const c = (contrast || 0);
    const factor = (259 * (c * 2.55 + 255)) / (255 * (259 - c * 2.55));
    for (let i = 0; i < data.length; i += 4) {
      let r = factor * (data[i] + b - 128) + 128;
      let g = factor * (data[i + 1] + b - 128) + 128;
      let bl = factor * (data[i + 2] + b - 128) + 128;
      r = r < 0 ? 0 : (r > 255 ? 255 : r);
      g = g < 0 ? 0 : (g > 255 ? 255 : g);
      bl = bl < 0 ? 0 : (bl > 255 ? 255 : bl);
      if (isMono) {
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * bl);
        out[i] = lum; out[i + 1] = lum; out[i + 2] = lum; out[i + 3] = 255;
      } else {
        out[i] = Math.round(r); out[i + 1] = Math.round(g); out[i + 2] = Math.round(bl); out[i + 3] = 255;
      }
    }
    return out;
  }

  function canvasToJpegBytes(canvas, quality, brightness, contrast, isMono) {
    return new Promise((resolve, reject) => {
      let src = canvas;
      if (brightness || contrast || isMono) {
        src = document.createElement('canvas');
        src.width = canvas.width;
        src.height = canvas.height;
        const sctx = src.getContext('2d', { willReadFrequently: true });
        sctx.drawImage(canvas, 0, 0);
        const im = sctx.getImageData(0, 0, src.width, src.height);
        const adj = applyToneToRgba(im.data, brightness, contrast, isMono);
        im.data.set(adj);
        sctx.putImageData(im, 0, 0);
      }
      src.toBlob(blob => {
        if (!blob) return reject(new Error('Failed to encode JPEG page.'));
        blob.arrayBuffer().then(ab => resolve(new Uint8Array(ab)), reject);
      }, 'image/jpeg', quality || 0.92);
    });
  }

  // ---- Minimal Standards-Compliant PDF 1.4 Builder (from JPEG canvases) ----
  async function buildPdfFromCanvases(canvases, jobOpts) {
    const objs = [];
    const addObj = bytes => { objs.push(bytes); return objs.length; };
    const pageWpt = +(jobOpts.paperMmW * 72 / 25.4).toFixed(2);
    const pageHpt = +(jobOpts.paperMmH * 72 / 25.4).toFixed(2);
    const mlPt = +(jobOpts.marginMm * 72 / 25.4).toFixed(2);
    const printWpt = +(pageWpt - mlPt * 2).toFixed(2);
    const printHpt = +(pageHpt - mlPt * 2).toFixed(2);

    const catalogId = addObj(null);
    const pagesId = addObj(null);
    const pageIds = [];

    for (let i = 0; i < canvases.length; i++) {
      const cv = canvases[i];
      const jpg = await canvasToJpegBytes(cv, 0.92, jobOpts.brightness, jobOpts.contrast, jobOpts.cm === 1);
      const imgHeader = asciiBytes(
        `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`
      );
      const imgId = addObj(concatBytes([imgHeader, jpg, asciiBytes('\nendstream')]));
      const contentStr = `q\n${printWpt} 0 0 ${printHpt} ${mlPt} ${mlPt} cm\n/Im0 Do\nQ\n`;
      const contentBytes = asciiBytes(contentStr);
      const contentId = addObj(concatBytes([
        asciiBytes(`<< /Length ${contentBytes.length} >>\nstream\n`),
        contentBytes,
        asciiBytes('endstream')
      ]));
      const pageId = addObj(asciiBytes(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWpt} ${pageHpt}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`
      ));
      pageIds.push(pageId);
    }

    objs[catalogId - 1] = asciiBytes(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    objs[pagesId - 1] = asciiBytes(
      `<< /Type /Pages /Kids [${pageIds.map(id => id + ' 0 R').join(' ')}] /Count ${pageIds.length} >>`
    );

    const parts = [asciiBytes('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n')];
    const offsets = [0];
    let pos = parts[0].length;

    for (let i = 0; i < objs.length; i++) {
      offsets.push(pos);
      const head = asciiBytes(`${i + 1} 0 obj\n`);
      const tail = asciiBytes('\nendobj\n');
      parts.push(head, objs[i], tail);
      pos += head.length + objs[i].length + tail.length;
    }

    const xrefPos = pos;
    let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) {
      xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    xref += `trailer\n<< /Size ${objs.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    parts.push(asciiBytes(xref));
    return concatBytes(parts);
  }

  // ---- PCLm 1.0 Builder (JPEG 64-line strips inside PDF 1.7 PCLm wrapper) ----
  async function buildPclmFromCanvases(canvases, jobOpts) {
    const objs = [];
    const addObj = bytes => { objs.push(bytes); return objs.length; };
    const dpi = jobOpts.dpi || 300;
    const scalePt = 72 / dpi;
    const pageWpt = Math.round(jobOpts.paperMmW * 72 / 25.4);
    const pageHpt = Math.round(jobOpts.paperMmH * 72 / 25.4);
    const STRIP_H = 64;

    const catalogId = addObj(null);
    const pagesId = addObj(null);
    const pageIds = [];

    const stripCanvas = document.createElement('canvas');
    const stripCtx = stripCanvas.getContext('2d', { willReadFrequently: true });

    for (let p = 0; p < canvases.length; p++) {
      const cv = canvases[p];
      const w = cv.width;
      const h = cv.height;
      stripCanvas.width = w;

      const xobjNames = [];
      const xobjRefs = [];
      let content = `${scalePt.toFixed(6)} 0 0 ${scalePt.toFixed(6)} 0 0 cm\n`;

      let idx = 0;
      for (let y = 0; y < h; y += STRIP_H) {
        const sh = Math.min(STRIP_H, h - y);
        stripCanvas.height = sh;
        stripCtx.fillStyle = '#ffffff';
        stripCtx.fillRect(0, 0, w, sh);
        stripCtx.drawImage(cv, 0, y, w, sh, 0, 0, w, sh);
        const jpg = await canvasToJpegBytes(stripCanvas, 0.90, jobOpts.brightness, jobOpts.contrast, jobOpts.cm === 1);
        const imgId = addObj(concatBytes([
          asciiBytes(`<< /Width ${w} /Height ${sh} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} /Type /XObject /Subtype /Image >>\nstream\n`),
          jpg,
          asciiBytes('\nendstream')
        ]));
        const name = `/Image${idx++}`;
        xobjNames.push(name);
        xobjRefs.push(`${name} ${imgId} 0 R`);
        const yBottom = h - y - sh;
        content += `q\n/P <</MCID 0>> BDC\n${w} 0 0 ${sh} 0 ${yBottom} cm\n${name} Do\nEMC\nQ\n`;
      }

      const cBytes = asciiBytes(content);
      const cId = addObj(concatBytes([
        asciiBytes(`<< /Length ${cBytes.length} >>\nstream\n`),
        cBytes,
        asciiBytes('endstream')
      ]));
      const pageId = addObj(asciiBytes(
        `<< /Type /Page /Parent ${pagesId} 0 R /Resources << /XObject << ${xobjRefs.join(' ')} >> >> /MediaBox [0 0 ${pageWpt} ${pageHpt}] /Contents [ ${cId} 0 R ] >>`
      ));
      pageIds.push(pageId);
    }

    objs[catalogId - 1] = asciiBytes(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    objs[pagesId - 1] = asciiBytes(`<< /Type /Pages /Count ${pageIds.length} /Kids [ ${pageIds.map(id => id + ' 0 R').join(' ')} ] >>`);

    const parts = [asciiBytes('%PDF-1.7\n%PCLm 1.0\n')];
    const offsets = [0];
    let pos = parts[0].length;
    for (let i = 0; i < objs.length; i++) {
      offsets.push(pos);
      const head = asciiBytes(`${i + 1} 0 obj\n`);
      const tail = asciiBytes('\nendobj\n');
      parts.push(head, objs[i], tail);
      pos += head.length + objs[i].length + tail.length;
    }
    const xrefPos = pos;
    let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) {
      xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    xref += `trailer\n<< /Size ${objs.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    parts.push(asciiBytes(xref));
    return concatBytes(parts);
  }

  // ---- PostScript Level 2 Builder (ASCII85 + DCTDecode) ----
  function encodeAscii85(bytes) {
    const out = [];
    let i = 0;
    let col = 0;
    const pushStr = s => {
      for (let k = 0; k < s.length; k++) {
        out.push(s.charCodeAt(k));
        if (++col >= 76) { out.push(10); col = 0; }
      }
    };
    while (i < bytes.length) {
      const rem = bytes.length - i;
      if (rem >= 4) {
        const val = (((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3]) >>> 0;
        if (val === 0) {
          pushStr('z');
        } else {
          let v = val;
          const d4 = v % 85; v = (v - d4) / 85;
          const d3 = v % 85; v = (v - d3) / 85;
          const d2 = v % 85; v = (v - d2) / 85;
          const d1 = v % 85; v = (v - d1) / 85;
          const d0 = v % 85;
          pushStr(String.fromCharCode(d0 + 33, d1 + 33, d2 + 33, d3 + 33, d4 + 33));
        }
        i += 4;
      } else {
        const b0 = bytes[i] || 0;
        const b1 = rem > 1 ? bytes[i + 1] : 0;
        const b2 = rem > 2 ? bytes[i + 2] : 0;
        let v = (((b0 << 24) >>> 0) + (b1 << 16) + (b2 << 8)) >>> 0;
        const d4 = v % 85; v = (v - d4) / 85;
        const d3 = v % 85; v = (v - d3) / 85;
        const d2 = v % 85; v = (v - d2) / 85;
        const d1 = v % 85; v = (v - d1) / 85;
        const d0 = v % 85;
        const tuple = String.fromCharCode(d0 + 33, d1 + 33, d2 + 33, d3 + 33, d4 + 33);
        pushStr(tuple.slice(0, rem + 1));
        i += rem;
      }
    }
    out.push(126, 62, 10); // ~>\n
    return new Uint8Array(out);
  }

  async function buildPostScriptFromCanvases(canvases, jobOpts) {
    const pageWpt = Math.round(jobOpts.paperMmW * 72 / 25.4);
    const pageHpt = Math.round(jobOpts.paperMmH * 72 / 25.4);
    const mlPt = +(jobOpts.marginMm * 72 / 25.4).toFixed(2);
    const printWpt = +(pageWpt - mlPt * 2).toFixed(2);
    const printHpt = +(pageHpt - mlPt * 2).toFixed(2);

    const parts = [
      asciiBytes(`\x1b%-12345X@PJL\r\n@PJL ENTER LANGUAGE=POSTSCRIPT\r\n%!PS-Adobe-3.0\n%%Creator: PocketDocs\n%%Pages: ${canvases.length * jobOpts.copies}\n%%EndComments\n<< /PageSize [${pageWpt} ${pageHpt}] >> setpagedevice\n`)
    ];

    let pageNo = 0;
    for (let c = 0; c < jobOpts.copies; c++) {
      for (let i = 0; i < canvases.length; i++) {
        pageNo++;
        const cv = canvases[i];
        const jpg = await canvasToJpegBytes(cv, 0.91, jobOpts.brightness, jobOpts.contrast, jobOpts.cm === 1);
        const a85 = encodeAscii85(jpg);
        parts.push(asciiBytes(
          `%%Page: ${pageNo} ${pageNo}\ngsave\n${mlPt} ${mlPt} translate\n${printWpt} ${printHpt} scale\n/DeviceRGB setcolorspace\n<< /ImageType 1 /Width ${cv.width} /Height ${cv.height} /BitsPerComponent 8 /Decode [0 1 0 1 0 1] /ImageMatrix [${cv.width} 0 0 -${cv.height} 0 ${cv.height}] /DataSource currentfile /ASCII85Decode filter /DCTDecode filter >> image\n`
        ));
        parts.push(a85);
        parts.push(asciiBytes('grestore\nshowpage\n'));
      }
    }
    parts.push(asciiBytes('%%Trailer\n%%EOF\n\x04\x1b%-12345X'));
    return concatBytes(parts);
  }

  // ---- PWG Raster (PWG 5102.4) & Apple URF (UNIRAST) Encoders ----
  function encodePwgPackBitsRow(rowBytes, bppBytes, pixelCount) {
    // PWG/URF PackBits: 0..127 => repeat next pixel (n+1) times; 128..255 => copy (257-n) literal pixels
    const out = new Uint8Array(rowBytes.length + Math.ceil(pixelCount / 128) + 8);
    let o = 0;
    let i = 0;

    const eq = (a, b) => {
      const oa = a * bppBytes, ob = b * bppBytes;
      for (let k = 0; k < bppBytes; k++) if (rowBytes[oa + k] !== rowBytes[ob + k]) return false;
      return true;
    };

    while (i < pixelCount) {
      let run = 1;
      while (i + run < pixelCount && run < 128 && eq(i, i + run)) run++;
      if (run >= 2) {
        out[o++] = (run - 1) & 0xff;
        const off = i * bppBytes;
        for (let k = 0; k < bppBytes; k++) out[o++] = rowBytes[off + k];
        i += run;
      } else {
        const start = i;
        let lit = 1;
        while (i + lit < pixelCount && lit < 128) {
          if (i + lit + 1 < pixelCount && eq(i + lit, i + lit + 1)) break;
          lit++;
        }
        out[o++] = (257 - lit) & 0xff;
        const byteStart = start * bppBytes;
        const byteLen = lit * bppBytes;
        out.set(rowBytes.subarray(byteStart, byteStart + byteLen), o);
        o += byteLen;
        i += lit;
      }
    }
    return out.subarray(0, o);
  }

  function rowsEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  function buildPwgPageHeader(cv, jobOpts, totalPages) {
    const hdr = new Uint8Array(1796);
    const dv = new DataView(hdr.buffer);
    const putStr = (off, s, maxLen) => {
      const b = asciiBytes(String(s || '').slice(0, maxLen - 1));
      hdr.set(b, off);
    };
    const isMono = jobOpts.cm === 1;
    const bpp = isMono ? 8 : 24;
    const bytesPerLine = cv.width * (isMono ? 1 : 3);
    const pageWpt = Math.round(jobOpts.paperMmW * 72 / 25.4);
    const pageHpt = Math.round(jobOpts.paperMmH * 72 / 25.4);

    putStr(0, 'PwgRaster', 64);
    putStr(128, jobOpts.pwgMediaType || 'stationery', 64);
    dv.setUint32(276, jobOpts.dpi, false); // HWResolution X
    dv.setUint32(280, jobOpts.dpi, false); // HWResolution Y
    dv.setUint32(352, pageWpt, false);     // PageSize X (points)
    dv.setUint32(356, pageHpt, false);     // PageSize Y (points)
    dv.setUint32(372, cv.width, false);    // cupsWidth
    dv.setUint32(376, cv.height, false);   // cupsHeight
    dv.setUint32(384, 8, false);           // cupsBitsPerColor
    dv.setUint32(388, bpp, false);         // cupsBitsPerPixel
    dv.setUint32(392, bytesPerLine, false);// cupsBytesPerLine
    dv.setUint32(396, 0, false);           // cupsColorOrder = chunky
    dv.setUint32(400, isMono ? 18 : 19, false); // 18=SGray, 19=sRGB
    dv.setUint32(408, isMono ? 1 : 3, false);   // cupsNumColors
    dv.setUint32(420, totalPages, false);  // TotalPageCount
    dv.setInt32(424, 1, false);            // CrossFeedTransform
    dv.setInt32(428, 1, false);            // FeedTransform
    dv.setUint32(440, cv.width, false);    // ImageBoxRight
    dv.setUint32(444, cv.height, false);   // ImageBoxBottom
    dv.setUint32(448, 0x00ffffff, false);  // AlternatePrimary (white)
    dv.setUint32(452, jobOpts.ippQ || 4, false); // PrintQuality
    putStr(512, jobOpts.pwgMedia || 'iso_a4_210x297mm', 64);
    return hdr;
  }

  function buildUrfPageHeader(cv, jobOpts) {
    const hdr = new Uint8Array(32);
    const dv = new DataView(hdr.buffer);
    const isMono = jobOpts.cm === 1;
    hdr[0] = isMono ? 8 : 24;              // bpp
    hdr[1] = isMono ? 0 : 1;               // 0=gray, 1=sRGB
    hdr[2] = 0;                            // duplex none
    hdr[3] = jobOpts.ippQ || 4;            // quality
    dv.setUint32(12, cv.width, false);
    dv.setUint32(16, cv.height, false);
    dv.setUint32(20, jobOpts.dpi, false);
    return hdr;
  }

  function buildRasterDocument(canvases, jobOpts, format) {
    const isUrf = format === 'image/urf';
    const isMono = jobOpts.cm === 1;
    const bppBytes = isMono ? 1 : 3;
    const totalPages = canvases.length;
    const parts = [
      isUrf ? concatBytes([asciiBytes('UNIRAST\0'), u32be(totalPages)]) : asciiBytes('RaS2')
    ];

    for (let p = 0; p < totalPages; p++) {
      const cv = canvases[p];
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      const raw = ctx.getImageData(0, 0, cv.width, cv.height).data;
      const rgba = applyToneToRgba(raw, jobOpts.brightness, jobOpts.contrast, isMono);
      const w = cv.width, h = cv.height;

      parts.push(isUrf ? buildUrfPageHeader(cv, jobOpts) : buildPwgPageHeader(cv, jobOpts, totalPages));

      let prevEncoded = null;
      let repeatCount = 0;
      const rowBuf = new Uint8Array(w * bppBytes);

      const flushPrev = () => {
        if (!prevEncoded) return;
        parts.push(new Uint8Array([repeatCount & 0xff]), prevEncoded);
        prevEncoded = null;
        repeatCount = 0;
      };

      for (let y = 0; y < h; y++) {
        const ro = y * w * 4;
        if (isMono) {
          for (let x = 0; x < w; x++) rowBuf[x] = rgba[ro + x * 4];
        } else {
          for (let x = 0; x < w; x++) {
            const si = ro + x * 4, di = x * 3;
            rowBuf[di] = rgba[si];
            rowBuf[di + 1] = rgba[si + 1];
            rowBuf[di + 2] = rgba[si + 2];
          }
        }
        const enc = encodePwgPackBitsRow(rowBuf, bppBytes, w);
        if (prevEncoded && repeatCount < 255 && rowsEqual(prevEncoded, enc)) {
          repeatCount++;
        } else {
          flushPrev();
          prevEncoded = enc.slice();
          repeatCount = 0;
        }
      }
      flushPrev();
    }
    return concatBytes(parts);
  }

  // ---- IPP 2.0 Message Builders & Parsers (for IPP-over-USB) ----
  function ippAttr(tag, name, valueBytes) {
    const nb = utf8Bytes(name);
    return concatBytes([
      new Uint8Array([tag]),
      u16be(nb.length),
      nb,
      u16be(valueBytes.length),
      valueBytes
    ]);
  }

  function buildIppGetAttributesRequest(reqId) {
    return concatBytes([
      new Uint8Array([0x02, 0x00]), // IPP 2.0
      u16be(0x000b),                // Get-Printer-Attributes
      u32be(reqId || 1),
      new Uint8Array([0x01]),       // operation-attributes-tag
      ippAttr(0x47, 'attributes-charset', asciiBytes('utf-8')),
      ippAttr(0x48, 'attributes-natural-language', asciiBytes('en')),
      ippAttr(0x45, 'printer-uri', asciiBytes('ipp://localhost/ipp/print')),
      ippAttr(0x44, 'requested-attributes', asciiBytes('document-format-supported')),
      ippAttr(0x44, '', asciiBytes('printer-name')),
      ippAttr(0x44, '', asciiBytes('color-supported')),
      new Uint8Array([0x03])        // end-of-attributes-tag
    ]);
  }

  function buildIppPrintJobRequest(reqId, docFormat, jobOpts) {
    const attrs = [
      new Uint8Array([0x02, 0x00]), // IPP 2.0
      u16be(0x0002),                // Print-Job
      u32be(reqId || 2),
      new Uint8Array([0x01]),       // operation-attributes-tag
      ippAttr(0x47, 'attributes-charset', asciiBytes('utf-8')),
      ippAttr(0x48, 'attributes-natural-language', asciiBytes('en')),
      ippAttr(0x45, 'printer-uri', asciiBytes('ipp://localhost/ipp/print')),
      ippAttr(0x42, 'requesting-user-name', asciiBytes('PocketDocs')),
      ippAttr(0x42, 'job-name', asciiBytes('PocketDocs Print Job')),
      ippAttr(0x49, 'document-format', asciiBytes(docFormat)),
      new Uint8Array([0x02]),       // job-attributes-tag
      ippAttr(0x21, 'copies', u32be(jobOpts.copies || 1)),
      ippAttr(0x44, 'media', asciiBytes(jobOpts.pwgMedia || 'iso_a4_210x297mm')),
      ippAttr(0x44, 'print-color-mode', asciiBytes(jobOpts.cm === 1 ? 'monochrome' : 'color')),
      ippAttr(0x23, 'print-quality', u32be(jobOpts.ippQ || 4)),
      new Uint8Array([0x03])        // end-of-attributes-tag
    ];
    return concatBytes(attrs);
  }

  function parseIppFormats(bodyBytes) {
    const formats = [];
    if (!bodyBytes || bodyBytes.length < 9) return formats;
    let i = 8; // skip version(2), status(2), reqId(4)
    let curName = '';
    while (i < bodyBytes.length) {
      const tag = bodyBytes[i++];
      if (tag === 0x03) break; // end-of-attributes
      if (tag <= 0x0f) { curName = ''; continue; } // delimiter tag
      if (i + 2 > bodyBytes.length) break;
      const nLen = (bodyBytes[i] << 8) | bodyBytes[i + 1]; i += 2;
      if (i + nLen + 2 > bodyBytes.length) break;
      if (nLen > 0) curName = bytesToAscii(bodyBytes.subarray(i, i + nLen));
      i += nLen;
      const vLen = (bodyBytes[i] << 8) | bodyBytes[i + 1]; i += 2;
      if (i + vLen > bodyBytes.length) break;
      const val = bytesToAscii(bodyBytes.subarray(i, i + vLen));
      i += vLen;
      if (curName === 'document-format-supported' && val) formats.push(val.toLowerCase());
    }
    return formats;
  }

  function parseIppStatusCode(bodyBytes) {
    if (!bodyBytes || bodyBytes.length < 4) return -1;
    return (bodyBytes[2] << 8) | bodyBytes[3];
  }

  function findHeaderEnd(buf) {
    for (let i = 0; i + 3 < buf.length; i++) {
      if (buf[i] === 13 && buf[i + 1] === 10 && buf[i + 2] === 13 && buf[i + 3] === 10) return i;
    }
    return -1;
  }

  function decodeChunkedBody(raw) {
    const out = [];
    let i = 0;
    while (i < raw.length) {
      let crlf = -1;
      for (let j = i; j + 1 < raw.length; j++) {
        if (raw[j] === 13 && raw[j + 1] === 10) { crlf = j; break; }
      }
      if (crlf === -1) break;
      const sizeStr = bytesToAscii(raw.subarray(i, crlf)).split(';')[0].trim();
      const size = parseInt(sizeStr, 16);
      if (!Number.isFinite(size) || size <= 0) break;
      i = crlf + 2;
      if (i + size > raw.length) {
        out.push(raw.subarray(i));
        break;
      }
      out.push(raw.subarray(i, i + size));
      i += size + 2;
    }
    return concatBytes(out);
  }

  async function ippUsbExchange(path, ippHeaderBytes, docPayloadBytes, onWriteProgress) {
    const totalLen = ippHeaderBytes.length + (docPayloadBytes ? docPayloadBytes.length : 0);
    const httpHead = asciiBytes(
      `POST ${path} HTTP/1.1\r\n` +
      `Host: localhost\r\n` +
      `Content-Type: application/ipp\r\n` +
      `Content-Length: ${totalLen}\r\n` +
      `Expect:\r\n` +
      `Connection: close\r\n\r\n`
    );

    await transportWrite(concatBytes([httpHead, ippHeaderBytes]));
    if (docPayloadBytes && docPayloadBytes.length) {
      const STEP = 32768;
      for (let off = 0; off < docPayloadBytes.length; off += STEP) {
        if (usbState.cancelRequested) break;
        const slice = docPayloadBytes.subarray(off, Math.min(docPayloadBytes.length, off + STEP));
        await transportWrite(slice);
        if (onWriteProgress) {
          onWriteProgress(Math.min(1, (off + slice.length) / docPayloadBytes.length));
        }
        if ((off & 131071) === 0) await new Promise(r => setTimeout(r, 0));
      }
    }

    // Read HTTP response from bulk IN
    const chunks = [];
    let totalRead = 0;
    let hdrEnd = -1;
    let contentLen = -1;
    let isChunked = false;
    let httpStatus = 200;
    const deadline = Date.now() + 8000;

    while (Date.now() < deadline) {
      const part = await transportRead(16384, 1800);
      if (!part || !part.length) {
        if (totalRead > 0) break;
        continue;
      }
      chunks.push(part);
      totalRead += part.length;
      const merged = concatBytes(chunks);

      if (hdrEnd === -1) {
        hdrEnd = findHeaderEnd(merged);
        if (hdrEnd !== -1) {
          const hTxt = bytesToAscii(merged.subarray(0, hdrEnd));
          const stM = hTxt.match(/^HTTP\/\d\.\d\s+(\d+)/i);
          if (stM) httpStatus = parseInt(stM[1], 10);
          const clM = hTxt.match(/Content-Length:\s*(\d+)/i);
          if (clM) contentLen = parseInt(clM[1], 10);
          if (/Transfer-Encoding:\s*chunked/i.test(hTxt)) isChunked = true;
        }
      }

      if (hdrEnd !== -1) {
        const bodyLen = merged.length - (hdrEnd + 4);
        if (contentLen >= 0 && bodyLen >= contentLen) break;
        if (isChunked && bytesToAscii(merged.subarray(hdrEnd + 4)).includes('0\r\n\r\n')) break;
      }
    }

    const full = concatBytes(chunks);
    if (hdrEnd === -1) return { httpStatus: 0, body: new Uint8Array(0) };
    let body = full.subarray(hdrEnd + 4);
    if (isChunked) body = decodeChunkedBody(body);
    else if (contentLen >= 0 && body.length > contentLen) body = body.subarray(0, contentLen);
    return { httpStatus, body };
  }

  // ---- TIFF PackBits + Floyd-Steinberg Dither (for PCL 3/5c/5e & ESC/POS) ----
  function encodeTiffPackBits(row) {
    // TIFF PackBits: 0..127 => (n+1) literal bytes; 129..255 => repeat next byte (257-n) times
    const out = new Uint8Array(row.length + Math.ceil(row.length / 128) + 4);
    let o = 0, i = 0;
    while (i < row.length) {
      let run = 1;
      while (i + run < row.length && run < 128 && row[i + run] === row[i]) run++;
      if (run >= 3) {
        out[o++] = (257 - run) & 0xff;
        out[o++] = row[i];
        i += run;
      } else {
        const start = i;
        let lit = 1;
        while (i + lit < row.length && lit < 128) {
          if (i + lit + 2 < row.length && row[i + lit] === row[i + lit + 1] && row[i + lit] === row[i + lit + 2]) break;
          lit++;
        }
        out[o++] = (lit - 1) & 0xff;
        out.set(row.subarray(start, start + lit), o);
        o += lit;
        i += lit;
      }
    }
    return out.subarray(0, o);
  }

  function ditherPlaneTo1Bit(channelFloat, w, h) {
    // channelFloat: 0 = white/no ink, 255 = full ink (black or C/M/Y)
    const rowBytes = Math.ceil(w / 8);
    const bits = new Uint8Array(rowBytes * h);
    for (let y = 0; y < h; y++) {
      const ro = y * w;
      const bo = y * rowBytes;
      for (let x = 0; x < w; x++) {
        const idx = ro + x;
        const oldVal = channelFloat[idx];
        const newVal = oldVal >= 128 ? 255 : 0;
        if (newVal === 255) {
          bits[bo + (x >>> 3)] |= (0x80 >>> (x & 7));
        }
        const err = oldVal - newVal;
        if (x + 1 < w) channelFloat[idx + 1] += err * 7 / 16;
        if (y + 1 < h) {
          if (x > 0) channelFloat[idx + w - 1] += err * 3 / 16;
          channelFloat[idx + w] += err * 5 / 16;
          if (x + 1 < w) channelFloat[idx + w + 1] += err * 1 / 16;
        }
      }
    }
    return { bits, rowBytes };
  }

  // ---- Universal PCL 3 / 5c / 5e Sender ----
  async function sendPclJob(canvases, jobOpts, onProgress) {
    const isMono = jobOpts.cm === 1;
    const dpi = 300;
    const pclSize = (PAPER_SIZES[jobOpts.paperKey] && PAPER_SIZES[jobOpts.paperKey].pcl) || 26;
    const totalPages = canvases.length * jobOpts.copies;

    onProgress(6, 'Initializing PCL print job…');
    await transportWrite(asciiBytes(
      `\x1b%-12345X@PJL\r\n@PJL JOB NAME="PocketDocs"\r\n@PJL ENTER LANGUAGE=PCL\r\n` +
      `\x1bE\x1b&l${pclSize}A\x1b&l0O\x1b&l0E\x1b*t${dpi}R`
    ));

    let sentPages = 0;
    for (let c = 0; c < jobOpts.copies; c++) {
      for (let pIdx = 0; pIdx < canvases.length; pIdx++) {
        if (usbState.cancelRequested) break;
        sentPages++;
        const cv = canvases[pIdx];
        const w = cv.width, h = cv.height;
        const ctx = cv.getContext('2d', { willReadFrequently: true });
        const rgba = applyToneToRgba(ctx.getImageData(0, 0, w, h).data, jobOpts.brightness, jobOpts.contrast, isMono);

        onProgress(8 + Math.round(((sentPages - 1) / totalPages) * 85), `Dithering page ${sentPages} of ${totalPages}…`);
        await new Promise(r => setTimeout(r, 0));

        if (isMono) {
          const kPlane = new Float32Array(w * h);
          for (let i = 0, j = 0; i < rgba.length; i += 4, j++) {
            kPlane[j] = 255 - rgba[i]; // ink density
          }
          const { bits, rowBytes } = ditherPlaneTo1Bit(kPlane, w, h);
          await transportWrite(asciiBytes(`\x1b*p0x0Y\x1b*r${w}S\x1b*r1A\x1b*b2M`));

          let batch = [];
          let batchBytes = 0;
          for (let y = 0; y < h; y++) {
            if (usbState.cancelRequested) break;
            const row = bits.subarray(y * rowBytes, (y + 1) * rowBytes);
            const enc = encodeTiffPackBits(row);
            const cmd = concatBytes([asciiBytes(`\x1b*b${enc.length}W`), enc]);
            batch.push(cmd);
            batchBytes += cmd.length;
            if (batchBytes >= 32768 || y === h - 1) {
              await transportWrite(concatBytes(batch));
              batch = []; batchBytes = 0;
            }
            if ((y & 127) === 0 || y === h - 1) {
              const frac = (y + 1) / h;
              onProgress(8 + Math.round(((sentPages - 1 + frac) / totalPages) * 88), `Printing PCL page ${sentPages}/${totalPages} (${Math.round(frac * 100)}%)…`);
              await new Promise(r => setTimeout(r, 0));
            }
          }
          await transportWrite(asciiBytes('\x1b*rC\x0c'));
        } else {
          // 3-plane CMY PCL 3 / 5c
          const cPlane = new Float32Array(w * h);
          const mPlane = new Float32Array(w * h);
          const yPlane = new Float32Array(w * h);
          for (let i = 0, j = 0; i < rgba.length; i += 4, j++) {
            cPlane[j] = 255 - rgba[i];
            mPlane[j] = 255 - rgba[i + 1];
            yPlane[j] = 255 - rgba[i + 2];
          }
          const cD = ditherPlaneTo1Bit(cPlane, w, h);
          const mD = ditherPlaneTo1Bit(mPlane, w, h);
          const yD = ditherPlaneTo1Bit(yPlane, w, h);
          const rowBytes = cD.rowBytes;

          await transportWrite(asciiBytes(`\x1b*r-3U\x1b*p0x0Y\x1b*r${w}S\x1b*r1A\x1b*b2M`));

          let batch = [];
          let batchBytes = 0;
          for (let y = 0; y < h; y++) {
            if (usbState.cancelRequested) break;
            const off = y * rowBytes;
            const ec = encodeTiffPackBits(cD.bits.subarray(off, off + rowBytes));
            const em = encodeTiffPackBits(mD.bits.subarray(off, off + rowBytes));
            const ey = encodeTiffPackBits(yD.bits.subarray(off, off + rowBytes));
            const pkt = concatBytes([
              asciiBytes(`\x1b*b${ec.length}V`), ec,
              asciiBytes(`\x1b*b${em.length}V`), em,
              asciiBytes(`\x1b*b${ey.length}W`), ey
            ]);
            batch.push(pkt);
            batchBytes += pkt.length;
            if (batchBytes >= 32768 || y === h - 1) {
              await transportWrite(concatBytes(batch));
              batch = []; batchBytes = 0;
            }
            if ((y & 127) === 0 || y === h - 1) {
              const frac = (y + 1) / h;
              onProgress(8 + Math.round(((sentPages - 1 + frac) / totalPages) * 88), `Printing Color PCL page ${sentPages}/${totalPages} (${Math.round(frac * 100)}%)…`);
              await new Promise(r => setTimeout(r, 0));
            }
          }
          await transportWrite(asciiBytes('\x1b*rC\x0c'));
        }
      }
      if (usbState.cancelRequested) break;
    }

    onProgress(98, 'Finishing PCL job…');
    await transportWrite(asciiBytes('\x1bE\x1b%-12345X@PJL EOJ\r\n\x1b%-12345X'));
  }

  // ---- ESC/POS Thermal Receipt & Label Printer Sender (58mm / 80mm) ----
  async function sendEscPosJob(canvases, jobOpts, onProgress) {
    const paperDef = PAPER_SIZES[jobOpts.paperKey] || PAPER_SIZES['80mm'];
    const targetDots = paperDef.thermalDots || (jobOpts.paperKey === '58mm' ? 384 : 576);
    const totalPages = canvases.length * jobOpts.copies;
    let sentPages = 0;

    for (let c = 0; c < jobOpts.copies; c++) {
      for (let pIdx = 0; pIdx < canvases.length; pIdx++) {
        if (usbState.cancelRequested) break;
        sentPages++;
        const src = canvases[pIdx];
        const scale = targetDots / Math.max(1, src.width);
        const w = targetDots;
        const h = Math.max(1, Math.round(src.height * scale));
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(src, 0, 0, w, h);

        const rgba = applyToneToRgba(ctx.getImageData(0, 0, w, h).data, jobOpts.brightness, jobOpts.contrast, true);
        // Trim trailing pure-white lines so receipts don't waste paper
        let lastInkY = h - 1;
        while (lastInkY > 16) {
          let rowHasInk = false;
          const ro = lastInkY * w * 4;
          for (let x = 0; x < w; x++) {
            if (rgba[ro + x * 4] < 245) { rowHasInk = true; break; }
          }
          if (rowHasInk) break;
          lastInkY--;
        }
        const trimH = Math.min(h, lastInkY + 12);

        const kPlane = new Float32Array(w * trimH);
        for (let y = 0; y < trimH; y++) {
          for (let x = 0; x < w; x++) {
            kPlane[y * w + x] = 255 - rgba[(y * w + x) * 4];
          }
        }
        const { bits, rowBytes } = ditherPlaneTo1Bit(kPlane, w, trimH);

        await transportWrite(new Uint8Array([0x1b, 0x40])); // ESC @ init
        const SLICE_H = 200;
        for (let y = 0; y < trimH; y += SLICE_H) {
          if (usbState.cancelRequested) break;
          const sh = Math.min(SLICE_H, trimH - y);
          const header = new Uint8Array([
            0x1d, 0x76, 0x30, 0x00,
            rowBytes & 0xff, (rowBytes >>> 8) & 0xff,
            sh & 0xff, (sh >>> 8) & 0xff
          ]);
          const sliceBits = bits.subarray(y * rowBytes, (y + sh) * rowBytes);
          await transportWrite(concatBytes([header, sliceBits]));
          const frac = (y + sh) / trimH;
          onProgress(10 + Math.round(((sentPages - 1 + frac) / totalPages) * 85), `Printing receipt ${sentPages}/${totalPages} (${Math.round(frac * 100)}%)…`);
          await new Promise(r => setTimeout(r, 0));
        }
        // Feed & partial cut
        await transportWrite(new Uint8Array([0x1b, 0x64, 0x04, 0x1d, 0x56, 0x42, 0x03]));
      }
      if (usbState.cancelRequested) break;
    }
  }

  // ---- Epson ESC/P-R Packet Builders (Preserved 100% for Epson EcoTank/Inkjet) ----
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

    const exitPacketMode = concatBytes([
      new Uint8Array([0x00, 0x00, 0x00, 0x1b, 0x01]),
      asciiBytes('@EJL 1284.4\n@EJL     \n')
    ]);
    const initPrinter = new Uint8Array([0x1b, 0x40]);

    const enterRemote1 = concatBytes([new Uint8Array([0x1b, 0x28, 0x52, 0x08, 0x00, 0x00]), asciiBytes('REMOTE1')]);
    const exitRemote1 = new Uint8Array([0x1b, 0x00, 0x00, 0x00]);
    const remoteBlock = concatBytes([
      enterRemote1,
      remote1Cmd('TI', tiData),
      remote1Cmd('JS', new Uint8Array([0, 0, 0])),
      remote1Cmd('JH', jhData),
      remote1Cmd('HD', new Uint8Array([0x03, 0x04])),
      remote1Cmd('PP', new Uint8Array([0x01, 0x00])),
      exitRemote1
    ]);

    const enterEscpr = concatBytes([new Uint8Array([0x1b, 0x28, 0x52, 0x06, 0x00, 0x00]), asciiBytes('ESCPR')]);

    const setqData = new Uint8Array([
      opts.mtid & 0xff,
      opts.mqid & 0xff,
      opts.cm & 0xff,
      clampSignedByte(opts.brightness, -50, 50),
      clampSignedByte(opts.contrast, -50, 50),
      clampSignedByte(0, -50, 50),
      0x00,
      0x00, 0x00
    ]);
    const setq = escprCmd('q', 'setq', setqData);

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

  function encodeRleRgb(rgb, width) {
    const out = new Uint8Array(rgb.length + Math.ceil(width / 128) + 16);
    let o = 0;
    let i = 0;
    while (i < width) {
      const p = i * 3;
      const r = rgb[p], g = rgb[p + 1], b = rgb[p + 2];
      let run = 1;
      while (i + run < width && run < 128) {
        const q = (i + run) * 3;
        if (rgb[q] === r && rgb[q + 1] === g && rgb[q + 2] === b) run++;
        else break;
      }
      if (run >= 2) {
        out[o++] = (257 - run) & 0xff;
        out[o++] = r; out[o++] = g; out[o++] = b;
        i += run;
      } else {
        const litStart = i;
        let lit = 1;
        while (i + lit < width && lit < 128) {
          const cur = (i + lit) * 3;
          if (i + lit + 1 < width) {
            const nxt = cur + 3;
            if (rgb[cur] === rgb[nxt] && rgb[cur + 1] === rgb[nxt + 1] && rgb[cur + 2] === rgb[nxt + 2]) break;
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

    const totalDataLen = 7 + payload.length;
    const pkt = new Uint8Array(10 + totalDataLen);
    pkt[0] = 0x1b; pkt[1] = 0x64;
    pkt[2] = totalDataLen & 0xff;
    pkt[3] = (totalDataLen >>> 8) & 0xff;
    pkt[4] = (totalDataLen >>> 16) & 0xff;
    pkt[5] = (totalDataLen >>> 24) & 0xff;
    pkt[6] = 0x64; pkt[7] = 0x73; pkt[8] = 0x6e; pkt[9] = 0x64;
    pkt[10] = 0; pkt[11] = 0;
    pkt[12] = (y >>> 8) & 0xff; pkt[13] = y & 0xff;
    pkt[14] = cmode;
    pkt[15] = (payload.length >>> 8) & 0xff; pkt[16] = payload.length & 0xff;
    pkt.set(payload, 17);
    return pkt;
  }

  async function sendEscprJob(canvases, jobOpts, onProgress) {
    const totalPages = canvases.length * jobOpts.copies;
    let jobStarted = false;
    try {
      onProgress(5, 'Initializing Epson ESC/P-R job…');
      await transportWrite(buildJobStartPackets(jobOpts));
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
          const w = cv.width, h = cv.height;

          await transportWrite(buildStartPagePackets(sentPages));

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
                rgbRow[di] = lum; rgbRow[di + 1] = lum; rgbRow[di + 2] = lum;
              }
            } else {
              for (let x = 0; x < w; x++) {
                const si = rowOff + x * 4;
                const di = x * 3;
                rgbRow[di] = imgData[si]; rgbRow[di + 1] = imgData[si + 1]; rgbRow[di + 2] = imgData[si + 2];
              }
            }

            const pkt = buildDsndPacket(y, rgbRow, w);
            batch.push(pkt);
            batchBytes += pkt.length;

            if (batchBytes >= BATCH_LIMIT || y === h - 1) {
              await transportWrite(concatBytes(batch));
              batch = []; batchBytes = 0;
            }

            if ((y & 63) === 0 || y === h - 1) {
              const pageFrac = (y + 1) / h;
              const overall = 5 + Math.round(((sentPages - 1 + pageFrac) / totalPages) * 90);
              onProgress(overall, 'Printing page ' + sentPages + ' of ' + totalPages + ' (' + Math.round(pageFrac * 100) + '%)…');
              await new Promise(r => setTimeout(r, 0));
            }
          }

          const rem = usbState.cancelRequested ? 0 : (totalPages - sentPages);
          await transportWrite(buildEndPagePacket(rem));
        }
        if (usbState.cancelRequested) break;
      }

      onProgress(98, usbState.cancelRequested ? 'Cancelling job…' : 'Finishing print job…');
      await transportWrite(buildJobEndPackets());
    } catch (err) {
      if (jobStarted) {
        try { await transportWrite(buildJobEndPackets()); } catch (e2) {}
      }
      throw err;
    }
  }

  // ---- IPP-over-USB Sender ----
  async function sendIppUsbJob(canvases, jobOpts, onProgress) {
    onProgress(8, 'Querying printer capabilities via IPP-over-USB…');
    let supportedFormats = [];
    try {
      const attrReq = buildIppGetAttributesRequest(1);
      const attrRes = await ippUsbExchange('/ipp/print', attrReq, null);
      if (attrRes && attrRes.body && attrRes.body.length) {
        supportedFormats = parseIppFormats(attrRes.body);
      }
    } catch (e) {}

    let chosenFmt = 'image/pwg-raster';
    if (supportedFormats.includes('application/pdf')) chosenFmt = 'application/pdf';
    else if (supportedFormats.includes('image/pwg-raster')) chosenFmt = 'image/pwg-raster';
    else if (supportedFormats.includes('image/urf')) chosenFmt = 'image/urf';
    else if (supportedFormats.includes('image/jpeg')) chosenFmt = 'image/jpeg';

    if (chosenFmt === 'image/jpeg') {
      const total = canvases.length;
      for (let i = 0; i < total; i++) {
        if (usbState.cancelRequested) break;
        onProgress(12 + Math.round((i / total) * 80), `Sending JPEG page ${i + 1} of ${total} via IPP-over-USB…`);
        const jpg = await canvasToJpegBytes(canvases[i], 0.92, jobOpts.brightness, jobOpts.contrast, jobOpts.cm === 1);
        const ippHdr = buildIppPrintJobRequest(2 + i, 'image/jpeg', jobOpts);
        const res = await ippUsbExchange('/ipp/print', ippHdr, jpg, frac => {
          onProgress(12 + Math.round(((i + frac) / total) * 82), `Sending JPEG page ${i + 1}/${total} (${Math.round(frac * 100)}%)…`);
        });
        const code = parseIppStatusCode(res.body);
        if (res.httpStatus >= 400 || (code >= 0x0400)) {
          throw new Error('Printer rejected IPP JPEG job (HTTP ' + res.httpStatus + ', IPP 0x' + code.toString(16) + ').');
        }
      }
      return;
    }

    onProgress(15, `Preparing ${chosenFmt} for IPP-over-USB…`);
    let payload;
    if (chosenFmt === 'application/pdf') {
      payload = await buildPdfFromCanvases(canvases, jobOpts);
    } else {
      payload = buildRasterDocument(canvases, jobOpts, chosenFmt);
    }

    onProgress(24, `Sending ${chosenFmt} (${Math.max(1, Math.round(payload.length / 1024))} KB) to printer…`);
    const ippHdr = buildIppPrintJobRequest(2, chosenFmt, jobOpts);
    const res = await ippUsbExchange('/ipp/print', ippHdr, payload, frac => {
      onProgress(24 + Math.round(frac * 72), `Sending to printer via IPP-over-USB (${Math.round(frac * 100)}%)…`);
    });
    const code = parseIppStatusCode(res.body);
    if (res.httpStatus >= 400 || (code >= 0x0400)) {
      throw new Error('Printer rejected IPP job (HTTP ' + res.httpStatus + ', IPP 0x' + code.toString(16) + '). Try selecting PCL or PCLm under Protocol.');
    }
  }

  // ---- Unified USB Transport (Native Android Capacitor Plugin + WebUSB) ----
  const usbState = {
    device: null,      // normalized descriptor { transport, raw, deviceId, vendorId, productId, manufacturerName, productName, hasIppUsb, deviceId1284, interfaces }
    ifaceNum: -1,
    outEp: -1,
    inEp: -1,
    printing: false,
    cancelRequested: false,
    listeners: new Set()
  };

  let cachedCapPlugin = null;

  function isCapacitorRuntime() {
    try {
      const cap = window.Capacitor;
      if (!cap) return false;
      if (typeof cap.isNativePlatform === 'function') return !!cap.isNativePlatform();
      if (cap.isNative === true) return true;
      if (typeof cap.getPlatform === 'function') return cap.getPlatform() !== 'web';
      return !!(cap.PluginHeaders || cap.nativePromise || cap.registerPlugin);
    } catch (e) {
      return false;
    }
  }

  function hasNativeUsbHeader(cap) {
    try {
      if (typeof cap.isPluginAvailable === 'function' && cap.isPluginAvailable('PocketUsbPrinter')) {
        return true;
      }
      if (Array.isArray(cap.PluginHeaders)) {
        return cap.PluginHeaders.some(h => h && h.name === 'PocketUsbPrinter');
      }
    } catch (e) {}
    return false;
  }

  function getCapacitorUsbPlugin() {
    if (cachedCapPlugin) return cachedCapPlugin;
    try {
      const cap = window.Capacitor;
      if (!cap) return null;

      // 1. Already populated on Capacitor.Plugins
      if (cap.Plugins && cap.Plugins.PocketUsbPrinter) {
        cachedCapPlugin = cap.Plugins.PocketUsbPrinter;
        return cachedCapPlugin;
      }

      // 2. Capacitor 6 native-bridge: resolve via registerPlugin() or nativePromise() when compiled into APK
      if (hasNativeUsbHeader(cap)) {
        if (typeof cap.registerPlugin === 'function') {
          const proxy = cap.registerPlugin('PocketUsbPrinter');
          if (proxy) {
            cachedCapPlugin = proxy;
            return cachedCapPlugin;
          }
        }
        if (typeof cap.nativePromise === 'function') {
          cachedCapPlugin = {
            listDevices: opts => cap.nativePromise('PocketUsbPrinter', 'listDevices', opts || {}),
            requestPrinter: opts => cap.nativePromise('PocketUsbPrinter', 'requestPrinter', opts || {}),
            openDevice: opts => cap.nativePromise('PocketUsbPrinter', 'openDevice', opts || {}),
            writeData: opts => cap.nativePromise('PocketUsbPrinter', 'writeData', opts || {}),
            readData: opts => cap.nativePromise('PocketUsbPrinter', 'readData', opts || {}),
            closeDevice: opts => cap.nativePromise('PocketUsbPrinter', 'closeDevice', opts || {}),
            addListener: (eventName, cb) => {
              if (typeof cap.addListener === 'function') {
                return cap.addListener('PocketUsbPrinter', eventName, cb);
              }
              return Promise.resolve({ remove: () => {} });
            }
          };
          return cachedCapPlugin;
        }
      }
    } catch (e) {}
    return null;
  }

  function isWindowsRuntime() {
    try {
      if (isCapacitorRuntime()) return false;
      if (navigator.userAgentData && typeof navigator.userAgentData.platform === 'string') {
        return /^win/i.test(navigator.userAgentData.platform);
      }
      const plat = String(navigator.platform || '');
      const ua = String(navigator.userAgent || '');
      return /^win/i.test(plat) || /\bWindows NT\b/i.test(ua) || /\bWin64\b|\bWin32\b/i.test(ua);
    } catch (e) {
      return false;
    }
  }

  function getTransportMode() {
    if (isWindowsRuntime()) return 'none';
    if (getCapacitorUsbPlugin()) return 'capacitor';
    if (typeof navigator !== 'undefined' && !!navigator.usb && !!window.isSecureContext) return 'webusb';
    return 'none';
  }

  function isUsbSupported() {
    return getTransportMode() !== 'none';
  }

  function isWebUsbPrinterDevice(dev) {
    if (!dev) return false;
    if (PRINTER_VENDOR_FILTERS.some(f => f.vendorId && f.vendorId === dev.vendorId)) return true;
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

  function normalizeWebUsbDevice(dev, id1284) {
    const interfaces = [];
    let hasIppUsb = false;
    try {
      const cfgs = dev.configurations || [];
      const cfg = dev.configuration || cfgs[0];
      if (cfg && cfg.interfaces) {
        for (const iface of cfg.interfaces) {
          for (const alt of (iface.alternates || [])) {
            const out = (alt.endpoints || []).find(ep => ep.direction === 'out' && ep.type === 'bulk');
            const inp = (alt.endpoints || []).find(ep => ep.direction === 'in' && ep.type === 'bulk');
            if (alt.interfaceClass === USB_CLASS_PRINTER &&
                alt.interfaceSubclass === USB_SUBCLASS_PRINTER &&
                alt.interfaceProtocol === USB_PROTOCOL_IPP_USB &&
                out && inp) {
              hasIppUsb = true;
            }
            interfaces.push({
              interfaceNumber: iface.interfaceNumber,
              alternateSetting: alt.alternateSetting,
              interfaceClass: alt.interfaceClass,
              interfaceSubclass: alt.interfaceSubclass,
              interfaceProtocol: alt.interfaceProtocol,
              outEp: out ? out.endpointNumber : -1,
              inEp: inp ? inp.endpointNumber : -1
            });
          }
        }
      }
    } catch (e) {}
    return {
      transport: 'webusb',
      raw: dev,
      deviceId: (dev.vendorId || 0) + ':' + (dev.productId || 0) + ':' + (dev.serialNumber || ''),
      vendorId: dev.vendorId || 0,
      productId: dev.productId || 0,
      manufacturerName: dev.manufacturerName || '',
      productName: dev.productName || '',
      serialNumber: dev.serialNumber || '',
      hasIppUsb,
      deviceId1284: id1284 || '',
      interfaces
    };
  }

  function normalizeCapacitorDevice(d) {
    return {
      transport: 'capacitor',
      raw: d,
      deviceId: d.deviceId,
      vendorId: d.vendorId || 0,
      productId: d.productId || 0,
      manufacturerName: d.manufacturerName || '',
      productName: d.productName || '',
      serialNumber: d.serialNumber || '',
      hasIppUsb: !!d.hasIppUsb,
      deviceId1284: d.deviceId1284 || '',
      hasPermission: !!d.hasPermission,
      interfaces: Array.isArray(d.interfaces) ? d.interfaces : []
    };
  }

  function detectProtocol(dev) {
    if (!dev) return 'ipp-usb';
    const idStr = String(dev.deviceId1284 || '').toUpperCase();
    const label = (String(dev.manufacturerName || '') + ' ' + String(dev.productName || '')).toUpperCase();
    const cmdMatch = idStr.match(/(?:^|;)CMD:([^;]+)/);
    const cmd = cmdMatch ? cmdMatch[1] : idStr;

    // 1. Thermal POS receipt printers
    const isThermalModel = /\b(TM-T|TM-M|TM-U|RP\d|XP-|POS-?58|POS-?80|BIXOLON|RONGTA|XPRINTER|MUNBYN|TSP\d|STAR\s)/i.test(label) ||
      /\b(ESCPOS|THERMAL|STAR)\b/.test(cmd);
    if (THERMAL_VIDS.has(dev.vendorId) || isThermalModel) {
      return 'escpos';
    }

    // 2. Epson EcoTank / Inkjet ESC/P-R (preserve proven L3210/L3212 behavior)
    if (dev.vendorId === EPSON_VID && (cmd.includes('ESCPR') || !dev.hasIppUsb || /\b(L\d{4}|ET-\d|XP-\d|WF-\d|ECOTANK)/i.test(label))) {
      return 'escpr';
    }

    // 3. IPP-over-USB (modern HP, Canon, Brother, Xerox, Lexmark, Ricoh, Kyocera, Pantum, Epson)
    if (dev.hasIppUsb) {
      return 'ipp-usb';
    }

    // 4. IEEE 1284 CMD inspection for raw USB printers
    if (cmd) {
      if (/\bESCPR\d*\b/.test(cmd)) return 'escpr';
      if (/\bPDF\b/.test(cmd)) return 'pdf-raw';
      if (/\b(POSTSCRIPT|PS|BR-SCRIPT|KPDL)\b/.test(cmd)) return 'postscript';
      if (/\bPCLM\b/.test(cmd)) return 'pclm';
      if (/\b(PCL|PCL3|PCL3GUI|PCL5|PCL5E|PCL5C|PCL6|PCLXL|DESKJET|PJL)\b/.test(cmd)) return 'pcl';
    }

    // 5. Fallback by vendor
    if (dev.vendorId === EPSON_VID) return 'escpr';
    return 'pcl';
  }

  function resolveActiveProtocol(dev, prefProto) {
    if (prefProto && prefProto !== 'auto' && PROTOCOLS[prefProto]) return prefProto;
    return detectProtocol(dev);
  }

  function getDeviceLabel(dev) {
    if (!dev) return 'No USB printer';
    const mfg = (dev.manufacturerName || '').trim();
    const prod = (dev.productName || '').trim();
    if (prod && mfg && !prod.toLowerCase().includes(mfg.toLowerCase())) return mfg + ' ' + prod;
    if (prod) return prod;
    if (dev.deviceId1284) {
      const m = dev.deviceId1284.match(/(?:^|;)MDL:([^;]+)/i);
      if (m && m[1]) return m[1].trim();
    }
    if (dev.vendorId === EPSON_VID) return 'Epson USB Printer';
    return 'USB Printer (' + dev.vendorId.toString(16).toUpperCase().padStart(4, '0') + ':' + dev.productId.toString(16).toUpperCase().padStart(4, '0') + ')';
  }

  function notifyUsbListeners() {
    usbState.listeners.forEach(fn => {
      try { fn(usbState.device); } catch (e) {}
    });
  }

  async function probeWebUsb1284(rawDev) {
    let openedHere = false;
    try {
      if (!rawDev.opened) { await rawDev.open(); openedHere = true; }
      if (!rawDev.configuration) await rawDev.selectConfiguration(1);
      const ifaces = (rawDev.configuration && rawDev.configuration.interfaces) || [];
      let pIface = 0;
      for (const iface of ifaces) {
        if ((iface.alternates || []).some(a => a.interfaceClass === USB_CLASS_PRINTER)) {
          pIface = iface.interfaceNumber;
          break;
        }
      }
      const res = await rawDev.controlTransferIn({
        requestType: 'class',
        recipient: 'interface',
        request: 0x00,
        value: 0x0000,
        index: (pIface & 0xff) << 8
      }, 1024);
      if (res && res.status === 'ok' && res.data && res.data.byteLength > 2) {
        const bytes = new Uint8Array(res.data.buffer, res.data.byteOffset, res.data.byteLength);
        const declared = (bytes[0] << 8) | bytes[1];
        const len = Math.min(bytes.length - 2, Math.max(0, declared - 2)) || (bytes.length - 2);
        return bytesToAscii(bytes.subarray(2, 2 + len)).trim();
      }
    } catch (e) {
    } finally {
      if (openedHere) {
        try { await rawDev.close(); } catch (e) {}
      }
    }
    return '';
  }

  async function refreshConnectedUsb() {
    const mode = getTransportMode();
    if (mode === 'none') return null;

    if (mode === 'capacitor') {
      try {
        const plugin = getCapacitorUsbPlugin();
        const res = await plugin.listDevices();
        const list = (res && Array.isArray(res.devices)) ? res.devices : [];
        // Prefer already-permitted printer, or preserve currently selected printer if still attached
        let picked = null;
        if (usbState.device) {
          picked = list.find(d => d.deviceId === usbState.device.deviceId && d.hasPermission) || null;
        }
        if (!picked) {
          picked = list.find(d => d.hasPermission) || null;
        }
        const norm = picked ? normalizeCapacitorDevice(picked) : null;
        if (norm && usbState.device && usbState.device.deviceId === norm.deviceId && !norm.deviceId1284 && usbState.device.deviceId1284) {
          norm.deviceId1284 = usbState.device.deviceId1284;
        }
        const changed = (!norm !== !usbState.device) || (norm && usbState.device && norm.deviceId !== usbState.device.deviceId);
        if (changed) {
          usbState.device = norm;
          usbState.ifaceNum = -1; usbState.outEp = -1; usbState.inEp = -1;
          notifyUsbListeners();
        }
        return usbState.device;
      } catch (e) {
        return null;
      }
    }

    try {
      const devs = await navigator.usb.getDevices();
      const found = devs.find(isWebUsbPrinterDevice) || null;
      const curRaw = usbState.device && usbState.device.raw;
      if (found !== curRaw) {
        if (found) {
          const id1284 = await probeWebUsb1284(found);
          usbState.device = normalizeWebUsbDevice(found, id1284);
        } else {
          usbState.device = null;
        }
        usbState.ifaceNum = -1; usbState.outEp = -1; usbState.inEp = -1;
        notifyUsbListeners();
      }
      return usbState.device;
    } catch (e) {
      return null;
    }
  }

  async function connectUsbPrinter() {
    const mode = getTransportMode();
    if (mode === 'none') {
      if (isCapacitorRuntime()) {
        throw new Error('This APK build does not include the native USB printer plugin yet. Install the latest PocketDocs APK release.');
      }
      throw new Error('Direct USB requires the PocketDocs Android APK, or Chrome / Edge over HTTPS.');
    }

    if (mode === 'capacitor') {
      const plugin = getCapacitorUsbPlugin();
      const res = await plugin.requestPrinter();
      if (!res || !res.device) throw new Error('No USB printer selected.');
      usbState.device = normalizeCapacitorDevice(res.device);
      usbState.ifaceNum = -1; usbState.outEp = -1; usbState.inEp = -1;
      notifyUsbListeners();
      return usbState.device;
    }

    const dev = await navigator.usb.requestDevice({ filters: PRINTER_VENDOR_FILTERS });
    const id1284 = await probeWebUsb1284(dev);
    usbState.device = normalizeWebUsbDevice(dev, id1284);
    usbState.ifaceNum = -1; usbState.outEp = -1; usbState.inEp = -1;
    notifyUsbListeners();
    return usbState.device;
  }

  async function transportOpen(dev, preferIppUsb) {
    if (!dev) throw new Error('No USB printer connected.');
    if (dev.transport === 'capacitor') {
      const plugin = getCapacitorUsbPlugin();
      const info = await plugin.openDevice({ deviceId: dev.deviceId, preferIppUsb: !!preferIppUsb });
      if (info && info.deviceId1284 && !dev.deviceId1284) {
        dev.deviceId1284 = info.deviceId1284;
      }
      usbState.ifaceNum = info.ifaceNum;
      usbState.outEp = info.outEp;
      usbState.inEp = info.inEp;
      return info;
    }

    const raw = dev.raw;
    if (!raw.opened) await raw.open();
    if (!raw.configuration) await raw.selectConfiguration(1);

    let ifaceNum = -1, altSetting = 0, outEp = -1, inEp = -1;
    const ifaces = raw.configuration.interfaces || [];

    const pickFrom = (predicate, needIn) => {
      for (const iface of ifaces) {
        for (const alt of (iface.alternates || [])) {
          if (!predicate(alt)) continue;
          const out = (alt.endpoints || []).find(ep => ep.direction === 'out' && ep.type === 'bulk');
          const inp = (alt.endpoints || []).find(ep => ep.direction === 'in' && ep.type === 'bulk');
          if (out && (!needIn || inp)) {
            ifaceNum = iface.interfaceNumber;
            altSetting = alt.alternateSetting;
            outEp = out.endpointNumber;
            inEp = inp ? inp.endpointNumber : -1;
            return true;
          }
        }
      }
      return false;
    };

    if (preferIppUsb) {
      pickFrom(a => a.interfaceClass === USB_CLASS_PRINTER && a.interfaceSubclass === USB_SUBCLASS_PRINTER && a.interfaceProtocol === USB_PROTOCOL_IPP_USB, true);
    }
    if (outEp === -1) {
      pickFrom(a => a.interfaceClass === USB_CLASS_PRINTER && a.interfaceProtocol !== USB_PROTOCOL_IPP_USB, false);
    }
    if (outEp === -1) {
      pickFrom(a => a.interfaceClass === USB_CLASS_PRINTER, false);
    }
    if (outEp === -1) {
      pickFrom(() => true, false);
    }

    if (outEp === -1) {
      throw new Error('Could not find a printable USB bulk endpoint on this device.');
    }

    await raw.claimInterface(ifaceNum);
    if (altSetting !== 0) {
      try { await raw.selectAlternateInterface(ifaceNum, altSetting); } catch (e) {}
    }

    usbState.ifaceNum = ifaceNum;
    usbState.outEp = outEp;
    usbState.inEp = inEp;
    return { ifaceNum, outEp, inEp };
  }

  async function transportClose(dev) {
    if (!dev) return;
    if (dev.transport === 'capacitor') {
      try {
        const plugin = getCapacitorUsbPlugin();
        if (plugin) await plugin.closeDevice();
      } catch (e) {}
    } else if (dev.raw) {
      try {
        if (usbState.ifaceNum >= 0 && dev.raw.opened) {
          await dev.raw.releaseInterface(usbState.ifaceNum);
        }
      } catch (e) {}
      try {
        if (dev.raw.opened) await dev.raw.close();
      } catch (e) {}
    }
    usbState.ifaceNum = -1;
    usbState.outEp = -1;
    usbState.inEp = -1;
  }

  async function transportWrite(bytes) {
    const dev = usbState.device;
    if (!dev) throw new Error('USB printer disconnected.');
    if (!bytes || !bytes.length) return;

    if (dev.transport === 'capacitor') {
      const plugin = getCapacitorUsbPlugin();
      const CHUNK = 16384;
      for (let off = 0; off < bytes.length; off += CHUNK) {
        const slice = bytes.subarray(off, Math.min(bytes.length, off + CHUNK));
        await plugin.writeData({ data: bytesToBase64(slice), timeoutMs: 15000 });
      }
      return;
    }

    const CHUNK = 16384;
    for (let off = 0; off < bytes.length; off += CHUNK) {
      const slice = bytes.subarray(off, Math.min(bytes.length, off + CHUNK));
      const res = await dev.raw.transferOut(usbState.outEp, slice);
      if (res && res.status && res.status !== 'ok') {
        throw new Error('USB transfer error: ' + res.status);
      }
    }
  }

  async function transportRead(maxLength, timeoutMs) {
    const dev = usbState.device;
    if (!dev || usbState.inEp < 0) return new Uint8Array(0);

    if (dev.transport === 'capacitor') {
      const plugin = getCapacitorUsbPlugin();
      const res = await plugin.readData({ maxLength: maxLength || 16384, timeoutMs: timeoutMs || 2500 });
      if (!res || !res.data) return new Uint8Array(0);
      return base64ToBytes(res.data);
    }

    try {
      const res = await Promise.race([
        dev.raw.transferIn(usbState.inEp, maxLength || 16384),
        new Promise((_, rej) => setTimeout(() => rej(new Error('read_timeout')), timeoutMs || 2500))
      ]);
      if (res && res.status === 'ok' && res.data && res.data.byteLength > 0) {
        return new Uint8Array(res.data.buffer, res.data.byteOffset, res.data.byteLength);
      }
    } catch (e) {}
    return new Uint8Array(0);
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

    const paperIsPortrait = jobOpts.paperHeight >= jobOpts.paperWidth;
    const pageIsPortrait = pageH >= pageW;
    let rotate90 = false;
    if (jobOpts.orient === 'landscape') rotate90 = pageIsPortrait;
    else if (jobOpts.orient === 'portrait') rotate90 = !pageIsPortrait;
    else rotate90 = (paperIsPortrait !== pageIsPortrait);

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

    let scale = pxPerMm;
    let offX = -jobOpts.marginLeft;
    let offY = -jobOpts.marginTop;

    if (jobOpts.scale === 'fit') {
      scale = Math.min(targetW / pageW, targetH / pageH);
      offX = (targetW - pageW * scale) / 2;
      offY = (targetH - pageH * scale) / 2;
    } else if (rotate90) {
      const fitSc = Math.min(targetW / pageW, targetH / pageH);
      if (pageW * pxPerMm > targetW + 6 || pageH * pxPerMm > targetH + 6) scale = fitSc;
      offX = (targetW - pageW * scale) / 2;
      offY = (targetH - pageH * scale) / 2;
    } else if (pageW > jobOpts.paperMmW + 2 || pageH > jobOpts.paperMmH + 2) {
      scale = Math.min(targetW / pageW, targetH / pageH);
      offX = (targetW - pageW * scale) / 2;
      offY = (targetH - pageH * scale) / 2;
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
        ctx.moveTo(dx, dy + mk); ctx.lineTo(dx, dy); ctx.lineTo(dx + mk, dy);
        ctx.moveTo(dx + dw - mk, dy); ctx.lineTo(dx + dw, dy); ctx.lineTo(dx + dw, dy + mk);
        ctx.moveTo(dx + dw, dy + dh - mk); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw - mk, dy + dh);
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
    const pad = Math.round(Math.min(140 * s, cv.width * 0.08));
    const w = cv.width - pad * 2;
    const protoLabel = (PROTOCOLS[jobOpts.protocol] && PROTOCOLS[jobOpts.protocol].label) || jobOpts.protocol;

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(pad, pad, w, Math.round(160 * s));
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(Math.min(60 * s, w * 0.075)) + 'px sans-serif';
    ctx.fillText('PocketDocs USB Print Test', pad + Math.round(35 * s), pad + Math.round(102 * s));

    ctx.fillStyle = '#111827';
    ctx.font = Math.round(Math.min(34 * s, w * 0.045)) + 'px sans-serif';
    let y = pad + Math.round(250 * s);
    const rows = [
      'Printer: ' + printerName,
      'Protocol: ' + protoLabel,
      'Transport: ' + (getTransportMode() === 'capacitor' ? 'Android Native USB Host (APK)' : 'WebUSB'),
      'Paper: ' + (PAPER_SIZES[jobOpts.paperKey] ? PAPER_SIZES[jobOpts.paperKey].label : jobOpts.paperKey),
      'Color: ' + (jobOpts.cm === 1 ? 'Black & White' : 'Full Color') + ' · ' + jobOpts.dpi + ' DPI',
      'Printable area: ' + jobOpts.printableWidth + ' × ' + jobOpts.printableHeight + ' px'
    ];
    for (const r of rows) {
      ctx.fillText(r, pad, y);
      y += Math.round(60 * s);
    }

    y += Math.round(36 * s);
    const colors = ['#000000', '#06b6d4', '#ec4899', '#eab308', '#2563eb', '#16a34a', '#dc2626', '#64748b'];
    const bw = Math.floor(w / colors.length);
    const bh = Math.round(130 * s);
    colors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(pad + idx * bw, y, bw - Math.round(10 * s), bh);
    });

    y += bh + Math.round(110 * s);
    const ruler50mm = Math.min(w, Math.round(50 * jobOpts.dpi / 25.4));
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = Math.max(2, Math.round(3 * s));
    ctx.strokeRect(pad, y, ruler50mm, Math.round(40 * s));
    ctx.fillStyle = '#111827';
    ctx.font = Math.round(Math.min(28 * s, w * 0.04)) + 'px sans-serif';
    ctx.fillText('← Exact 50 mm (5 cm) scale bar →', pad, y + Math.round(86 * s));

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(2, Math.round(3 * s));
    ctx.strokeRect(Math.round(16 * s), Math.round(16 * s), cv.width - Math.round(32 * s), cv.height - Math.round(32 * s));
    return cv;
  }

  // ---- Core Job Options & Execution Dispatcher ----
  function computeJobOpts(prefs, activeProto) {
    const protocol = activeProto || resolveActiveProtocol(usbState.device, prefs.protocol);
    const paper = PAPER_SIZES[prefs.paper] || PAPER_SIZES.a4;
    const media = MEDIA_TYPES[prefs.media] || MEDIA_TYPES.plain;
    const qual = QUALITIES[prefs.quality] || QUALITIES.normal;
    const borderless = prefs.margins === 'borderless' || protocol === 'escpos';
    const marginMm = borderless ? 0 : 3;

    // Epson ESC/P-R uses 360/720 DPI; IPP/PCL/PCLm/PostScript/PDF use 300/600 DPI; ESC/POS uses 203 DPI
    let dpi = qual.stdDpi || 300;
    if (protocol === 'escpr') dpi = qual.dpi || 360;
    else if (protocol === 'pcl' || protocol === 'pclm') dpi = 300;
    else if (protocol === 'escpos') dpi = 203;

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
      protocol,
      paperKey: prefs.paper,
      mediaKey: prefs.media,
      qualityKey: prefs.quality,
      paperMmW: paper.w,
      paperMmH: paper.h,
      marginMm,
      pwgMedia: paper.pwg || 'iso_a4_210x297mm',
      pwgMediaType: media.pwg || 'stationery',
      mtid: media.mtid,
      mqid: qual.mqid,
      ippQ: qual.ippQ || 4,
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
    if (!dev) throw new Error('No USB printer connected. Tap "Connect USB" first.');
    if (usbState.printing) throw new Error('A print job is already in progress.');

    usbState.printing = true;
    usbState.cancelRequested = false;

    const proto = jobOpts.protocol;
    const preferIppUsb = proto === 'ipp-usb';
    let opened = false;

    try {
      onProgress(2, 'Opening USB connection…');
      await transportOpen(dev, preferIppUsb);
      opened = true;

      if (proto === 'escpr') {
        await sendEscprJob(canvases, jobOpts, onProgress);
      } else if (proto === 'ipp-usb') {
        await sendIppUsbJob(canvases, jobOpts, onProgress);
      } else if (proto === 'pcl') {
        await sendPclJob(canvases, jobOpts, onProgress);
      } else if (proto === 'pclm') {
        onProgress(15, 'Building PCLm 1.0 print stream…');
        const pclm = await buildPclmFromCanvases(canvases, jobOpts);
        const wrapped = concatBytes([
          asciiBytes('\x1b%-12345X@PJL\r\n@PJL ENTER LANGUAGE=PCLM\r\n'),
          pclm,
          asciiBytes('\x1b%-12345X')
        ]);
        for (let c = 0; c < jobOpts.copies; c++) {
          if (usbState.cancelRequested) break;
          onProgress(30 + Math.round((c / jobOpts.copies) * 65), `Sending PCLm copy ${c + 1}/${jobOpts.copies}…`);
          await transportWrite(wrapped);
        }
      } else if (proto === 'postscript') {
        onProgress(15, 'Building PostScript Level 2 print stream…');
        const ps = await buildPostScriptFromCanvases(canvases, jobOpts);
        onProgress(35, 'Sending PostScript job to printer…');
        await transportWrite(ps);
      } else if (proto === 'pdf-raw') {
        onProgress(15, 'Building Direct PDF print stream…');
        const pdfBytes = await buildPdfFromCanvases(canvases, jobOpts);
        const wrapped = concatBytes([
          asciiBytes('\x1b%-12345X@PJL\r\n@PJL ENTER LANGUAGE=PDF\r\n'),
          pdfBytes,
          asciiBytes('\x1b%-12345X')
        ]);
        for (let c = 0; c < jobOpts.copies; c++) {
          if (usbState.cancelRequested) break;
          onProgress(30 + Math.round((c / jobOpts.copies) * 65), `Sending Direct PDF copy ${c + 1}/${jobOpts.copies}…`);
          await transportWrite(wrapped);
        }
      } else if (proto === 'escpos') {
        await sendEscPosJob(canvases, jobOpts, onProgress);
      } else {
        throw new Error('Unsupported USB printer protocol: ' + proto);
      }

      onProgress(100, usbState.cancelRequested ? 'Print cancelled.' : 'Sent to printer!');
    } finally {
      if (opened) await transportClose(dev);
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
    const mode = getTransportMode();
    const supported = mode !== 'none';
    const dev = usbState.device;

    if (viewBadge) viewBadge.hidden = !dev;

    if (!supported) {
      dot.className = 'pdot off';
      if (isCapacitorRuntime()) {
        title.textContent = 'Update PocketDocs APK for USB printing';
        sub.textContent = 'Install the latest APK build from GitHub to print over USB, or use Wireless / System below.';
      } else if (!window.isSecureContext) {
        title.textContent = 'Direct USB requires HTTPS (or PocketDocs APK)';
        sub.textContent = 'Open PocketDocs over HTTPS in Chrome / Edge, install the APK, or use Wireless / System below.';
      } else {
        title.textContent = 'Direct USB requires PocketDocs APK or Chrome / Edge';
        sub.textContent = 'This browser does not support WebUSB. Install the PocketDocs APK, open in Chrome / Edge, or use Wireless / System below.';
      }
      if (connBtn) connBtn.hidden = true;
      if (printBtn) printBtn.disabled = true;
      if (testBtn) testBtn.disabled = true;
      return;
    }

    const modeTag = mode === 'capacitor' ? 'Android USB Host' : 'WebUSB';

    if (dev) {
      const proto = resolveActiveProtocol(dev, prefs.protocol);
      const protoShort = {
        'ipp-usb': 'IPP-over-USB',
        escpr: 'Epson ESC/P-R',
        pcl: 'Universal PCL',
        pclm: 'PCLm',
        postscript: 'PostScript',
        'pdf-raw': 'Direct PDF',
        escpos: 'ESC/POS Thermal'
      }[proto] || proto;
      dot.className = 'pdot on';
      title.textContent = getDeviceLabel(dev);
      sub.textContent = modeTag + ' connected · ' + (prefs.protocol === 'auto' ? 'Auto: ' : '') + protoShort;
      if (connBtn) { connBtn.hidden = false; connBtn.textContent = 'Switch'; }
      if (printBtn) printBtn.disabled = usbState.printing;
      if (testBtn) testBtn.disabled = usbState.printing;
    } else {
      dot.className = 'pdot wait';
      title.textContent = 'No USB printer connected';
      sub.textContent = 'Plug in your USB printer (Epson, HP, Canon, Brother, thermal, etc.), then tap Connect.';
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
    setVal('pm_proto', prefs.protocol || 'auto');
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
    prefs.protocol = getVal('pm_proto', 'auto');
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

    ['pm_proto', 'pm_paper', 'pm_media', 'pm_quality', 'pm_color', 'pm_margins', 'pm_scale', 'pm_orient', 'pm_copies'].forEach(id => {
      const el = $id(id);
      if (el) el.onchange = () => { readFormToPrefs(); updateUsbBannerUI(); };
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
        if (err && (err.name === 'NotFoundError' || err.code === 'CANCELLED')) return;
        setProgressUI(true, 0, 'USB connect failed: ' + (err && err.message ? err.message : err), true);
      }
    };

    $id('pm_usb_cancel').onclick = () => {
      usbState.cancelRequested = true;
      setProgressUI(true, 95, 'Stopping print job…');
    };

    $id('pm_usb_go').onclick = async () => {
      readFormToPrefs();
      const activeProto = resolveActiveProtocol(usbState.device, prefs.protocol);
      const jobOpts = computeJobOpts(prefs, activeProto);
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
      const activeProto = resolveActiveProtocol(usbState.device, prefs.protocol);
      const jobOpts = computeJobOpts(prefs, activeProto);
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

    usbState.listeners.add(updateUsbBannerUI);
    bindTransportListeners();
  }

  let transportBoundMode = 'none';

  function bindTransportListeners() {
    const mode = getTransportMode();
    if (mode === 'none' || transportBoundMode === mode) return;
    transportBoundMode = mode;
    if (mode === 'capacitor') {
      const plugin = getCapacitorUsbPlugin();
      if (plugin && typeof plugin.addListener === 'function') {
        plugin.addListener('usbAttached', () => refreshConnectedUsb());
        plugin.addListener('usbDetached', ev => {
          if (usbState.device && ev && ev.deviceId === usbState.device.deviceId) {
            usbState.device = null;
            usbState.ifaceNum = -1; usbState.outEp = -1; usbState.inEp = -1;
            notifyUsbListeners();
          }
        });
      }
      refreshConnectedUsb();
    } else if (mode === 'webusb') {
      navigator.usb.addEventListener('connect', async e => {
        if (isWebUsbPrinterDevice(e.device)) {
          const id1284 = await probeWebUsb1284(e.device);
          usbState.device = normalizeWebUsbDevice(e.device, id1284);
          notifyUsbListeners();
        }
      });
      navigator.usb.addEventListener('disconnect', e => {
        if (usbState.device && usbState.device.raw === e.device) {
          usbState.device = null;
          usbState.ifaceNum = -1; usbState.outEp = -1; usbState.inEp = -1;
          notifyUsbListeners();
        }
      });
      refreshConnectedUsb();
    }
  }

  async function openPrintModal(docRec) {
    if (isWindowsRuntime()) {
      const m = $id('print_modal');
      if (m) m.hidden = true;
      window.print();
      return;
    }
    bindModalEvents();
    bindTransportListeners();
    activeDocRec = docRec || window._curViewerDoc || null;
    const modal = $id('print_modal');
    if (!modal) {
      window.print();
      return;
    }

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

    const isAndroid = /android/i.test(navigator.userAgent || '');
    if (usbState.device || (isAndroid && isUsbSupported()) || getTransportMode() === 'capacitor') {
      setModalTab('usb');
    } else {
      setModalTab('net');
    }

    modal.hidden = false;
  }

  window.PocketPrint = {
    open: openPrintModal,
    isWindowsRuntime,
    isUsbSupported,
    getTransportMode,
    connectUsbPrinter,
    refreshConnectedUsb,
    detectProtocol,
    getConnectedDevice: () => usbState.device,
    PROTOCOLS,
    PAPER_SIZES,
    MEDIA_TYPES,
    QUALITIES,
    // Expose pure encoders for testing
    _encoders: {
      encodeRleRgb,
      encodePwgPackBitsRow,
      encodeTiffPackBits,
      encodeAscii85,
      buildIppGetAttributesRequest,
      buildIppPrintJobRequest,
      parseIppFormats
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (isWindowsRuntime()) return;
      bindModalEvents();
      refreshConnectedUsb();
    });
  } else if (!isWindowsRuntime()) {
    bindModalEvents();
    refreshConnectedUsb();
  }
})();
