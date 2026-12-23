/* PocketDocs Vector Studio — Lightweight SVG Logo, Icon & Vector Editor */
(function(){
 'use strict';

 const SVG_NS = 'http://www.w3.org/2000/svg';
 const XLINK_NS = 'http://www.w3.org/1999/xlink';

 const SWATCHES = [
  '#2563eb','#7c3aed','#db2777','#e11d48','#ea580c','#d97706',
  '#059669','#0891b2','#0f172a','#475569','#94a3b8','#ffffff'
 ];

 const ICON_LIB = [
  { id:'star', name:'Star', d:'M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.4l1.2-6.5L2.5 9.3l6.6-.9z' },
  { id:'shield', name:'Shield', d:'M12 2.5L4 6v5.5c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V6l-8-3.5z' },
  { id:'bolt', name:'Bolt', d:'M13.5 2L4.5 13.5h6.2L9.5 22l9.5-12h-6.3L13.5 2z' },
  { id:'crown', name:'Crown', d:'M3 18h18v2.2H3V18zm0-1.8L5 7.5l4.5 4L12 5l2.5 6.5L19 7.5l2 8.7H3z' },
  { id:'heart', name:'Heart', d:'M12 21.2l-1.3-1.2C5.4 15.2 2 12.1 2 8.3 2 5.2 4.4 2.8 7.5 2.8c1.7 0 3.4.8 4.5 2.1 1.1-1.3 2.8-2.1 4.5-2.1 3.1 0 5.5 2.4 5.5 5.5 0 3.8-3.4 6.9-8.7 11.7L12 21.2z' },
  { id:'leaf', name:'Leaf', d:'M20.5 3.5C13 3.5 6 7 4.5 15.5c-.4 2.1.6 4.1 2.5 4.8 1.9.7 4.1.2 5.8-1.2 4.6-3.7 7.7-9.1 7.7-15.6zM6.5 18.5c2.2-3.2 5.4-6.3 9.5-8.5' },
  { id:'flame', name:'Flame', d:'M12.3 2.2c.6 3.5-2.4 5.4-2.4 8.2 0 1.3.9 2.3 2.1 2.3 1.4 0 2.3-1.2 2.2-2.7 2.8 1.8 4.3 4.4 4.3 7.1 0 3.4-2.8 6.1-6.5 6.1S5.5 20.5 5.5 17c0-4.2 3.3-7.6 6.8-14.8z' },
  { id:'diamond', name:'Diamond', d:'M12 2.5L21.5 12 12 21.5 2.5 12 12 2.5z' },
  { id:'sparkle', name:'Sparkle', d:'M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z' },
  { id:'hex', name:'Hexagon', d:'M12 2l8.7 5v10L12 22l-8.7-5V7L12 2z' },
  { id:'check', name:'Badge Check', d:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2L6.8 12.2l1.6-1.6 2.4 2.4 5.2-5.2 1.6 1.6-6.8 6.8z' },
  { id:'rocket', name:'Rocket', d:'M12 2c3.8 2.1 6 6.2 6 10.7v2.8l-3.2 2.2H9.2L6 15.5v-2.8C6 8.2 8.2 4.1 12 2zm0 5.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM6 13.5l-3 3v3l3.5-1.5M18 13.5l3 3v3l-3.5-1.5' },
  { id:'award', name:'Award', d:'M12 2.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm-3.5 13L7 22l5-2.5L17 22l-1.5-6.5' },
  { id:'globe', name:'Globe', d:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-7.5 10h15M12 2.5c2.6 2.7 4 6 4 9.5s-1.4 6.8-4 9.5c-2.6-2.7-4-6-4-9.5s1.4-6.8 4-9.5z' },
  { id:'gear', name:'Gear', d:'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.6 2.2l-1.9-.5a6.8 6.8 0 0 0-.7-1.6l1-1.7-1.8-1.8-1.7 1a6.8 6.8 0 0 0-1.6-.7l-.5-1.9h-2.8l-.5 1.9a6.8 6.8 0 0 0-1.6.7l-1.7-1-1.8 1.8 1 1.7a6.8 6.8 0 0 0-.7 1.6l-1.9.5v2.6l1.9.5c.2.6.4 1.1.7 1.6l-1 1.7 1.8 1.8 1.7-1c.5.3 1 .5 1.6.7l.5 1.9h2.8l.5-1.9c.6-.2 1.1-.4 1.6-.7l1.7 1 1.8-1.8-1-1.7c.3-.5.5-1 .7-1.6l1.9-.5v-2.6z' },
  { id:'camera', name:'Camera', d:'M4 7.5h3l1.6-2.5h6.8L17 7.5h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zm8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' },
  { id:'music', name:'Music', d:'M9 18.5a2.8 2.8 0 1 1-2.8-2.8c.5 0 1 .1 1.4.4V6.2L19 4v10.5a2.8 2.8 0 1 1-1.4-2.4V7.2L9 8.7v9.8z' },
  { id:'ribbon', name:'Ribbon', d:'M4 6h16l-2.5 5L20 16H4l2.5-5L4 6z' },
  { id:'paw', name:'Paw Print', d:'M12 13.4c-2.6 0-5.1 2.2-5.1 4.6 0 1.4 1 2.3 2.4 2.3 1.1 0 1.8-.5 2.7-.5s1.6.5 2.7.5c1.4 0 2.4-.9 2.4-2.3 0-2.4-2.5-4.6-5.1-4.6zM6.4 12.6c1.2-.2 1.9-1.6 1.6-3.1-.3-1.4-1.4-2.4-2.6-2.2-1.2.2-1.9 1.6-1.6 3.1.3 1.4 1.4 2.4 2.6 2.2zm11.2 0c1.2.2 2.3-.8 2.6-2.2.3-1.5-.4-2.9-1.6-3.1-1.2-.2-2.3.8-2.6 2.2-.3 1.5.4 2.9 1.6 3.1zM9.8 10.6c1.2-.1 2.1-1.5 2-3-.1-1.6-1.1-2.8-2.3-2.7-1.2.1-2.1 1.5-2 3 .1 1.6 1.1 2.8 2.3 2.7zm4.4 0c1.2.1 2.2-1.1 2.3-2.7.1-1.5-.8-2.9-2-3-1.2-.1-2.2 1.1-2.3 2.7-.1 1.5.8 2.9 2 3z' }
 ];

 const ARTBOARD_PRESETS = [
  { id:'logo', label:'Logo 512×512', w:512, h:512 },
  { id:'icon', label:'App Icon 1024×1024', w:1024, h:1024 },
  { id:'badge', label:'Badge 400×400', w:400, h:400 },
  { id:'banner', label:'Banner 1200×630', w:1200, h:630 },
  { id:'a4', label:'A4 Print 794×1123', w:794, h:1123 }
 ];

 let _idSeq = 1;
 const uid = () => 'vs_' + (_idSeq++);
 const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
 const round1 = v => Math.round(v * 10) / 10;
 const escXml = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

 function buildPolygonPoints(x, y, w, h, sides, isStar, innerRatio) {
  const cx = x + w / 2, cy = y + h / 2, rx = Math.abs(w) / 2, ry = Math.abs(h) / 2;
  const n = Math.max(3, Math.round(sides || 6));
  const total = isStar ? n * 2 : n;
  const pts = [];
  for (let i = 0; i < total; i++) {
   const ang = -Math.PI / 2 + (i * Math.PI * 2) / total;
   const r = (isStar && i % 2 === 1) ? clamp(innerRatio || 0.45, 0.15, 0.9) : 1;
   pts.push(round1(cx + Math.cos(ang) * rx * r) + ',' + round1(cy + Math.sin(ang) * ry * r));
  }
  return pts.join(' ');
 }

 function smoothFreehandPath(pts) {
  if (!pts || pts.length < 2) return '';
  // Downsample points that are too close
  const filtered = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
   const prev = filtered[filtered.length - 1];
   const dx = pts[i].x - prev.x, dy = pts[i].y - prev.y;
   if (dx * dx + dy * dy >= 12) filtered.push(pts[i]);
  }
  if (filtered.length < 2) filtered.push(pts[pts.length - 1]);
  let d = `M ${round1(filtered[0].x)} ${round1(filtered[0].y)}`;
  if (filtered.length === 2) {
   return d + ` L ${round1(filtered[1].x)} ${round1(filtered[1].y)}`;
  }
  for (let i = 1; i < filtered.length - 1; i++) {
   const mx = (filtered[i].x + filtered[i + 1].x) / 2;
   const my = (filtered[i].y + filtered[i + 1].y) / 2;
   d += ` Q ${round1(filtered[i].x)} ${round1(filtered[i].y)} ${round1(mx)} ${round1(my)}`;
  }
  const last = filtered[filtered.length - 1];
  d += ` L ${round1(last.x)} ${round1(last.y)}`;
  return d;
 }

 function penNodesToPath(nodes, closed) {
  if (!nodes || !nodes.length) return '';
  let d = `M ${round1(nodes[0].x)} ${round1(nodes[0].y)}`;
  for (let i = 1; i < nodes.length; i++) {
   const a = nodes[i - 1], b = nodes[i];
   const hasC = a.ox != null || b.ix != null;
   if (hasC) {
    const c1x = a.ox != null ? a.ox : a.x;
    const c1y = a.oy != null ? a.oy : a.y;
    const c2x = b.ix != null ? b.ix : b.x;
    const c2y = b.iy != null ? b.iy : b.y;
    d += ` C ${round1(c1x)} ${round1(c1y)}, ${round1(c2x)} ${round1(c2y)}, ${round1(b.x)} ${round1(b.y)}`;
   } else {
    d += ` L ${round1(b.x)} ${round1(b.y)}`;
   }
  }
  if (closed && nodes.length > 2) {
   const a = nodes[nodes.length - 1], b = nodes[0];
   if (a.ox != null || b.ix != null) {
    const c1x = a.ox != null ? a.ox : a.x;
    const c1y = a.oy != null ? a.oy : a.y;
    const c2x = b.ix != null ? b.ix : b.x;
    const c2y = b.iy != null ? b.iy : b.y;
    d += ` C ${round1(c1x)} ${round1(c1y)}, ${round1(c2x)} ${round1(c2y)}, ${round1(b.x)} ${round1(b.y)} Z`;
   } else {
    d += ' Z';
   }
  }
  return d;
 }

 function defaultStyle() {
  return {
   fill: '#2563eb',
   fillNone: false,
   grad: false,
   grad2: '#7c3aed',
   gradAng: 45,
   stroke: '#0f172a',
   strokeNone: true,
   strokeWidth: 4,
   dash: 'solid',
   opacity: 1
  };
 }

 function initVectorStudio() {
  const host = document.getElementById('v-vector');
  if (!host || host.dataset.vsInit === '1') return;
  host.dataset.vsInit = '1';

  const $ = id => document.getElementById(id);

  // State
  let artW = 512, artH = 512, artBg = 'transparent';
  let showGrid = true, snapGrid = false, gridStep = 16;
  let zoom = 1;
  let tool = 'select';
  let items = [];
  let selIds = [];
  let hist = [];
  let histIdx = -1;
  let curStyle = defaultStyle();
  let penNodes = [];
  let penDragging = false;
  let freePts = [];
  let drawAction = null; // { mode, startX, startY, item, origItems, handle, origBox, center, startAng }
  let activeGuides = { x: false, y: false };
  let docTitle = 'vector-design';

  const svg = $('vs_svg');
  const stageWrap = $('vs_stage_wrap');
  const artGroup = $('vs_art_group');
  const overlayGroup = $('vs_overlay_group');
  const bgRect = $('vs_bg_rect');
  const gridRect = $('vs_grid_rect');
  const defsEl = $('vs_defs');

  if (!svg) return;

  function cloneItems(arr) {
   return JSON.parse(JSON.stringify(arr));
  }

  function pushHistory() {
   const snap = JSON.stringify({ artW, artH, artBg, items });
   if (histIdx >= 0 && hist[histIdx] === snap) return;
   hist = hist.slice(0, histIdx + 1);
   hist.push(snap);
   if (hist.length > 50) hist.shift();
   histIdx = hist.length - 1;
   syncUndoUI();
  }

  function restoreHistory(idx) {
   if (idx < 0 || idx >= hist.length) return;
   histIdx = idx;
   const data = JSON.parse(hist[histIdx]);
   artW = data.artW; artH = data.artH; artBg = data.artBg;
   items = data.items || [];
   selIds = selIds.filter(id => items.some(it => it.id === id));
   syncArtboardUI();
   render();
   syncInspector();
   renderLayers();
   syncUndoUI();
  }

  function syncUndoUI() {
   if ($('vs_undo')) $('vs_undo').disabled = histIdx <= 0;
   if ($('vs_redo')) $('vs_redo').disabled = histIdx >= hist.length - 1;
  }

  function getSelected() {
   return items.filter(it => selIds.includes(it.id));
  }

  function getPrimary() {
   return selIds.length ? items.find(it => it.id === selIds[selIds.length - 1]) || null : null;
  }

  function snapVal(v) {
   return snapGrid ? Math.round(v / gridStep) * gridStep : round1(v);
  }

  function clientToSvg(clientX, clientY) {
   const rect = svg.getBoundingClientRect();
   const sx = artW / Math.max(1, rect.width);
   const sy = artH / Math.max(1, rect.height);
   return {
    x: (clientX - rect.left) * sx,
    y: (clientY - rect.top) * sy
   };
  }

  function itemBBox(it) {
   if (it.type === 'line') {
    const x1 = Math.min(it.x, it.x2), y1 = Math.min(it.y, it.y2);
    const x2 = Math.max(it.x, it.x2), y2 = Math.max(it.y, it.y2);
    return { x: x1, y: y1, w: Math.max(10, x2 - x1), h: Math.max(10, y2 - y1) };
   }
   if (it.type === 'text') {
    if (it.arcRadius > 0) {
     const r = it.arcRadius + (it.fontSize || 32) * 0.5;
     return { x: it.x - r, y: it.y - r, w: r * 2, h: r * 2 };
    }
    const sz = it.fontSize || 48;
    const txt = it.text || 'Text';
    const estW = Math.max(40, txt.length * sz * 0.62 + (it.letterSpacing || 0) * Math.max(0, txt.length - 1));
    const estH = sz * 1.25;
    let bx = it.x;
    if (it.align === 'middle') bx = it.x - estW / 2;
    else if (it.align === 'end') bx = it.x - estW;
    return { x: bx, y: it.y - sz * 0.95, w: estW, h: estH };
   }
   return {
    x: it.x || 0,
    y: it.y || 0,
    w: Math.max(4, it.w || 40),
    h: Math.max(4, it.h || 40)
   };
  }

  function applyCommonAttrs(el, it, defsBucket) {
   el.setAttribute('data-id', it.id);
   el.setAttribute('opacity', String(it.opacity != null ? it.opacity : 1));
   if (it.type === 'line' || it.type === 'freehand') {
    el.setAttribute('fill', it.fillNone !== false ? 'none' : (it.fill || 'none'));
   } else if (it.fillNone) {
    el.setAttribute('fill', 'none');
   } else if (it.grad) {
    const gid = 'g_' + it.id;
    const ang = ((it.gradAng || 45) % 360) * Math.PI / 180;
    const x1 = 50 - Math.cos(ang) * 50, y1 = 50 - Math.sin(ang) * 50;
    const x2 = 50 + Math.cos(ang) * 50, y2 = 50 + Math.sin(ang) * 50;
    const lg = document.createElementNS(SVG_NS, 'linearGradient');
    lg.setAttribute('id', gid);
    lg.setAttribute('x1', round1(x1) + '%');
    lg.setAttribute('y1', round1(y1) + '%');
    lg.setAttribute('x2', round1(x2) + '%');
    lg.setAttribute('y2', round1(y2) + '%');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', it.fill || '#2563eb');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', it.grad2 || '#7c3aed');
    lg.append(s1, s2);
    defsBucket.appendChild(lg);
    el.setAttribute('fill', `url(#${gid})`);
   } else {
    el.setAttribute('fill', it.fill || '#2563eb');
   }

   if (it.strokeNone || !(it.strokeWidth > 0)) {
    el.setAttribute('stroke', 'none');
   } else {
    el.setAttribute('stroke', it.stroke || '#0f172a');
    el.setAttribute('stroke-width', String(it.strokeWidth));
    el.setAttribute('stroke-linecap', 'round');
    el.setAttribute('stroke-linejoin', 'round');
    if (it.dash === 'dashed') el.setAttribute('stroke-dasharray', `${it.strokeWidth * 3} ${it.strokeWidth * 2}`);
    else if (it.dash === 'dotted') el.setAttribute('stroke-dasharray', `1 ${it.strokeWidth * 2.2}`);
   }

   const b = itemBBox(it);
   const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
   const tParts = [];
   if (it.rot) tParts.push(`rotate(${round1(it.rot)} ${round1(cx)} ${round1(cy)})`);
   if (it.flipH || it.flipV) {
    tParts.push(`translate(${round1(cx)} ${round1(cy)}) scale(${it.flipH ? -1 : 1} ${it.flipV ? -1 : 1}) translate(${round1(-cx)} ${round1(-cy)})`);
   }
   if (tParts.length) el.setAttribute('transform', tParts.join(' '));
   if (it.clipCircle && it.clipCircle.r > 0) {
    const cid = 'cp_' + it.id;
    const cp = document.createElementNS(SVG_NS, 'clipPath');
    cp.setAttribute('id', cid);
    const cc = document.createElementNS(SVG_NS, 'circle');
    cc.setAttribute('cx', String(round1(it.clipCircle.cx)));
    cc.setAttribute('cy', String(round1(it.clipCircle.cy)));
    cc.setAttribute('r', String(round1(it.clipCircle.r)));
    cp.appendChild(cc);
    defsBucket.appendChild(cp);
    el.setAttribute('clip-path', `url(#${cid})`);
   }
  }

  function createSvgElementForItem(it, defsBucket) {
   let el;
   if (it.type === 'rect') {
    el = document.createElementNS(SVG_NS, 'rect');
    el.setAttribute('x', round1(it.x));
    el.setAttribute('y', round1(it.y));
    el.setAttribute('width', round1(Math.max(1, it.w)));
    el.setAttribute('height', round1(Math.max(1, it.h)));
    if (it.rx) { el.setAttribute('rx', round1(it.rx)); el.setAttribute('ry', round1(it.rx)); }
    applyCommonAttrs(el, it, defsBucket);
   } else if (it.type === 'ellipse') {
    el = document.createElementNS(SVG_NS, 'ellipse');
    el.setAttribute('cx', round1(it.x + it.w / 2));
    el.setAttribute('cy', round1(it.y + it.h / 2));
    el.setAttribute('rx', round1(Math.max(1, it.w / 2)));
    el.setAttribute('ry', round1(Math.max(1, it.h / 2)));
    applyCommonAttrs(el, it, defsBucket);
   } else if (it.type === 'poly') {
    el = document.createElementNS(SVG_NS, 'polygon');
    el.setAttribute('points', buildPolygonPoints(it.x, it.y, it.w, it.h, it.sides || 6, !!it.isStar, it.innerRatio || 0.45));
    applyCommonAttrs(el, it, defsBucket);
   } else if (it.type === 'line') {
    el = document.createElementNS(SVG_NS, 'line');
    el.setAttribute('x1', round1(it.x));
    el.setAttribute('y1', round1(it.y));
    el.setAttribute('x2', round1(it.x2));
    el.setAttribute('y2', round1(it.y2));
    applyCommonAttrs(el, it, defsBucket);
    if (it.arrow) {
     const mid = 'arr_' + it.id;
     const mk = document.createElementNS(SVG_NS, 'marker');
     mk.setAttribute('id', mid);
     mk.setAttribute('viewBox', '0 0 10 10');
     mk.setAttribute('refX', '8'); mk.setAttribute('refY', '5');
     mk.setAttribute('markerWidth', '6'); mk.setAttribute('markerHeight', '6');
     mk.setAttribute('orient', 'auto-start-reverse');
     const mp = document.createElementNS(SVG_NS, 'path');
     mp.setAttribute('d', 'M 0 1.5 L 9 5 L 0 8.5 z');
     mp.setAttribute('fill', it.stroke || '#0f172a');
     mk.appendChild(mp);
     defsBucket.appendChild(mk);
     el.setAttribute('marker-end', `url(#${mid})`);
    }
   } else if (it.type === 'path' || it.type === 'freehand' || it.type === 'icon') {
    // Icon & scaled path use a nested <g> or transformed <path>
    if (it.viewBoxW && it.viewBoxH) {
     const g = document.createElementNS(SVG_NS, 'g');
     g.setAttribute('data-id', it.id);
     const sx = (it.w || 100) / it.viewBoxW;
     const sy = (it.h || 100) / it.viewBoxH;
     const b = itemBBox(it);
     const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
     const tParts = [];
     if (it.rot) tParts.push(`rotate(${round1(it.rot)} ${round1(cx)} ${round1(cy)})`);
     if (it.flipH || it.flipV) {
      tParts.push(`translate(${round1(cx)} ${round1(cy)}) scale(${it.flipH ? -1 : 1} ${it.flipV ? -1 : 1}) translate(${round1(-cx)} ${round1(-cy)})`);
     }
     tParts.push(`translate(${round1(it.x)} ${round1(it.y)}) scale(${round1(sx)} ${round1(sy)})`);
     g.setAttribute('transform', tParts.join(' '));
     const p = document.createElementNS(SVG_NS, 'path');
     p.setAttribute('d', it.d || '');
     // Apply fill/stroke to path, with unscaled stroke width
     const copy = Object.assign({}, it, { rot: 0, flipH: false, flipV: false, strokeWidth: (it.strokeWidth || 0) / Math.max(0.1, (sx + sy) / 2) });
     applyCommonAttrs(p, copy, defsBucket);
     p.removeAttribute('data-id');
     g.appendChild(p);
     return g;
    } else {
     el = document.createElementNS(SVG_NS, 'path');
     el.setAttribute('d', it.d || '');
     applyCommonAttrs(el, it, defsBucket);
    }
   } else if (it.type === 'text') {
    el = document.createElementNS(SVG_NS, 'text');
    el.setAttribute('font-family', it.fontFamily || 'Inter, system-ui, sans-serif');
    el.setAttribute('font-size', String(it.fontSize || 48));
    el.setAttribute('font-weight', String(it.fontWeight || 700));
    el.setAttribute('text-anchor', it.align || 'middle');
    if (it.letterSpacing) el.setAttribute('letter-spacing', String(it.letterSpacing));
    if (it.arcRadius > 0) {
     const pid = 'tp_' + it.id;
     const r = it.arcRadius;
     const cx = round1(it.x), cy = round1(it.y);
     const p = document.createElementNS(SVG_NS, 'path');
     p.setAttribute('id', pid);
     // Top arc: clockwise from 9 o'clock over top to 3 o'clock; Bottom arc: counter-clockwise from 9 o'clock under bottom to 3 o'clock
     const d = it.arcBottom
      ? `M ${round1(cx - r)} ${cy} A ${r} ${r} 0 1 0 ${round1(cx + r)} ${cy}`
      : `M ${round1(cx - r)} ${cy} A ${r} ${r} 0 1 1 ${round1(cx + r)} ${cy}`;
     p.setAttribute('d', d);
     defsBucket.appendChild(p);
     const tp = document.createElementNS(SVG_NS, 'textPath');
     tp.setAttribute('href', '#' + pid);
     tp.setAttributeNS(XLINK_NS, 'xlink:href', '#' + pid);
     tp.setAttribute('startOffset', '50%');
     tp.textContent = it.text || 'Logo Text';
     el.appendChild(tp);
    } else {
     el.setAttribute('x', round1(it.x));
     el.setAttribute('y', round1(it.y));
     el.textContent = it.text || 'Logo Text';
    }
    applyCommonAttrs(el, it, defsBucket);
   } else if (it.type === 'image') {
    el = document.createElementNS(SVG_NS, 'image');
    el.setAttribute('x', round1(it.x));
    el.setAttribute('y', round1(it.y));
    el.setAttribute('width', round1(Math.max(1, it.w)));
    el.setAttribute('height', round1(Math.max(1, it.h)));
    el.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    el.setAttribute('href', it.href || '');
    el.setAttributeNS(XLINK_NS, 'xlink:href', it.href || '');
    el.setAttribute('data-id', it.id);
    el.setAttribute('opacity', String(it.opacity != null ? it.opacity : 1));
    const b = itemBBox(it);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const tParts = [];
    if (it.rot) tParts.push(`rotate(${round1(it.rot)} ${round1(cx)} ${round1(cy)})`);
    if (it.flipH || it.flipV) {
     tParts.push(`translate(${round1(cx)} ${round1(cy)}) scale(${it.flipH ? -1 : 1} ${it.flipV ? -1 : 1}) translate(${round1(-cx)} ${round1(-cy)})`);
    }
    if (tParts.length) el.setAttribute('transform', tParts.join(' '));
   }
   return el;
  }

  function render() {
   svg.setAttribute('viewBox', `0 0 ${artW} ${artH}`);
   const baseMax = Math.min(540, Math.max(260, (stageWrap ? stageWrap.clientWidth - 28 : 480)));
   const ratio = artW / Math.max(1, artH);
   let dispW = baseMax, dispH = baseMax / ratio;
   if (dispH > 460) { dispH = 460; dispW = dispH * ratio; }
   svg.style.width = Math.round(dispW * zoom) + 'px';
   svg.style.height = Math.round(dispH * zoom) + 'px';

   bgRect.setAttribute('width', artW);
   bgRect.setAttribute('height', artH);
   if (artBg === 'transparent') {
    bgRect.setAttribute('fill', 'url(#vs_checker)');
   } else {
    bgRect.setAttribute('fill', artBg);
   }
   gridRect.setAttribute('width', artW);
   gridRect.setAttribute('height', artH);
   gridRect.style.display = showGrid ? '' : 'none';

   // Clear dynamic defs (keep static patterns)
   [...defsEl.children].forEach(ch => {
    if (ch.id !== 'vs_checker' && ch.id !== 'vs_grid') ch.remove();
   });

   artGroup.innerHTML = '';
   items.forEach(it => {
    if (it.hidden) return;
    const el = createSvgElementForItem(it, defsEl);
    if (el) artGroup.appendChild(el);
   });

   renderOverlay();
   if ($('vs_meta_info')) {
    $('vs_meta_info').textContent = `${artW}×${artH} · ${items.length} layer${items.length === 1 ? '' : 's'}`;
   }
   if ($('vs_zoom_lbl')) $('vs_zoom_lbl').textContent = Math.round(zoom * 100) + '%';
  }

  function renderOverlay() {
   overlayGroup.innerHTML = '';
   const invScale = Math.max(0.5, artW / 512);

   // Active pen path preview
   if (tool === 'pen' && penNodes.length) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', penNodesToPath(penNodes, false));
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', '#2563eb');
    p.setAttribute('stroke-width', String(2 * invScale));
    p.setAttribute('stroke-dasharray', `${5 * invScale} ${3 * invScale}`);
    overlayGroup.appendChild(p);
    penNodes.forEach((nd, i) => {
     if (nd.ox != null) {
      const ln = document.createElementNS(SVG_NS, 'line');
      ln.setAttribute('x1', nd.x); ln.setAttribute('y1', nd.y);
      ln.setAttribute('x2', nd.ox); ln.setAttribute('y2', nd.oy);
      ln.setAttribute('stroke', '#7c3aed'); ln.setAttribute('stroke-width', String(1.2 * invScale));
      overlayGroup.appendChild(ln);
      const hc = document.createElementNS(SVG_NS, 'circle');
      hc.setAttribute('cx', nd.ox); hc.setAttribute('cy', nd.oy); hc.setAttribute('r', String(3.5 * invScale));
      hc.setAttribute('fill', '#7c3aed');
      overlayGroup.appendChild(hc);
     }
     const c = document.createElementNS(SVG_NS, 'circle');
     c.setAttribute('cx', nd.x); c.setAttribute('cy', nd.y);
     c.setAttribute('r', String((i === 0 ? 5.5 : 4.2) * invScale));
     c.setAttribute('fill', i === 0 ? '#2563eb' : '#ffffff');
     c.setAttribute('stroke', '#2563eb');
     c.setAttribute('stroke-width', String(1.8 * invScale));
     overlayGroup.appendChild(c);
    });
   }

   // Smart center alignment guides while dragging
   if (activeGuides.x) {
    const gx = document.createElementNS(SVG_NS, 'line');
    gx.setAttribute('x1', String(artW / 2)); gx.setAttribute('y1', '0');
    gx.setAttribute('x2', String(artW / 2)); gx.setAttribute('y2', String(artH));
    gx.setAttribute('stroke', '#ec4899'); gx.setAttribute('stroke-width', String(1.5 * invScale));
    gx.setAttribute('stroke-dasharray', `${5 * invScale} ${4 * invScale}`);
    overlayGroup.appendChild(gx);
   }
   if (activeGuides.y) {
    const gy = document.createElementNS(SVG_NS, 'line');
    gy.setAttribute('x1', '0'); gy.setAttribute('y1', String(artH / 2));
    gy.setAttribute('x2', String(artW)); gy.setAttribute('y2', String(artH / 2));
    gy.setAttribute('stroke', '#ec4899'); gy.setAttribute('stroke-width', String(1.5 * invScale));
    gy.setAttribute('stroke-dasharray', `${5 * invScale} ${4 * invScale}`);
    overlayGroup.appendChild(gy);
   }

   // Marquee selection box
   if (drawAction && drawAction.mode === 'marquee') {
    const mx = Math.min(drawAction.startX, drawAction.curX);
    const my = Math.min(drawAction.startY, drawAction.curY);
    const mw = Math.abs(drawAction.curX - drawAction.startX);
    const mh = Math.abs(drawAction.curY - drawAction.startY);
    const mr = document.createElementNS(SVG_NS, 'rect');
    mr.setAttribute('x', round1(mx)); mr.setAttribute('y', round1(my));
    mr.setAttribute('width', round1(mw)); mr.setAttribute('height', round1(mh));
    mr.setAttribute('fill', 'rgba(37,99,235,0.14)');
    mr.setAttribute('stroke', '#2563eb');
    mr.setAttribute('stroke-width', String(1.4 * invScale));
    mr.setAttribute('stroke-dasharray', `${4 * invScale} ${3 * invScale}`);
    overlayGroup.appendChild(mr);
   }

   // Selection handles
   const sel = getSelected();
   if (!sel.length) return;
   if (sel.length === 1) {
    const it = sel[0];
    const b = itemBBox(it);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const g = document.createElementNS(SVG_NS, 'g');
    if (it.rot) g.setAttribute('transform', `rotate(${round1(it.rot)} ${round1(cx)} ${round1(cy)})`);

    const box = document.createElementNS(SVG_NS, 'rect');
    box.setAttribute('x', round1(b.x)); box.setAttribute('y', round1(b.y));
    box.setAttribute('width', round1(b.w)); box.setAttribute('height', round1(b.h));
    box.setAttribute('fill', 'none');
    box.setAttribute('stroke', '#2563eb');
    box.setAttribute('stroke-width', String(1.6 * invScale));
    box.setAttribute('stroke-dasharray', `${4 * invScale} ${3 * invScale}`);
    g.appendChild(box);

    if (!it.locked) {
     // Rotation stem & knob
     const rotY = b.y - 24 * invScale;
     const stem = document.createElementNS(SVG_NS, 'line');
     stem.setAttribute('x1', round1(cx)); stem.setAttribute('y1', round1(b.y));
     stem.setAttribute('x2', round1(cx)); stem.setAttribute('y2', round1(rotY));
     stem.setAttribute('stroke', '#2563eb'); stem.setAttribute('stroke-width', String(1.4 * invScale));
     g.appendChild(stem);

     const rotH = document.createElementNS(SVG_NS, 'circle');
     rotH.setAttribute('cx', round1(cx)); rotH.setAttribute('cy', round1(rotY));
     rotH.setAttribute('r', String(6 * invScale));
     rotH.setAttribute('fill', '#ffffff'); rotH.setAttribute('stroke', '#2563eb');
     rotH.setAttribute('stroke-width', String(2 * invScale));
     rotH.setAttribute('data-handle', 'rot');
     rotH.style.cursor = 'grab';
     g.appendChild(rotH);

     // 8 resize handles
     const handles = [
      ['nw', b.x, b.y, 'nwse-resize'],
      ['n', cx, b.y, 'ns-resize'],
      ['ne', b.x + b.w, b.y, 'nesw-resize'],
      ['e', b.x + b.w, cy, 'ew-resize'],
      ['se', b.x + b.w, b.y + b.h, 'nwse-resize'],
      ['s', cx, b.y + b.h, 'ns-resize'],
      ['sw', b.x, b.y + b.h, 'nesw-resize'],
      ['w', b.x, cy, 'ew-resize']
     ];
     const hs = 8.5 * invScale;
     handles.forEach(([k, hx, hy, cur]) => {
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', round1(hx - hs / 2));
      r.setAttribute('y', round1(hy - hs / 2));
      r.setAttribute('width', round1(hs));
      r.setAttribute('height', round1(hs));
      r.setAttribute('rx', String(2 * invScale));
      r.setAttribute('fill', '#ffffff');
      r.setAttribute('stroke', '#2563eb');
      r.setAttribute('stroke-width', String(1.8 * invScale));
      r.setAttribute('data-handle', k);
      r.style.cursor = cur;
      g.appendChild(r);
     });
    }
    overlayGroup.appendChild(g);
   } else {
    sel.forEach(it => {
     const b = itemBBox(it);
     const box = document.createElementNS(SVG_NS, 'rect');
     box.setAttribute('x', round1(b.x)); box.setAttribute('y', round1(b.y));
     box.setAttribute('width', round1(b.w)); box.setAttribute('height', round1(b.h));
     box.setAttribute('fill', 'none'); box.setAttribute('stroke', '#2563eb');
     box.setAttribute('stroke-width', String(1.5 * invScale));
     overlayGroup.appendChild(box);
    });
   }
  }

  function setTool(t) {
   if (tool === 'pen' && t !== 'pen' && penNodes.length) finishPenPath(false);
   tool = t;
   document.querySelectorAll('#vs_tools button[data-vtool]').forEach(b => {
    b.classList.toggle('on', b.dataset.vtool === t);
   });
   svg.style.cursor = t === 'select' ? 'default' : (t === 'text' ? 'text' : 'crosshair');
   if ($('vs_pen_bar')) $('vs_pen_bar').hidden = t !== 'pen';
   renderOverlay();
  }

  function finishPenPath(closed) {
   if (penNodes.length >= 2) {
    const d = penNodesToPath(penNodes, closed);
    const xs = penNodes.map(n => n.x), ys = penNodes.map(n => n.y);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    const maxX = Math.max(...xs), maxY = Math.max(...ys);
    const it = Object.assign({
     id: uid(), type: 'path', name: closed ? 'Shape Path' : 'Open Path',
     d, x: minX, y: minY, w: Math.max(10, maxX - minX), h: Math.max(10, maxY - minY),
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle);
    if (!closed) { it.fillNone = true; it.strokeNone = false; if (!it.strokeWidth) it.strokeWidth = 4; }
    items.push(it);
    selIds = [it.id];
    pushHistory();
   }
   penNodes = [];
   penDragging = false;
   render();
   syncInspector();
   renderLayers();
  }

  // Pointer interactions on SVG
  svg.addEventListener('pointerdown', e => {
   if (e.button !== 0 && e.pointerType === 'mouse') return;
   e.preventDefault();
   svg.setPointerCapture(e.pointerId);
   const pt = clientToSvg(e.clientX, e.clientY);
   const sx = snapVal(pt.x), sy = snapVal(pt.y);

   const handle = e.target && e.target.getAttribute && e.target.getAttribute('data-handle');
   if (handle && selIds.length === 1) {
    const it = getPrimary();
    if (!it || it.locked) return;
    const origBox = itemBBox(it);
    const cx = origBox.x + origBox.w / 2, cy = origBox.y + origBox.h / 2;
    drawAction = {
     mode: handle === 'rot' ? 'rotate' : 'resize',
     handle,
     startX: pt.x, startY: pt.y,
     item: it,
     orig: JSON.parse(JSON.stringify(it)),
     origBox,
     cx, cy,
     startAng: Math.atan2(pt.y - cy, pt.x - cx) * 180 / Math.PI
    };
    return;
   }

   if (tool === 'select') {
    const hitEl = e.target.closest ? e.target.closest('[data-id]') : null;
    const hitId = hitEl && hitEl.getAttribute('data-id');
    if (hitId) {
     const it = items.find(x => x.id === hitId);
     const grpIds = (it && it.groupId && !e.altKey) ? items.filter(x => x.groupId === it.groupId && !x.hidden).map(x => x.id) : [hitId];
     if (e.shiftKey) {
      if (selIds.includes(hitId)) selIds = selIds.filter(x => !grpIds.includes(x));
      else grpIds.forEach(id => { if (!selIds.includes(id)) selIds.push(id); });
     } else if (!selIds.includes(hitId)) {
      selIds = grpIds;
     }
     renderOverlay();
     syncInspector();
     renderLayers();
     if (it && !it.locked) {
      const movable = getSelected().filter(x => !x.locked);
      drawAction = {
       mode: 'move',
       startX: pt.x, startY: pt.y,
       origMap: new Map(movable.map(x => [x.id, JSON.parse(JSON.stringify(x))]))
      };
     }
    } else {
     if (!e.shiftKey) selIds = [];
     drawAction = { mode: 'marquee', startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y, additive: !!e.shiftKey };
     renderOverlay();
     syncInspector();
     renderLayers();
    }
    return;
   }

   if (tool === 'text') {
    const it = Object.assign({
     id: uid(), type: 'text', name: 'Text',
     x: sx, y: sy, text: 'PocketDocs',
     fontFamily: 'Outfit, Inter, system-ui, sans-serif',
     fontSize: Math.round(artW * 0.1),
     fontWeight: 700, align: 'middle', letterSpacing: 0,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle, { fillNone: false });
    items.push(it);
    selIds = [it.id];
    pushHistory();
    setTool('select');
    render();
    syncInspector();
    renderLayers();
    if ($('vs_txt_in')) { $('vs_txt_in').focus(); $('vs_txt_in').select(); }
    return;
   }

   if (tool === 'pen') {
    // Check if clicking near first node to close path
    if (penNodes.length >= 3) {
     const f = penNodes[0];
     const dist = Math.hypot(pt.x - f.x, pt.y - f.y);
     if (dist < Math.max(12, artW * 0.025)) {
      finishPenPath(true);
      return;
     }
    }
    penNodes.push({ x: sx, y: sy, ix: null, iy: null, ox: null, oy: null });
    penDragging = true;
    renderOverlay();
    return;
   }

   if (tool === 'draw') {
    freePts = [{ x: pt.x, y: pt.y }];
    const it = Object.assign({
     id: uid(), type: 'freehand', name: 'Brush Stroke',
     d: `M ${round1(pt.x)} ${round1(pt.y)}`,
     x: pt.x, y: pt.y, w: 10, h: 10,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle, { fillNone: true, strokeNone: false, strokeWidth: Math.max(3, curStyle.strokeWidth || 4) });
    items.push(it);
    selIds = [it.id];
    drawAction = { mode: 'draw', item: it };
    render();
    return;
   }

   // Shape creation: rect, ellipse, poly, line
   let newIt;
   if (tool === 'line') {
    newIt = Object.assign({
     id: uid(), type: 'line', name: 'Line',
     x: sx, y: sy, x2: sx, y2: sy, arrow: false,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle, { fillNone: true, strokeNone: false, strokeWidth: Math.max(4, curStyle.strokeWidth || 4) });
   } else if (tool === 'rect') {
    newIt = Object.assign({
     id: uid(), type: 'rect', name: 'Rectangle',
     x: sx, y: sy, w: 2, h: 2, rx: 14,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle);
   } else if (tool === 'ellipse') {
    newIt = Object.assign({
     id: uid(), type: 'ellipse', name: 'Circle',
     x: sx, y: sy, w: 2, h: 2,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle);
   } else if (tool === 'poly') {
    newIt = Object.assign({
     id: uid(), type: 'poly', name: 'Polygon',
     x: sx, y: sy, w: 2, h: 2, sides: 6, isStar: false, innerRatio: 0.45,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle);
   }
   if (newIt) {
    items.push(newIt);
    selIds = [newIt.id];
    drawAction = { mode: 'create', startX: sx, startY: sy, item: newIt };
    render();
   }
  });

  svg.addEventListener('pointermove', e => {
   const pt = clientToSvg(e.clientX, e.clientY);
   if (tool === 'pen' && penDragging && penNodes.length) {
    const last = penNodes[penNodes.length - 1];
    const dx = pt.x - last.x, dy = pt.y - last.y;
    if (Math.hypot(dx, dy) > 4) {
     last.ox = pt.x; last.oy = pt.y;
     last.ix = last.x - dx; last.iy = last.y - dy;
     renderOverlay();
    }
    return;
   }
   if (!drawAction) return;

   if (drawAction.mode === 'marquee') {
    drawAction.curX = pt.x;
    drawAction.curY = pt.y;
    renderOverlay();
   } else if (drawAction.mode === 'move') {
    let dx = pt.x - drawAction.startX;
    let dy = pt.y - drawAction.startY;
    // Smart center snap guides (snap selection center to artboard center within 6px)
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    drawAction.origMap.forEach(orig => {
     const b = itemBBox(orig);
     minX = Math.min(minX, b.x); minY = Math.min(minY, b.y);
     maxX = Math.max(maxX, b.x + b.w); maxY = Math.max(maxY, b.y + b.h);
    });
    const curCx = (minX + maxX) / 2 + dx, curCy = (minY + maxY) / 2 + dy;
    const thresh = Math.max(5, artW * 0.012);
    activeGuides.x = Math.abs(curCx - artW / 2) <= thresh;
    activeGuides.y = Math.abs(curCy - artH / 2) <= thresh;
    if (activeGuides.x) dx += (artW / 2 - curCx);
    if (activeGuides.y) dy += (artH / 2 - curCy);

    drawAction.origMap.forEach((orig, id) => {
     const it = items.find(x => x.id === id);
     if (!it) return;
     const sx = activeGuides.x ? round1(orig.x + dx) : snapVal(orig.x + dx);
     const sy = activeGuides.y ? round1(orig.y + dy) : snapVal(orig.y + dy);
     if (it.type === 'line') {
      it.x = sx; it.y = sy;
      it.x2 = activeGuides.x ? round1(orig.x2 + dx) : snapVal(orig.x2 + dx);
      it.y2 = activeGuides.y ? round1(orig.y2 + dy) : snapVal(orig.y2 + dy);
     } else {
      it.x = sx; it.y = sy;
     }
    });
    render();
   } else if (drawAction.mode === 'rotate') {
    const ang = Math.atan2(pt.y - drawAction.cy, pt.x - drawAction.cx) * 180 / Math.PI;
    let rot = (drawAction.orig.rot || 0) + (ang - drawAction.startAng);
    if (e.shiftKey) rot = Math.round(rot / 15) * 15;
    drawAction.item.rot = round1(((rot % 360) + 360) % 360);
    render();
   } else if (drawAction.mode === 'resize') {
    const it = drawAction.item, o = drawAction.orig, ob = drawAction.origBox, h = drawAction.handle;
    const dx = pt.x - drawAction.startX, dy = pt.y - drawAction.startY;
    let nx = ob.x, ny = ob.y, nw = ob.w, nh = ob.h;
    if (h.includes('e')) nw = Math.max(10, ob.w + dx);
    if (h.includes('s')) nh = Math.max(10, ob.h + dy);
    if (h.includes('w')) { nw = Math.max(10, ob.w - dx); nx = ob.x + (ob.w - nw); }
    if (h.includes('n')) { nh = Math.max(10, ob.h - dy); ny = ob.y + (ob.h - nh); }
    if (e.shiftKey && ob.w > 0 && ob.h > 0) {
     const r = ob.w / ob.h;
     if (Math.abs(nw - ob.w) > Math.abs(nh - ob.h)) nh = nw / r;
     else nw = nh * r;
    }
    if (it.type === 'text') {
     const scale = Math.max(0.25, nh / Math.max(12, ob.h));
     it.fontSize = Math.max(10, Math.round((o.fontSize || 48) * scale));
    } else if (it.type === 'line') {
     it.x = nx; it.y = ny; it.x2 = nx + nw; it.y2 = ny + nh;
    } else {
     it.x = snapVal(nx); it.y = snapVal(ny); it.w = Math.max(8, round1(nw)); it.h = Math.max(8, round1(nh));
    }
    render();
   } else if (drawAction.mode === 'create') {
    const it = drawAction.item;
    const curX = snapVal(pt.x), curY = snapVal(pt.y);
    if (it.type === 'line') {
     it.x2 = curX; it.y2 = curY;
     if (e.shiftKey) {
      const ang = Math.round(Math.atan2(curY - it.y, curX - it.x) / (Math.PI / 4)) * (Math.PI / 4);
      const len = Math.hypot(curX - it.x, curY - it.y);
      it.x2 = round1(it.x + Math.cos(ang) * len);
      it.y2 = round1(it.y + Math.sin(ang) * len);
     }
    } else {
     let dx = curX - drawAction.startX, dy = curY - drawAction.startY;
     if (e.shiftKey) {
      const s = Math.max(Math.abs(dx), Math.abs(dy));
      dx = Math.sign(dx || 1) * s;
      dy = Math.sign(dy || 1) * s;
     }
     it.x = dx < 0 ? drawAction.startX + dx : drawAction.startX;
     it.y = dy < 0 ? drawAction.startY + dy : drawAction.startY;
     it.w = Math.max(4, Math.abs(dx));
     it.h = Math.max(4, Math.abs(dy));
    }
    render();
   } else if (drawAction.mode === 'draw') {
    freePts.push({ x: pt.x, y: pt.y });
    drawAction.item.d = smoothFreehandPath(freePts);
    render();
   }
  });

  function normalizePathToBox(it) {
   // Measure actual SVG bbox so raw pen/freehand paths can be moved & resized cleanly via viewBoxW/H
   const el = artGroup.querySelector(`[data-id="${it.id}"]`);
   if (!el || typeof el.getBBox !== 'function') return;
   const bb = el.getBBox();
   if (!bb || (bb.width < 1 && bb.height < 1)) return;
   // Shift path d coordinates by (-bb.x, -bb.y) using a simple wrapper? Even simpler: keep viewBoxW/H with translated d!
   // Wait: we can translate M/L/Q/C numeric pairs in d by (-bb.x, -bb.y)!
   const ox = bb.x, oy = bb.y;
   const shifted = shiftSvgPath(it.d, -ox, -oy);
   if (shifted) {
    it.d = shifted;
    it.x = round1(ox);
    it.y = round1(oy);
    it.w = Math.max(8, round1(bb.width));
    it.h = Math.max(8, round1(bb.height));
    it.viewBoxW = it.w;
    it.viewBoxH = it.h;
   }
  }

  function shiftSvgPath(d, dx, dy) {
   // Works on our generated M, L, Q, C, Z paths (all absolute x,y pairs)
   let idx = 0;
   return d.replace(/-?\d*\.?\d+/g, m => {
    const val = parseFloat(m);
    const out = (idx % 2 === 0) ? val + dx : val + dy;
    idx++;
    return String(round1(out));
   });
  }

  svg.addEventListener('pointerup', () => {
   if (tool === 'pen') {
    penDragging = false;
    return;
   }
   if (!drawAction) return;
   const act = drawAction;
   drawAction = null;
   activeGuides.x = false; activeGuides.y = false;
   if (act.mode === 'marquee') {
    const mx1 = Math.min(act.startX, act.curX), my1 = Math.min(act.startY, act.curY);
    const mx2 = Math.max(act.startX, act.curX), my2 = Math.max(act.startY, act.curY);
    if (mx2 - mx1 > 4 || my2 - my1 > 4) {
     const hits = items.filter(it => {
      if (it.hidden || it.locked) return false;
      const b = itemBBox(it);
      return !(b.x + b.w < mx1 || b.x > mx2 || b.y + b.h < my1 || b.y > my2);
     }).map(it => it.id);
     if (act.additive) hits.forEach(id => { if (!selIds.includes(id)) selIds.push(id); });
     else selIds = hits;
    }
   } else if (act.mode === 'create') {
    const it = act.item;
    if (it.type !== 'line' && it.w < 10 && it.h < 10) {
     // Single click inserts a sensible default size centered at click
     const sz = Math.round(Math.min(artW, artH) * 0.28);
     it.x = round1(it.x - sz / 2); it.y = round1(it.y - sz / 2);
     it.w = sz; it.h = sz;
    } else if (it.type === 'line' && Math.hypot(it.x2 - it.x, it.y2 - it.y) < 10) {
     it.x2 = round1(it.x + Math.round(artW * 0.3));
    }
    setTool('select');
    pushHistory();
   } else if (act.mode === 'draw') {
    if (freePts.length < 2) {
     items = items.filter(x => x.id !== act.item.id);
     selIds = [];
    } else {
     normalizePathToBox(act.item);
     pushHistory();
    }
    freePts = [];
   } else if (act.mode === 'move' || act.mode === 'resize' || act.mode === 'rotate') {
    pushHistory();
   }
   render();
   syncInspector();
   renderLayers();
  });

  svg.addEventListener('dblclick', e => {
   const hitEl = e.target.closest ? e.target.closest('[data-id]') : null;
   const hitId = hitEl && hitEl.getAttribute('data-id');
   if (!hitId) return;
   const it = items.find(x => x.id === hitId);
   if (it && it.type === 'text') {
    const next = prompt('Edit text:', it.text || '');
    if (next !== null) {
     it.text = next;
     pushHistory();
     render();
     syncInspector();
     renderLayers();
    }
   }
  });

  // Inspector sync
  function syncInspector() {
   const it = getPrimary();
   const src = it || curStyle;
   if ($('vs_fill')) $('vs_fill').value = src.fill || '#2563eb';
   if ($('vs_fill_none')) $('vs_fill_none').classList.toggle('on', !!src.fillNone);
   if ($('vs_grad_on')) $('vs_grad_on').classList.toggle('on', !!src.grad);
   if ($('vs_grad_row')) $('vs_grad_row').hidden = !src.grad;
   if ($('vs_grad2')) $('vs_grad2').value = src.grad2 || '#7c3aed';
   if ($('vs_grad_ang')) $('vs_grad_ang').value = String(src.gradAng != null ? src.gradAng : 45);
   if ($('vs_grad_ang_v')) $('vs_grad_ang_v').textContent = (src.gradAng != null ? src.gradAng : 45) + '°';

   if ($('vs_stroke')) $('vs_stroke').value = src.stroke || '#0f172a';
   if ($('vs_stroke_none')) $('vs_stroke_none').classList.toggle('on', !!src.strokeNone);
   if ($('vs_sw')) $('vs_sw').value = String(src.strokeWidth != null ? src.strokeWidth : 4);
   if ($('vs_sw_v')) $('vs_sw_v').textContent = (src.strokeWidth != null ? src.strokeWidth : 4) + 'px';
   if ($('vs_dash')) $('vs_dash').value = src.dash || 'solid';

   const op = Math.round((src.opacity != null ? src.opacity : 1) * 100);
   if ($('vs_op')) $('vs_op').value = String(op);
   if ($('vs_op_v')) $('vs_op_v').textContent = op + '%';

   // Contextual rows
   if ($('vs_rect_row')) $('vs_rect_row').hidden = !(it && it.type === 'rect');
   if (it && it.type === 'rect' && $('vs_rx')) {
    $('vs_rx').value = String(it.rx || 0);
    if ($('vs_rx_v')) $('vs_rx_v').textContent = (it.rx || 0) + 'px';
   }
   if ($('vs_poly_row')) $('vs_poly_row').hidden = !(it && it.type === 'poly');
   if (it && it.type === 'poly') {
    if ($('vs_sides')) $('vs_sides').value = String(it.sides || 6);
    if ($('vs_sides_v')) $('vs_sides_v').textContent = String(it.sides || 6);
    if ($('vs_star_on')) $('vs_star_on').classList.toggle('on', !!it.isStar);
   }
   if ($('vs_line_row')) $('vs_line_row').hidden = !(it && it.type === 'line');
   if (it && it.type === 'line' && $('vs_arrow_on')) {
    $('vs_arrow_on').classList.toggle('on', !!it.arrow);
   }
   if ($('vs_text_row')) $('vs_text_row').hidden = !(it && it.type === 'text');
   if (it && it.type === 'text') {
    if ($('vs_txt_in')) $('vs_txt_in').value = it.text || '';
    if ($('vs_font')) $('vs_font').value = it.fontFamily || 'Outfit, Inter, system-ui, sans-serif';
    if ($('vs_fsz')) $('vs_fsz').value = String(it.fontSize || 48);
    if ($('vs_fw')) $('vs_fw').value = String(it.fontWeight || 700);
    if ($('vs_lsp')) $('vs_lsp').value = String(it.letterSpacing || 0);
    if ($('vs_arc_r')) $('vs_arc_r').value = String(it.arcRadius || 0);
    if ($('vs_arc_bot')) $('vs_arc_bot').classList.toggle('on', !!it.arcBottom);
   }
  }

  function updateSelected(patch, recordHist) {
   Object.assign(curStyle, {
    ...(patch.fill !== undefined ? { fill: patch.fill } : {}),
    ...(patch.fillNone !== undefined ? { fillNone: patch.fillNone } : {}),
    ...(patch.grad !== undefined ? { grad: patch.grad } : {}),
    ...(patch.grad2 !== undefined ? { grad2: patch.grad2 } : {}),
    ...(patch.gradAng !== undefined ? { gradAng: patch.gradAng } : {}),
    ...(patch.stroke !== undefined ? { stroke: patch.stroke } : {}),
    ...(patch.strokeNone !== undefined ? { strokeNone: patch.strokeNone } : {}),
    ...(patch.strokeWidth !== undefined ? { strokeWidth: patch.strokeWidth } : {}),
    ...(patch.dash !== undefined ? { dash: patch.dash } : {}),
    ...(patch.opacity !== undefined ? { opacity: patch.opacity } : {})
   });
   const sel = getSelected().filter(x => !x.locked);
   sel.forEach(it => Object.assign(it, patch));
   render();
   if (recordHist && sel.length) pushHistory();
  }

  function renderLayers() {
   const box = $('vs_layers');
   if (!box) return;
   if (!items.length) {
    box.innerHTML = '<div class="hint" style="margin:6px 0;text-align:center">No layers yet. Draw a shape, add text, or pick an icon/template.</div>';
    return;
   }
   box.innerHTML = '';
   // Top layer first
   for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const row = document.createElement('div');
    row.className = 'vs-layer' + (selIds.includes(it.id) ? ' on' : '') + (it.hidden ? ' is-hid' : '');
    const sw = document.createElement('span');
    sw.className = 'vs-lsw';
    sw.style.background = it.type === 'image' ? 'linear-gradient(135deg,#0ea5e9,#6366f1)' : (it.fillNone ? 'transparent' : (it.grad ? `linear-gradient(135deg,${it.fill},${it.grad2})` : (it.fill || '#2563eb')));
    if (it.fillNone && !it.strokeNone) sw.style.border = `2px solid ${it.stroke || '#0f172a'}`;

    const nm = document.createElement('span');
    nm.className = 'vs-lname';
    nm.title = 'Double-click to rename layer';
    const baseLbl = it.type === 'text' ? ('T · ' + (it.text || 'Text').slice(0, 22)) : (it.name || it.type);
    nm.textContent = (it.groupId ? '🔗 ' : '') + baseLbl;
    nm.ondblclick = e => {
     e.stopPropagation();
     const next = prompt('Rename layer:', it.name || baseLbl);
     if (next && next.trim()) { it.name = next.trim(); pushHistory(); renderLayers(); }
    };

    const acts = document.createElement('span');
    acts.className = 'vs-lacts';

    const btnUp = document.createElement('button');
    btnUp.type = 'button'; btnUp.className = 'g sm'; btnUp.title = 'Move layer up';
    btnUp.textContent = '↑'; btnUp.disabled = i === items.length - 1;
    btnUp.onclick = e => {
     e.stopPropagation();
     if (i < items.length - 1) { const [mv] = items.splice(i, 1); items.splice(i + 1, 0, mv); pushHistory(); render(); renderLayers(); }
    };

    const btnDn = document.createElement('button');
    btnDn.type = 'button'; btnDn.className = 'g sm'; btnDn.title = 'Move layer down';
    btnDn.textContent = '↓'; btnDn.disabled = i === 0;
    btnDn.onclick = e => {
     e.stopPropagation();
     if (i > 0) { const [mv] = items.splice(i, 1); items.splice(i - 1, 0, mv); pushHistory(); render(); renderLayers(); }
    };

    const btnVis = document.createElement('button');
    btnVis.type = 'button'; btnVis.className = 'g sm'; btnVis.title = it.hidden ? 'Show layer' : 'Hide layer';
    btnVis.textContent = it.hidden ? '🙈' : '👁';
    btnVis.onclick = e => { e.stopPropagation(); it.hidden = !it.hidden; pushHistory(); render(); renderLayers(); };

    const btnLock = document.createElement('button');
    btnLock.type = 'button'; btnLock.className = 'g sm'; btnLock.title = it.locked ? 'Unlock layer' : 'Lock layer';
    btnLock.textContent = it.locked ? '🔒' : '🔓';
    btnLock.onclick = e => { e.stopPropagation(); it.locked = !it.locked; pushHistory(); renderOverlay(); renderLayers(); };

    const btnDel = document.createElement('button');
    btnDel.type = 'button'; btnDel.className = 'g sm'; btnDel.title = 'Delete layer';
    btnDel.textContent = '✕';
    btnDel.onclick = e => {
     e.stopPropagation();
     items = items.filter(x => x.id !== it.id);
     selIds = selIds.filter(id => id !== it.id);
     pushHistory(); render(); syncInspector(); renderLayers();
    };

    acts.append(btnUp, btnDn, btnVis, btnLock, btnDel);
    row.append(sw, nm, acts);
    row.onclick = e => {
     if (e.shiftKey) {
      if (selIds.includes(it.id)) selIds = selIds.filter(x => x !== it.id);
      else selIds.push(it.id);
     } else selIds = [it.id];
     renderOverlay(); syncInspector(); renderLayers();
    };
    box.appendChild(row);
   }
  }

  function insertIcon(ic) {
   const sz = Math.round(Math.min(artW, artH) * 0.42);
   const it = Object.assign({
    id: uid(), type: 'icon', name: ic.name,
    d: ic.d, viewBoxW: 24, viewBoxH: 24,
    x: round1((artW - sz) / 2), y: round1((artH - sz) / 2),
    w: sz, h: sz,
    rot: 0, flipH: false, flipV: false, hidden: false, locked: false
   }, curStyle, { fillNone: false });
   items.push(it);
   selIds = [it.id];
   setTool('select');
   pushHistory();
   render(); syncInspector(); renderLayers();
  }

  function loadTemplate(tplId) {
   items = [];
   selIds = [];
   if (tplId === 'blank') {
    artW = 512; artH = 512; artBg = 'transparent'; docTitle = 'vector-design';
   } else if (tplId === 'emblem') {
    artW = 512; artH = 512; artBg = 'transparent'; docTitle = 'emblem-logo';
    items = [
     { id:uid(), type:'poly', name:'Hex Base', x:66, y:56, w:380, h:380, sides:6, isStar:false, fill:'#2563eb', grad:true, grad2:'#7c3aed', gradAng:135, stroke:'#ffffff', strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Bolt Icon', d:ICON_LIB[2].d, viewBoxW:24, viewBoxH:24, x:156, y:146, w:200, h:200, fill:'#ffffff', fillNone:false, grad:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Brand Title', x:256, y:478, text:'NOVA STUDIO', fontFamily:'Outfit, Inter, system-ui, sans-serif', fontSize:42, fontWeight:800, align:'middle', letterSpacing:4, fill:'#0f172a', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 }
    ];
   } else if (tplId === 'appicon') {
    artW = 512; artH = 512; artBg = 'transparent'; docTitle = 'app-icon';
    items = [
     { id:uid(), type:'rect', name:'Icon Tile', x:36, y:36, w:440, h:440, rx:104, fill:'#0ea5e9', grad:true, grad2:'#2563eb', gradAng:135, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'ellipse', name:'Soft Glow', x:106, y:90, w:300, h:300, fill:'#ffffff', fillNone:false, grad:false, strokeNone:true, strokeWidth:0, opacity:0.16, rot:0 },
     { id:uid(), type:'icon', name:'Sparkle', d:ICON_LIB[8].d, viewBoxW:24, viewBoxH:24, x:136, y:136, w:240, h:240, fill:'#ffffff', fillNone:false, grad:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 }
    ];
   } else if (tplId === 'crest') {
    artW = 512; artH = 512; artBg = 'transparent'; docTitle = 'monogram-crest';
    items = [
     { id:uid(), type:'icon', name:'Shield', d:ICON_LIB[1].d, viewBoxW:24, viewBoxH:24, x:86, y:56, w:340, h:390, fill:'#0f172a', fillNone:false, grad:true, grad2:'#334155', gradAng:180, stroke:'#d97706', strokeNone:false, strokeWidth:10, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Crown', d:ICON_LIB[3].d, viewBoxW:24, viewBoxH:24, x:206, y:108, w:100, h:76, fill:'#f59e0b', fillNone:false, grad:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Monogram', x:256, y:315, text:'PD', fontFamily:'Georgia, serif', fontSize:148, fontWeight:700, align:'middle', letterSpacing:2, fill:'#ffffff', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 }
    ];
   } else if (tplId === 'wordmark') {
    artW = 800; artH = 300; artBg = 'transparent'; docTitle = 'wordmark-logo';
    items = [
     { id:uid(), type:'rect', name:'Badge', x:46, y:75, w:150, h:150, rx:36, fill:'#059669', grad:true, grad2:'#0891b2', gradAng:135, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Leaf', d:ICON_LIB[5].d, viewBoxW:24, viewBoxH:24, x:76, y:105, w:90, h:90, fill:'#ffffff', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Wordmark', x:224, y:162, text:'VerdeLabs', fontFamily:'Outfit, Inter, system-ui, sans-serif', fontSize:86, fontWeight:800, align:'start', letterSpacing:-1, fill:'#0f172a', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Tagline', x:228, y:208, text:'CLEAN DESIGN STUDIO', fontFamily:'Inter, system-ui, sans-serif', fontSize:22, fontWeight:600, align:'start', letterSpacing:6, fill:'#475569', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 }
    ];
   } else if (tplId === 'seal') {
    const NAVY = '#1e3a8a';
    const STAR_D = ICON_LIB[0].d;
    const SHIELD_D = ICON_LIB[1].d;
    artW = 512; artH = 512; artBg = 'transparent'; showGrid = false; docTitle = 'circular-seal-logo';
    items = [
     { id:uid(), type:'ellipse', name:'Outer Badge Base', x:26, y:26, w:460, h:460, fill:'#ffffff', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'ellipse', name:'Outer Ring', x:36, y:36, w:440, h:440, fillNone:true, stroke:NAVY, strokeNone:false, strokeWidth:14, opacity:1, rot:0 },
     { id:uid(), type:'ellipse', name:'Inner Accent Ring', x:50, y:50, w:412, h:412, fillNone:true, stroke:NAVY, strokeNone:false, strokeWidth:3.5, opacity:1, rot:0 },
     { id:uid(), type:'ellipse', name:'Center Medallion Ring', x:114, y:114, w:284, h:284, fillNone:true, stroke:NAVY, strokeNone:false, strokeWidth:10, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Center Shield', d:SHIELD_D, viewBoxW:24, viewBoxH:24, x:186, y:164, w:140, h:152, fill:NAVY, fillNone:false, grad:true, grad2:'#2563eb', gradAng:135, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Center Star', d:STAR_D, viewBoxW:24, viewBoxH:24, x:224, y:200, w:64, h:64, fill:'#ffffff', fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Top Curved Title', x:256, y:256, text:'YOUR BRAND NAME', fontFamily:'Georgia, serif', fontSize:30, fontWeight:700, align:'middle', letterSpacing:2.5, arcRadius:166, arcBottom:false, fill:NAVY, fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Bottom Curved Subtitle', x:256, y:256, text:'CITY · EST. 2026', fontFamily:'Georgia, serif', fontSize:30, fontWeight:700, align:'middle', letterSpacing:3, arcRadius:190, arcBottom:true, fill:NAVY, fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Left Star', d:STAR_D, viewBoxW:24, viewBoxH:24, x:64, y:256, w:24, h:24, fill:NAVY, fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'icon', name:'Right Star', d:STAR_D, viewBoxW:24, viewBoxH:24, x:424, y:256, w:24, h:24, fill:NAVY, fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 },
     { id:uid(), type:'text', name:'Center Year', x:256, y:352, text:'EST. 2026', fontFamily:'Georgia, serif', fontSize:24, fontWeight:700, align:'middle', letterSpacing:4, fill:NAVY, fillNone:false, strokeNone:true, strokeWidth:0, opacity:1, rot:0 }
    ];
   }
   syncArtboardUI();
   pushHistory();
   render(); syncInspector(); renderLayers();
  }

  // Arrange & Align helpers
  function alignSelected(mode) {
   const sel = getSelected().filter(x => !x.locked);
   if (!sel.length) return;
   sel.forEach(it => {
    const b = itemBBox(it);
    let dx = 0, dy = 0;
    if (mode === 'left') dx = -b.x;
    else if (mode === 'centerH') dx = (artW - b.w) / 2 - b.x;
    else if (mode === 'right') dx = artW - b.w - b.x;
    else if (mode === 'top') dy = -b.y;
    else if (mode === 'centerV') dy = (artH - b.h) / 2 - b.y;
    else if (mode === 'bottom') dy = artH - b.h - b.y;
    it.x = round1((it.x || 0) + dx);
    it.y = round1((it.y || 0) + dy);
    if (it.type === 'line') { it.x2 = round1(it.x2 + dx); it.y2 = round1(it.y2 + dy); }
   });
   pushHistory(); render();
  }

  function zOrder(dir) {
   if (selIds.length !== 1) return;
   const idx = items.findIndex(x => x.id === selIds[0]);
   if (idx < 0) return;
   const [it] = items.splice(idx, 1);
   if (dir === 'front') items.push(it);
   else if (dir === 'back') items.unshift(it);
   else if (dir === 'up') items.splice(Math.min(items.length, idx + 1), 0, it);
   else if (dir === 'down') items.splice(Math.max(0, idx - 1), 0, it);
   pushHistory(); render(); renderLayers();
  }

  function duplicateSelected() {
   const sel = getSelected();
   if (!sel.length) return;
   const added = [];
   sel.forEach(it => {
    const copy = JSON.parse(JSON.stringify(it));
    copy.id = uid();
    copy.locked = false;
    copy.x = round1((copy.x || 0) + 18);
    copy.y = round1((copy.y || 0) + 18);
    if (copy.type === 'line') { copy.x2 = round1(copy.x2 + 18); copy.y2 = round1(copy.y2 + 18); }
    items.push(copy);
    added.push(copy.id);
   });
   selIds = added;
   pushHistory(); render(); syncInspector(); renderLayers();
  }

  function deleteSelected() {
   const removable = selIds.filter(id => {
    const it = items.find(x => x.id === id);
    return it && !it.locked;
   });
   if (!removable.length) return;
   items = items.filter(x => !removable.includes(x.id));
   selIds = [];
   pushHistory(); render(); syncInspector(); renderLayers();
  }

  // Export clean standalone SVG string
  function buildCleanSvgString() {
   const tmpSvg = document.createElementNS(SVG_NS, 'svg');
   tmpSvg.setAttribute('xmlns', SVG_NS);
   tmpSvg.setAttribute('xmlns:xlink', XLINK_NS);
   tmpSvg.setAttribute('viewBox', `0 0 ${artW} ${artH}`);
   tmpSvg.setAttribute('width', String(artW));
   tmpSvg.setAttribute('height', String(artH));
   const d = document.createElementNS(SVG_NS, 'defs');
   tmpSvg.appendChild(d);
   if (artBg !== 'transparent') {
    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', String(artW));
    bg.setAttribute('height', String(artH));
    bg.setAttribute('fill', artBg);
    tmpSvg.appendChild(bg);
   }
   items.forEach(it => {
    if (it.hidden) return;
    const el = createSvgElementForItem(it, d);
    if (el) {
     el.removeAttribute('data-id');
     tmpSvg.appendChild(el);
    }
   });
   if (!d.children.length) d.remove();
   return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(tmpSvg);
  }

  async function renderToRasterBlob(fmt, scale) {
   const sc = Math.max(1, Math.min(4, Number(scale) || 2));
   const outW = Math.round(artW * sc), outH = Math.round(artH * sc);
   const svgStr = buildCleanSvgString();
   const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
   const url = URL.createObjectURL(svgBlob);
   try {
    const img = await new Promise((ok, no) => {
     const im = new Image();
     im.onload = () => ok(im);
     im.onerror = () => no(new Error('Could not render SVG to image.'));
     im.src = url;
    });
    const cv = document.createElement('canvas');
    cv.width = outW; cv.height = outH;
    const ctx = cv.getContext('2d');
    if (fmt === 'jpg') {
     ctx.fillStyle = artBg === 'transparent' ? '#ffffff' : artBg;
     ctx.fillRect(0, 0, outW, outH);
    }
    ctx.drawImage(img, 0, 0, outW, outH);
    const mime = fmt === 'jpg' ? 'image/jpeg' : (fmt === 'webp' ? 'image/webp' : 'image/png');
    const blob = await new Promise(r => cv.toBlob(r, mime, 0.95));
    return { blob, width: outW, height: outH };
   } finally {
    URL.revokeObjectURL(url);
   }
  }

  async function exportVector(fmt, scale) {
   const ext = (fmt || 'svg').toLowerCase();
   const base = (docTitle || 'vector-design').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '') || 'vector-design';
   if (ext === 'svg') {
    const str = buildCleanSvgString();
    const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
    return { blob, filename: base + '.svg', ext: 'svg', summary: `${artW} × ${artH} SVG · ${items.length} layer${items.length === 1 ? '' : 's'}` };
   }
   if (ext === 'pdf') {
    const { blob: pngBlob, width, height } = await renderToRasterBlob('png', Math.max(2, scale || 2));
    if (!window.PDFLib) throw new Error('PDF engine unavailable offline.');
    const doc = await PDFLib.PDFDocument.create();
    const em = await doc.embedPng(await pngBlob.arrayBuffer());
    const ptW = Math.max(144, Math.min(842, artW * 0.75));
    const ptH = ptW * (height / Math.max(1, width));
    doc.addPage([ptW, ptH]).drawImage(em, { x: 0, y: 0, width: ptW, height: ptH });
    const pdfBlob = new Blob([await doc.save()], { type: 'application/pdf' });
    return { blob: pdfBlob, filename: base + '.pdf', ext: 'pdf', summary: `${artW} × ${artH} Vector PDF` };
   }
   const { blob, width, height } = await renderToRasterBlob(ext, scale || 2);
   return { blob, filename: base + '.' + ext, ext, summary: `${width} × ${height} px · ${ext.toUpperCase()}` };
  }

  // Import SVG or Raster Image into canvas
  async function importFileToCanvas(file) {
   if (!file) return;
   const nm = (file.name || '').toLowerCase();
   const base = (file.name || 'imported').replace(/\.[^.]+$/, '');
   if (!items.length) docTitle = base;

   if (file.type === 'image/svg+xml' || /\.svg$/i.test(nm)) {
    const txt = await file.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(txt, 'image/svg+xml');
    const root = doc.querySelector('svg');
    if (!root) {
     if (typeof window.showToast === 'function') window.showToast('Could not parse SVG file.');
     return;
    }
    const vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    let sw = parseFloat(root.getAttribute('width')) || (vb.length === 4 ? vb[2] : 512) || 512;
    let sh = parseFloat(root.getAttribute('height')) || (vb.length === 4 ? vb[3] : 512) || 512;
    if (!items.length) {
     artW = clamp(Math.round(sw), 64, 2400);
     artH = clamp(Math.round(sh), 64, 2400);
     syncArtboardUI();
    }
    const scaleX = artW / Math.max(1, vb.length === 4 ? vb[2] : sw);
    const scaleY = artH / Math.max(1, vb.length === 4 ? vb[3] : sh);
    const sc = Math.min(scaleX, scaleY);
    const nodes = root.querySelectorAll('rect,circle,ellipse,line,polygon,polyline,path,text,image');
    const addedIds = [];
    nodes.forEach((el, idx) => {
     const tag = el.tagName.toLowerCase();
     const fillAttr = el.getAttribute('fill');
     const strokeAttr = el.getAttribute('stroke');
     const swAttr = parseFloat(el.getAttribute('stroke-width')) || 0;
     const opAttr = parseFloat(el.getAttribute('opacity'));
     const baseStyle = {
      fill: (fillAttr && fillAttr !== 'none' && !fillAttr.startsWith('url(')) ? fillAttr : '#2563eb',
      fillNone: fillAttr === 'none',
      grad: false, grad2: '#7c3aed', gradAng: 45,
      stroke: (strokeAttr && strokeAttr !== 'none') ? strokeAttr : '#0f172a',
      strokeNone: !strokeAttr || strokeAttr === 'none',
      strokeWidth: swAttr ? round1(swAttr * sc) : 0,
      dash: 'solid',
      opacity: isNaN(opAttr) ? 1 : clamp(opAttr, 0.05, 1),
      rot: 0, flipH: false, flipV: false, hidden: false, locked: false
     };
     let it = null;
     if (tag === 'rect') {
      const w = parseFloat(el.getAttribute('width')) || 0;
      const h = parseFloat(el.getAttribute('height')) || 0;
      if (w <= 0 || h <= 0) return;
      it = Object.assign({
       id: uid(), type: 'rect', name: 'Rect ' + (idx + 1),
       x: round1((parseFloat(el.getAttribute('x')) || 0) * sc),
       y: round1((parseFloat(el.getAttribute('y')) || 0) * sc),
       w: round1(w * sc), h: round1(h * sc),
       rx: round1((parseFloat(el.getAttribute('rx')) || 0) * sc)
      }, baseStyle);
     } else if (tag === 'circle') {
      const r = parseFloat(el.getAttribute('r')) || 0;
      if (r <= 0) return;
      const cx = parseFloat(el.getAttribute('cx')) || 0, cy = parseFloat(el.getAttribute('cy')) || 0;
      it = Object.assign({
       id: uid(), type: 'ellipse', name: 'Circle ' + (idx + 1),
       x: round1((cx - r) * sc), y: round1((cy - r) * sc),
       w: round1(r * 2 * sc), h: round1(r * 2 * sc)
      }, baseStyle);
     } else if (tag === 'ellipse') {
      const rx = parseFloat(el.getAttribute('rx')) || 0, ry = parseFloat(el.getAttribute('ry')) || 0;
      if (rx <= 0 || ry <= 0) return;
      const cx = parseFloat(el.getAttribute('cx')) || 0, cy = parseFloat(el.getAttribute('cy')) || 0;
      it = Object.assign({
       id: uid(), type: 'ellipse', name: 'Ellipse ' + (idx + 1),
       x: round1((cx - rx) * sc), y: round1((cy - ry) * sc),
       w: round1(rx * 2 * sc), h: round1(ry * 2 * sc)
      }, baseStyle);
     } else if (tag === 'line') {
      it = Object.assign({
       id: uid(), type: 'line', name: 'Line ' + (idx + 1),
       x: round1((parseFloat(el.getAttribute('x1')) || 0) * sc),
       y: round1((parseFloat(el.getAttribute('y1')) || 0) * sc),
       x2: round1((parseFloat(el.getAttribute('x2')) || 0) * sc),
       y2: round1((parseFloat(el.getAttribute('y2')) || 0) * sc),
       arrow: false
      }, baseStyle, { fillNone: true });
     } else if (tag === 'path') {
      const d = el.getAttribute('d');
      if (!d) return;
      it = Object.assign({
       id: uid(), type: 'icon', name: 'Path ' + (idx + 1),
       d, viewBoxW: vb.length === 4 ? vb[2] : sw, viewBoxH: vb.length === 4 ? vb[3] : sh,
       x: 0, y: 0, w: round1((vb.length === 4 ? vb[2] : sw) * sc), h: round1((vb.length === 4 ? vb[3] : sh) * sc)
      }, baseStyle);
     } else if (tag === 'text') {
      it = Object.assign({
       id: uid(), type: 'text', name: 'Text ' + (idx + 1),
       x: round1((parseFloat(el.getAttribute('x')) || artW / 2) * sc),
       y: round1((parseFloat(el.getAttribute('y')) || artH / 2) * sc),
       text: (el.textContent || '').trim() || 'Text',
       fontFamily: el.getAttribute('font-family') || 'Inter, system-ui, sans-serif',
       fontSize: Math.max(10, Math.round((parseFloat(el.getAttribute('font-size')) || 32) * sc)),
       fontWeight: el.getAttribute('font-weight') || 700,
       align: el.getAttribute('text-anchor') || 'start',
       letterSpacing: 0
      }, baseStyle);
     } else if (tag === 'image') {
      const href = el.getAttribute('href') || el.getAttribute('xlink:href');
      if (!href) return;
      it = {
       id: uid(), type: 'image', name: 'Image ' + (idx + 1),
       href, x: round1((parseFloat(el.getAttribute('x')) || 0) * sc),
       y: round1((parseFloat(el.getAttribute('y')) || 0) * sc),
       w: round1((parseFloat(el.getAttribute('width')) || artW * 0.6) * sc),
       h: round1((parseFloat(el.getAttribute('height')) || artH * 0.6) * sc),
       opacity: baseStyle.opacity, rot: 0, flipH: false, flipV: false, hidden: false, locked: false
      };
     }
     if (it) { items.push(it); addedIds.push(it.id); }
    });
    if (!addedIds.length) {
     // Fallback: embed entire SVG as an image layer so nothing is ever lost
     const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(txt)));
     const it = { id: uid(), type: 'image', name: base, href: dataUrl, x: 0, y: 0, w: artW, h: artH, opacity: 1, rot: 0, flipH: false, flipV: false, hidden: false, locked: false };
     items.push(it); addedIds.push(it.id);
    }
    selIds = addedIds.slice(-1);
    pushHistory(); render(); syncInspector(); renderLayers();
    if (typeof window.showToast === 'function') window.showToast(`Imported SVG (${addedIds.length} layer${addedIds.length === 1 ? '' : 's'}).`);
    return;
   }

   // Raster image import (PNG, JPG, WebP, etc.)
   const dataUrl = await new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsDataURL(file);
   });
   const im = await new Promise((ok, no) => {
    const g = new Image();
    g.onload = () => ok(g);
    g.onerror = no;
    g.src = dataUrl;
   });
   const maxW = artW * 0.78, maxH = artH * 0.78;
   const sc = Math.min(maxW / Math.max(1, im.naturalWidth), maxH / Math.max(1, im.naturalHeight), 1);
   const w = Math.max(24, round1(im.naturalWidth * sc));
   const h = Math.max(24, round1(im.naturalHeight * sc));
   const it = {
    id: uid(), type: 'image', name: base.slice(0, 24) || 'Image',
    href: dataUrl,
    x: round1((artW - w) / 2), y: round1((artH - h) / 2),
    w, h, opacity: 1, rot: 0, flipH: false, flipV: false, hidden: false, locked: false
   };
   items.push(it);
   selIds = [it.id];
   setTool('select');
   pushHistory(); render(); syncInspector(); renderLayers();
   if (typeof window.showToast === 'function') window.showToast(`Added "${file.name}" to Vector Studio.`);
  }

  function syncArtboardUI() {
   if ($('vs_aw')) $('vs_aw').value = String(artW);
   if ($('vs_ah')) $('vs_ah').value = String(artH);
   document.querySelectorAll('#vs_bg_chips button[data-bg]').forEach(b => {
    b.classList.toggle('on', b.dataset.bg === artBg);
   });
   if ($('vs_grid_tog')) $('vs_grid_tog').classList.toggle('on', showGrid);
   if ($('vs_snap_tog')) $('vs_snap_tog').classList.toggle('on', snapGrid);
  }

  // Build Swatches & Icon Library & Artboard Presets
  if ($('vs_swatches')) {
   SWATCHES.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vs-sw'; b.style.background = c; b.title = c;
    b.setAttribute('aria-label', 'Color ' + c);
    b.onclick = () => {
     if ($('vs_fill')) $('vs_fill').value = c;
     updateSelected({ fill: c, fillNone: false }, true);
     syncInspector();
    };
    $('vs_swatches').appendChild(b);
   });
  }

  if ($('vs_icon_grid')) {
   ICON_LIB.forEach(ic => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vs-ic-btn'; b.title = 'Insert ' + ic.name;
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${ic.d}"/></svg><span>${ic.name}</span>`;
    b.onclick = () => insertIcon(ic);
    $('vs_icon_grid').appendChild(b);
   });
  }

  if ($('vs_ab_presets')) {
   ARTBOARD_PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'studio-chip';
    b.textContent = p.label;
    b.onclick = () => { artW = p.w; artH = p.h; syncArtboardUI(); pushHistory(); render(); };
    $('vs_ab_presets').appendChild(b);
   });
  }

  // Wire tool buttons
  document.querySelectorAll('#vs_tools button[data-vtool]').forEach(b => {
   b.onclick = () => setTool(b.dataset.vtool);
  });

  // Wire dock tabs
  document.querySelectorAll('#vs_tabs button[data-tab]').forEach(b => {
   b.onclick = () => {
    const t = b.dataset.tab;
    document.querySelectorAll('#vs_tabs button[data-tab]').forEach(x => x.classList.toggle('on', x === b));
    ['style','shapes','arrange','layers','canvas'].forEach(k => {
     const p = $('vs_pan_' + k);
     if (p) p.hidden = k !== t;
    });
   };
  });

  // Wire style controls
  if ($('vs_fill')) $('vs_fill').oninput = e => updateSelected({ fill: e.target.value, fillNone: false }, false);
  if ($('vs_fill')) $('vs_fill').onchange = () => pushHistory();
  if ($('vs_fill_none')) $('vs_fill_none').onclick = () => {
   const cur = getPrimary() || curStyle;
   updateSelected({ fillNone: !cur.fillNone, grad: false }, true);
   syncInspector();
  };
  if ($('vs_grad_on')) $('vs_grad_on').onclick = () => {
   const cur = getPrimary() || curStyle;
   updateSelected({ grad: !cur.grad, fillNone: false }, true);
   syncInspector();
  };
  if ($('vs_grad2')) $('vs_grad2').oninput = e => updateSelected({ grad2: e.target.value, grad: true, fillNone: false }, false);
  if ($('vs_grad2')) $('vs_grad2').onchange = () => pushHistory();
  if ($('vs_grad_ang')) $('vs_grad_ang').oninput = e => {
   const v = +e.target.value || 0;
   if ($('vs_grad_ang_v')) $('vs_grad_ang_v').textContent = v + '°';
   updateSelected({ gradAng: v }, false);
  };
  if ($('vs_grad_ang')) $('vs_grad_ang').onchange = () => pushHistory();

  if ($('vs_stroke')) $('vs_stroke').oninput = e => updateSelected({ stroke: e.target.value, strokeNone: false, strokeWidth: Math.max(1, (getPrimary() || curStyle).strokeWidth || 4) }, false);
  if ($('vs_stroke')) $('vs_stroke').onchange = () => pushHistory();
  if ($('vs_stroke_none')) $('vs_stroke_none').onclick = () => {
   const cur = getPrimary() || curStyle;
   updateSelected({ strokeNone: !cur.strokeNone }, true);
   syncInspector();
  };
  if ($('vs_sw')) $('vs_sw').oninput = e => {
   const v = +e.target.value || 0;
   if ($('vs_sw_v')) $('vs_sw_v').textContent = v + 'px';
   updateSelected({ strokeWidth: v, strokeNone: v <= 0 }, false);
  };
  if ($('vs_sw')) $('vs_sw').onchange = () => pushHistory();
  if ($('vs_dash')) $('vs_dash').onchange = e => updateSelected({ dash: e.target.value }, true);

  if ($('vs_op')) $('vs_op').oninput = e => {
   const v = +e.target.value || 100;
   if ($('vs_op_v')) $('vs_op_v').textContent = v + '%';
   updateSelected({ opacity: v / 100 }, false);
  };
  if ($('vs_op')) $('vs_op').onchange = () => pushHistory();

  // Contextual controls
  if ($('vs_rx')) $('vs_rx').oninput = e => {
   const v = +e.target.value || 0;
   if ($('vs_rx_v')) $('vs_rx_v').textContent = v + 'px';
   updateSelected({ rx: v }, false);
  };
  if ($('vs_rx')) $('vs_rx').onchange = () => pushHistory();

  if ($('vs_sides')) $('vs_sides').oninput = e => {
   const v = +e.target.value || 6;
   if ($('vs_sides_v')) $('vs_sides_v').textContent = String(v);
   updateSelected({ sides: v }, false);
  };
  if ($('vs_sides')) $('vs_sides').onchange = () => pushHistory();
  if ($('vs_star_on')) $('vs_star_on').onclick = () => {
   const it = getPrimary();
   if (it && it.type === 'poly') { updateSelected({ isStar: !it.isStar }, true); syncInspector(); }
  };
  if ($('vs_arrow_on')) $('vs_arrow_on').onclick = () => {
   const it = getPrimary();
   if (it && it.type === 'line') { updateSelected({ arrow: !it.arrow }, true); syncInspector(); }
  };

  if ($('vs_txt_in')) $('vs_txt_in').oninput = e => updateSelected({ text: e.target.value }, false);
  if ($('vs_txt_in')) $('vs_txt_in').onchange = () => { pushHistory(); renderLayers(); };
  if ($('vs_font')) $('vs_font').onchange = e => updateSelected({ fontFamily: e.target.value }, true);
  if ($('vs_fsz')) $('vs_fsz').oninput = e => updateSelected({ fontSize: Math.max(8, +e.target.value || 48) }, false);
  if ($('vs_fsz')) $('vs_fsz').onchange = () => pushHistory();
  if ($('vs_fw')) $('vs_fw').onchange = e => updateSelected({ fontWeight: +e.target.value || 700 }, true);
  if ($('vs_lsp')) $('vs_lsp').oninput = e => updateSelected({ letterSpacing: +e.target.value || 0 }, false);
  if ($('vs_lsp')) $('vs_lsp').onchange = () => pushHistory();
  if ($('vs_arc_r')) $('vs_arc_r').oninput = e => updateSelected({ arcRadius: Math.max(0, +e.target.value || 0) }, false);
  if ($('vs_arc_r')) $('vs_arc_r').onchange = () => pushHistory();
  if ($('vs_arc_bot')) $('vs_arc_bot').onclick = () => {
   const it = getPrimary();
   if (it && it.type === 'text') { updateSelected({ arcBottom: !it.arcBottom }, true); syncInspector(); }
  };

  // Pen controls
  if ($('vs_pen_close')) $('vs_pen_close').onclick = () => finishPenPath(true);
  if ($('vs_pen_done')) $('vs_pen_done').onclick = () => finishPenPath(false);
  if ($('vs_pen_cancel')) $('vs_pen_cancel').onclick = () => { penNodes = []; penDragging = false; renderOverlay(); };

  // Templates
  document.querySelectorAll('#vs_tpl_row button[data-tpl]').forEach(b => {
   b.onclick = () => loadTemplate(b.dataset.tpl);
  });

  // Arrange & Align buttons
  document.querySelectorAll('#vs_align_bar button[data-al]').forEach(b => {
   b.onclick = () => alignSelected(b.dataset.al);
  });
  document.querySelectorAll('#vs_z_bar button[data-z]').forEach(b => {
   b.onclick = () => zOrder(b.dataset.z);
  });
  if ($('vs_fliph')) $('vs_fliph').onclick = () => { getSelected().forEach(it => { if (!it.locked) it.flipH = !it.flipH; }); pushHistory(); render(); };
  if ($('vs_flipv')) $('vs_flipv').onclick = () => { getSelected().forEach(it => { if (!it.locked) it.flipV = !it.flipV; }); pushHistory(); render(); };
  if ($('vs_rot90')) $('vs_rot90').onclick = () => { getSelected().forEach(it => { if (!it.locked) it.rot = ((it.rot || 0) + 90) % 360; }); pushHistory(); render(); };
  function groupSelected() {
   const sel = getSelected().filter(x => !x.locked);
   if (sel.length < 2) return;
   const gid = 'g_' + uid();
   sel.forEach(it => { it.groupId = gid; });
   pushHistory(); renderLayers();
   if (typeof window.showToast === 'function') window.showToast(`Grouped ${sel.length} layers.`);
  }

  function ungroupSelected() {
   const sel = getSelected().filter(x => x.groupId);
   if (!sel.length) return;
   sel.forEach(it => { delete it.groupId; });
   pushHistory(); renderLayers();
   if (typeof window.showToast === 'function') window.showToast('Ungrouped layers.');
  }

  if ($('vs_grp')) $('vs_grp').onclick = groupSelected;
  if ($('vs_ungrp')) $('vs_ungrp').onclick = ungroupSelected;
  if ($('vs_stage_bg_btn') && stageWrap) {
   $('vs_stage_bg_btn').onclick = () => {
    const on = stageWrap.classList.toggle('stage-light');
    $('vs_stage_bg_btn').textContent = on ? '◐ Dark Stage' : '◐ Light Stage';
   };
  }
  if ($('vs_dup')) $('vs_dup').onclick = duplicateSelected;
  if ($('vs_del')) $('vs_del').onclick = deleteSelected;

  // Canvas & Artboard controls
  if ($('vs_aw')) $('vs_aw').onchange = () => { artW = clamp(Math.round(+$('vs_aw').value || 512), 64, 2400); syncArtboardUI(); pushHistory(); render(); };
  if ($('vs_ah')) $('vs_ah').onchange = () => { artH = clamp(Math.round(+$('vs_ah').value || 512), 64, 2400); syncArtboardUI(); pushHistory(); render(); };
  document.querySelectorAll('#vs_bg_chips button[data-bg]').forEach(b => {
   b.onclick = () => { artBg = b.dataset.bg; syncArtboardUI(); pushHistory(); render(); };
  });
  if ($('vs_bg_col')) $('vs_bg_col').oninput = e => { artBg = e.target.value; syncArtboardUI(); render(); };
  if ($('vs_bg_col')) $('vs_bg_col').onchange = () => pushHistory();
  if ($('vs_grid_tog')) $('vs_grid_tog').onclick = () => { showGrid = !showGrid; syncArtboardUI(); render(); };
  if ($('vs_snap_tog')) $('vs_snap_tog').onclick = () => { snapGrid = !snapGrid; syncArtboardUI(); };

  // Top bar actions
  if ($('vs_undo')) $('vs_undo').onclick = () => restoreHistory(histIdx - 1);
  if ($('vs_redo')) $('vs_redo').onclick = () => restoreHistory(histIdx + 1);
  if ($('vs_zm_out')) $('vs_zm_out').onclick = () => { zoom = clamp(round1(zoom - 0.25), 0.25, 3); render(); };
  if ($('vs_zm_in')) $('vs_zm_in').onclick = () => { zoom = clamp(round1(zoom + 0.25), 0.25, 3); render(); };
  if ($('vs_zm_fit')) $('vs_zm_fit').onclick = () => { zoom = 1; render(); };

  // Import button & file input
  if ($('vs_imp_btn') && $('vs_imp_f')) {
   $('vs_imp_btn').onclick = () => { $('vs_imp_f').value = ''; $('vs_imp_f').click(); };
   $('vs_imp_f').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFileToCanvas(f); };
  }

  // Format selector visibility for scale
  if ($('vs_fmt') && $('vs_scale')) {
   const syncScaleVis = () => { $('vs_scale').hidden = $('vs_fmt').value === 'svg'; };
   $('vs_fmt').onchange = syncScaleVis;
   syncScaleVis();
  }

  // Save / Export button -> showToolResult
  if ($('vs_go')) {
   $('vs_go').onclick = async () => {
    $('vs_go').disabled = true;
    if ($('vs_st')) $('vs_st').textContent = 'Exporting vector artwork…';
    try {
     const fmt = $('vs_fmt') ? $('vs_fmt').value : 'svg';
     const sc = $('vs_scale') ? +$('vs_scale').value : 2;
     const res = await exportVector(fmt, sc);
     if ($('vs_st')) $('vs_st').textContent = 'Exported · ' + res.summary;
     if (typeof window.showToolResult === 'function') {
      window.showToolResult({
       toolId: 'vector',
       toolName: 'Vector Studio',
       blob: res.blob,
       filename: res.filename,
       ext: res.ext,
       headline: 'Your vector artwork is ready',
       summary: res.summary,
       onSave: async title => {
        if (typeof window._saveDocRecord === 'function') {
         return window._saveDocRecord({ ext: res.ext, tool: 'Vector Studio', paper: `${artW}×${artH}`, title, blob: res.blob });
        }
       }
      });
     }
    } catch (err) {
     if ($('vs_st')) $('vs_st').textContent = 'Export failed: ' + (err.message || err);
    }
    $('vs_go').disabled = false;
   };
  }

  // Send to Tool button right in top bar
  if ($('vs_send')) {
   $('vs_send').onclick = e => {
    if (window.PocketBridge && typeof window.PocketBridge.openMenu === 'function') {
     window.PocketBridge.openMenu('vector', e.currentTarget);
    }
   };
  }

  // Keyboard shortcuts when Vector Studio is active
  document.addEventListener('keydown', e => {
   if (host.hidden) return;
   const tag = (e.target && e.target.tagName || '').toLowerCase();
   if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
   if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) restoreHistory(histIdx + 1);
    else restoreHistory(histIdx - 1);
    return;
   }
   if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); restoreHistory(histIdx + 1); return; }
   if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); return; }
   if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') { e.preventDefault(); if (e.shiftKey) ungroupSelected(); else groupSelected(); return; }
   if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); return; }
   if (e.key === 'Enter' && tool === 'pen' && penNodes.length) { e.preventDefault(); finishPenPath(false); return; }
   if (e.key === 'Escape') {
    if (tool === 'pen' && penNodes.length) { finishPenPath(false); return; }
    selIds = []; renderOverlay(); syncInspector(); renderLayers(); return;
   }
   if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key) && selIds.length) {
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    const dx = e.key === 'ArrowLeft' ? -step : (e.key === 'ArrowRight' ? step : 0);
    const dy = e.key === 'ArrowUp' ? -step : (e.key === 'ArrowDown' ? step : 0);
    getSelected().forEach(it => {
     if (it.locked) return;
     it.x = round1((it.x || 0) + dx);
     it.y = round1((it.y || 0) + dy);
     if (it.type === 'line') { it.x2 = round1(it.x2 + dx); it.y2 = round1(it.y2 + dy); }
    });
    render();
    return;
   }
   if (e.ctrlKey || e.metaKey || e.altKey) return;
   const k = e.key.toLowerCase();
   if (k === 'v') setTool('select');
   else if (k === 'r') setTool('rect');
   else if (k === 'o') setTool('ellipse');
   else if (k === 'p') setTool('poly');
   else if (k === 'l') setTool('line');
   else if (k === 'b') setTool('pen');
   else if (k === 'd') setTool('draw');
   else if (k === 't') setTool('text');
  });

  // Register tool opener, resetter, and live exporter for PocketBridge!
  window._toolOpeners = window._toolOpeners || {};
  window._toolResets = window._toolResets || {};
  window._toolExporters = window._toolExporters || {};

  window._toolOpeners.vector = async file => {
   await importFileToCanvas(file);
  };

  window._toolResets.vector = () => {
   loadTemplate('blank');
   if ($('vs_st')) $('vs_st').textContent = '';
  };

  window._toolExporters.vector = async opts => {
   // If target tool prefers raster (like PrintFit, Image Editor, BG Remover, Crop, Collage, Passport), export crisp 3x PNG; otherwise SVG!
   const target = opts && opts.targetTool;
   const preferSvg = !target || target === 'conv' || target === 'zip' || target === 'vector';
   const fmt = preferSvg ? 'svg' : 'png';
   const sc = preferSvg ? 1 : (artW <= 600 ? 3 : 2);
   const res = await exportVector(fmt, sc);
   return new File([res.blob], res.filename, { type: res.blob.type });
  };

  window._vsLoadScene = scene => {
   if (!scene) return;
   artW = scene.artW || 512;
   artH = scene.artH || 512;
   artBg = scene.artBg || 'transparent';
   docTitle = scene.title || 'vector-design';
   items = (scene.items || []).map(it => Object.assign({ id: uid(), rot: 0, flipH: false, flipV: false, hidden: false, locked: false, opacity: 1 }, it));
   selIds = [];
   syncArtboardUI();
   pushHistory();
   render();
   syncInspector();
   renderLayers();
  };

  // Drag & drop directly onto Vector Studio canvas
  if (typeof window.wireDropZone === 'function') {
   window.wireDropZone(host, fs => { if (fs && fs[0]) importFileToCanvas(fs[0]); }, null, null);
  }

  // Start with a clean starter emblem or blank canvas? Start with a crisp ready-to-edit emblem so users immediately see how vector editing works, with 1-tap Blank Canvas / Start Over!
  loadTemplate('emblem');
  window.addEventListener('resize', () => { if (!host.hidden) render(); });
 }

 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initVectorStudio);
 else initVectorStudio();
 window._initVectorStudio = initVectorStudio;
})();
