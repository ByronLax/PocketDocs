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

 // Metric-compatible & stylistic Google Fonts for MS Word and design families (loaded lazily on demand)
 const VS_GFONTS = {
  'Carlito': 'Carlito:wght@400;700',
  'Arimo': 'Arimo:wght@400;600;700',
  'Archivo Black': 'Archivo+Black',
  'Roboto Condensed': 'Roboto+Condensed:wght@400;600;700',
  'Plus Jakarta Sans': 'Plus+Jakarta+Sans:wght@400;600;700;800',
  'Fira Sans': 'Fira+Sans:wght@400;600;700;800',
  'Questrial': 'Questrial',
  'Libre Franklin': 'Libre+Franklin:wght@400;600;700;800',
  'Lato': 'Lato:wght@400;700;900',
  'Poppins': 'Poppins:wght@400;600;700;800',
  'Montserrat': 'Montserrat:wght@400;600;700;800',
  'Roboto': 'Roboto:wght@400;500;700;900',
  'Nunito': 'Nunito:wght@400;600;700;800',
  'Tinos': 'Tinos:wght@400;700',
  'Caladea': 'Caladea:wght@400;700',
  'Merriweather': 'Merriweather:wght@400;700;900',
  'EB Garamond': 'EB+Garamond:wght@400;600;700;800',
  'Libre Baskerville': 'Libre+Baskerville:wght@400;700',
  'Lora': 'Lora:wght@400;600;700',
  'Playfair Display': 'Playfair+Display:wght@400;600;700;800',
  'Cinzel': 'Cinzel:wght@400;600;700;800',
  'Arvo': 'Arvo:wght@400;700',
  'Roboto Slab': 'Roboto+Slab:wght@400;600;700;800',
  'Anton': 'Anton',
  'Oswald': 'Oswald:wght@400;600;700',
  'Bebas Neue': 'Bebas+Neue',
  'Rye': 'Rye',
  'UnifrakturMaguntia': 'UnifrakturMaguntia',
  'Black Ops One': 'Black+Ops+One',
  'Fredoka': 'Fredoka:wght@400;600;700',
  'Pacifico': 'Pacifico',
  'Great Vibes': 'Great+Vibes',
  'Dancing Script': 'Dancing+Script:wght@400;600;700',
  'Caveat': 'Caveat:wght@400;600;700',
  'Comic Neue': 'Comic+Neue:wght@400;700',
  'Patrick Hand': 'Patrick+Hand',
  'Cousine': 'Cousine:wght@400;700',
  'JetBrains Mono': 'JetBrains+Mono:wght@400;600;700;800',
  'Special Elite': 'Special+Elite',
  'Inter': 'Inter:wght@400;600;700;800',
  'Outfit': 'Outfit:wght@400;600;700;800'
 };
 const _vsFontLoaded = new Set(['Inter', 'Outfit']);
 const _vsFontPending = new Map();
 const _vsFontEmbedCache = new Map();

 function extractGFonts(fontFamily) {
  if (!fontFamily) return [];
  const names = String(fontFamily).split(',').map(s => s.trim().replace(/^['"]|['"]$/g, ''));
  const found = [];
  for (const n of names) {
   if (VS_GFONTS[n] && !found.includes(n)) found.push(n);
  }
  return found;
 }

 function ensureFontLoaded(fontFamily, fontWeight, onReady) {
  const fams = extractGFonts(fontFamily);
  if (!fams.length) return;
  const toLoad = fams.filter(f => !_vsFontLoaded.has(f));
  if (!toLoad.length) return;
  const w = String(fontWeight || 700);
  toLoad.forEach(fam => {
   if (!_vsFontPending.has(fam)) {
    const p = new Promise(resolve => {
     try {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.crossOrigin = 'anonymous';
      link.href = `https://fonts.googleapis.com/css2?family=${VS_GFONTS[fam]}&display=swap`;
      let settled = false;
      const done = () => {
       if (settled) return;
       settled = true;
       _vsFontLoaded.add(fam);
       resolve();
      };
      link.onload = () => {
       if (document.fonts && document.fonts.load) {
        Promise.race([
         Promise.all([
          document.fonts.load(`400 24px "${fam}"`),
          document.fonts.load(`${w} 24px "${fam}"`)
         ]),
         new Promise(r => setTimeout(r, 2000))
        ]).then(done, done);
       } else {
        done();
       }
      };
      link.onerror = done;
      document.head.appendChild(link);
      setTimeout(done, 4000);
     } catch (e) {
      _vsFontLoaded.add(fam);
      resolve();
     }
    });
    _vsFontPending.set(fam, p);
   }
   _vsFontPending.get(fam).then(() => {
    if (typeof onReady === 'function') onReady();
   });
  });
 }

 async function fetchEmbeddedFontCss(fam) {
  if (_vsFontEmbedCache.has(fam)) return _vsFontEmbedCache.get(fam);
  const spec = VS_GFONTS[fam];
  if (!spec) return '';
  const prom = (async () => {
   const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
   const timer = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
   try {
    const cssRes = await fetch(`https://fonts.googleapis.com/css2?family=${spec}&display=swap`, ctrl ? { signal: ctrl.signal } : undefined);
    if (!cssRes.ok) return '';
    let css = await cssRes.text();
    const urls = [...new Set((css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || []))];
    await Promise.all(urls.map(async u => {
     try {
      const r = await fetch(u, ctrl ? { signal: ctrl.signal } : undefined);
      if (!r.ok) return;
      const buf = await r.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
       bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      const mime = u.endsWith('.woff2') ? 'font/woff2' : (u.endsWith('.woff') ? 'font/woff' : 'font/ttf');
      css = css.split(u).join(`data:${mime};base64,${btoa(bin)}`);
     } catch (e) {}
    }));
    return css;
   } catch (e) {
    return '';
   } finally {
    if (timer) clearTimeout(timer);
   }
  })();
  _vsFontEmbedCache.set(fam, prom);
  return prom;
 }

 async function getEmbeddedFontCssForItems(itemList) {
  const fams = new Set();
  (itemList || []).forEach(it => {
   if (!it || it.hidden || it.type !== 'text') return;
   extractGFonts(it.fontFamily).forEach(f => fams.add(f));
  });
  if (!fams.size) return '';
  const parts = await Promise.all([...fams].map(f => fetchEmbeddedFontCss(f)));
  return parts.filter(Boolean).join('\n');
 }

 function getImportFontCssForItems(itemList) {
  const specs = [];
  const seen = new Set();
  (itemList || []).forEach(it => {
   if (!it || it.hidden || it.type !== 'text') return;
   extractGFonts(it.fontFamily).forEach(f => {
    if (!seen.has(f) && VS_GFONTS[f]) { seen.add(f); specs.push('family=' + VS_GFONTS[f]); }
   });
  });
  if (!specs.length) return '';
  return `@import url('https://fonts.googleapis.com/css2?${specs.join('&')}&display=swap');`;
 }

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
  let activeGuides = { xVal: null, yVal: null };
  let selNodeIdx = -1;
  let lockAspect = true;
  let lastClickInfo = { id: null, ts: 0 };
  let inlineEditItem = null;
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

  function buildItemPathD(src, flip) {
   if (!src) return '';
   if (src.type === 'line') {
    return flip
     ? `M ${round1(src.x2)} ${round1(src.y2)} L ${round1(src.x)} ${round1(src.y)}`
     : `M ${round1(src.x)} ${round1(src.y)} L ${round1(src.x2)} ${round1(src.y2)}`;
   }
   if (src.type === 'ellipse') {
    const cx = round1(src.x + src.w / 2), cy = round1(src.y + src.h / 2);
    const rx = round1(Math.max(2, src.w / 2)), ry = round1(Math.max(2, src.h / 2));
    // Start at 6 o'clock (normal clockwise) so 50% sits centered at 12 o'clock top;
    // start at 12 o'clock (flipped counter-clockwise) so 50% sits centered upright at 6 o'clock bottom.
    return flip
     ? `M ${cx} ${round1(cy - ry)} A ${rx} ${ry} 0 1 0 ${cx} ${round1(cy + ry)} A ${rx} ${ry} 0 1 0 ${cx} ${round1(cy - ry)}`
     : `M ${cx} ${round1(cy + ry)} A ${rx} ${ry} 0 1 1 ${cx} ${round1(cy - ry)} A ${rx} ${ry} 0 1 1 ${cx} ${round1(cy + ry)}`;
   }
   if (src.type === 'rect' || src.type === 'poly') {
    const nodes = window.VectorPathfinder ? window.VectorPathfinder.itemToEditableNodes(src) : null;
    if (nodes && nodes.length >= 2) {
     const arr = flip ? nodes.slice().reverse().map(n => ({ x: n.x, y: n.y, ix: n.ox, iy: n.oy, ox: n.ix, oy: n.iy })) : nodes;
     return penNodesToPath(arr, true);
    }
   }
   if (src.nodes && src.nodes.length >= 2) {
    const arr = flip ? src.nodes.slice().reverse().map(n => ({ x: n.x, y: n.y, ix: n.ox, iy: n.oy, ox: n.ix, oy: n.iy })) : src.nodes;
    return penNodesToPath(arr, src.closed !== false);
   }
   if (src.d) {
    if (src.viewBoxW && src.viewBoxH) {
     const el = artGroup.querySelector(`[data-id="${src.id}"]`);
     if (el && window.VectorPathfinder) {
      const rings = window.VectorPathfinder.sampleSvgElToRings(el, 72);
      if (rings.length && rings[0].length >= 2) {
       const pts = flip ? rings[0].slice().reverse() : rings[0];
       return 'M ' + pts.map(p => `${round1(p.x)} ${round1(p.y)}`).join(' L ');
      }
     }
    }
    return src.d;
   }
   return '';
  }

  function itemBBox(it) {
   if (it.type === 'line') {
    const x1 = Math.min(it.x, it.x2), y1 = Math.min(it.y, it.y2);
    const x2 = Math.max(it.x, it.x2), y2 = Math.max(it.y, it.y2);
    return { x: x1, y: y1, w: Math.max(10, x2 - x1), h: Math.max(10, y2 - y1) };
   }
   if (it.type === 'text') {
    if (it.pathId || it.customPathD) {
     const src = it.pathId ? items.find(x => x.id === it.pathId) : null;
     if (src) return itemBBox(src);
     return { x: it.x || 60, y: it.y || 60, w: it.w || 300, h: it.h || 120 };
    }
    if (it.arcRadius > 0) {
     const r = it.arcRadius + (it.fontSize || 32) * 0.5;
     return { x: it.x - r, y: it.y - r, w: r * 2, h: r * 2 };
    }
    const sz = it.fontSize || 48;
    const txt = (it.text != null && it.text !== '') ? it.text : 'Type text…';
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
   const scX = it.flipH ? -1 : 1;
   const isPathText = it.type === 'text' && (!!(it.pathId || it.customPathD) || (it.arcRadius > 0));
   const scY = (it.flipV ? -1 : 1) * (it.type === 'text' && !isPathText && it.textScaleY && it.textScaleY !== 1 ? it.textScaleY : 1);
   if (scX !== 1 || scY !== 1) {
    const syFmt = Math.round(scY * 1000) / 1000;
    tParts.push(`translate(${round1(cx)} ${round1(cy)}) scale(${round1(scX)} ${syFmt}) translate(${round1(-cx)} ${round1(-cy)})`);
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

  let _pathMeasureEl = null;
  let _textMeasureCtx = null;

  function splitGraphemes(str) {
   if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    try {
     return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(str)].map(s => s.segment);
    } catch (e) {}
   }
   return Array.from(str);
  }

  function getPathMeasureEl(d) {
   if (!_pathMeasureEl) {
    _pathMeasureEl = document.createElementNS(SVG_NS, 'path');
    _pathMeasureEl.setAttribute('fill', 'none');
    _pathMeasureEl.setAttribute('stroke', 'none');
    if (defsEl) defsEl.appendChild(_pathMeasureEl);
   }
   _pathMeasureEl.setAttribute('d', d);
   return _pathMeasureEl;
  }

  function getTextMeasureCtx() {
   if (!_textMeasureCtx) {
    const cv = document.createElement('canvas');
    _textMeasureCtx = cv.getContext('2d');
   }
   return _textMeasureCtx;
  }

  // Render text along an SVG path with independent per-glyph vertical height stretch (scaleY)
  // perpendicular to the path tangent, keeping the underlying curve 100% unchanged.
  function renderStretchedTextOnPath(it, pathD, displayTxt, defsBucket, isCustomPath) {
   const g = document.createElementNS(SVG_NS, 'g');
   const fontFamily = it.fontFamily || 'Inter, system-ui, sans-serif';
   const fontSize = it.fontSize || 48;
   const fontWeight = String(it.fontWeight || 700);
   const sy = clamp(it.textScaleY || 1, 0.4, 4);
   const syFmt = Math.round(sy * 1000) / 1000;
   g.setAttribute('font-family', fontFamily);
   g.setAttribute('font-size', String(fontSize));
   g.setAttribute('font-weight', fontWeight);

   const pathEl = getPathMeasureEl(pathD);
   let totalLen = 0;
   try { totalLen = pathEl.getTotalLength(); } catch (e) { totalLen = 0; }
   if (!(totalLen > 0.5) || !displayTxt) {
    applyCommonAttrs(g, it, defsBucket);
    return g;
   }

   const glyphs = splitGraphemes(displayTxt);
   const mCtx = getTextMeasureCtx();
   mCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
   const lsp = Number(it.letterSpacing) || 0;
   const wsp = Number(it.wordSpacing) || 0;
   const advances = new Array(glyphs.length);
   let prevW = 0, prefix = '', totalW = 0;
   for (let i = 0; i < glyphs.length; i++) {
    prefix += glyphs[i];
    const curW = mCtx.measureText(prefix).width;
    let adv = Math.max(0, curW - prevW);
    prevW = curW;
    if (i < glyphs.length - 1) adv += lsp;
    if (/^\s+$/.test(glyphs[i])) adv += wsp;
    advances[i] = adv;
    totalW += adv;
   }

   const pStart = pathEl.getPointAtLength(0);
   const pEnd = pathEl.getPointAtLength(totalLen);
   const isClosed = Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y) < 1.5 || /[zZ]\s*$/.test(pathD);
   const wrapS = s => ((s % totalLen) + totalLen) % totalLen;

   const offsetPct = isCustomPath ? (it.pathOffset != null ? it.pathOffset : 50) : 50;
   const anchorPos = totalLen * (offsetPct / 100);
   const align = it.align || 'middle';
   let cursor = anchorPos;
   if (align === 'middle') cursor = anchorPos - totalW / 2;
   else if (align === 'end') cursor = anchorPos - totalW;

   let baseline = 'auto';
   let dy = 0;
   if (isCustomPath) {
    const pa = it.pathAlign || 'top';
    if (pa === 'center') { baseline = 'central'; dy = 0; }
    else if (pa === 'bottom') { baseline = 'hanging'; dy = 0.18 * fontSize; }
    else { baseline = 'auto'; dy = -0.18 * fontSize; }
   }

   const hasStroke = !it.strokeNone && (it.strokeWidth > 0);
   for (let i = 0; i < glyphs.length; i++) {
    const ch = glyphs[i];
    const adv = advances[i];
    const sRaw = cursor + adv * 0.5;
    cursor += adv;
    if (!ch || /^\s+$/.test(ch)) continue;
    if (!isClosed && (sRaw < -0.5 || sRaw > totalLen + 0.5)) continue;

    const s = isClosed ? wrapS(sRaw) : clamp(sRaw, 0, totalLen);
    const eps = Math.max(0.5, Math.min(adv * 0.45, totalLen * 0.01));
    let p1, p2;
    if (isClosed) {
     p1 = pathEl.getPointAtLength(wrapS(s - eps));
     p2 = pathEl.getPointAtLength(wrapS(s + eps));
    } else {
     const s1 = Math.max(0, s - eps);
     const s2 = Math.min(totalLen, s + eps);
     p1 = pathEl.getPointAtLength(s1);
     p2 = pathEl.getPointAtLength(s2);
    }
    const pMid = pathEl.getPointAtLength(s);
    const ang = Math.round((Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI) * 100) / 100;

    const t = document.createElementNS(SVG_NS, 'text');
    t.setAttribute('x', '0');
    t.setAttribute('y', '0');
    t.setAttribute('text-anchor', 'middle');
    if (baseline !== 'auto') t.setAttribute('dominant-baseline', baseline);
    if (hasStroke) t.setAttribute('vector-effect', 'non-scaling-stroke');
    const dyPart = Math.abs(dy) > 0.01 ? ` translate(0 ${round1(dy)})` : '';
    t.setAttribute('transform', `translate(${round1(pMid.x)} ${round1(pMid.y)}) rotate(${ang})${dyPart} scale(1 ${syFmt})`);
    t.textContent = ch;
    g.appendChild(t);
   }

   applyCommonAttrs(g, it, defsBucket);
   return g;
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
    if (it.nodes && it.nodes.length >= 2) {
     el = document.createElementNS(SVG_NS, 'path');
     el.setAttribute('d', penNodesToPath(it.nodes, it.closed !== false));
     el.setAttribute('fill-rule', 'evenodd');
     applyCommonAttrs(el, it, defsBucket);
    } else if (it.viewBoxW && it.viewBoxH) {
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
     p.setAttribute('fill-rule', 'evenodd');
     // Apply fill/stroke to path, with unscaled stroke width
     const copy = Object.assign({}, it, { rot: 0, flipH: false, flipV: false, strokeWidth: (it.strokeWidth || 0) / Math.max(0.1, (sx + sy) / 2) });
     applyCommonAttrs(p, copy, defsBucket);
     p.removeAttribute('data-id');
     g.appendChild(p);
     return g;
    } else {
     el = document.createElementNS(SVG_NS, 'path');
     el.setAttribute('d', it.d || '');
     el.setAttribute('fill-rule', 'evenodd');
     applyCommonAttrs(el, it, defsBucket);
    }
   } else if (it.type === 'text') {
    const isEmptyTxt = it.text === '' || it.text == null;
    const displayTxt = isEmptyTxt ? (defsBucket === defsEl ? 'Type text…' : '') : it.text;
    const hasStretchY = Math.abs((it.textScaleY || 1) - 1) > 0.001;

    if (it.pathId || it.customPathD) {
     const src = it.pathId ? items.find(x => x.id === it.pathId) : null;
     const liveD = src ? buildItemPathD(src, !!it.pathFlip) : (it.customPathD || '');
     if (liveD) {
      it.customPathD = liveD;
      if (hasStretchY) {
       el = renderStretchedTextOnPath(it, liveD, displayTxt, defsBucket, true);
       if (defsBucket === defsEl) el.style.cursor = 'text';
       if (isEmptyTxt && defsBucket === defsEl) el.setAttribute('opacity', '0.42');
       return el;
      }
      el = document.createElementNS(SVG_NS, 'text');
      el.setAttribute('font-family', it.fontFamily || 'Inter, system-ui, sans-serif');
      el.setAttribute('font-size', String(it.fontSize || 48));
      el.setAttribute('font-weight', String(it.fontWeight || 700));
      el.setAttribute('text-anchor', it.align || 'middle');
      if (it.letterSpacing) el.setAttribute('letter-spacing', String(it.letterSpacing));
      if (it.wordSpacing) el.setAttribute('word-spacing', String(it.wordSpacing));
      const pid = 'tp_' + it.id;
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('id', pid);
      p.setAttribute('d', liveD);
      defsBucket.appendChild(p);
      const tp = document.createElementNS(SVG_NS, 'textPath');
      tp.setAttribute('href', '#' + pid);
      tp.setAttributeNS(XLINK_NS, 'xlink:href', '#' + pid);
      tp.setAttribute('startOffset', (it.pathOffset != null ? it.pathOffset : 50) + '%');
      tp.textContent = displayTxt;
      el.appendChild(tp);
      const pa = it.pathAlign || 'top';
      if (pa === 'center') el.setAttribute('dominant-baseline', 'central');
      else if (pa === 'bottom') { el.setAttribute('dominant-baseline', 'hanging'); el.setAttribute('dy', '0.18em'); }
      else { el.setAttribute('dominant-baseline', 'auto'); el.setAttribute('dy', '-0.18em'); }
      applyCommonAttrs(el, it, defsBucket);
      if (defsBucket === defsEl) el.style.cursor = 'text';
      if (isEmptyTxt && defsBucket === defsEl) el.setAttribute('opacity', '0.42');
      return el;
     }
    } else if (it.arcRadius > 0) {
     const r = it.arcRadius;
     const cx = round1(it.x), cy = round1(it.y);
     // Top arc: clockwise from 9 o'clock over top to 3 o'clock; Bottom arc: counter-clockwise from 9 o'clock under bottom to 3 o'clock
     const d = it.arcBottom
      ? `M ${round1(cx - r)} ${cy} A ${r} ${r} 0 1 0 ${round1(cx + r)} ${cy}`
      : `M ${round1(cx - r)} ${cy} A ${r} ${r} 0 1 1 ${round1(cx + r)} ${cy}`;
     if (hasStretchY) {
      el = renderStretchedTextOnPath(it, d, displayTxt, defsBucket, false);
      if (defsBucket === defsEl) el.style.cursor = 'text';
      if (isEmptyTxt && defsBucket === defsEl) el.setAttribute('opacity', '0.42');
      return el;
     }
     el = document.createElementNS(SVG_NS, 'text');
     el.setAttribute('font-family', it.fontFamily || 'Inter, system-ui, sans-serif');
     el.setAttribute('font-size', String(it.fontSize || 48));
     el.setAttribute('font-weight', String(it.fontWeight || 700));
     el.setAttribute('text-anchor', it.align || 'middle');
     if (it.letterSpacing) el.setAttribute('letter-spacing', String(it.letterSpacing));
     if (it.wordSpacing) el.setAttribute('word-spacing', String(it.wordSpacing));
     const pid = 'tp_' + it.id;
     const p = document.createElementNS(SVG_NS, 'path');
     p.setAttribute('id', pid);
     p.setAttribute('d', d);
     defsBucket.appendChild(p);
     const tp = document.createElementNS(SVG_NS, 'textPath');
     tp.setAttribute('href', '#' + pid);
     tp.setAttributeNS(XLINK_NS, 'xlink:href', '#' + pid);
     tp.setAttribute('startOffset', '50%');
     tp.textContent = displayTxt;
     el.appendChild(tp);
     applyCommonAttrs(el, it, defsBucket);
     if (defsBucket === defsEl) el.style.cursor = 'text';
     if (isEmptyTxt && defsBucket === defsEl) el.setAttribute('opacity', '0.42');
     return el;
    }

    el = document.createElementNS(SVG_NS, 'text');
    el.setAttribute('font-family', it.fontFamily || 'Inter, system-ui, sans-serif');
    el.setAttribute('font-size', String(it.fontSize || 48));
    el.setAttribute('font-weight', String(it.fontWeight || 700));
    el.setAttribute('text-anchor', it.align || 'middle');
    if (it.letterSpacing) el.setAttribute('letter-spacing', String(it.letterSpacing));
    if (it.wordSpacing) el.setAttribute('word-spacing', String(it.wordSpacing));
    el.setAttribute('x', round1(it.x));
    el.setAttribute('y', round1(it.y));
    el.textContent = displayTxt;
    applyCommonAttrs(el, it, defsBucket);
    if (defsBucket === defsEl) el.style.cursor = 'text';
    if (isEmptyTxt && defsBucket === defsEl) el.setAttribute('opacity', '0.42');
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
   const isFull = $('vs_ws') && $('vs_ws').classList.contains('vs-full');
   const maxH = isFull ? Math.max(360, window.innerHeight - 190) : 460;
   const baseMax = Math.min(isFull ? 820 : 540, Math.max(260, (stageWrap ? stageWrap.clientWidth - 28 : 480)));
   const ratio = artW / Math.max(1, artH);
   let dispW = baseMax, dispH = baseMax / ratio;
   if (dispH > maxH) { dispH = maxH; dispW = dispH * ratio; }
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
    if (it.type === 'text' && it.fontFamily) ensureFontLoaded(it.fontFamily, it.fontWeight, render);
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

   // Smart alignment guides (artboard center + object-to-object snap) while dragging
   if (activeGuides.xVal != null) {
    const gx = document.createElementNS(SVG_NS, 'line');
    gx.setAttribute('x1', String(round1(activeGuides.xVal))); gx.setAttribute('y1', '0');
    gx.setAttribute('x2', String(round1(activeGuides.xVal))); gx.setAttribute('y2', String(artH));
    gx.setAttribute('stroke', Math.abs(activeGuides.xVal - artW / 2) < 0.5 ? '#ec4899' : '#2563eb');
    gx.setAttribute('stroke-width', String(1.5 * invScale));
    gx.setAttribute('stroke-dasharray', `${5 * invScale} ${4 * invScale}`);
    overlayGroup.appendChild(gx);
   }
   if (activeGuides.yVal != null) {
    const gy = document.createElementNS(SVG_NS, 'line');
    gy.setAttribute('x1', '0'); gy.setAttribute('y1', String(round1(activeGuides.yVal)));
    gy.setAttribute('x2', String(artW)); gy.setAttribute('y2', String(round1(activeGuides.yVal)));
    gy.setAttribute('stroke', Math.abs(activeGuides.yVal - artH / 2) < 0.5 ? '#ec4899' : '#2563eb');
    gy.setAttribute('stroke-width', String(1.5 * invScale));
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

   // Direct Node Editing overlay (Illustrator Direct Selection / Affinity Node Tool)
   if (tool === 'node') {
    const it = getPrimary();
    if (it && it.nodes && it.nodes.length) {
     const outline = document.createElementNS(SVG_NS, 'path');
     outline.setAttribute('d', penNodesToPath(it.nodes, it.closed !== false));
     outline.setAttribute('fill', 'none');
     outline.setAttribute('stroke', '#2563eb');
     outline.setAttribute('stroke-width', String(1.5 * invScale));
     overlayGroup.appendChild(outline);

     it.nodes.forEach((nd, idx) => {
      const isSel = idx === selNodeIdx;
      if (isSel) {
       [['in', nd.ix, nd.iy], ['out', nd.ox, nd.oy]].forEach(([hk, hx, hy]) => {
        if (hx == null || hy == null) return;
        const ln = document.createElementNS(SVG_NS, 'line');
        ln.setAttribute('x1', round1(nd.x)); ln.setAttribute('y1', round1(nd.y));
        ln.setAttribute('x2', round1(hx)); ln.setAttribute('y2', round1(hy));
        ln.setAttribute('stroke', '#7c3aed'); ln.setAttribute('stroke-width', String(1.3 * invScale));
        overlayGroup.appendChild(ln);
        const hc = document.createElementNS(SVG_NS, 'circle');
        hc.setAttribute('cx', round1(hx)); hc.setAttribute('cy', round1(hy));
        hc.setAttribute('r', String(4.5 * invScale));
        hc.setAttribute('fill', '#7c3aed'); hc.setAttribute('stroke', '#ffffff');
        hc.setAttribute('stroke-width', String(1.4 * invScale));
        hc.setAttribute('data-nhandle', hk);
        hc.setAttribute('data-node-idx', String(idx));
        hc.style.cursor = 'grab';
        overlayGroup.appendChild(hc);
       });
      }
      const hs = (isSel ? 9 : 7.5) * invScale;
      const nr = document.createElementNS(SVG_NS, 'rect');
      nr.setAttribute('x', round1(nd.x - hs / 2)); nr.setAttribute('y', round1(nd.y - hs / 2));
      nr.setAttribute('width', round1(hs)); nr.setAttribute('height', round1(hs));
      nr.setAttribute('rx', String((nd.smooth ? hs / 2 : 1.5) * 1));
      nr.setAttribute('fill', isSel ? '#2563eb' : '#ffffff');
      nr.setAttribute('stroke', '#2563eb');
      nr.setAttribute('stroke-width', String(1.8 * invScale));
      nr.setAttribute('data-node-idx', String(idx));
      nr.style.cursor = 'move';
      overlayGroup.appendChild(nr);
     });
    }
    return;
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
    box.setAttribute('fill', it.locked ? 'none' : 'transparent');
    box.setAttribute('pointer-events', it.locked ? 'none' : 'all');
    if (!it.locked) { box.setAttribute('data-sel-drag', it.id); box.style.cursor = 'move'; }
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

  function syncNodeBounds(it) {
   if (!it || !it.nodes || !it.nodes.length) return;
   let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
   it.nodes.forEach(n => {
    minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x); maxY = Math.max(maxY, n.y);
   });
   it.x = round1(minX); it.y = round1(minY);
   it.w = Math.max(8, round1(maxX - minX));
   it.h = Math.max(8, round1(maxY - minY));
   it.d = penNodesToPath(it.nodes, it.closed !== false);
  }

  function convertItemToCurves(it, silent) {
   if (!it || it.locked) return false;
   if (it.nodes && it.nodes.length >= 2) return true;
   if (!window.VectorPathfinder) return false;
   let nodes = window.VectorPathfinder.itemToEditableNodes(it);
   if (!nodes) {
    // Sample rendered SVG element into simplified polygon nodes so even icons & Pathfinder results are editable!
    const el = artGroup.querySelector(`[data-id="${it.id}"]`);
    const rings = el ? window.VectorPathfinder.sampleSvgElToRings(el, 36) : [];
    if (rings.length && rings[0].length >= 3) {
     const simp = window.VectorPathfinder.simplifyRing(rings[0], 1.5);
     nodes = simp.map(p => ({ x: round1(p.x), y: round1(p.y), ix: null, iy: null, ox: null, oy: null, smooth: false }));
    }
   }
   if (!nodes || nodes.length < 2) return false;
   it.type = 'path';
   it.nodes = nodes;
   it.closed = true;
   delete it.viewBoxW; delete it.viewBoxH;
   it.rot = 0; it.flipH = false; it.flipV = false;
   syncNodeBounds(it);
   pushHistory();
   render(); syncInspector(); renderLayers();
   if (!silent && typeof window.showToast === 'function') window.showToast(`Converted "${it.name || 'Shape'}" to ${nodes.length} editable nodes.`);
   return true;
  }

  function toggleNodeSmooth(it, idx) {
   if (!it || !it.nodes || !it.nodes[idx]) return;
   const n = it.nodes[idx], len = it.nodes.length;
   if (n.smooth || n.ix != null || n.ox != null) {
    n.ix = n.iy = n.ox = n.oy = null;
    n.smooth = false;
   } else {
    const prev = it.nodes[(idx - 1 + len) % len];
    const next = it.nodes[(idx + 1) % len];
    const vx = (next.x - prev.x) * 0.22, vy = (next.y - prev.y) * 0.22;
    n.ix = round1(n.x - vx); n.iy = round1(n.y - vy);
    n.ox = round1(n.x + vx); n.oy = round1(n.y + vy);
    n.smooth = true;
   }
   syncNodeBounds(it); pushHistory(); render();
  }

  function addNodeAfterSelected() {
   const it = getPrimary();
   if (!it || !it.nodes || it.nodes.length < 2) return;
   const idx = selNodeIdx >= 0 && selNodeIdx < it.nodes.length ? selNodeIdx : 0;
   const a = it.nodes[idx], b = it.nodes[(idx + 1) % it.nodes.length];
   const mid = { x: round1((a.x + b.x) / 2), y: round1((a.y + b.y) / 2), ix: null, iy: null, ox: null, oy: null, smooth: false };
   it.nodes.splice(idx + 1, 0, mid);
   selNodeIdx = idx + 1;
   syncNodeBounds(it); pushHistory(); render();
  }

  function deleteSelectedNode() {
   const it = getPrimary();
   if (!it || !it.nodes || selNodeIdx < 0 || selNodeIdx >= it.nodes.length) return;
   if (it.nodes.length <= 3) {
    if (typeof window.showToast === 'function') window.showToast('A shape needs at least 3 points.');
    return;
   }
   it.nodes.splice(selNodeIdx, 1);
   selNodeIdx = Math.min(selNodeIdx, it.nodes.length - 1);
   syncNodeBounds(it); pushHistory(); render();
  }

  function runPathfinder(op) {
   if (!window.VectorPathfinder) return;
   const sel = getSelected().filter(it => !it.locked && it.type !== 'image' && it.type !== 'text');
   if (sel.length < 2) {
    if (typeof window.showToast === 'function') window.showToast('Select 2 or more shapes (Shift+Click or drag box) first.');
    return;
   }
   // Order by z-index in items (bottom shape is Subject A, upper shapes are Clips B)
   const ordered = items.filter(it => sel.some(s => s.id === it.id));
   const baseItem = ordered[0];
   const elA = artGroup.querySelector(`[data-id="${baseItem.id}"]`);
   let accRings = window.VectorPathfinder.sampleSvgElToRings(elA, 72);
   if (!accRings.length) return;

   for (let i = 1; i < ordered.length; i++) {
    const elB = artGroup.querySelector(`[data-id="${ordered[i].id}"]`);
    const ringsB = window.VectorPathfinder.sampleSvgElToRings(elB, 72);
    if (!ringsB.length) continue;
    accRings = window.VectorPathfinder.booleanRings(accRings, ringsB, op);
   }
   if (!accRings.length) {
    if (typeof window.showToast === 'function') window.showToast('Result is empty (shapes may not overlap).');
    return;
   }
   const bounds = window.VectorPathfinder.ringsBounds(accRings);
   if (!bounds) return;
   const localRings = accRings.map(r => r.map(p => ({ x: round1(p.x - bounds.x), y: round1(p.y - bounds.y) })));
   const d = window.VectorPathfinder.ringsToSvgPath(localRings);
   const opNames = { unite: 'United Shape', subtract: 'Cutout Shape', intersect: 'Intersected Shape', exclude: 'Excluded Shape' };
   const newIt = {
    id: uid(), type: 'path', name: opNames[op] || 'Custom Shape',
    d, x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h,
    viewBoxW: bounds.w, viewBoxH: bounds.h,
    fill: baseItem.fill || '#2563eb', fillNone: !!baseItem.fillNone,
    grad: !!baseItem.grad, grad2: baseItem.grad2 || '#7c3aed', gradAng: baseItem.gradAng || 45,
    stroke: baseItem.stroke || '#0f172a', strokeNone: !!baseItem.strokeNone,
    strokeWidth: baseItem.strokeWidth || 0, dash: baseItem.dash || 'solid',
    opacity: baseItem.opacity != null ? baseItem.opacity : 1,
    rot: 0, flipH: false, flipV: false, hidden: false, locked: false
   };
   const removeIds = new Set(ordered.map(x => x.id));
   const insertAt = items.findIndex(x => x.id === baseItem.id);
   items = items.filter(x => !removeIds.has(x.id));
   items.splice(Math.max(0, insertAt), 0, newIt);
   selIds = [newIt.id];
   pushHistory(); render(); syncInspector(); renderLayers();
   if (typeof window.showToast === 'function') window.showToast(`Pathfinder ${op} applied.`);
  }

  function setTool(t) {
   if (tool === 'pen' && t !== 'pen' && penNodes.length) finishPenPath(false);
   tool = t;
   if (t === 'node') {
    const it = getPrimary();
    if (it && !it.nodes && !it.locked && it.type !== 'text' && it.type !== 'image') convertItemToCurves(it, true);
    selNodeIdx = (it && it.nodes && it.nodes.length) ? 0 : -1;
   } else {
    selNodeIdx = -1;
   }
   document.querySelectorAll('#vs_tools button[data-vtool]').forEach(b => {
    b.classList.toggle('on', b.dataset.vtool === t);
   });
   svg.style.cursor = (t === 'select' || t === 'node') ? 'default' : (t === 'text' ? 'text' : 'crosshair');
   if ($('vs_pen_bar')) $('vs_pen_bar').hidden = t !== 'pen';
   if ($('vs_node_bar')) $('vs_node_bar').hidden = t !== 'node';
   renderOverlay();
  }

  function finishPenPath(closed) {
   if (penNodes.length >= 2) {
    const nodesCopy = JSON.parse(JSON.stringify(penNodes)).map(n => Object.assign({ smooth: n.ox != null || n.ix != null }, n));
    const it = Object.assign({
     id: uid(), type: 'path', name: closed ? 'Shape Path' : 'Open Path',
     nodes: nodesCopy, closed: !!closed, d: penNodesToPath(nodesCopy, !!closed),
     x: 0, y: 0, w: 10, h: 10,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle);
    syncNodeBounds(it);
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

  function openInlineTextEditor(it, clientX, clientY) {
   if (!it || it.type !== 'text' || it.locked || !stageWrap) return;
   closeInlineTextEditor(false);
   inlineEditItem = it;
   const box = document.createElement('div');
   box.id = 'vs_inline_ed';
   box.className = 'vs-inline-ed';
   const inp = document.createElement('input');
   inp.type = 'text';
   inp.value = it.text || '';
   inp.placeholder = 'Type text…';
   inp.setAttribute('aria-label', 'Edit text on canvas');
   const doneBtn = document.createElement('button');
   doneBtn.type = 'button';
   doneBtn.className = 'g sm';
   doneBtn.textContent = 'Done';
   box.append(inp, doneBtn);
   stageWrap.appendChild(box);

   // Position near clicked point or centered over the stage
   const sRect = stageWrap.getBoundingClientRect();
   const leftPx = clientX != null ? clamp(clientX - sRect.left - 110, 10, Math.max(10, sRect.width - 250)) : Math.max(10, (sRect.width - 240) / 2);
   const topPx = clientY != null ? clamp(clientY - sRect.top - 48, 44, Math.max(44, sRect.height - 56)) : 48;
   box.style.left = Math.round(leftPx) + 'px';
   box.style.top = Math.round(topPx) + 'px';

   inp.oninput = () => {
    it.text = inp.value;
    if ($('vs_txt_in')) $('vs_txt_in').value = inp.value;
    render();
   };
   inp.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); closeInlineTextEditor(true); }
   };
   doneBtn.onclick = () => closeInlineTextEditor(true);
   inp.onblur = () => setTimeout(() => {
    if (document.activeElement !== doneBtn && document.activeElement !== inp) closeInlineTextEditor(true);
   }, 120);
   requestAnimationFrame(() => { inp.focus(); inp.select(); });
  }

  function closeInlineTextEditor(commit) {
   const box = document.getElementById('vs_inline_ed');
   if (box) box.remove();
   if (inlineEditItem && commit) {
    pushHistory();
    render(); syncInspector(); renderLayers();
   }
   inlineEditItem = null;
  }

  // Pointer interactions on SVG
  svg.addEventListener('pointerdown', e => {
   if (e.button !== 0 && e.pointerType === 'mouse') return;
   if (inlineEditItem) closeInlineTextEditor(true);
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

   if (tool === 'node') {
    const nh = e.target && e.target.getAttribute && e.target.getAttribute('data-nhandle');
    const nIdxAttr = e.target && e.target.getAttribute && e.target.getAttribute('data-node-idx');
    const it = getPrimary();
    if (nh && nIdxAttr != null && it && it.nodes) {
     const idx = Number(nIdxAttr);
     selNodeIdx = idx;
     drawAction = { mode: 'nodeHandle', item: it, idx, which: nh };
     renderOverlay();
     return;
    }
    if (nIdxAttr != null && it && it.nodes) {
     const idx = Number(nIdxAttr);
     selNodeIdx = idx;
     drawAction = { mode: 'nodeMove', item: it, idx, startX: pt.x, startY: pt.y, orig: JSON.parse(JSON.stringify(it.nodes[idx])) };
     renderOverlay();
     return;
    }
    // Click another shape to convert & edit its nodes
    const hitEl = e.target.closest ? e.target.closest('[data-id]') : null;
    const hitId = hitEl && hitEl.getAttribute('data-id');
    if (hitId) {
     selIds = [hitId];
     const nextIt = getPrimary();
     if (nextIt && !nextIt.nodes && !nextIt.locked && nextIt.type !== 'text' && nextIt.type !== 'image') convertItemToCurves(nextIt, true);
     selNodeIdx = (nextIt && nextIt.nodes && nextIt.nodes.length) ? 0 : -1;
     renderOverlay(); syncInspector(); renderLayers();
    } else {
     selNodeIdx = -1; renderOverlay();
    }
    return;
   }

   if (tool === 'select') {
    const selDragId = e.target && e.target.getAttribute && e.target.getAttribute('data-sel-drag');
    let hitEl = e.target.closest ? e.target.closest('[data-id]') : null;
    if (!hitEl && selDragId && typeof document.elementsFromPoint === 'function') {
     // Check if a text layer or another art element sits directly under the cursor beneath the overlay box
     const stack = document.elementsFromPoint(e.clientX, e.clientY);
     for (const el of stack) {
      if (!artGroup.contains(el)) continue;
      const candidate = el.closest ? el.closest('[data-id]') : null;
      const cid = candidate && candidate.getAttribute('data-id');
      if (cid && cid !== selDragId) { hitEl = candidate; break; }
     }
    }
    const hitId = (hitEl && hitEl.getAttribute('data-id')) || selDragId;
    if (hitId) {
     const it = items.find(x => x.id === hitId);
     const now = Date.now();
     const isDblTapOnSame = lastClickInfo.id === hitId && (now - lastClickInfo.ts) < 380;
     lastClickInfo = { id: hitId, ts: now };
     if (isDblTapOnSame && it && it.type === 'text' && !it.locked) {
      selIds = [hitId];
      switchDockTab('style');
      renderOverlay(); syncInspector(); renderLayers();
      openInlineTextEditor(it, e.clientX, e.clientY);
      return;
     }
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
      if (e.altKey) {
       // Alt+Drag clones in place and drags the clone!
       duplicateSelected(0);
      }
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
     x: sx, y: sy, text: '',
     fontFamily: 'Outfit, Inter, system-ui, sans-serif',
     fontSize: Math.round(artW * 0.1),
     fontWeight: 700, align: 'middle', letterSpacing: 0,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle, { fillNone: false });
    items.push(it);
    selIds = [it.id];
    pushHistory();
    setTool('select');
    switchDockTab('style');
    render();
    syncInspector();
    renderLayers();
    openInlineTextEditor(it, e.clientX, e.clientY);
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

   if (drawAction.mode === 'nodeMove') {
    const n = drawAction.item.nodes[drawAction.idx], o = drawAction.orig;
    const nx = snapVal(o.x + (pt.x - drawAction.startX));
    const ny = snapVal(o.y + (pt.y - drawAction.startY));
    const dx = nx - o.x, dy = ny - o.y;
    n.x = nx; n.y = ny;
    if (o.ix != null) { n.ix = round1(o.ix + dx); n.iy = round1(o.iy + dy); }
    if (o.ox != null) { n.ox = round1(o.ox + dx); n.oy = round1(o.oy + dy); }
    syncNodeBounds(drawAction.item);
    render();
    return;
   }
   if (drawAction.mode === 'nodeHandle') {
    const n = drawAction.item.nodes[drawAction.idx];
    const hx = snapVal(pt.x), hy = snapVal(pt.y);
    if (drawAction.which === 'in') {
     n.ix = hx; n.iy = hy;
     if (n.smooth && !e.altKey) { n.ox = round1(n.x * 2 - hx); n.oy = round1(n.y * 2 - hy); }
    } else {
     n.ox = hx; n.oy = hy;
     if (n.smooth && !e.altKey) { n.ix = round1(n.x * 2 - hx); n.iy = round1(n.y * 2 - hy); }
    }
    syncNodeBounds(drawAction.item);
    render();
    return;
   }

   if (drawAction.mode === 'marquee') {
    drawAction.curX = pt.x;
    drawAction.curY = pt.y;
    renderOverlay();
   } else if (drawAction.mode === 'move') {
    let dx = pt.x - drawAction.startX;
    let dy = pt.y - drawAction.startY;
    // Smart alignment snap: Artboard center + other objects' centers & edges
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    drawAction.origMap.forEach(orig => {
     const b = itemBBox(orig);
     minX = Math.min(minX, b.x); minY = Math.min(minY, b.y);
     maxX = Math.max(maxX, b.x + b.w); maxY = Math.max(maxY, b.y + b.h);
    });
    const curL = minX + dx, curR = maxX + dx, curCx = (minX + maxX) / 2 + dx;
    const curT = minY + dy, curB = maxY + dy, curCy = (minY + maxY) / 2 + dy;
    const thresh = Math.max(5, artW * 0.012);

    const xTargets = [artW / 2];
    const yTargets = [artH / 2];
    items.forEach(other => {
     if (other.hidden || drawAction.origMap.has(other.id)) return;
     const ob = itemBBox(other);
     xTargets.push(ob.x + ob.w / 2, ob.x, ob.x + ob.w);
     yTargets.push(ob.y + ob.h / 2, ob.y, ob.y + ob.h);
    });

    let bestDx = null, bestXGuide = null, bestXDist = thresh + 1;
    for (const tx of xTargets) {
     for (const cand of [curCx, curL, curR]) {
      const dist = Math.abs(cand - tx);
      if (dist <= thresh && dist < bestXDist) { bestXDist = dist; bestDx = tx - cand; bestXGuide = tx; }
     }
    }
    let bestDy = null, bestYGuide = null, bestYDist = thresh + 1;
    for (const ty of yTargets) {
     for (const cand of [curCy, curT, curB]) {
      const dist = Math.abs(cand - ty);
      if (dist <= thresh && dist < bestYDist) { bestYDist = dist; bestDy = ty - cand; bestYGuide = ty; }
     }
    }
    activeGuides.xVal = bestXGuide;
    activeGuides.yVal = bestYGuide;
    if (bestDx != null) dx += bestDx;
    if (bestDy != null) dy += bestDy;

    drawAction.origMap.forEach((orig, id) => {
     const it = items.find(x => x.id === id);
     if (!it) return;
     const sx = bestDx != null ? round1(orig.x + dx) : snapVal(orig.x + dx);
     const sy = bestDy != null ? round1(orig.y + dy) : snapVal(orig.y + dy);
     if (it.type === 'line') {
      it.x = sx; it.y = sy;
      it.x2 = bestDx != null ? round1(orig.x2 + dx) : snapVal(orig.x2 + dx);
      it.y2 = bestDy != null ? round1(orig.y2 + dy) : snapVal(orig.y2 + dy);
     } else if (it.nodes && it.nodes.length) {
      const ndx = sx - orig.x, ndy = sy - orig.y;
      it.nodes = orig.nodes.map(n => ({
       x: round1(n.x + ndx), y: round1(n.y + ndy),
       ix: n.ix != null ? round1(n.ix + ndx) : null, iy: n.iy != null ? round1(n.iy + ndy) : null,
       ox: n.ox != null ? round1(n.ox + ndx) : null, oy: n.oy != null ? round1(n.oy + ndy) : null,
       smooth: !!n.smooth
      }));
      syncNodeBounds(it);
     } else {
      it.x = sx; it.y = sy;
     }
    });
    render();
    syncInspector();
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
    if ((e.shiftKey || (lockAspect && h.length === 2)) && ob.w > 0 && ob.h > 0) {
     const r = ob.w / ob.h;
     if (Math.abs(nw - ob.w) > Math.abs(nh - ob.h)) nh = nw / r;
     else nw = nh * r;
     if (h.includes('w')) nx = ob.x + (ob.w - nw);
     if (h.includes('n')) ny = ob.y + (ob.h - nh);
    }
    if (it.type === 'text') {
     const scale = Math.max(0.25, nh / Math.max(12, ob.h));
     if (h === 'n' || h === 's') {
      it.textScaleY = Math.round(clamp((o.textScaleY || 1) * scale, 0.4, 4) * 100) / 100;
     } else {
      it.fontSize = Math.max(10, Math.round((o.fontSize || 48) * scale));
     }
    } else if (it.type === 'line') {
     it.x = nx; it.y = ny; it.x2 = nx + nw; it.y2 = ny + nh;
    } else if (it.nodes && it.nodes.length && o.nodes) {
     const sx = nw / Math.max(1, ob.w), sy = nh / Math.max(1, ob.h);
     it.nodes = o.nodes.map(n => ({
      x: round1(nx + (n.x - ob.x) * sx), y: round1(ny + (n.y - ob.y) * sy),
      ix: n.ix != null ? round1(nx + (n.ix - ob.x) * sx) : null, iy: n.iy != null ? round1(ny + (n.iy - ob.y) * sy) : null,
      ox: n.ox != null ? round1(nx + (n.ox - ob.x) * sx) : null, oy: n.oy != null ? round1(ny + (n.oy - ob.y) * sy) : null,
      smooth: !!n.smooth
     }));
     syncNodeBounds(it);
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
     if (e.shiftKey || lockAspect) {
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
   activeGuides.xVal = null; activeGuides.yVal = null;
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
   } else if (act.mode === 'move' || act.mode === 'resize' || act.mode === 'rotate' || act.mode === 'nodeMove' || act.mode === 'nodeHandle') {
    pushHistory();
   }
   render();
   syncInspector();
   renderLayers();
  });

  const FS_ENTER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  const FS_EXIT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
  function toggleFullscreen(force) {
   const ws = $('vs_ws');
   if (!ws) {
    document.body.classList.remove('vs-fs-open');
    return;
   }
   const on = typeof force === 'boolean' ? force : !ws.classList.contains('vs-full');
   if (on && host.hidden) return;
   ws.classList.toggle('vs-full', on);
   document.body.classList.toggle('vs-fs-open', on);
   if ($('vs_fs_btn')) {
    $('vs_fs_btn').classList.toggle('on', on);
    $('vs_fs_btn').innerHTML = on ? FS_EXIT_SVG : FS_ENTER_SVG;
    $('vs_fs_btn').title = on ? 'Exit full-screen edit (Esc)' : 'Full-screen edit (or double-tap stage)';
    $('vs_fs_btn').setAttribute('aria-label', on ? 'Exit full-screen edit' : 'Toggle full-screen edit');
   }
   if (on || !host.hidden) requestAnimationFrame(render);
  }
  window._exitVsFs = () => toggleFullscreen(false);

  svg.addEventListener('dblclick', e => {
   if (tool === 'node') {
    const nIdxAttr = e.target && e.target.getAttribute && e.target.getAttribute('data-node-idx');
    const it = getPrimary();
    if (nIdxAttr != null && it && it.nodes) {
     toggleNodeSmooth(it, Number(nIdxAttr));
     return;
    }
   }
   const hitEl = e.target.closest ? e.target.closest('[data-id]') : null;
   const hitId = hitEl && hitEl.getAttribute('data-id');
   if (hitId) {
    const it = items.find(x => x.id === hitId);
    if (it && it.type === 'text') {
     openInlineTextEditor(it, e.clientX, e.clientY);
     return;
    }
   }
   // Don't toggle fullscreen if we just opened inline text editor on pointerdown
   if (inlineEditItem) return;
   toggleFullscreen();
  });

  if (stageWrap) {
   let lastTapTs = 0, tapStartX = 0, tapStartY = 0, tapMoved = false, multiTouch = false;
   stageWrap.addEventListener('dblclick', e => {
    if (e.target === stageWrap) toggleFullscreen();
   });
   stageWrap.addEventListener('touchstart', e => {
    if (e.touches && e.touches.length > 1) { multiTouch = true; lastTapTs = 0; return; }
    multiTouch = false;
    tapMoved = false;
    const t = e.touches && e.touches[0];
    if (t) { tapStartX = t.clientX; tapStartY = t.clientY; }
   }, { passive: true });
   stageWrap.addEventListener('touchmove', e => {
    const t = e.touches && e.touches[0];
    if (t && (Math.abs(t.clientX - tapStartX) > 10 || Math.abs(t.clientY - tapStartY) > 10)) tapMoved = true;
   }, { passive: true });
   stageWrap.addEventListener('touchend', e => {
    if (e.target && e.target.closest && e.target.closest('button,input,textarea,select,[contenteditable="true"]')) return;
    if (multiTouch || tapMoved || (e.touches && e.touches.length > 0)) { lastTapTs = 0; return; }
    const now = Date.now();
    if (now - lastTapTs < 320 && now - lastTapTs > 40) {
     lastTapTs = 0;
     toggleFullscreen();
    } else lastTapTs = now;
   }, { passive: true });
  }
  if ($('vs_fs_btn')) $('vs_fs_btn').onclick = () => toggleFullscreen();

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
    if ($('vs_font')) {
     const sel = $('vs_font');
     const want = it.fontFamily || 'Outfit, Inter, system-ui, sans-serif';
     let matched = false;
     for (let i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === want) { sel.selectedIndex = i; matched = true; break; }
     }
     if (!matched) {
      const primary = want.split(',')[0].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
      for (let i = 0; i < sel.options.length; i++) {
       const optPrimary = sel.options[i].value.split(',')[0].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
       if (optPrimary === primary || sel.options[i].value.toLowerCase().includes(primary)) {
        sel.selectedIndex = i; matched = true; break;
       }
      }
     }
    }
    if ($('vs_fsz')) $('vs_fsz').value = String(it.fontSize || 48);
    if ($('vs_fw')) $('vs_fw').value = String(it.fontWeight || 700);
    if ($('vs_lsp')) $('vs_lsp').value = String(it.letterSpacing || 0);
    if ($('vs_wsp')) $('vs_wsp').value = String(it.wordSpacing || 0);
    if ($('vs_txt_sy')) $('vs_txt_sy').value = String(Math.round((it.textScaleY || 1) * 100));
    if ($('vs_arc_r')) $('vs_arc_r').value = String(it.arcRadius || 0);
    if ($('vs_arc_bot')) $('vs_arc_bot').classList.toggle('on', !!it.arcBottom);
   }
   const onCustomPath = !!(it && it.type === 'text' && (it.pathId || it.customPathD));
   if ($('vs_tpath_row')) $('vs_tpath_row').hidden = !onCustomPath;
   if (onCustomPath) {
    const off = it.pathOffset != null ? it.pathOffset : 50;
    if ($('vs_tp_off')) $('vs_tp_off').value = String(off);
    if ($('vs_tp_off_v')) $('vs_tp_off_v').textContent = off + '%';
    if ($('vs_tp_center')) $('vs_tp_center').classList.toggle('on', Math.round(off) === 50 && (it.align || 'middle') === 'middle');
    if ($('vs_tp_flip')) $('vs_tp_flip').classList.toggle('on', !!it.pathFlip);
    const pa = it.pathAlign || 'top';
    document.querySelectorAll('#vs_tp_valign button[data-pa]').forEach(b => b.classList.toggle('on', b.dataset.pa === pa));
   }
   // Exact Position, Size & Rotation sync
   if ($('vs_pos_x')) {
    if (it) {
     const b = itemBBox(it);
     $('vs_pos_x').value = String(round1(b.x));
     $('vs_pos_y').value = String(round1(b.y));
     $('vs_dim_w').value = String(round1(b.w));
     $('vs_dim_h').value = String(round1(b.h));
     $('vs_rot_in').value = String(round1(it.rot || 0));
     ['vs_pos_x','vs_pos_y','vs_dim_w','vs_dim_h','vs_rot_in','vs_scale_in'].forEach(id => { if ($(id)) $(id).disabled = !!it.locked; });
    } else {
     ['vs_pos_x','vs_pos_y','vs_dim_w','vs_dim_h','vs_rot_in'].forEach(id => { if ($(id)) { $(id).value = ''; $(id).disabled = true; } });
     if ($('vs_scale_in')) $('vs_scale_in').disabled = true;
    }
   }
   if ($('vs_clone')) $('vs_clone').disabled = !selIds.length;
   if ($('vs_del')) $('vs_del').disabled = !selIds.length;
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
    renderQuickLayers();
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

    const btnClone = document.createElement('button');
    btnClone.type = 'button'; btnClone.className = 'g sm'; btnClone.title = 'Clone layer';
    btnClone.textContent = '⧉';
    btnClone.onclick = e => {
     e.stopPropagation();
     selIds = [it.id];
     duplicateSelected(16);
    };

    const btnDel = document.createElement('button');
    btnDel.type = 'button'; btnDel.className = 'g sm'; btnDel.title = 'Delete layer';
    btnDel.textContent = '✕';
    btnDel.onclick = e => {
     e.stopPropagation();
     items = items.filter(x => x.id !== it.id);
     selIds = selIds.filter(id => id !== it.id);
     pushHistory(); render(); syncInspector(); renderLayers();
    };

    acts.append(btnUp, btnDn, btnClone, btnVis, btnLock, btnDel);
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
   renderQuickLayers();
  }

  function renderQuickLayers() {
   const cnt = $('vs_ql_cnt');
   const hdCnt = $('vs_ql_hd_cnt');
   const list = $('vs_ql_list');
   if (cnt) {
    cnt.textContent = items.length ? String(items.length) : '';
    cnt.setAttribute('data-zero', items.length ? '0' : '1');
   }
   if (hdCnt) hdCnt.textContent = items.length ? `(${items.length})` : '';
   if (!list) return;
   if (!items.length) {
    list.innerHTML = '<div class="vs-ql-empty">No layers yet</div>';
    return;
   }
   list.innerHTML = '';
   for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const row = document.createElement('div');
    row.className = 'vs-ql-item' + (selIds.includes(it.id) ? ' on' : '') + (it.hidden ? ' is-hid' : '');
    const sw = document.createElement('span');
    sw.className = 'vs-ql-sw';
    sw.style.background = it.type === 'image' ? 'linear-gradient(135deg,#0ea5e9,#6366f1)' : (it.fillNone ? 'transparent' : (it.grad ? `linear-gradient(135deg,${it.fill},${it.grad2})` : (it.fill || '#2563eb')));
    if (it.fillNone && !it.strokeNone) sw.style.border = `2px solid ${it.stroke || '#0f172a'}`;

    const nm = document.createElement('span');
    nm.className = 'vs-ql-nm';
    const baseLbl = it.type === 'text' ? ('T · ' + (it.text || 'Text').slice(0, 22)) : (it.name || it.type);
    nm.textContent = (it.groupId ? '🔗 ' : '') + baseLbl;

    const btnVis = document.createElement('button');
    btnVis.type = 'button'; btnVis.className = 'vs-ql-act'; btnVis.title = it.hidden ? 'Show layer' : 'Hide layer';
    btnVis.textContent = it.hidden ? '🙈' : '👁';
    btnVis.onclick = e => { e.stopPropagation(); it.hidden = !it.hidden; pushHistory(); render(); renderLayers(); };

    const btnLock = document.createElement('button');
    btnLock.type = 'button'; btnLock.className = 'vs-ql-act'; btnLock.title = it.locked ? 'Unlock layer' : 'Lock layer';
    btnLock.textContent = it.locked ? '🔒' : '🔓';
    btnLock.onclick = e => { e.stopPropagation(); it.locked = !it.locked; pushHistory(); renderOverlay(); renderLayers(); };

    row.append(sw, nm, btnVis, btnLock);
    row.onclick = e => {
     e.stopPropagation();
     if (e.shiftKey) {
      if (selIds.includes(it.id)) selIds = selIds.filter(x => x !== it.id);
      else selIds.push(it.id);
     } else selIds = [it.id];
     renderOverlay(); syncInspector(); renderLayers();
    };
    list.appendChild(row);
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

  function duplicateSelected(offset) {
   const sel = getSelected();
   if (!sel.length) return;
   const off = typeof offset === 'number' ? offset : 18;
   const newGrpMap = new Map();
   const added = [];
   sel.forEach(it => {
    const copy = JSON.parse(JSON.stringify(it));
    copy.id = uid();
    copy.locked = false;
    if (copy.groupId) {
     if (!newGrpMap.has(copy.groupId)) newGrpMap.set(copy.groupId, 'g_' + uid());
     copy.groupId = newGrpMap.get(copy.groupId);
    }
    copy.x = round1((copy.x || 0) + off);
    copy.y = round1((copy.y || 0) + off);
    if (copy.type === 'line') { copy.x2 = round1(copy.x2 + off); copy.y2 = round1(copy.y2 + off); }
    items.push(copy);
    added.push(copy.id);
   });
   selIds = added;
   pushHistory(); render(); syncInspector(); renderLayers();
   if (off > 0 && typeof window.showToast === 'function') {
    window.showToast(`Cloned ${added.length} layer${added.length === 1 ? '' : 's'}.`);
   }
  }

  function scaleSelectedByFactor(factor) {
   const sel = getSelected().filter(x => !x.locked);
   if (!sel.length || !(factor > 0)) return;
   sel.forEach(it => {
    if (it.type === 'text') {
     it.fontSize = Math.max(8, Math.round((it.fontSize || 48) * factor));
     if (it.arcRadius > 0) it.arcRadius = Math.max(10, Math.round(it.arcRadius * factor));
    } else if (it.type === 'line') {
     const cx = (it.x + it.x2) / 2, cy = (it.y + it.y2) / 2;
     it.x = round1(cx + (it.x - cx) * factor); it.y = round1(cy + (it.y - cy) * factor);
     it.x2 = round1(cx + (it.x2 - cx) * factor); it.y2 = round1(cy + (it.y2 - cy) * factor);
    } else {
     const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
     const nw = Math.max(8, round1(it.w * factor)), nh = Math.max(8, round1(it.h * factor));
     it.w = nw; it.h = nh;
     it.x = round1(cx - nw / 2); it.y = round1(cy - nh / 2);
    }
   });
   pushHistory(); render(); syncInspector();
  }

  function fitSelectedToCanvas() {
   const sel = getSelected().filter(x => !x.locked);
   if (!sel.length) return;
   const pad = Math.round(Math.min(artW, artH) * 0.08);
   const targetW = artW - pad * 2, targetH = artH - pad * 2;
   sel.forEach(it => {
    const b = itemBBox(it);
    const sc = Math.min(targetW / Math.max(1, b.w), targetH / Math.max(1, b.h));
    if (it.type === 'text') {
     it.fontSize = Math.max(10, Math.round((it.fontSize || 48) * sc));
     it.x = round1(artW / 2); it.y = round1(artH / 2 + (it.fontSize || 48) * 0.35);
    } else if (it.type === 'line') {
     it.x = pad; it.y = round1(artH / 2); it.x2 = artW - pad; it.y2 = round1(artH / 2);
    } else {
     const nw = round1(b.w * sc), nh = round1(b.h * sc);
     it.w = nw; it.h = nh;
     it.x = round1((artW - nw) / 2); it.y = round1((artH - nh) / 2);
    }
   });
   pushHistory(); render(); syncInspector();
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
  function buildCleanSvgString(fontCss) {
   const tmpSvg = document.createElementNS(SVG_NS, 'svg');
   tmpSvg.setAttribute('xmlns', SVG_NS);
   tmpSvg.setAttribute('xmlns:xlink', XLINK_NS);
   tmpSvg.setAttribute('viewBox', `0 0 ${artW} ${artH}`);
   tmpSvg.setAttribute('width', String(artW));
   tmpSvg.setAttribute('height', String(artH));
   const d = document.createElementNS(SVG_NS, 'defs');
   tmpSvg.appendChild(d);
   if (fontCss) {
    const st = document.createElementNS(SVG_NS, 'style');
    st.textContent = fontCss;
    d.appendChild(st);
   }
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

  async function renderSingleItemToCanvas(it, outW, outH) {
   const fontCss = it && it.type === 'text' ? await getEmbeddedFontCssForItems([it]) : '';
   const tmpSvg = document.createElementNS(SVG_NS, 'svg');
   tmpSvg.setAttribute('xmlns', SVG_NS);
   tmpSvg.setAttribute('xmlns:xlink', XLINK_NS);
   tmpSvg.setAttribute('viewBox', `0 0 ${artW} ${artH}`);
   tmpSvg.setAttribute('width', String(artW));
   tmpSvg.setAttribute('height', String(artH));
   const d = document.createElementNS(SVG_NS, 'defs');
   tmpSvg.appendChild(d);
   if (fontCss) {
    const st = document.createElementNS(SVG_NS, 'style');
    st.textContent = fontCss;
    d.appendChild(st);
   }
   const el = createSvgElementForItem(it, d);
   if (el) { el.removeAttribute('data-id'); tmpSvg.appendChild(el); }
   if (!d.children.length) d.remove();
   const svgBlob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(tmpSvg)], { type: 'image/svg+xml;charset=utf-8' });
   const url = URL.createObjectURL(svgBlob);
   try {
    const img = await new Promise((ok, no) => {
     const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Layer render failed')); im.src = url;
    });
    const cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    cv.getContext('2d').drawImage(img, 0, 0, outW, outH);
    return cv;
   } finally {
    URL.revokeObjectURL(url);
   }
  }

  function encodeRgbaTiff(canvas) {
   const w = canvas.width, h = canvas.height;
   const rgba = canvas.getContext('2d').getImageData(0, 0, w, h).data;
   const pixelBytes = rgba.byteLength;
   const numEntries = 13;
   const ifdOffset = 8;
   const ifdSize = 2 + numEntries * 12 + 4;
   const bpsOffset = ifdOffset + ifdSize; // 4 x SHORT (8 bytes)
   const xresOffset = bpsOffset + 8;      // 2 x LONG (8 bytes)
   const yresOffset = xresOffset + 8;     // 2 x LONG (8 bytes)
   const dataOffset = yresOffset + 8;
   const buf = new ArrayBuffer(dataOffset + pixelBytes);
   const dv = new DataView(buf);
   const u8 = new Uint8Array(buf);
   // Little-endian TIFF header ("II", 42, IFD offset)
   dv.setUint8(0, 0x49); dv.setUint8(1, 0x49);
   dv.setUint16(2, 42, true);
   dv.setUint32(4, ifdOffset, true);
   let pos = ifdOffset;
   dv.setUint16(pos, numEntries, true); pos += 2;
   const writeEntry = (tag, type, count, val) => {
    dv.setUint16(pos, tag, true);
    dv.setUint16(pos + 2, type, true);
    dv.setUint32(pos + 4, count, true);
    if (type === 3 && count === 1) dv.setUint16(pos + 8, val, true);
    else dv.setUint32(pos + 8, val, true);
    pos += 12;
   };
   writeEntry(256, 4, 1, w);          // ImageWidth
   writeEntry(257, 4, 1, h);          // ImageLength
   writeEntry(258, 3, 4, bpsOffset);  // BitsPerSample (8,8,8,8)
   writeEntry(259, 3, 1, 1);          // Compression = None
   writeEntry(262, 3, 1, 2);          // PhotometricInterpretation = RGB
   writeEntry(273, 4, 1, dataOffset); // StripOffsets
   writeEntry(277, 3, 1, 4);          // SamplesPerPixel = 4 (RGBA)
   writeEntry(278, 4, 1, h);          // RowsPerStrip
   writeEntry(279, 4, 1, pixelBytes); // StripByteCounts
   writeEntry(282, 5, 1, xresOffset); // XResolution (300 DPI)
   writeEntry(283, 5, 1, yresOffset); // YResolution (300 DPI)
   writeEntry(296, 3, 1, 2);          // ResolutionUnit = Inch
   writeEntry(338, 3, 1, 2);          // ExtraSamples = Unassociated Alpha
   dv.setUint32(pos, 0, true);        // Next IFD = 0
   // BitsPerSample values
   dv.setUint16(bpsOffset, 8, true); dv.setUint16(bpsOffset + 2, 8, true);
   dv.setUint16(bpsOffset + 4, 8, true); dv.setUint16(bpsOffset + 6, 8, true);
   // 300 DPI rationals
   dv.setUint32(xresOffset, 300, true); dv.setUint32(xresOffset + 4, 1, true);
   dv.setUint32(yresOffset, 300, true); dv.setUint32(yresOffset + 4, 1, true);
   u8.set(rgba, dataOffset);
   return new Blob([buf], { type: 'image/tiff' });
  }

  function buildEpsString() {
   const hexToRgb = hex => {
    const h = String(hex || '#000000').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16) || 0;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map(v => v.toFixed(4)).join(' ');
   };
   const lines = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${Math.round(artW)} ${Math.round(artH)}`,
    '%%Creator: PocketDocs Vector Studio',
    '%%EndComments',
    'gsave'
   ];
   const fy = y => round1(artH - y);
   if (artBg !== 'transparent') {
    lines.push(`${hexToRgb(artBg)} setrgbcolor 0 0 ${round1(artW)} ${round1(artH)} rectfill`);
   }
   items.forEach(it => {
    if (it.hidden || it.type === 'image') return;
    if (it.type === 'text') {
     const txt = (it.text || '').replace(/([()\\])/g, '\\$1');
     if (!txt) return;
     lines.push(`gsave /Helvetica-Bold findfont ${Math.round(it.fontSize || 32)} scalefont setfont ${hexToRgb(it.fill || '#000000')} setrgbcolor ${round1(it.x)} ${fy(it.y)} moveto (${txt}) show grestore`);
     return;
    }
    const el = artGroup.querySelector(`[data-id="${it.id}"]`);
    const rings = (el && window.VectorPathfinder) ? window.VectorPathfinder.sampleSvgElToRings(el, 64) : [];
    if (!rings.length) return;
    lines.push('gsave newpath');
    rings.forEach(ring => {
     if (ring.length < 2) return;
     lines.push(`${round1(ring[0].x)} ${fy(ring[0].y)} moveto`);
     for (let i = 1; i < ring.length; i++) lines.push(`${round1(ring[i].x)} ${fy(ring[i].y)} lineto`);
     if (it.type !== 'line' && it.type !== 'freehand') lines.push('closepath');
    });
    if (!it.fillNone && it.type !== 'line' && it.type !== 'freehand') {
     lines.push(`gsave ${hexToRgb(it.fill || '#2563eb')} setrgbcolor eofill grestore`);
    }
    if (!it.strokeNone && it.strokeWidth > 0) {
     lines.push(`${round1(it.strokeWidth)} setlinewidth 1 setlinecap 1 setlinejoin ${hexToRgb(it.stroke || '#0f172a')} setrgbcolor stroke`);
    }
    lines.push('grestore');
   });
   lines.push('grestore', '%%EOF');
   return lines.join('\n');
  }

  async function renderToCanvas(fmt, scale) {
   const sc = Math.max(1, Math.min(4, Number(scale) || 2));
   const outW = Math.round(artW * sc), outH = Math.round(artH * sc);
   const fontCss = await getEmbeddedFontCssForItems(items);
   const svgStr = buildCleanSvgString(fontCss);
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
    return cv;
   } finally {
    URL.revokeObjectURL(url);
   }
  }

  async function renderToRasterBlob(fmt, scale) {
   const cv = await renderToCanvas(fmt, scale);
   const mime = fmt === 'jpg' ? 'image/jpeg' : (fmt === 'webp' ? 'image/webp' : 'image/png');
   const blob = await new Promise(r => cv.toBlob(r, mime, mime === 'image/png' ? undefined : 1.0));
   return { blob, width: cv.width, height: cv.height };
  }

  async function exportVector(fmt, scale) {
   const ext = (fmt || 'svg').toLowerCase();
   const base = (docTitle || 'vector-design').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '') || 'vector-design';
   if (ext === 'svg') {
    const str = buildCleanSvgString(getImportFontCssForItems(items));
    const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
    return { blob, filename: base + '.svg', ext: 'svg', summary: `${artW} × ${artH} SVG · ${items.length} layer${items.length === 1 ? '' : 's'}` };
   }
   if (ext === 'eps') {
    const epsStr = buildEpsString();
    const blob = new Blob([epsStr], { type: 'application/postscript' });
    return { blob, filename: base + '.eps', ext: 'eps', summary: `${artW} × ${artH} EPS Vector (Illustrator / Affinity)` };
   }
   if (ext === 'psd') {
    if (!window.agPsd || typeof window.agPsd.writePsdUint8Array !== 'function') {
     throw new Error('Photoshop PSD engine is unavailable offline.');
    }
    const sc = Math.max(1, Math.min(3, Number(scale) || 2));
    const outW = Math.round(artW * sc), outH = Math.round(artH * sc);
    const compCv = await renderToCanvas('png', sc);
    const children = [];
    if (artBg !== 'transparent') {
     const bgCv = document.createElement('canvas'); bgCv.width = outW; bgCv.height = outH;
     const bgCtx = bgCv.getContext('2d'); bgCtx.fillStyle = artBg; bgCtx.fillRect(0, 0, outW, outH);
     children.push({ name: 'Background', canvas: bgCv });
    }
    for (const it of items) {
     if (it.hidden) continue;
     const lcv = await renderSingleItemToCanvas(it, outW, outH);
     children.push({ name: (it.type === 'text' ? (it.text || 'Text') : (it.name || it.type)).slice(0, 32), canvas: lcv, opacity: it.opacity != null ? it.opacity : 1 });
    }
    const psdBytes = window.agPsd.writePsdUint8Array({ width: outW, height: outH, canvas: compCv, children });
    const blob = new Blob([psdBytes], { type: 'image/vnd.adobe.photoshop' });
    return { blob, filename: base + '.psd', ext: 'psd', summary: `${outW} × ${outH} Layered PSD (${children.length} layer${children.length === 1 ? '' : 's'})` };
   }
   if (ext === 'tiff' || ext === 'tif') {
    const cv = await renderToCanvas('png', scale || 2);
    const blob = encodeRgbaTiff(cv);
    return { blob, filename: base + '.tiff', ext: 'tiff', summary: `${cv.width} × ${cv.height} Lossless 300 DPI TIFF` };
   }
   if (ext === 'ico') {
    const cv = await renderToCanvas('png', 256 / Math.max(1, artW, artH));
    const sq = document.createElement('canvas'); sq.width = 256; sq.height = 256;
    const scx = sq.getContext('2d');
    const ratio = Math.min(256 / cv.width, 256 / cv.height);
    const dw = Math.round(cv.width * ratio), dh = Math.round(cv.height * ratio);
    scx.drawImage(cv, Math.round((256 - dw) / 2), Math.round((256 - dh) / 2), dw, dh);
    const pngBlob = await new Promise(r => sq.toBlob(r, 'image/png'));
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    const icoBuf = new ArrayBuffer(22 + pngBytes.length);
    const dv = new DataView(icoBuf);
    dv.setUint16(0, 0, true); dv.setUint16(2, 1, true); dv.setUint16(4, 1, true);
    dv.setUint8(6, 0); dv.setUint8(7, 0); dv.setUint8(8, 0); dv.setUint8(9, 0);
    dv.setUint16(10, 1, true); dv.setUint16(12, 32, true);
    dv.setUint32(14, pngBytes.length, true); dv.setUint32(18, 22, true);
    new Uint8Array(icoBuf, 22).set(pngBytes);
    const blob = new Blob([icoBuf], { type: 'image/x-icon' });
    return { blob, filename: base + '.ico', ext: 'ico', summary: '256 × 256 App / Favicon ICO' };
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
    return { blob: pdfBlob, filename: base + '.pdf', ext: 'pdf', summary: `${artW} × ${artH} Print PDF (Illustrator / Affinity)` };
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

  // Main toolbar layout switcher: 1-col/2-col vertical rail on desktop (>=960px), 1-row/multi-row horizontal bar on smaller screens
  const toolsBar = $('vs_tools');
  const toolsLayoutBtn = $('vs_tools_layout');
  const TOOLS_LAYOUT_KEY = 'pd_vs_tools_layout';
  let lastRailDesktop = window.innerWidth >= 960;
  function syncToolsLayoutButton(mode) {
   if (!toolsLayoutBtn) return;
   const isMulti = mode === 'multi';
   const isDesktopRail = window.innerWidth >= 960;
   toolsLayoutBtn.setAttribute('aria-pressed', isMulti ? 'true' : 'false');
   if (isDesktopRail) {
    toolsLayoutBtn.title = isMulti
     ? 'Collapse toolbar to 1 vertical column'
     : 'Expand toolbar to 2 vertical columns';
    toolsLayoutBtn.setAttribute('aria-label', toolsLayoutBtn.title);
    toolsLayoutBtn.innerHTML = isMulti
     ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/></svg>'
     : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 17 5-5-5-5"/><path d="m6 17 5-5-5-5"/></svg>';
   } else {
    toolsLayoutBtn.title = isMulti
     ? 'Switch toolbar to a single scrollable row'
     : 'Expand toolbar to multiple rows';
    toolsLayoutBtn.setAttribute('aria-label', toolsLayoutBtn.title);
    toolsLayoutBtn.innerHTML = isMulti
     ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="8" width="19" height="8" rx="2"/><path d="M8.5 8v8M15.5 8v8"/></svg>'
     : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.8" fill="currentColor" stroke="none"/></svg>';
   }
  }
  function applyToolsLayout(mode, save) {
   const m = mode === 'single' ? 'single' : 'multi';
   if (toolsBar) {
    toolsBar.classList.toggle('is-single', m === 'single');
    toolsBar.classList.toggle('is-multi', m === 'multi');
   }
   syncToolsLayoutButton(m);
   if (save) {
    try { localStorage.setItem(TOOLS_LAYOUT_KEY, m); } catch (e) {}
    if (window.innerWidth >= 960) requestAnimationFrame(() => render());
   }
  }
  let savedToolsLayout = '';
  try { savedToolsLayout = localStorage.getItem(TOOLS_LAYOUT_KEY) || ''; } catch (e) {}
  applyToolsLayout(
   savedToolsLayout === 'single' || savedToolsLayout === 'multi'
    ? savedToolsLayout
    : (window.innerWidth <= 640 ? 'single' : 'multi'),
   false
  );
  if (toolsLayoutBtn) {
   toolsLayoutBtn.onclick = () => {
    const next = toolsBar && toolsBar.classList.contains('is-single') ? 'multi' : 'single';
    applyToolsLayout(next, true);
   };
  }
  window.addEventListener('resize', () => {
   const nowDesktop = window.innerWidth >= 960;
   if (nowDesktop !== lastRailDesktop) {
    lastRailDesktop = nowDesktop;
    syncToolsLayoutButton(toolsBar && toolsBar.classList.contains('is-single') ? 'single' : 'multi');
    requestAnimationFrame(() => render());
   }
  });
  if (toolsBar) {
   toolsBar.addEventListener('wheel', e => {
    if (window.innerWidth >= 960) return;
    if (!toolsBar.classList.contains('is-single')) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && toolsBar.scrollWidth > toolsBar.clientWidth) {
     toolsBar.scrollLeft += e.deltaY;
     e.preventDefault();
    }
   }, { passive: false });
  }

  function switchDockTab(tabName) {
   let activeBtn = null;
   document.querySelectorAll('#vs_tabs button[data-tab]').forEach(x => {
    const isOn = x.dataset.tab === tabName;
    x.classList.toggle('on', isOn);
    if (isOn) activeBtn = x;
   });
   if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
    try { activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); } catch (e) {}
   }
   ['style','shapes','arrange','layers','canvas'].forEach(k => {
    const p = $('vs_pan_' + k);
    if (p) p.hidden = k !== tabName;
   });
  }

  // Wire dock tabs
  document.querySelectorAll('#vs_tabs button[data-tab]').forEach(b => {
   b.onclick = () => switchDockTab(b.dataset.tab);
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
  if ($('vs_font')) $('vs_font').onchange = e => {
   const fam = e.target.value;
   ensureFontLoaded(fam, (getPrimary() && getPrimary().fontWeight) || 700, render);
   updateSelected({ fontFamily: fam }, true);
  };
  if ($('vs_fsz')) $('vs_fsz').oninput = e => updateSelected({ fontSize: Math.max(8, +e.target.value || 48) }, false);
  if ($('vs_fsz')) $('vs_fsz').onchange = () => pushHistory();
  if ($('vs_fsz_dec')) $('vs_fsz_dec').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = Math.max(8, (it.fontSize || 48) - 4); updateSelected({ fontSize: v }, true); syncInspector(); };
  if ($('vs_fsz_inc')) $('vs_fsz_inc').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = Math.min(260, (it.fontSize || 48) + 4); updateSelected({ fontSize: v }, true); syncInspector(); };
  if ($('vs_fw')) $('vs_fw').onchange = e => updateSelected({ fontWeight: +e.target.value || 700 }, true);
  if ($('vs_lsp')) $('vs_lsp').oninput = e => updateSelected({ letterSpacing: +e.target.value || 0 }, false);
  if ($('vs_lsp')) $('vs_lsp').onchange = () => pushHistory();
  if ($('vs_lsp_dec')) $('vs_lsp_dec').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = clamp((it.letterSpacing || 0) - 1, -10, 40); updateSelected({ letterSpacing: v }, true); syncInspector(); };
  if ($('vs_lsp_inc')) $('vs_lsp_inc').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = clamp((it.letterSpacing || 0) + 1, -10, 40); updateSelected({ letterSpacing: v }, true); syncInspector(); };
  if ($('vs_wsp')) $('vs_wsp').oninput = e => updateSelected({ wordSpacing: +e.target.value || 0 }, false);
  if ($('vs_wsp')) $('vs_wsp').onchange = () => pushHistory();
  if ($('vs_wsp_dec')) $('vs_wsp_dec').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = clamp((it.wordSpacing || 0) - 2, -10, 80); updateSelected({ wordSpacing: v }, true); syncInspector(); };
  if ($('vs_wsp_inc')) $('vs_wsp_inc').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = clamp((it.wordSpacing || 0) + 2, -10, 80); updateSelected({ wordSpacing: v }, true); syncInspector(); };
  if ($('vs_txt_sy')) $('vs_txt_sy').oninput = e => updateSelected({ textScaleY: clamp((+e.target.value || 100) / 100, 0.4, 4) }, false);
  if ($('vs_txt_sy')) $('vs_txt_sy').onchange = () => pushHistory();
  if ($('vs_sy_dec')) $('vs_sy_dec').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = clamp(Math.round(((it.textScaleY || 1) * 100) - 10), 40, 400); updateSelected({ textScaleY: v / 100 }, true); syncInspector(); };
  if ($('vs_sy_inc')) $('vs_sy_inc').onclick = () => { const it = getPrimary(); if (!it || it.type !== 'text') return; const v = clamp(Math.round(((it.textScaleY || 1) * 100) + 10), 40, 400); updateSelected({ textScaleY: v / 100 }, true); syncInspector(); };
  if ($('vs_arc_r')) $('vs_arc_r').oninput = e => updateSelected({ arcRadius: Math.max(0, +e.target.value || 0) }, false);
  if ($('vs_arc_r')) $('vs_arc_r').onchange = () => pushHistory();
  if ($('vs_arc_bot')) $('vs_arc_bot').onclick = () => {
   const it = getPrimary();
   if (it && it.type === 'text') { updateSelected({ arcBottom: !it.arcBottom }, true); syncInspector(); }
  };

  // Pen & Node controls
  if ($('vs_pen_close')) $('vs_pen_close').onclick = () => finishPenPath(true);
  if ($('vs_pen_done')) $('vs_pen_done').onclick = () => finishPenPath(false);
  if ($('vs_pen_cancel')) $('vs_pen_cancel').onclick = () => { penNodes = []; penDragging = false; renderOverlay(); };
  if ($('vs_nd_smooth')) $('vs_nd_smooth').onclick = () => { const it = getPrimary(); if (it && selNodeIdx >= 0) toggleNodeSmooth(it, selNodeIdx); };
  if ($('vs_nd_add')) $('vs_nd_add').onclick = addNodeAfterSelected;
  if ($('vs_nd_del')) $('vs_nd_del').onclick = deleteSelectedNode;
  if ($('vs_nd_done')) $('vs_nd_done').onclick = () => setTool('select');
  function attachTextToPath() {
   const sel = getSelected().filter(x => !x.locked);
   const txtItem = sel.find(x => x.type === 'text');
   const pathItem = sel.find(x => x.type !== 'text' && x.type !== 'image');
   if (!pathItem) {
    if (typeof window.showToast === 'function') window.showToast('Select a line, curve, circle, or shape (and optional text) first.');
    return;
   }
   const d = buildItemPathD(pathItem, false);
   if (!d) return;
   const pb = itemBBox(pathItem);
   if (txtItem) {
    txtItem.pathId = pathItem.id;
    txtItem.customPathD = d;
    txtItem.pathOffset = 50;
    txtItem.pathFlip = false;
    txtItem.arcRadius = 0;
    txtItem.align = 'middle';
    txtItem.x = pb.x; txtItem.y = pb.y; txtItem.w = pb.w; txtItem.h = pb.h;
    selIds = [txtItem.id];
   } else {
    const newTxt = Object.assign({
     id: uid(), type: 'text', name: 'Text on Path',
     x: pb.x, y: pb.y, w: pb.w, h: pb.h,
     text: 'Curved Path Text',
     fontFamily: 'Outfit, Inter, system-ui, sans-serif',
     fontSize: Math.max(20, Math.round(artW * 0.065)),
     fontWeight: 700, align: 'middle', letterSpacing: 1,
     pathId: pathItem.id, customPathD: d, pathOffset: 50, pathFlip: false,
     rot: 0, flipH: false, flipV: false, hidden: false, locked: false
    }, curStyle, { fillNone: false, strokeNone: true, strokeWidth: 0 });
    items.push(newTxt);
    selIds = [newTxt.id];
   }
   pushHistory();
   switchDockTab('style');
   render(); syncInspector(); renderLayers();
   requestAnimationFrame(() => {
    if ($('vs_txt_in')) { $('vs_txt_in').focus(); $('vs_txt_in').select(); }
   });
   if (typeof window.showToast === 'function') window.showToast('Text attached to path! Type in Style to edit, or hide the guide line in Layers.');
  }

  if ($('vs_text_on_path')) $('vs_text_on_path').onclick = attachTextToPath;
  if ($('vs_tp_off')) $('vs_tp_off').oninput = e => {
   const v = +e.target.value;
   if ($('vs_tp_off_v')) $('vs_tp_off_v').textContent = v + '%';
   if ($('vs_tp_center')) $('vs_tp_center').classList.toggle('on', Math.round(v) === 50);
   updateSelected({ pathOffset: v }, false);
  };
  if ($('vs_tp_off')) $('vs_tp_off').onchange = () => pushHistory();
  if ($('vs_tp_center')) $('vs_tp_center').onclick = () => {
   const it = getPrimary();
   if (!it || it.type !== 'text') return;
   updateSelected({ pathOffset: 50, align: 'middle' }, true);
   syncInspector();
  };
  if ($('vs_tp_flip')) $('vs_tp_flip').onclick = () => {
   const it = getPrimary();
   if (it && it.type === 'text') { updateSelected({ pathFlip: !it.pathFlip }, true); syncInspector(); }
  };

  // Bottom-right quick layers slide-out drawer
  function setQuickLayersOpen(open) {
   const dr = $('vs_ql_drawer');
   const btn = $('vs_ql_btn');
   if (!dr || !btn) return;
   const next = !!open;
   dr.classList.toggle('open', next);
   btn.classList.toggle('on', next);
   btn.setAttribute('aria-expanded', next ? 'true' : 'false');
   if (next) renderQuickLayers();
  }
  if ($('vs_ql_btn')) {
   ['pointerdown', 'touchend'].forEach(ev => $('vs_ql_btn').addEventListener(ev, e => e.stopPropagation()));
   $('vs_ql_btn').onclick = e => {
    e.stopPropagation();
    const dr = $('vs_ql_drawer');
    setQuickLayersOpen(!(dr && dr.classList.contains('open')));
   };
  }
  if ($('vs_ql_close')) $('vs_ql_close').onclick = e => { e.stopPropagation(); setQuickLayersOpen(false); };
  if ($('vs_ql_drawer')) {
   ['pointerdown', 'click', 'dblclick', 'touchend'].forEach(ev => $('vs_ql_drawer').addEventListener(ev, e => e.stopPropagation()));
  }
  document.addEventListener('keydown', e => {
   if (e.key === 'Escape' && $('vs_ql_drawer') && $('vs_ql_drawer').classList.contains('open')) {
    setQuickLayersOpen(false);
   }
  });
  document.querySelectorAll('#vs_tp_valign button[data-pa]').forEach(b => {
   b.onclick = () => {
    const it = getPrimary();
    if (it && it.type === 'text') { updateSelected({ pathAlign: b.dataset.pa }, true); syncInspector(); }
   };
  });
  if ($('vs_tp_detach')) $('vs_tp_detach').onclick = () => {
   const it = getPrimary();
   if (it && it.type === 'text') {
    delete it.pathId; delete it.customPathD; delete it.pathOffset; delete it.pathFlip;
    it.x = round1(artW / 2); it.y = round1(artH / 2);
    pushHistory(); render(); syncInspector();
   }
  };

  if ($('vs_to_curves')) $('vs_to_curves').onclick = () => { const it = getPrimary(); if (it && convertItemToCurves(it, false)) setTool('node'); };
  document.querySelectorAll('#vs_tools button[data-pf], #vs_pf_bar button[data-pf]').forEach(b => {
   b.onclick = () => runPathfinder(b.dataset.pf);
  });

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
    $('vs_stage_bg_btn').title = on ? 'Switch to dark stage backdrop' : 'Switch to light stage backdrop';
   };
  }
  if ($('vs_dup')) $('vs_dup').onclick = () => duplicateSelected(18);
  if ($('vs_clone')) $('vs_clone').onclick = () => duplicateSelected(18);
  if ($('vs_center_both')) $('vs_center_both').onclick = () => { alignSelected('centerH'); alignSelected('centerV'); syncInspector(); };
  const syncLockArUI = () => {
   if ($('vs_lock_ar')) {
    $('vs_lock_ar').classList.toggle('on', lockAspect);
    $('vs_lock_ar').innerHTML = lockAspect
     ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Ratio</span>'
     : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg><span>Free</span>';
   }
   if ($('vs_lock_ar_top')) {
    $('vs_lock_ar_top').classList.toggle('on', lockAspect);
    $('vs_lock_ar_top').title = lockAspect
     ? 'Aspect Ratio Locked (perfect circles/squares & proportional resize) — click for free stretch'
     : 'Free Shape Mode (ovals & free stretch) — click to lock perfect circle/square ratio';
    $('vs_lock_ar_top').innerHTML = lockAspect
     ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
     : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg>';
   }
  };
  const toggleLockAr = () => { lockAspect = !lockAspect; syncLockArUI(); };
  if ($('vs_lock_ar')) $('vs_lock_ar').onclick = toggleLockAr;
  if ($('vs_lock_ar_top')) $('vs_lock_ar_top').onclick = toggleLockAr;
  syncLockArUI();

  if ($('vs_pos_x')) $('vs_pos_x').onchange = e => {
   const it = getPrimary(); if (!it || it.locked) return;
   const b = itemBBox(it), dx = (+e.target.value || 0) - b.x;
   it.x = round1((it.x || 0) + dx); if (it.type === 'line') it.x2 = round1(it.x2 + dx);
   pushHistory(); render(); syncInspector();
  };
  if ($('vs_pos_y')) $('vs_pos_y').onchange = e => {
   const it = getPrimary(); if (!it || it.locked) return;
   const b = itemBBox(it), dy = (+e.target.value || 0) - b.y;
   it.y = round1((it.y || 0) + dy); if (it.type === 'line') it.y2 = round1(it.y2 + dy);
   pushHistory(); render(); syncInspector();
  };
  if ($('vs_dim_w')) $('vs_dim_w').onchange = e => {
   const it = getPrimary(); if (!it || it.locked) return;
   const nw = Math.max(4, +e.target.value || 10);
   const b = itemBBox(it);
   if (it.type === 'text') {
    it.fontSize = Math.max(8, Math.round((it.fontSize || 48) * (nw / Math.max(1, b.w))));
   } else if (it.type === 'line') {
    it.x2 = round1(it.x + nw);
   } else {
    const ratio = (it.h || 1) / Math.max(1, it.w || 1);
    it.w = round1(nw);
    if (lockAspect) it.h = Math.max(4, round1(nw * ratio));
   }
   pushHistory(); render(); syncInspector();
  };
  if ($('vs_dim_h')) $('vs_dim_h').onchange = e => {
   const it = getPrimary(); if (!it || it.locked) return;
   const nh = Math.max(4, +e.target.value || 10);
   const b = itemBBox(it);
   if (it.type === 'text') {
    it.fontSize = Math.max(8, Math.round((it.fontSize || 48) * (nh / Math.max(1, b.h))));
   } else if (it.type === 'line') {
    it.y2 = round1(it.y + nh);
   } else {
    const ratio = (it.w || 1) / Math.max(1, it.h || 1);
    it.h = round1(nh);
    if (lockAspect) it.w = Math.max(4, round1(nh * ratio));
   }
   pushHistory(); render(); syncInspector();
  };
  if ($('vs_rot_in')) $('vs_rot_in').onchange = e => {
   const it = getPrimary(); if (!it || it.locked) return;
   it.rot = round1((((+e.target.value || 0) % 360) + 360) % 360);
   pushHistory(); render(); syncInspector();
  };
  if ($('vs_scale_apply') && $('vs_scale_in')) {
   $('vs_scale_apply').onclick = () => {
    const pct = clamp(+$('vs_scale_in').value || 100, 10, 500);
    scaleSelectedByFactor(pct / 100);
    $('vs_scale_in').value = '100';
   };
  }
  document.querySelectorAll('#vs_scale_chips button[data-sc]').forEach(b => {
   b.onclick = () => {
    if (b.dataset.sc === 'fit') fitSelectedToCanvas();
    else scaleSelectedByFactor(Number(b.dataset.sc) || 1);
   };
  });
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
  const triggerImport = () => { if ($('vs_imp_f')) { $('vs_imp_f').value = ''; $('vs_imp_f').click(); } };
  if ($('vs_imp_btn')) $('vs_imp_btn').onclick = triggerImport;
  if ($('vs_imp_kit_btn')) $('vs_imp_kit_btn').onclick = triggerImport;
  if ($('vs_imp_f')) {
   $('vs_imp_f').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFileToCanvas(f); };
  }

  // Format selector visibility for scale
  if ($('vs_fmt') && $('vs_scale')) {
   const syncScaleVis = () => { $('vs_scale').hidden = ['svg','eps','ico'].includes($('vs_fmt').value); };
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
   if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    if (tool === 'node' && selNodeIdx >= 0) deleteSelectedNode();
    else deleteSelected();
    return;
   }
   if (e.key === 'Enter' && tool === 'pen' && penNodes.length) { e.preventDefault(); finishPenPath(false); return; }
   if (e.key === 'Escape') {
    if ($('vs_ws') && $('vs_ws').classList.contains('vs-full')) { toggleFullscreen(false); return; }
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
   else if (k === 'a') setTool('node');
   else if (k === 'r') setTool('rect');
   else if (k === 'o') setTool('ellipse');
   else if (k === 'p') setTool('poly');
   else if (k === 'l') setTool('line');
   else if (k === 'b') setTool('pen');
   else if (k === 'd') setTool('draw');
   else if (k === 't') setTool('text');
   else if (k === 'k') { toggleLockAr(); if (typeof window.showToast === 'function') window.showToast(lockAspect ? 'Aspect ratio locked (perfect shapes).' : 'Free shape mode (ovals & free stretch).'); }
  });

  // Register tool opener, resetter, and live exporter for PocketBridge!
  window._toolOpeners = window._toolOpeners || {};
  window._toolResets = window._toolResets || {};
  window._toolExporters = window._toolExporters || {};

  window._toolOpeners.vector = async file => {
   await importFileToCanvas(file);
  };

  window._toolResets.vector = () => {
   toggleFullscreen(false);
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

  // Start with a clean blank canvas on first open (starter templates remain 1-tap under Icons & Kit)
  loadTemplate('blank');
  window.addEventListener('resize', () => { if (!host.hidden) render(); });
 }

 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initVectorStudio);
 else initVectorStudio();
 window._initVectorStudio = initVectorStudio;
})();
