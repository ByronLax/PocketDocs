/* PocketDocs Structured Document Converter Engine
 * iLovePDF-style client-side document conversion:
 * - PDF -> Editable DOCX (headings, flowing paragraphs, bold/italic/font sizes, alignment, lists, real tables, embedded images, auto OCR for scanned PDFs)
 * - PDF -> Editable PPTX (editable text boxes, native tables, images)
 * - PDF -> Structured XLSX / CSV (table & column extraction)
 * - PDF -> Structured HTML / Markdown / RTF / ODT / EPUB / TXT
 * - DOCX / XLSX / CSV / MD / HTML -> Formatted vector PDF (selectable text, headings, styles, tables, images)
 */
(function (global) {
  'use strict';

  const XML_DECL = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const xmlEsc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');

  function mapFontFamily(rawName, fallbackFamily) {
    const s = String(rawName || fallbackFamily || '').toLowerCase();
    if (/times|georgia|garamond|cambria|palatino|serif/.test(s) && !/sans/.test(s)) {
      if (/georgia/.test(s)) return 'Georgia';
      if (/cambria/.test(s)) return 'Cambria';
      return 'Times New Roman';
    }
    if (/courier|consolas|monaco|menlo|mono|code/.test(s)) return 'Courier New';
    if (/arial|helvetica|nimbus/.test(s)) return 'Arial';
    if (/verdana|tahoma/.test(s)) return 'Verdana';
    if (/trebuchet/.test(s)) return 'Trebuchet MS';
    return 'Calibri';
  }

  function detectFontStyle(rawName) {
    const s = String(rawName || '').toLowerCase();
    const bold = /(bold|black|heavy|semibold|demibold|demi|extrabold|ultrabold|\bbd\b|\bbx\b|700|800|900)/i.test(s);
    const italic = /(italic|oblique|slant|\bit\b|\bsl\b)/i.test(s);
    const mono = /(courier|consolas|monaco|menlo|mono|typewriter)/i.test(s);
    return { bold, italic, mono };
  }

  function median(nums) {
    if (!nums.length) return 11;
    const sorted = nums.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function percentile(nums, p) {
    if (!nums.length) return 0;
    const sorted = nums.slice().sort((a, b) => a - b);
    const idx = Math.max(0, Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p)));
    return sorted[idx];
  }

  /* --------------------------------------------------------------------------
   * 1. OCR Helper (reuses bundled offline vendor/ocr/ Tesseract assets)
   * -------------------------------------------------------------------------- */
  async function runOcrOnCanvas(canvas, lang, onProgress, pageLabel) {
    if (!global.Tesseract) {
      throw new Error('OCR engine is unavailable offline until cached.');
    }
    const useLang = lang || 'eng';
    const logger = (m) => {
      if (onProgress && m && m.status === 'recognizing text') {
        onProgress((pageLabel ? pageLabel + ': ' : '') + 'OCR reading text… ' + Math.round((m.progress || 0) * 100) + '%');
      }
    };
    let worker = null;
    try {
      if (typeof global._createLocalOcrWorker === 'function') {
        worker = await global._createLocalOcrWorker(useLang, logger);
      } else {
        const ocrBase = new URL('vendor/ocr/', global.location.href).href;
        const opts = {
          workerPath: ocrBase + 'worker.min.js',
          corePath: ocrBase,
          workerBlobURL: false,
          gzip: true,
          cacheMethod: useLang === 'eng' ? 'none' : 'write',
          logger,
        };
        if (useLang === 'eng') opts.langPath = ocrBase.replace(/\/$/, '');
        worker = await global.Tesseract.createWorker(useLang, 1, opts);
      }
      const input = typeof global._ocrInputFromSource === 'function'
        ? await global._ocrInputFromSource(canvas)
        : canvas;
      const res = await worker.recognize(input, {}, { text: true, blocks: true });
      return (res && res.data) || {};
    } catch (err) {
      if (useLang !== 'eng' && global.navigator && global.navigator.onLine === false) {
        throw new Error('Selected OCR language requires an online download. Switch to English for offline OCR.');
      }
      throw err;
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch (_) {}
      }
    }
  }

  function ocrDataToItems(ocrData, scale) {
    const items = [];
    const sc = scale || 2;
    const blocks = (ocrData && ocrData.blocks) || [];
    for (const b of blocks) {
      for (const p of b.paragraphs || []) {
        for (const l of p.lines || []) {
          const words = (l.words || []).filter((w) => w && w.text && w.text.trim() && w.bbox);
          if (!words.length) continue;
          const lineH = l.bbox ? (l.bbox.y1 - l.bbox.y0) / sc : 12;
          const fontSize = Math.max(7, Math.min(48, Math.round(lineH * 0.78 * 10) / 10));
          for (const w of words) {
            const x = w.bbox.x0 / sc;
            const y = w.bbox.y0 / sc;
            const width = Math.max(1, (w.bbox.x1 - w.bbox.x0) / sc);
            items.push({
              str: w.text,
              x,
              y,
              width,
              fontSize,
              fontFamily: 'Calibri',
              bold: !!(w.is_bold || (w.font_name && /bold/i.test(w.font_name))),
              italic: !!(w.is_italic || (w.font_name && /italic/i.test(w.font_name))),
              mono: false,
            });
          }
        }
      }
    }
    return items;
  }

  /* --------------------------------------------------------------------------
   * 2. PDF Embedded Image Extraction (via OperatorList + CTM tracking)
   * -------------------------------------------------------------------------- */
  function matMul(m1, m2) {
    return [
      m1[0] * m2[0] + m1[2] * m2[1],
      m1[1] * m2[0] + m1[3] * m2[1],
      m1[0] * m2[2] + m1[2] * m2[3],
      m1[1] * m2[2] + m1[3] * m2[3],
      m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
      m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
    ];
  }

  function resolvePdfObj(page, objId) {
    return new Promise((resolve) => {
      try {
        if (page.objs && page.objs.has(objId)) {
          page.objs.get(objId, (obj) => resolve(obj || null));
          return;
        }
        if (page.commonObjs && page.commonObjs.has(objId)) {
          page.commonObjs.get(objId, (obj) => resolve(obj || null));
          return;
        }
      } catch (_) {}
      resolve(null);
    });
  }

  async function pdfImgObjToJpegBytes(imgObj) {
    if (!imgObj || !imgObj.width || !imgObj.height) return null;
    const w = imgObj.width;
    const h = imgObj.height;
    if (w < 24 || h < 24) return null;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#ffffff';
    cx.fillRect(0, 0, w, h);

    if (imgObj.bitmap) {
      cx.drawImage(imgObj.bitmap, 0, 0, w, h);
    } else if (imgObj.data) {
      const data = imgObj.data;
      const rgba = new Uint8ClampedArray(w * h * 4);
      if (data.length === w * h * 4) {
        rgba.set(data);
      } else if (data.length === w * h * 3) {
        for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
          rgba[j] = data[i];
          rgba[j + 1] = data[i + 1];
          rgba[j + 2] = data[i + 2];
          rgba[j + 3] = 255;
        }
      } else if (data.length === w * h) {
        for (let i = 0, j = 0; i < data.length; i++, j += 4) {
          rgba[j] = rgba[j + 1] = rgba[j + 2] = data[i];
          rgba[j + 3] = 255;
        }
      } else {
        return null;
      }
      const id = cx.createImageData(w, h);
      id.data.set(rgba);
      cx.putImageData(id, 0, 0);
    } else {
      return null;
    }

    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.88));
    if (!blob) return null;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return { bytes, pw: w, ph: h, ext: 'jpg', dataUrl: cv.toDataURL('image/jpeg', 0.85) };
  }

  async function extractPageImages(page, pageW, pageH) {
    const out = [];
    if (!global.pdfjsLib || !global.pdfjsLib.OPS) return out;
    const OPS = global.pdfjsLib.OPS;
    try {
      const opList = await page.getOperatorList();
      let ctm = [1, 0, 0, 1, 0, 0];
      const stack = [];
      const seen = new Set();
      for (let i = 0; i < opList.fnArray.length; i++) {
        const fn = opList.fnArray[i];
        const args = opList.argsArray[i];
        if (fn === OPS.save) {
          stack.push(ctm.slice());
        } else if (fn === OPS.restore) {
          if (stack.length) ctm = stack.pop();
        } else if (fn === OPS.transform && args && args.length >= 6) {
          ctm = matMul(ctm, args);
        } else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject) {
          const w = Math.hypot(ctm[0], ctm[1]);
          const h = Math.hypot(ctm[2], ctm[3]);
          if (w < 24 || h < 24) continue;
          // Skip full-page background scans (larger than 92% of both dimensions)
          if (w > pageW * 0.92 && h > pageH * 0.92) continue;
          const x = Math.min(ctm[4], ctm[4] + ctm[0]);
          const yBottom = Math.min(ctm[5], ctm[5] + ctm[3]);
          const yTop = Math.max(0, pageH - (yBottom + h));
          const key = Math.round(x) + ',' + Math.round(yTop) + ',' + Math.round(w) + ',' + Math.round(h);
          if (seen.has(key)) continue;
          seen.add(key);

          let imgObj = null;
          if (fn === OPS.paintImageXObject && args && args[0]) {
            imgObj = await resolvePdfObj(page, args[0]);
          } else if (fn === OPS.paintInlineImageXObject && args && args[0]) {
            imgObj = args[0];
          }
          const encoded = await pdfImgObjToJpegBytes(imgObj);
          if (encoded) {
            out.push({
              type: 'image',
              x: Math.max(0, x),
              y: yTop,
              w: Math.min(pageW - 40, w),
              h: Math.min(pageH - 40, h),
              pw: encoded.pw,
              ph: encoded.ph,
              bytes: encoded.bytes,
              ext: encoded.ext,
              dataUrl: encoded.dataUrl,
            });
          }
          if (out.length >= 16) break;
        }
      }
    } catch (_) {
      // Safe fallback: skip images if operator list fails
    }
    return out;
  }

  /* --------------------------------------------------------------------------
   * 3. Spatial Layout Reconstruction (Lines -> Columns/Tables -> Paragraphs)
   * -------------------------------------------------------------------------- */
  function clusterItemsIntoLines(items) {
    const expanded = [];
    for (const it of items) {
      if (!it || typeof it.str !== 'string' || !it.str.length) continue;
      if (/\S\s{2,}\S/.test(it.str)) {
        const parts = it.str.split(/(\s{2,})/);
        const totalLen = Math.max(1, it.str.length);
        let offsetChars = 0;
        for (const part of parts) {
          if (part.trim().length > 0) {
            const subX = it.x + (offsetChars / totalLen) * it.width;
            const subW = Math.max(1, (part.length / totalLen) * it.width);
            expanded.push(Object.assign({}, it, { str: part, x: subX, width: subW }));
          }
          offsetChars += part.length;
        }
      } else {
        expanded.push(it);
      }
    }
    const clean = expanded;
    if (!clean.length) return [];

    // Sort top-to-bottom, then left-to-right
    clean.sort((a, b) => a.y - b.y || a.x - b.x);

    const lines = [];
    for (const it of clean) {
      let target = null;
      let bestDy = Infinity;
      for (let i = lines.length - 1; i >= Math.max(0, lines.length - 6); i--) {
        const ln = lines[i];
        const tol = Math.max(3.5, Math.min(ln.fontSize, it.fontSize) * 0.48);
        const dy = Math.abs(it.y - ln.y);
        if (dy <= tol && dy < bestDy) {
          bestDy = dy;
          target = ln;
        }
      }
      if (target) {
        target.items.push(it);
        target.ySum += it.y;
        target.y = target.ySum / target.items.length;
        target.fontSize = Math.max(target.fontSize, it.fontSize);
      } else {
        lines.push({
          y: it.y,
          ySum: it.y,
          fontSize: it.fontSize || 11,
          items: [it],
        });
      }
    }

    // Sort lines top-to-bottom, and items inside each line left-to-right
    lines.sort((a, b) => a.y - b.y);
    return lines
      .map((ln) => {
        ln.items.sort((a, b) => a.x - b.x);
        const runs = [];
        const segments = [];
        let curSeg = null;
        let xMin = Infinity;
        let xMax = -Infinity;
        let charCount = 0;
        let boldChars = 0;

        for (let i = 0; i < ln.items.length; i++) {
          const it = ln.items[i];
          const prev = i > 0 ? ln.items[i - 1] : null;
          const gap = prev ? it.x - (prev.x + prev.width) : 0;
          const colGapThresh = Math.max(15, ln.fontSize * 1.65);
          const spaceGapThresh = Math.max(1.2, ln.fontSize * 0.16);

          if (it.x < xMin) xMin = it.x;
          if (it.x + it.width > xMax) xMax = it.x + it.width;

          const trimmed = it.str.trim();
          if (trimmed) {
            charCount += trimmed.length;
            if (it.bold) boldChars += trimmed.length;
          }

          if (!curSeg || (prev && gap >= colGapThresh)) {
            curSeg = { xMin: it.x, xMax: it.x + it.width, runs: [] };
            segments.push(curSeg);
          } else {
            curSeg.xMax = Math.max(curSeg.xMax, it.x + it.width);
          }

          let textToAdd = it.str;
          if (
            prev &&
            gap >= spaceGapThresh &&
            gap < colGapThresh &&
            !/\s$/.test(prev.str) &&
            !/^\s/.test(textToAdd)
          ) {
            textToAdd = ' ' + textToAdd;
          }

          const pushRun = (arr, txt) => {
            const last = arr[arr.length - 1];
            if (
              last &&
              last.bold === it.bold &&
              last.italic === it.italic &&
              Math.abs(last.fontSize - it.fontSize) < 0.6 &&
              last.fontFamily === it.fontFamily
            ) {
              last.text += txt;
            } else {
              arr.push({
                text: txt,
                bold: !!it.bold,
                italic: !!it.italic,
                fontSize: it.fontSize,
                fontFamily: it.fontFamily,
              });
            }
          };

          pushRun(curSeg.runs, textToAdd);
          // For full-line runs, preserve tab/space separation
          const fullText = prev && gap >= colGapThresh ? '   ' + it.str : textToAdd;
          pushRun(runs, fullText);
        }

        const text = runs.map((r) => r.text).join('').replace(/\s+/g, ' ').trim();
        const nonEmptySegs = segments.filter((s) => s.runs.map((r) => r.text).join('').trim().length > 0);
        return {
          y: ln.y,
          xMin: isFinite(xMin) ? xMin : 0,
          xMax: isFinite(xMax) ? xMax : 0,
          fontSize: ln.fontSize,
          runs,
          segments: nonEmptySegs,
          text,
          charCount,
          allBold: charCount > 0 && boldChars / charCount >= 0.85,
        };
      })
      .filter((ln) => ln.text.length > 0);
  }

  function buildTableFromLines(tableLines, pageW) {
    // Collect all segment start X positions and cluster into column boundaries
    const starts = [];
    for (const ln of tableLines) {
      for (const seg of ln.segments) starts.push(seg.xMin);
    }
    starts.sort((a, b) => a - b);

    const colClusters = [];
    const clusterTol = Math.max(18, pageW * 0.035);
    for (const x of starts) {
      const last = colClusters[colClusters.length - 1];
      if (!last || x - last.avg > clusterTol) {
        colClusters.push({ sum: x, count: 1, avg: x, min: x });
      } else {
        last.sum += x;
        last.count++;
        last.avg = last.sum / last.count;
      }
    }

    const numCols = Math.max(2, Math.min(12, colClusters.length));
    const colStarts = colClusters.slice(0, numCols).map((c) => c.avg);

    const rows = tableLines.map((ln) => {
      const cells = Array.from({ length: numCols }, () => ({ runs: [], text: '' }));
      for (const seg of ln.segments) {
        let bestCol = 0;
        let bestDist = Infinity;
        for (let c = 0; c < numCols; c++) {
          const d = Math.abs(seg.xMin - colStarts[c]);
          if (d < bestDist) {
            bestDist = d;
            bestCol = c;
          }
        }
        const cell = cells[bestCol];
        if (cell.runs.length) {
          cell.runs.push({ text: ' ', bold: false, italic: false, fontSize: ln.fontSize, fontFamily: 'Calibri' });
        }
        cell.runs.push(...seg.runs);
      }
      for (const cell of cells) {
        cell.text = cell.runs.map((r) => r.text).join('').replace(/\s+/g, ' ').trim();
      }
      return cells;
    });

    // Compute proportional column widths in pt
    const maxX = Math.max(...tableLines.map((l) => l.xMax), pageW - 48);
    const colWidths = [];
    for (let c = 0; c < numCols; c++) {
      const nextX = c + 1 < numCols ? colStarts[c + 1] : maxX;
      colWidths.push(Math.max(36, Math.round(nextX - colStarts[c])));
    }

    return {
      type: 'table',
      y: tableLines[0].y,
      rows,
      colWidths,
      hasHeader: tableLines[0].allBold || (tableLines.length >= 2 && tableLines[0].fontSize >= tableLines[1].fontSize),
    };
  }

  function reconstructPageBlocks(lines, images, pageW, pageH) {
    if (!lines.length && !images.length) return [];

    // Compute median body font size weighted by character count
    const fontSamples = [];
    const leftSamples = [];
    const rightSamples = [];
    for (const ln of lines) {
      const w = Math.min(20, Math.max(1, Math.round(ln.charCount / 4)));
      for (let k = 0; k < w; k++) fontSamples.push(ln.fontSize);
      leftSamples.push(ln.xMin);
      rightSamples.push(ln.xMax);
    }
    const bodyFontSize = Math.max(8, Math.min(18, median(fontSamples)));
    const contentLeft = percentile(leftSamples, 0.12);
    const contentRight = percentile(rightSamples, 0.9);
    const contentWidth = Math.max(120, contentRight - contentLeft);

    const blocks = [];
    let i = 0;

    while (i < lines.length) {
      // Check for a table region: >= 2 consecutive lines with >= 2 columns and reasonable vertical spacing
      if (lines[i].segments.length >= 2) {
        let j = i + 1;
        while (
          j < lines.length &&
          lines[j].segments.length >= 2 &&
          lines[j].y - lines[j - 1].y <= Math.max(32, bodyFontSize * 3.2)
        ) {
          j++;
        }
        if (j - i >= 2) {
          blocks.push(buildTableFromLines(lines.slice(i, j), pageW));
          i = j;
          continue;
        }
      }

      const ln = lines[i];
      // Determine alignment
      const lineMid = (ln.xMin + ln.xMax) / 2;
      let align = 'left';
      if (
        Math.abs(lineMid - pageW / 2) < pageW * 0.065 &&
        ln.xMin > contentLeft + 18 &&
        ln.xMax < contentRight - 18
      ) {
        align = 'center';
      } else if (Math.abs(ln.xMax - contentRight) < 18 && ln.xMin > contentLeft + contentWidth * 0.35) {
        align = 'right';
      }

      // Heading detection
      let heading = 0;
      if (ln.text.length < 180) {
        if (ln.fontSize >= bodyFontSize * 1.52) heading = 1;
        else if (ln.fontSize >= bodyFontSize * 1.24 || (ln.fontSize >= bodyFontSize * 1.12 && ln.allBold)) heading = 2;
        else if (ln.allBold && ln.fontSize >= bodyFontSize * 1.02 && ln.text.length < 110 && !/[.,;]$/.test(ln.text)) heading = 3;
      }

      // List item detection
      const isBullet = /^\s*([•◦▪▫●○■□▸▹►–—\-*])\s+/.test(ln.text);
      const isNumbered = /^\s*(\d+[.)]|[a-zA-Z][.)])\s+/.test(ln.text);
      const listType = !heading && isBullet ? 'bullet' : !heading && isNumbered ? 'number' : null;
      const indentPt = Math.max(0, Math.round(ln.xMin - contentLeft));

      const prevBlock = blocks[blocks.length - 1];
      const canMergeWithPrev =
        prevBlock &&
        prevBlock.type === 'paragraph' &&
        !prevBlock.heading &&
        !heading &&
        !listType &&
        prevBlock.align === align &&
        align === 'left' &&
        Math.abs(ln.fontSize - prevBlock.fontSize) <= 1.5 &&
        Math.abs(ln.xMin - prevBlock.xMin) <= 22 &&
        ln.y - prevBlock.lastY <= Math.max(20, prevBlock.fontSize * 1.7) &&
        (contentWidth >= 220 && prevBlock.lastXMax >= contentRight - contentWidth * 0.18 ||
          (!/[.!?:;]$/.test(prevBlock.lastText) && /^[a-z]/.test(ln.text)));

      if (canMergeWithPrev) {
        // De-hyphenate if previous run ends with word-hyphen and next starts lowercase
        const lastRun = prevBlock.runs[prevBlock.runs.length - 1];
        if (lastRun && /[a-zA-Z]-$/.test(lastRun.text) && /^[a-z]/.test(ln.text)) {
          lastRun.text = lastRun.text.slice(0, -1);
        } else {
          prevBlock.runs.push({
            text: ' ',
            bold: false,
            italic: false,
            fontSize: prevBlock.fontSize,
            fontFamily: (lastRun && lastRun.fontFamily) || 'Calibri',
          });
        }
        prevBlock.runs.push(...ln.runs);
        prevBlock.lastY = ln.y;
        prevBlock.lastXMax = ln.xMax;
        prevBlock.lastText = ln.text;
      } else {
        blocks.push({
          type: 'paragraph',
          y: ln.y,
          lastY: ln.y,
          xMin: ln.xMin,
          lastXMax: ln.xMax,
          lastText: ln.text,
          fontSize: ln.fontSize,
          align,
          heading,
          listType,
          indentPt: indentPt > 12 ? indentPt : 0,
          spaceBefore: prevBlock ? Math.max(0, Math.min(24, Math.round((ln.y - (prevBlock.lastY || prevBlock.y) - ln.fontSize) * 0.6))) : 0,
          runs: ln.runs.slice(),
        });
      }
      i++;
    }

    // Interleave extracted images at their vertical position
    const combined = [...blocks, ...(images || [])];
    combined.sort((a, b) => (a.y || 0) - (b.y || 0));
    return combined;
  }

  /* --------------------------------------------------------------------------
   * 4. Main PDF Document Analyzer
   * -------------------------------------------------------------------------- */
  async function analyzePdfDocument(pdf, opts) {
    const mode = (opts && opts.mode) || 'auto'; // 'auto' | 'no-ocr' | 'ocr'
    const ocrLang = (opts && opts.ocrLang) || 'eng';
    const onProgress = (opts && opts.onProgress) || (() => {});
    const extractImages = opts && opts.extractImages !== false;

    const pages = [];
    let ocrPagesCount = 0;

    for (let p = 1; p <= pdf.numPages; p++) {
      onProgress('Analyzing page ' + p + ' of ' + pdf.numPages + '…');
      const page = await pdf.getPage(p);
      const vp = page.getViewport({ scale: 1 });
      const pageW = vp.width || 595.28;
      const pageH = vp.height || 841.89;

      const tc = await page.getTextContent();
      const styles = tc.styles || {};
      let items = [];
      let nonWsChars = 0;

      for (const it of tc.items || []) {
        if (!it || typeof it.str !== 'string') continue;
        const trimmed = it.str.trim();
        if (trimmed) nonWsChars += trimmed.length;
        const tr = it.transform || [11, 0, 0, 11, 0, 0];
        const fontSize = Math.max(
          5,
          Math.min(72, Math.round(Math.max(Math.hypot(tr[0], tr[1]), Math.hypot(tr[2], tr[3])) * 10) / 10 || it.height || 11)
        );
        let realFontName = it.fontName || '';
        try {
          if (page.commonObjs && it.fontName && page.commonObjs.has(it.fontName)) {
            const fo = page.commonObjs.get(it.fontName);
            if (fo && fo.name) realFontName = fo.name;
          }
        } catch (_) {}
        const stObj = styles[it.fontName] || {};
        const styleFlags = detectFontStyle(realFontName + ' ' + (stObj.fontFamily || ''));
        items.push({
          str: it.str,
          x: tr[4],
          y: pageH - tr[5] - fontSize * 0.8,
          width: Math.max(0, it.width || it.str.length * fontSize * 0.5),
          fontSize,
          fontFamily: mapFontFamily(realFontName, stObj.fontFamily),
          bold: styleFlags.bold,
          italic: styleFlags.italic,
          mono: styleFlags.mono,
        });
      }

      let usedOcr = false;
      let images = [];

      if (mode === 'ocr' || (mode === 'auto' && nonWsChars < 15)) {
        onProgress('Scanned page ' + p + ' of ' + pdf.numPages + ' — running OCR…');
        const ocrScale = 2.0;
        const ovp = page.getViewport({ scale: ocrScale });
        const cv = document.createElement('canvas');
        cv.width = Math.round(ovp.width);
        cv.height = Math.round(ovp.height);
        const cx = cv.getContext('2d');
        cx.fillStyle = '#ffffff';
        cx.fillRect(0, 0, cv.width, cv.height);
        await page.render({ canvasContext: cx, viewport: ovp }).promise;
        const ocrData = await runOcrOnCanvas(cv, ocrLang, onProgress, 'Page ' + p + '/' + pdf.numPages);
        const ocrItems = ocrDataToItems(ocrData, ocrScale);
        if (ocrItems.length) {
          items = ocrItems;
          usedOcr = true;
          ocrPagesCount++;
        }
      } else if (extractImages) {
        images = await extractPageImages(page, pageW, pageH);
      }

      const lines = clusterItemsIntoLines(items);
      const blocks = reconstructPageBlocks(lines, images, pageW, pageH);

      pages.push({
        pageNum: p,
        width: pageW,
        height: pageH,
        usedOcr,
        blocks,
      });
    }

    return { pages, ocrPagesCount };
  }

  /* --------------------------------------------------------------------------
   * 5. Editable OpenXML .DOCX Builder (Word / Google Docs / LibreOffice)
   * -------------------------------------------------------------------------- */
  function buildEditableDocx(docModel, zipBuildFn) {
    const enc = new TextEncoder();
    const ptToTwips = (pt) => Math.max(0, Math.round(pt * 20));
    const ptToEmu = (pt) => Math.max(9525, Math.round(pt * 12700));
    const ptToHalfPt = (pt) => Math.max(12, Math.min(144, Math.round(pt * 2)));

    const media = [];
    const rels = [
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
    ];
    let imgCounter = 0;

    const renderRunsXml = (runs, overrideBold, overrideSizePt) => {
      if (!runs || !runs.length) return '';
      return runs
        .map((r) => {
          const sz = ptToHalfPt(overrideSizePt || r.fontSize || 11);
          const font = xmlEsc(r.fontFamily || 'Calibri');
          const rPr =
            '<w:rPr>' +
            '<w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '" w:cs="' + font + '"/>' +
            (overrideBold || r.bold ? '<w:b/>' : '') +
            (r.italic ? '<w:i/>' : '') +
            (r.underline ? '<w:u w:val="single"/>' : '') +
            (r.color ? '<w:color w:val="' + xmlEsc(r.color.replace(/^#/, '')) + '"/>' : '') +
            '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>' +
            '</w:rPr>';
          return '<w:r>' + rPr + '<w:t xml:space="preserve">' + xmlEsc(r.text || '') + '</w:t></w:r>';
        })
        .join('');
    };

    const bodyParts = [];
    const firstPg = (docModel.pages && docModel.pages[0]) || { width: 595.28, height: 841.89 };

    (docModel.pages || []).forEach((pg, pgIdx) => {
      if (pgIdx > 0) {
        bodyParts.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      }
      if (!pg.blocks || !pg.blocks.length) {
        bodyParts.push('<w:p><w:r><w:t></w:t></w:r></w:p>');
        return;
      }

      for (const blk of pg.blocks) {
        if (blk.type === 'paragraph') {
          const pPrParts = [];
          if (blk.heading === 1) pPrParts.push('<w:pStyle w:val="Heading1"/>');
          else if (blk.heading === 2) pPrParts.push('<w:pStyle w:val="Heading2"/>');
          else if (blk.heading === 3) pPrParts.push('<w:pStyle w:val="Heading3"/>');

          if (blk.align === 'center') pPrParts.push('<w:jc w:val="center"/>');
          else if (blk.align === 'right') pPrParts.push('<w:jc w:val="right"/>');

          const beforeTw = blk.heading ? (blk.heading === 1 ? 240 : 180) : ptToTwips(Math.min(18, blk.spaceBefore || 0));
          const afterTw = blk.heading ? 100 : 120;
          pPrParts.push('<w:spacing w:before="' + beforeTw + '" w:after="' + afterTw + '" w:line="276" w:lineRule="auto"/>');

          if (blk.listType) {
            const leftInd = ptToTwips(Math.max(18, (blk.indentPt || 0) + 18));
            pPrParts.push('<w:ind w:left="' + leftInd + '" w:hanging="240"/>');
          } else if (blk.indentPt && blk.indentPt > 12) {
            pPrParts.push('<w:ind w:left="' + ptToTwips(Math.min(200, blk.indentPt)) + '"/>');
          }

          bodyParts.push(
            '<w:p><w:pPr>' + pPrParts.join('') + '</w:pPr>' + renderRunsXml(blk.runs, !!blk.heading, null) + '</w:p>'
          );
        } else if (blk.type === 'table') {
          const totalW = blk.colWidths.reduce((a, b) => a + b, 0) || 480;
          const availTwips = Math.max(4000, ptToTwips(pg.width - 108));
          const colTwips = blk.colWidths.map((w) => Math.max(600, Math.round((w / totalW) * availTwips)));
          const gridXml = '<w:tblGrid>' + colTwips.map((tw) => '<w:gridCol w:w="' + tw + '"/>').join('') + '</w:tblGrid>';
          const tblPr =
            '<w:tblPr>' +
            '<w:tblW w:w="' + availTwips + '" w:type="dxa"/>' +
            '<w:tblBorders>' +
            '<w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
            '<w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
            '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
            '<w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
            '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
            '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
            '</w:tblBorders>' +
            '<w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar>' +
            '</w:tblPr>';

          const trXml = blk.rows
            .map((row, rIdx) => {
              const isHdr = rIdx === 0 && blk.hasHeader;
              const tcs = row
                .map((cell, cIdx) => {
                  const shd = isHdr ? '<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>' : '';
                  const cellRuns = cell.runs && cell.runs.length ? renderRunsXml(cell.runs, isHdr, null) : '<w:r><w:t></w:t></w:r>';
                  return (
                    '<w:tc><w:tcPr><w:tcW w:w="' + (colTwips[cIdx] || 1200) + '" w:type="dxa"/>' + shd + '</w:tcPr>' +
                    '<w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr>' + cellRuns + '</w:p></w:tc>'
                  );
                })
                .join('');
              return '<w:tr>' + (isHdr ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + tcs + '</w:tr>';
            })
            .join('');

          bodyParts.push('<w:tbl>' + tblPr + gridXml + trXml + '</w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="80"/></w:pPr></w:p>');
        } else if (blk.type === 'image' && blk.bytes) {
          imgCounter++;
          const rId = 'rId' + (imgCounter + 10);
          const ext = blk.ext === 'png' ? 'png' : 'jpg';
          const mediaName = 'img' + imgCounter + '.' + ext;
          media.push({ name: 'word/media/' + mediaName, data: blk.bytes });
          rels.push(
            '<Relationship Id="' + rId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + mediaName + '"/>'
          );
          const maxW = Math.max(120, pg.width - 108);
          const sc = blk.w > maxW ? maxW / blk.w : 1;
          const cx = ptToEmu(blk.w * sc);
          const cy = ptToEmu(blk.h * sc);
          const drawing =
            '<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">' +
            '<wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
            '<wp:docPr id="' + imgCounter + '" name="Picture ' + imgCounter + '"/>' +
            '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
            '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
            '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
            '<pic:nvPicPr><pic:cNvPr id="' + imgCounter + '" name="' + mediaName + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
            '<pic:blipFill><a:blip r:embed="' + rId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
            '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
            '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>';
          bodyParts.push('<w:p><w:pPr><w:spacing w:before="80" w:after="120"/></w:pPr><w:r>' + drawing + '</w:r></w:p>');
        }
      }
    });

    const pgW = ptToTwips(firstPg.width || 595.28);
    const pgH = ptToTwips(firstPg.height || 841.89);
    const orient = firstPg.width > firstPg.height ? ' w:orient="landscape"' : '';
    const sectPr =
      '<w:sectPr><w:pgSz w:w="' + pgW + '" w:h="' + pgH + '"' + orient + '/>' +
      '<w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>';

    const stylesXml =
      XML_DECL +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:color w:val="111827"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/></w:pPr><w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/></w:pPr><w:rPr><w:b/><w:color w:val="1E293B"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="80"/></w:pPr><w:rPr><w:b/><w:color w:val="334155"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>' +
      '</w:styles>';

    const contentTypes =
      XML_DECL +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpg" ContentType="image/jpeg"/>' +
      '<Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '</Types>';

    const rootRels =
      XML_DECL +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '</Relationships>';

    const docXml =
      XML_DECL +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">' +
      '<w:body>' + bodyParts.join('') + sectPr + '</w:body></w:document>';

    const docRels =
      XML_DECL +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      rels.join('') +
      '</Relationships>';

    const files = [
      { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
      { name: '_rels/.rels', data: enc.encode(rootRels) },
      { name: 'word/document.xml', data: enc.encode(docXml) },
      { name: 'word/styles.xml', data: enc.encode(stylesXml) },
      { name: 'word/_rels/document.xml.rels', data: enc.encode(docRels) },
      ...media,
    ];

    return zipBuildFn(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

  /* --------------------------------------------------------------------------
   * 6. Editable OpenXML .PPTX Builder (one editable slide per PDF page)
   * -------------------------------------------------------------------------- */
  function buildEditablePptx(docModel, pptxShellFilesFn, zipBuildFn) {
    const enc = new TextEncoder();
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
    const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';

    const pages = docModel.pages && docModel.pages.length ? docModel.pages : [{ width: 595, height: 842, blocks: [] }];
    const files = pptxShellFilesFn(pages.length, ['jpg', 'png']);
    const SW = 12192000;
    const SH = 6858000;
    const PAD_X = 548640;
    const PAD_Y = 457200;

    pages.forEach((pg, idx) => {
      const n = idx + 1;
      const relParts = [
        '<Relationship Id="rId1" Type="' + R + '/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>',
      ];
      const shapes = [];
      let spId = 2;
      let imgIdx = 0;

      // Split blocks into title (first heading if present), body text, tables, images
      let titleText = '';
      const bodyParas = [];
      const tables = [];
      const imgs = [];

      for (const blk of pg.blocks || []) {
        if (blk.type === 'paragraph') {
          const txt = blk.runs.map((r) => r.text).join('').trim();
          if (!txt) continue;
          if (!titleText && blk.heading && blk.heading <= 2) {
            titleText = txt;
          } else {
            bodyParas.push(blk);
          }
        } else if (blk.type === 'table') {
          tables.push(blk);
        } else if (blk.type === 'image' && blk.bytes) {
          imgs.push(blk);
        }
      }

      let curY = PAD_Y;
      const contentW = imgs.length ? Math.round((SW - PAD_X * 2) * 0.62) : SW - PAD_X * 2;

      if (titleText) {
        const titleH = 762000;
        shapes.push(
          '<p:sp><p:nvSpPr><p:cNvPr id="' + (spId++) + '" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>' +
          '<p:spPr><a:xfrm><a:off x="' + PAD_X + '" y="' + curY + '"/><a:ext cx="' + (SW - PAD_X * 2) + '" cy="' + titleH + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>' +
          '<p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="2600" b="1"/><a:t>' + xmlEsc(titleText) + '</a:t></a:r></a:p></p:txBody></p:sp>'
        );
        curY += titleH + 152400;
      }

      if (bodyParas.length) {
        const bodyH = tables.length ? Math.round((SH - curY - PAD_Y) * 0.48) : SH - curY - PAD_Y;
        const pXml = bodyParas
          .map((blk) => {
            const algn = blk.align === 'center' ? ' ctr' : blk.align === 'right' ? ' r' : ' l';
            const runsXml = blk.runs
              .map((r) => {
                const sz = Math.max(1000, Math.min(2800, Math.round((r.fontSize || 12) * 100)));
                return (
                  '<a:r><a:rPr lang="en-US" sz="' + sz + '"' +
                  (r.bold || blk.heading ? ' b="1"' : '') +
                  (r.italic ? ' i="1"' : '') +
                  '/><a:t>' + xmlEsc(r.text) + '</a:t></a:r>'
                );
              })
              .join('');
            return '<a:p><a:pPr algn="' + algn.trim() + '"/>' + runsXml + '</a:p>';
          })
          .join('');
        shapes.push(
          '<p:sp><p:nvSpPr><p:cNvPr id="' + (spId++) + '" name="Content"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>' +
          '<p:spPr><a:xfrm><a:off x="' + PAD_X + '" y="' + curY + '"/><a:ext cx="' + contentW + '" cy="' + Math.max(914400, bodyH) + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>' +
          '<p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>' + pXml + '</p:txBody></p:sp>'
        );
        curY += bodyH + 152400;
      }

      if (tables.length) {
        const tbl = tables[0];
        const tblW = contentW;
        const tblH = Math.max(914400, SH - curY - PAD_Y);
        const cols = tbl.rows[0] ? tbl.rows[0].length : 2;
        const colW = Math.round(tblW / Math.max(1, cols));
        const rowH = Math.max(280000, Math.round(tblH / Math.max(1, tbl.rows.length)));
        const gridCols = Array.from({ length: cols }, () => '<a:gridCol w="' + colW + '"/>').join('');
        const trs = tbl.rows
          .slice(0, 14)
          .map((row, rIdx) => {
            const isHdr = rIdx === 0 && tbl.hasHeader;
            const tcs = row
              .map((cell) => {
                const fill = isHdr ? '<a:solidFill><a:srgbClr val="E2E8F0"/></a:solidFill>' : '';
                return (
                  '<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1200"' + (isHdr ? ' b="1"' : '') + '/><a:t>' +
                  xmlEsc(cell.text || '') +
                  '</a:t></a:r></a:p></a:txBody><a:tcPr>' + fill + '</a:tcPr></a:tc>'
                );
              })
              .join('');
            return '<a:tr h="' + rowH + '">' + tcs + '</a:tr>';
          })
          .join('');
        shapes.push(
          '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="' + (spId++) + '" name="Table"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>' +
          '<p:xfrm><a:off x="' + PAD_X + '" y="' + curY + '"/><a:ext cx="' + tblW + '" cy="' + tblH + '"/></p:xfrm>' +
          '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>' +
          gridCols + '</a:tblGrid>' + trs + '</a:tbl></a:graphicData></a:graphic></p:graphicFrame>'
        );
      }

      if (imgs.length) {
        const im = imgs[0];
        imgIdx++;
        const rId = 'rId' + (imgIdx + 1);
        const mediaName = 's' + n + '_img' + imgIdx + '.' + (im.ext === 'png' ? 'png' : 'jpg');
        files.push({ name: 'ppt/media/' + mediaName, data: im.bytes });
        relParts.push('<Relationship Id="' + rId + '" Type="' + R + '/image" Target="../media/' + mediaName + '"/>');
        const boxX = bodyParas.length || tables.length ? PAD_X + contentW + 228600 : PAD_X;
        const boxW = SW - boxX - PAD_X;
        const boxY = titleText ? PAD_Y + 914400 : PAD_Y;
        const boxH = SH - boxY - PAD_Y;
        const sc = Math.min(boxW / Math.max(1, im.pw), boxH / Math.max(1, im.ph));
        const cx = Math.round(im.pw * sc);
        const cy = Math.round(im.ph * sc);
        shapes.push(
          '<p:pic><p:nvPicPr><p:cNvPr id="' + (spId++) + '" name="Image ' + imgIdx + '"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>' +
          '<p:blipFill><a:blip r:embed="' + rId + '"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>' +
          '<p:spPr><a:xfrm><a:off x="' + boxX + '" y="' + boxY + '"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>'
        );
      }

      const slideXml =
        XML_DECL +
        '<p:sld xmlns:a="' + A + '" xmlns:r="' + R + '" xmlns:p="' + P + '"><p:cSld><p:spTree>' +
        '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>' +
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>' +
        shapes.join('') +
        '</p:spTree></p:cSld></p:sld>';
      const sRelXml =
        XML_DECL +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        relParts.join('') +
        '</Relationships>';

      files.push({ name: 'ppt/slides/slide' + n + '.xml', data: enc.encode(slideXml) });
      files.push({ name: 'ppt/slides/_rels/slide' + n + '.xml.rels', data: enc.encode(sRelXml) });
    });

    return zipBuildFn(files, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  }

  /* --------------------------------------------------------------------------
   * 7. Structured Spreadsheet (XLSX / CSV) from PDF
   * -------------------------------------------------------------------------- */
  function extractSheetsFromDocModel(docModel) {
    const sheets = [];
    (docModel.pages || []).forEach((pg) => {
      const rows = [];
      const tables = (pg.blocks || []).filter((b) => b.type === 'table');
      if (tables.length) {
        tables.forEach((tbl, tIdx) => {
          if (tIdx > 0) rows.push(['']);
          tbl.rows.forEach((r) => rows.push(r.map((c) => c.text || '')));
        });
      } else {
        (pg.blocks || []).forEach((blk) => {
          if (blk.type === 'paragraph') {
            const txt = blk.runs.map((r) => r.text).join('').trim();
            if (txt) rows.push([txt]);
          }
        });
      }
      sheets.push({
        name: 'Page ' + pg.pageNum,
        rows: rows.length ? rows : [['']],
      });
    });
    return sheets.length ? sheets : [{ name: 'Page 1', rows: [['']] }];
  }

  function buildSpreadsheetFromPdf(docModel, fmt) {
    if (!global.XLSX) throw new Error('Spreadsheet engine is unavailable offline.');
    const sheets = extractSheetsFromDocModel(docModel);
    if (fmt === 'csv') {
      const allRows = [];
      sheets.forEach((s, idx) => {
        if (idx > 0) allRows.push(['']);
        allRows.push(...s.rows);
      });
      const esc = (v) => {
        const s = String(v == null ? '' : v);
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      };
      const csv = allRows.map((r) => r.map(esc).join(',')).join('\n');
      return { blob: new Blob([csv], { type: 'text/csv' }), text: csv };
    }
    const wb = global.XLSX.utils.book_new();
    sheets.forEach((s, idx) => {
      const ws = global.XLSX.utils.aoa_to_sheet(s.rows);
      const colMax = [];
      s.rows.forEach((r) =>
        r.forEach((v, c) => {
          colMax[c] = Math.min(50, Math.max(colMax[c] || 10, String(v || '').length + 3));
        })
      );
      ws['!cols'] = colMax.map((wch) => ({ wch }));
      global.XLSX.utils.book_append_sheet(wb, ws, (s.name || 'Page ' + (idx + 1)).slice(0, 31));
    });
    const out = global.XLSX.write(wb, { bookType: fmt || 'xlsx', type: 'array' });
    const mm = {
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      xls: 'application/vnd.ms-excel',
      ods: 'application/vnd.oasis.opendocument.spreadsheet',
    };
    const previewText = sheets
      .map((s) => (sheets.length > 1 ? '=== ' + s.name + ' ===\n' : '') + s.rows.map((r) => r.join('\t')).join('\n'))
      .join('\n\n');
    return { blob: new Blob([out], { type: mm[fmt] || mm.xlsx }), text: previewText };
  }

  /* --------------------------------------------------------------------------
   * 8. Structured Text, Markdown, HTML, RTF, ODT, EPUB from DocModel
   * -------------------------------------------------------------------------- */
  function docModelToPlainText(docModel) {
    return (docModel.pages || [])
      .map((pg, idx) => {
        const parts = [];
        if (docModel.pages.length > 1) parts.push('--- Page ' + (idx + 1) + ' ---');
        for (const blk of pg.blocks || []) {
          if (blk.type === 'paragraph') {
            const t = blk.runs.map((r) => r.text).join('').trim();
            if (t) parts.push(t);
          } else if (blk.type === 'table') {
            parts.push(blk.rows.map((r) => r.map((c) => c.text || '').join('\t')).join('\n'));
          }
        }
        return parts.join('\n\n');
      })
      .join('\n\n');
  }

  function docModelToMarkdown(docModel) {
    return (docModel.pages || [])
      .map((pg, idx) => {
        const parts = [];
        if (docModel.pages.length > 1) parts.push('<!-- Page ' + (idx + 1) + ' -->');
        for (const blk of pg.blocks || []) {
          if (blk.type === 'paragraph') {
            const inline = blk.runs
              .map((r) => {
                const t = r.text || '';
                if (!t.trim()) return t;
                if (blk.heading) return t;
                if (r.bold && r.italic) return '***' + t.trim() + '***';
                if (r.bold) return '**' + t.trim() + '**';
                if (r.italic) return '*' + t.trim() + '*';
                return t;
              })
              .join('')
              .replace(/\s+/g, ' ')
              .trim();
            if (!inline) continue;
            if (blk.heading === 1) parts.push('# ' + inline);
            else if (blk.heading === 2) parts.push('## ' + inline);
            else if (blk.heading === 3) parts.push('### ' + inline);
            else parts.push(inline);
          } else if (blk.type === 'table' && blk.rows.length) {
            const cols = blk.rows[0].length;
            const fmtRow = (r) => '| ' + r.map((c) => (c.text || '').replace(/\|/g, '\\|')).join(' | ') + ' |';
            const sep = '| ' + Array.from({ length: cols }, () => '---').join(' | ') + ' |';
            const mdRows = [fmtRow(blk.rows[0]), sep, ...blk.rows.slice(1).map(fmtRow)];
            parts.push(mdRows.join('\n'));
          }
        }
        return parts.join('\n\n');
      })
      .join('\n\n---\n\n');
  }

  function docModelToHtml(docModel, title) {
    const pagesHtml = (docModel.pages || [])
      .map((pg, idx) => {
        const inner = (pg.blocks || [])
          .map((blk) => {
            if (blk.type === 'paragraph') {
              const runsHtml = blk.runs
                .map((r) => {
                  let h = xmlEsc(r.text || '');
                  if (r.italic) h = '<em>' + h + '</em>';
                  if (r.bold && !blk.heading) h = '<strong>' + h + '</strong>';
                  return h;
                })
                .join('');
              if (!runsHtml.trim()) return '';
              const alignStyle = blk.align && blk.align !== 'left' ? ' style="text-align:' + blk.align + '"' : '';
              if (blk.heading === 1) return '<h1' + alignStyle + '>' + runsHtml + '</h1>';
              if (blk.heading === 2) return '<h2' + alignStyle + '>' + runsHtml + '</h2>';
              if (blk.heading === 3) return '<h3' + alignStyle + '>' + runsHtml + '</h3>';
              return '<p' + alignStyle + '>' + runsHtml + '</p>';
            }
            if (blk.type === 'table' && blk.rows.length) {
              const trs = blk.rows
                .map((row, rIdx) => {
                  const tag = rIdx === 0 && blk.hasHeader ? 'th' : 'td';
                  return '<tr>' + row.map((c) => '<' + tag + '>' + xmlEsc(c.text || '') + '</' + tag + '>').join('') + '</tr>';
                })
                .join('');
              return '<table>' + trs + '</table>';
            }
            if (blk.type === 'image' && blk.dataUrl) {
              return '<figure><img src="' + blk.dataUrl + '" alt="Embedded image"></figure>';
            }
            return '';
          })
          .filter(Boolean)
          .join('\n');
        return '<section class="pdf-page" data-page="' + (idx + 1) + '">\n' + inner + '\n</section>';
      })
      .join('\n<hr class="page-break">\n');

    return (
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>' +
      xmlEsc(title || 'Document') +
      '</title><style>' +
      'body{font:15px/1.65 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:860px;margin:36px auto;padding:0 20px;color:#0f172a;background:#fff}' +
      'h1{font-size:1.7em;margin:1.1em 0 .45em}h2{font-size:1.35em;margin:1em 0 .4em}h3{font-size:1.12em;margin:.9em 0 .35em}' +
      'p{margin:.45em 0}table{border-collapse:collapse;width:100%;margin:14px 0;font-size:.94em}' +
      'th,td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;vertical-align:top}th{background:#f1f5f9;font-weight:600}' +
      'figure{margin:16px 0;text-align:center}img{max-width:100%;height:auto;border-radius:6px}' +
      'hr.page-break{border:0;border-top:1px dashed #cbd5e1;margin:28px 0}' +
      '</style></head><body>' +
      pagesHtml +
      '</body></html>'
    );
  }

  /* --------------------------------------------------------------------------
   * 9. Rich DOCX Parser -> DocModel (preserves headings, bold/italic, tables, images)
   * -------------------------------------------------------------------------- */
  async function parseDocxToModel(file) {
    if (!global.JSZip) throw new Error('Word reader is unavailable offline.');
    const z = await global.JSZip.loadAsync(await file.arrayBuffer());
    const docEntry = z.file('word/document.xml');
    if (!docEntry) throw new Error('Could not find word/document.xml inside this .docx file.');

    // Load relationships for embedded images
    const relMap = {};
    const relsEntry = z.file('word/_rels/document.xml.rels');
    if (relsEntry) {
      const rDoc = new DOMParser().parseFromString(await relsEntry.async('string'), 'application/xml');
      for (const rel of [...rDoc.getElementsByTagName('Relationship')]) {
        const id = rel.getAttribute('Id');
        const tgt = rel.getAttribute('Target');
        if (id && tgt) relMap[id] = tgt;
      }
    }

    const xml = await docEntry.async('string');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const body = doc.getElementsByTagNameNS('*', 'body')[0];
    if (!body) throw new Error('Invalid .docx document body.');

    const blocks = [];
    const parseParagraph = async (pNode) => {
      const pPr = [...pNode.childNodes].find((n) => n.localName === 'pPr');
      let heading = 0;
      let align = 'left';
      if (pPr) {
        const pStyle = [...pPr.childNodes].find((n) => n.localName === 'pStyle');
        const sv = pStyle && (pStyle.getAttribute('w:val') || pStyle.getAttribute('val') || '');
        if (/heading\s*1|title/i.test(sv)) heading = 1;
        else if (/heading\s*2|subtitle/i.test(sv)) heading = 2;
        else if (/heading\s*3/i.test(sv)) heading = 3;
        const jc = [...pPr.childNodes].find((n) => n.localName === 'jc');
        const jv = jc && (jc.getAttribute('w:val') || jc.getAttribute('val') || '');
        if (jv === 'center' || jv === 'right') align = jv;
      }

      const runs = [];
      const foundImgs = [];

      for (const child of [...pNode.childNodes]) {
        if (child.localName !== 'r') continue;
        const rPr = [...child.childNodes].find((n) => n.localName === 'rPr');
        let bold = false;
        let italic = false;
        let fontSize = heading === 1 ? 18 : heading === 2 ? 14 : heading === 3 ? 12 : 11;
        if (rPr) {
          const bNode = [...rPr.childNodes].find((n) => n.localName === 'b');
          if (bNode && bNode.getAttribute('w:val') !== '0' && bNode.getAttribute('w:val') !== 'false') bold = true;
          const iNode = [...rPr.childNodes].find((n) => n.localName === 'i');
          if (iNode && iNode.getAttribute('w:val') !== '0' && iNode.getAttribute('w:val') !== 'false') italic = true;
          const szNode = [...rPr.childNodes].find((n) => n.localName === 'sz');
          const szVal = szNode && Number(szNode.getAttribute('w:val') || szNode.getAttribute('val'));
          if (szVal && szVal > 0) fontSize = szVal / 2;
        }

        // Check for embedded images inside run
        const blips = [...child.getElementsByTagNameNS('*', 'blip')];
        for (const bl of blips) {
          const rId = bl.getAttribute('r:embed') || bl.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed');
          if (rId && relMap[rId]) {
            const targetPath = 'word/' + relMap[rId].replace(/^\/+/, '');
            const mediaFile = z.file(targetPath);
            if (mediaFile) {
              const ext = /\.png$/i.test(targetPath) ? 'png' : 'jpg';
              const b64 = await mediaFile.async('base64');
              foundImgs.push({
                type: 'image',
                ext,
                dataUrl: 'data:image/' + (ext === 'png' ? 'png' : 'jpeg') + ';base64,' + b64,
              });
            }
          }
        }

        const txt = [...child.getElementsByTagNameNS('*', 't')].map((t) => t.textContent || '').join('');
        if (txt) runs.push({ text: txt, bold, italic, fontSize, fontFamily: 'Calibri' });
      }

      if (runs.length) {
        blocks.push({
          type: 'paragraph',
          heading,
          align,
          fontSize: runs[0].fontSize || 11,
          runs,
        });
      }
      for (const im of foundImgs) blocks.push(im);
    };

    for (const child of [...body.childNodes]) {
      if (child.localName === 'p') {
        await parseParagraph(child);
      } else if (child.localName === 'tbl') {
        const rows = [];
        for (const tr of [...child.childNodes].filter((n) => n.localName === 'tr')) {
          const cells = [];
          for (const tc of [...tr.childNodes].filter((n) => n.localName === 'tc')) {
            const cellText = [...tc.getElementsByTagNameNS('*', 'p')]
              .map((p) => [...p.getElementsByTagNameNS('*', 't')].map((t) => t.textContent || '').join(''))
              .filter(Boolean)
              .join('\n');
            cells.push({ text: cellText, runs: [{ text: cellText, bold: false, italic: false, fontSize: 10, fontFamily: 'Calibri' }] });
          }
          if (cells.length) rows.push(cells);
        }
        if (rows.length) {
          blocks.push({
            type: 'table',
            rows,
            colWidths: rows[0].map(() => 100),
            hasHeader: true,
          });
        }
      }
    }

    return { pages: [{ pageNum: 1, width: 595.28, height: 841.89, blocks }], ocrPagesCount: 0 };
  }

  /* --------------------------------------------------------------------------
   * 10. Formatted Vector PDF Builder (DOCX / Sheets / MD / HTML -> Selectable PDF)
   * -------------------------------------------------------------------------- */
  async function loadImageDims(dataUrl) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve({ w: im.naturalWidth || 400, h: im.naturalHeight || 300 });
      im.onerror = () => resolve(null);
      im.src = dataUrl;
    });
  }

  async function buildFormattedPdfFromModel(docModel) {
    const JsPDF = global.jspdf && global.jspdf.jsPDF;
    if (!JsPDF) throw new Error('PDF generator (jsPDF) is unavailable offline.');

    const doc = new JsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 48;
    const maxW = pageW - margin * 2;
    let y = margin;

    const ensureSpace = (neededH) => {
      if (y + neededH > pageH - margin) {
        doc.addPage();
        y = margin;
      }
    };

    const sanitizeForPdf = (s) =>
      String(s || '')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/\u2013/g, '-')
        .replace(/\u2014/g, '--')
        .replace(/\u2022/g, '*')
        .replace(/\u00A0/g, ' ');

    for (let pIdx = 0; pIdx < (docModel.pages || []).length; pIdx++) {
      if (pIdx > 0) {
        doc.addPage();
        y = margin;
      }
      const pg = docModel.pages[pIdx];
      for (const blk of pg.blocks || []) {
        if (blk.type === 'paragraph') {
          const fullText = sanitizeForPdf(blk.runs.map((r) => r.text).join('').trim());
          if (!fullText) {
            y += 8;
            continue;
          }
          const isBold = !!blk.heading || blk.runs.every((r) => r.bold);
          const isItalic = !blk.heading && blk.runs.every((r) => r.italic);
          const fontStyle = isBold && isItalic ? 'bolditalic' : isBold ? 'bold' : isItalic ? 'italic' : 'normal';
          const fontSize =
            blk.heading === 1 ? 18 : blk.heading === 2 ? 14.5 : blk.heading === 3 ? 12.5 : Math.max(9, Math.min(20, blk.fontSize || 11));

          if (blk.heading) y += blk.heading === 1 ? 10 : 6;
          doc.setFont('helvetica', fontStyle);
          doc.setFontSize(fontSize);
          doc.setTextColor(blk.heading ? 15 : 24, blk.heading ? 23 : 33, blk.heading ? 42 : 52);

          const lineH = fontSize * 1.42;
          const wrapped = doc.splitTextToSize(fullText, maxW);
          for (const line of wrapped) {
            ensureSpace(lineH);
            const tx = blk.align === 'center' ? pageW / 2 : blk.align === 'right' ? pageW - margin : margin;
            doc.text(line, tx, y, { align: blk.align || 'left' });
            y += lineH;
          }
          y += blk.heading ? 5 : 4;
        } else if (blk.type === 'table' && blk.rows && blk.rows.length) {
          y += 4;
          const cols = Math.max(1, Math.max(...blk.rows.map((r) => r.length)));
          const colW = maxW / cols;
          const pad = 5;
          const fontSize = cols > 6 ? 8 : 9.5;
          const lineH = fontSize * 1.35;

          for (let rIdx = 0; rIdx < blk.rows.length; rIdx++) {
            const row = blk.rows[rIdx];
            const isHdr = rIdx === 0 && blk.hasHeader;
            doc.setFont('helvetica', isHdr ? 'bold' : 'normal');
            doc.setFontSize(fontSize);

            const cellLines = Array.from({ length: cols }, (_, c) => {
              const txt = sanitizeForPdf((row[c] && row[c].text) || '');
              return doc.splitTextToSize(txt, Math.max(20, colW - pad * 2));
            });
            const maxLines = Math.max(1, ...cellLines.map((ls) => ls.length));
            const rowH = maxLines * lineH + pad * 2;
            ensureSpace(rowH);

            for (let c = 0; c < cols; c++) {
              const cx = margin + c * colW;
              if (isHdr) {
                doc.setFillColor(241, 245, 249);
                doc.rect(cx, y, colW, rowH, 'F');
              }
              doc.setDrawColor(203, 213, 225);
              doc.setLineWidth(0.5);
              doc.rect(cx, y, colW, rowH, 'S');
              doc.setTextColor(15, 23, 42);
              cellLines[c].forEach((ln, li) => {
                doc.text(ln, cx + pad, y + pad + fontSize * 0.85 + li * lineH);
              });
            }
            y += rowH;
          }
          y += 10;
        } else if (blk.type === 'image' && blk.dataUrl) {
          const dims = await loadImageDims(blk.dataUrl);
          if (dims && dims.w > 0 && dims.h > 0) {
            const drawW = Math.min(maxW, dims.w * 0.75);
            const drawH = drawW * (dims.h / dims.w);
            const clampedH = Math.min(pageH - margin * 2 - 20, drawH);
            const clampedW = clampedH * (dims.w / dims.h);
            ensureSpace(clampedH + 12);
            try {
              doc.addImage(blk.dataUrl, blk.ext === 'png' ? 'PNG' : 'JPEG', margin, y, clampedW, clampedH);
              y += clampedH + 12;
            } catch (_) {}
          }
        }
      }
    }

    return doc.output('blob');
  }

  async function buildFormattedPdfFromSheets(sheets) {
    const pages = (sheets || []).map((s, idx) => {
      const blocks = [];
      if (sheets.length > 1 && s.name) {
        blocks.push({
          type: 'paragraph',
          heading: 2,
          align: 'left',
          fontSize: 14,
          runs: [{ text: s.name, bold: true, italic: false, fontSize: 14, fontFamily: 'Calibri' }],
        });
      }
      const rows = (s.rows || []).map((r) =>
        r.map((cell) => ({ text: String(cell == null ? '' : cell) }))
      );
      if (rows.length) {
        blocks.push({
          type: 'table',
          rows,
          colWidths: rows[0].map(() => 100),
          hasHeader: true,
        });
      }
      return { pageNum: idx + 1, width: 595.28, height: 841.89, blocks };
    });
    return buildFormattedPdfFromModel({ pages, ocrPagesCount: 0 });
  }

  function parseMarkdownToModel(mdText) {
    const blocks = [];
    const lines = String(mdText || '').replace(/\r/g, '').split('\n');
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) continue;
      let heading = 0;
      let txt = l;
      if (/^###\s+/.test(l)) {
        heading = 3;
        txt = l.replace(/^###\s+/, '');
      } else if (/^##\s+/.test(l)) {
        heading = 2;
        txt = l.replace(/^##\s+/, '');
      } else if (/^#\s+/.test(l)) {
        heading = 1;
        txt = l.replace(/^#\s+/, '');
      }
      blocks.push({
        type: 'paragraph',
        heading,
        align: 'left',
        fontSize: heading === 1 ? 18 : heading === 2 ? 14 : heading === 3 ? 12 : 11,
        runs: [{ text: txt.replace(/\*\*(.+?)\*\*/g, '$1'), bold: !!heading, italic: false, fontSize: 11, fontFamily: 'Calibri' }],
      });
    }
    return { pages: [{ pageNum: 1, width: 595.28, height: 841.89, blocks }], ocrPagesCount: 0 };
  }

  global.PocketConverter = {
    analyzePdfDocument,
    buildEditableDocx,
    buildEditablePptx,
    buildSpreadsheetFromPdf,
    docModelToPlainText,
    docModelToMarkdown,
    docModelToHtml,
    parseDocxToModel,
    parseMarkdownToModel,
    buildFormattedPdfFromModel,
    buildFormattedPdfFromSheets,
  };
})(typeof window !== 'undefined' ? window : globalThis);
