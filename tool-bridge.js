/* PocketDocs Tool Bridge — Seamless cross-tool document & image handoff */
(function(){
 'use strict';

 const BRIDGE_TOOLS = [
  { id:'add',      title:'PrintFit',         sub:'Exact real-size print layout', accepts:['img','svg','pdf'], color:'#2563eb', svg:'<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 17h4"/>' },
  { id:'vector',   title:'Vector Studio',    sub:'Edit logos, icons & SVG',      accepts:['img','svg'],       color:'#6366f1', svg:'<path d="m12 3 8 8-8 10-8-10 8-8z"/><circle cx="12" cy="11" r="2.2"/><path d="M12 3v6"/>' },
  { id:'imgedit',  title:'Image Studio',     sub:'Layers, object select & FX',   accepts:['img','svg'],       color:'#8b5cf6', svg:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>' },
  { id:'bgrem',    title:'Background Cutout',sub:'Transparent cutout & backdrop',accepts:['img','svg'],       color:'#0ea5e9', svg:'<path d="M12 3l1.9 3.8L18 8.7l-3 2.9.7 4.2L12 13.8l-3.7 2 .7-4.2-3-2.9 4.1-1.9z"/>' },
  { id:'crop',     title:'Advanced Crop',    sub:'Trim, round or perspective',   accepts:['img','svg','pdf'], color:'#0d9488', svg:'<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>' },
  { id:'comp',     title:'Resize',           sub:'Shrink KB/MB or pixel size',   accepts:['img','svg','pdf'], color:'#059669', svg:'<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>' },
  { id:'collage',  title:'Image Collage',    sub:'Arrange in grid or strip',     accepts:['img','svg'],       color:'#ec4899', svg:'<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/>' },
  { id:'pp',       title:'Passport Photo',   sub:'Tile print sheet (4×6 / A4)',  accepts:['img','svg'],       color:'#db2777', svg:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>' },
  { id:'sign',     title:'Sign & Stamp',     sub:'Place signature on file',      accepts:['img','svg','pdf'], color:'#6366f1', svg:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>' },
  { id:'pdfed',    title:'PDF Editor',       sub:'Annotate, text & organize',    accepts:['img','svg','pdf'], color:'#dc2626', svg:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M9 15h6M12 12v6"/>' },
  { id:'conv',     title:'File Converter',   sub:'Convert format locally',       accepts:['img','svg','pdf','doc'], color:'#0284c7', svg:'<path d="M7 7h10l-3-3M17 17H7l3 3"/><path d="M17 7v4M7 17v-4"/>' },
  { id:'ms-merge', title:'Merge PDF',        sub:'Combine with other files',     accepts:['img','svg','pdf'], color:'#7c3aed', svg:'<path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M12 11v6M9 14h6"/>' },
  { id:'ms-split', title:'Split / Organize', sub:'Extract or reorder pages',     accepts:['pdf'],             color:'#7c3aed', svg:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>' },
  { id:'ocr',      title:'OCR Scanner',      sub:'Extract text from image/PDF',  accepts:['img','svg','pdf'], color:'#4f46e5', svg:'<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M7 9h10M7 12h10"/>' },
  { id:'red',      title:'Redact & Mask',    sub:'Hide sensitive details',       accepts:['img','svg','pdf'], color:'#e11d48', svg:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h6"/>' },
  { id:'lock',     title:'PDF Lock',         sub:'Password protect or unlock',   accepts:['pdf'],             color:'#0f766e', svg:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' },
  { id:'meta',     title:'Metadata Stripper',sub:'Remove hidden EXIF / tags',    accepts:['img','pdf'],       color:'#334155', svg:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
  { id:'qr',       title:'QR Scanner',       sub:'Decode QR from image/PDF',     accepts:['img','svg','pdf'], color:'#0891b2', svg:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>' },
  { id:'zip',      title:'ZIP Archive',      sub:'Pack into ZIP or extract',     accepts:['img','svg','pdf','doc','zip'], color:'#ca8a04', svg:'<path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/>' }
 ];

 // Tools that accept raw SVG natively without rasterization
 const NATIVE_SVG_TOOLS = new Set(['vector', 'conv', 'zip']);

 function classifyFile(fileOrExt) {
  let name = '', mime = '';
  if (typeof fileOrExt === 'string') {
   name = '.' + fileOrExt.replace(/^\./, '').toLowerCase();
  } else if (fileOrExt) {
   name = (fileOrExt.name || '').toLowerCase();
   mime = (fileOrExt.type || '').toLowerCase();
  }
  if (mime === 'image/svg+xml' || /\.svg$/i.test(name)) return 'svg';
  if (mime === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (mime === 'application/zip' || /\.zip$/i.test(name)) return 'zip';
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|bmp|gif|avif|ico)$/i.test(name)) return 'img';
  return 'doc';
 }

 async function rasterizeSvgFile(svgFile, maxDim = 2048) {
  const txt = await svgFile.text();
  const blob = new Blob([txt], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
   const img = await new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no(new Error('Failed to render SVG image.'));
    im.src = url;
   });
   let w = img.naturalWidth || 1024;
   let h = img.naturalHeight || 1024;
   // Upscale small SVGs to crisp print resolution, cap huge ones
   const target = Math.max(w, h) < 1024 ? 1536 : Math.min(maxDim, Math.max(w, h));
   const sc = target / Math.max(1, w, h);
   w = Math.max(16, Math.round(w * sc));
   h = Math.max(16, Math.round(h * sc));
   const cv = document.createElement('canvas');
   cv.width = w; cv.height = h;
   const ctx = cv.getContext('2d');
   ctx.drawImage(img, 0, 0, w, h);
   const pngBlob = await new Promise(r => cv.toBlob(r, 'image/png'));
   const base = (svgFile.name || 'vector').replace(/\.svg$/i, '');
   return new File([pngBlob], base + '.png', { type: 'image/png', lastModified: Date.now() });
  } finally {
   URL.revokeObjectURL(url);
  }
 }

 function getCompatibleTools(kind, sourceToolId, encrypted) {
  if (encrypted) return BRIDGE_TOOLS.filter(t => t.id === 'lock');
  return BRIDGE_TOOLS.filter(t => {
   if (t.id === sourceToolId) return false;
   if (sourceToolId === 'ms' && (t.id === 'ms-merge' || t.id === 'ms-split')) return false;
   return t.accepts.includes(kind);
  });
 }

 async function sendFileToTool(targetToolId, file) {
  if (!file || typeof window.openToolWithFile !== 'function') return;
  if (typeof window._clearScrollLocks === 'function') window._clearScrollLocks();
  else {
   if (typeof window._exitVsFs === 'function') window._exitVsFs();
   document.body.classList.remove('vs-fs-open', 'pf-pv-fs-open', 'pv-drag-active');
   const vsWs = document.getElementById('vs_ws');
   if (vsWs) vsWs.classList.remove('vs-full');
  }
  let outFile = file;
  if (classifyFile(file) === 'svg' && !NATIVE_SVG_TOOLS.has(targetToolId)) {
   outFile = await rasterizeSvgFile(file, 2048);
  }
  await window.openToolWithFile(targetToolId, outFile);
  const meta = BRIDGE_TOOLS.find(t => t.id === targetToolId);
  if (typeof window.showToast === 'function' && meta) {
   window.showToast(`Opened "${outFile.name}" in ${meta.title}`);
  }
 }

 // Fallback canvas snapshot exporter for tools without a dedicated _toolExporters entry
 async function snapshotFromCanvas(canvasId, filename, mime) {
  const cv = document.getElementById(canvasId);
  if (!cv || !cv.width || !cv.height) return null;
  const blob = await new Promise(r => cv.toBlob(r, mime || 'image/png', 0.95));
  if (!blob) return null;
  return new File([blob], filename, { type: mime || 'image/png', lastModified: Date.now() });
 }

 async function getLiveFileFromTool(sourceToolId, targetToolId) {
  if (window._toolExporters && typeof window._toolExporters[sourceToolId] === 'function') {
   return await window._toolExporters[sourceToolId]({ targetTool: targetToolId });
  }
  if (sourceToolId === 'qr') {
   return await snapshotFromCanvas('qr_cv', 'qr-code.png', 'image/png');
  }
  if (sourceToolId === 'imgedit') {
   return await snapshotFromCanvas('ie_cv', 'edited-photo.png', 'image/png');
  }
  if (sourceToolId === 'bgrem') {
   return await snapshotFromCanvas('bg_cv', 'cutout.png', 'image/png');
  }
  if (sourceToolId === 'crop') {
   return await snapshotFromCanvas('cp_cv', 'cropped.png', 'image/png');
  }
  if (sourceToolId === 'collage') {
   return await snapshotFromCanvas('cg_cv', 'collage.png', 'image/png');
  }
  return null;
 }

 // Modal / Sheet UI for "Send to Tool"
 let modalEl = null;

 function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.id = 'pb_modal';
  modalEl.className = 'pb-modal';
  modalEl.hidden = true;
  modalEl.innerHTML = `
   <div class="pb-backdrop" id="pb_bg"></div>
   <div class="pb-sheet" role="dialog" aria-modal="true" aria-labelledby="pb_title">
    <div class="pb-hd">
     <div>
      <h3 id="pb_title">Send to another tool</h3>
      <p id="pb_sub">Pass your current work directly without downloading</p>
     </div>
     <button type="button" class="g sm ico-btn" id="pb_close" aria-label="Close">✕</button>
    </div>
    <div class="pb-grid" id="pb_grid"></div>
   </div>
  `;
  document.body.appendChild(modalEl);
  modalEl.querySelector('#pb_bg').onclick = closeMenu;
  modalEl.querySelector('#pb_close').onclick = closeMenu;
  document.addEventListener('keydown', e => {
   if (e.key === 'Escape' && modalEl && !modalEl.hidden) closeMenu();
  });
  return modalEl;
 }

 function closeMenu() {
  if (modalEl) modalEl.hidden = true;
 }

 function openMenu(sourceToolId, _anchorEl, opts) {
  const m = ensureModal();
  const grid = m.querySelector('#pb_grid');
  const sub = m.querySelector('#pb_sub');
  const explicitFile = opts && opts.file ? opts.file : null;
  const kind = opts && opts.kind ? opts.kind : (explicitFile ? classifyFile(explicitFile) : (sourceToolId === 'vector' ? 'svg' : 'img'));
  const targets = getCompatibleTools(kind, sourceToolId, opts && opts.encrypted);

  if (sub) {
   sub.textContent = explicitFile
    ? `Open "${explicitFile.name}" directly in ${targets.length} compatible tools`
    : `Pass your current work directly into any of ${targets.length} tools`;
  }

  grid.innerHTML = '';
  targets.forEach(t => {
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.className = 'pb-item';
   btn.innerHTML = `
    <span class="pb-ic" style="background:${t.color}"><svg viewBox="0 0 24 24">${t.svg}</svg></span>
    <span class="pb-txt"><b></b><small></small></span>
    <span class="pb-arr" aria-hidden="true">→</span>
   `;
   btn.querySelector('b').textContent = t.title;
   btn.querySelector('small').textContent = t.sub;
   btn.onclick = async () => {
    btn.disabled = true;
    try {
     const file = explicitFile || await getLiveFileFromTool(sourceToolId, t.id);
     if (!file) {
      if (typeof window.showToast === 'function') window.showToast('Nothing ready to send yet.');
      btn.disabled = false;
      return;
     }
     closeMenu();
     // Close viewer modal if open
     const vw = document.getElementById('viewer');
     if (vw && !vw.hidden) vw.hidden = true;
     await sendFileToTool(t.id, file);
    } catch (err) {
     if (typeof window.showToast === 'function') window.showToast('Transfer failed: ' + (err.message || err));
     btn.disabled = false;
    }
   };
   grid.appendChild(btn);
  });

  m.hidden = false;
 }

 // Inject seamless "Send to ↗" buttons into existing tools & Document Viewer
 function wireExistingTools() {
  const SEND_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';

  const addStudioSendBtn = (selector, toolId, btnId) => {
   if (document.getElementById(btnId)) return;
   const host = document.querySelector(selector);
   if (!host) return;
   const saveBtn = host.querySelector('.studio-save');
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.id = btnId;
   btn.className = 'g sm pb-send-btn';
   btn.title = 'Send current work directly to another tool (e.g. PrintFit, Resize, Crop, Vector Studio)';
   btn.innerHTML = SEND_SVG + '<span>Send</span>';
   btn.onclick = e => openMenu(toolId, e.currentTarget);
   if (saveBtn) host.insertBefore(btn, saveBtn);
   else host.appendChild(btn);
  };

  addStudioSendBtn('#v-imgedit .studio-top-acts', 'imgedit', 'ie_send_btn');
  addStudioSendBtn('#v-bgrem .studio-top-acts', 'bgrem', 'bg_send_btn');
  addStudioSendBtn('#v-crop .studio-top-acts', 'crop', 'cp_send_btn');
  addStudioSendBtn('#v-collage .studio-top-acts', 'collage', 'cg_send_btn');

  // Light / Dark Checkerboard Stage Toggle for Image Editor & Background Cutout
  const STAGE_TOG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none"/></svg>';
  const addStageBackdropToggle = (stageSel, btnId) => {
   if (document.getElementById(btnId)) return;
   const stage = document.querySelector(stageSel);
   if (!stage) return;
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.id = btnId;
   btn.className = 'stage-bg-tog';
   btn.title = 'Switch light / dark stage backdrop';
   btn.setAttribute('aria-label', 'Switch light or dark stage backdrop');
   btn.innerHTML = STAGE_TOG_SVG;
   btn.onclick = () => {
    const on = stage.classList.toggle('stage-light');
    btn.title = on ? 'Switch to dark stage backdrop' : 'Switch to light stage backdrop';
   };
   stage.insertBefore(btn, stage.firstChild);
  };
  addStageBackdropToggle('#v-imgedit .studio-canvas-wrap', 'ie_stage_bg_btn');
  addStageBackdropToggle('#bg_stage', 'bg_stage_bg_btn');

  // QR Studio output bar: add "Send QR to Tool ↗"
  const qrOut = document.getElementById('qr_out');
  if (qrOut && !document.getElementById('qr_send_btn')) {
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.id = 'qr_send_btn';
   btn.className = 'g sm';
   btn.style.cssText = 'width:100%;margin-top:6px;display:inline-flex;align-items:center;justify-content:center;gap:6px';
   btn.innerHTML = SEND_SVG + '<span>Send QR to PrintFit / Vector / Other Tool…</span>';
   btn.onclick = e => openMenu('qr', e.currentTarget);
   qrOut.appendChild(btn);
  }

  // Document Viewer (#viewer): add "Open in Tool ↗" button so saved docs from My Documents can jump to any tool
  const vActs = document.querySelector('#viewer .vbar-acts');
  if (vActs && !document.getElementById('v_send')) {
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.id = 'v_send';
   btn.className = 'vbtn sec';
   btn.innerHTML = SEND_SVG + '<span>Open in Tool</span>';
   btn.onclick = e => {
    const r = window._curViewerDoc;
    if (!r || !r.pdf) {
     if (typeof window.showToast === 'function') window.showToast('No file available to transfer.');
     return;
    }
    const ext = String(r.ext || 'pdf').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'pdf';
    const base = String(r.title || r.tool || 'document').trim().replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-') || 'document';
    const mime = r.pdf.type || (ext === 'pdf' ? 'application/pdf' : ext === 'svg' ? 'image/svg+xml' : ext === 'png' ? 'image/png' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'webp' ? 'image/webp' : 'application/octet-stream');
    const file = new File([r.pdf], base + '.' + ext, { type: mime, lastModified: Date.now() });
    openMenu('docs', e.currentTarget, { file });
   };
   const closeBtn = document.getElementById('vc');
   if (closeBtn) vActs.insertBefore(btn, closeBtn);
   else vActs.appendChild(btn);
  }
 }

 window.PocketBridge = {
  TOOLS: BRIDGE_TOOLS,
  classifyFile,
  rasterizeSvgFile,
  getCompatibleTools,
  sendFileToTool,
  openMenu,
  closeMenu
 };

 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireExistingTools);
 else wireExistingTools();
})();
