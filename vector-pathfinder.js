/* PocketDocs Vector Pathfinder — 2D Boolean Operations (Unite, Subtract, Intersect, Exclude) & Primitive-to-Nodes */
(function(){
 'use strict';

 const SVG_NS = 'http://www.w3.org/2000/svg';
 const EPS = 1e-3;
 const round1 = v => Math.round(v * 10) / 10;

 // Sample any rendered SVG element inside an <svg> into one or more 2D polygon rings in artboard coordinates
 function sampleSvgElToRings(el, samplesPerShape) {
  if (!el) return [];
  const rings = [];
  const collect = node => {
   const tag = (node.tagName || '').toLowerCase();
   if (tag === 'g') {
    [...node.children].forEach(collect);
    return;
   }
   if (typeof node.getTotalLength !== 'function') return;
   const len = node.getTotalLength();
   if (!isFinite(len) || len < 1) return;

   // Compute transform matrix from node local space -> artGroup space
   let mat = null;
   try {
    const svgRoot = node.ownerSVGElement;
    const artG = svgRoot && svgRoot.querySelector('#vs_art_group');
    if (artG && typeof node.getCTM === 'function' && typeof artG.getCTM === 'function') {
     const ctm = node.getCTM();
     const rootCtm = artG.getCTM();
     if (ctm && rootCtm) mat = rootCtm.inverse().multiply(ctm);
    }
   } catch (_) {}

   const mapPt = p => {
    if (!mat) return { x: p.x, y: p.y };
    return {
     x: mat.a * p.x + mat.c * p.y + mat.e,
     y: mat.b * p.x + mat.d * p.y + mat.f
    };
   };

   // If this is a multi-subpath <path>, split by 'M'/'m' so holes/compound paths stay separate rings
   if (tag === 'path') {
    const dAttr = node.getAttribute('d') || '';
    const subDs = dAttr.split(/(?=[Mm])/).map(s => s.trim()).filter(Boolean);
    if (subDs.length > 1) {
     const tmp = document.createElementNS(SVG_NS, 'path');
     node.parentNode.appendChild(tmp);
     try {
      subDs.forEach(sd => {
       tmp.setAttribute('d', sd);
       const sl = tmp.getTotalLength();
       if (!isFinite(sl) || sl < 1) return;
       const n = Math.max(24, Math.min(180, Math.round(sl / 4)));
       const ring = [];
       for (let i = 0; i < n; i++) ring.push(mapPt(tmp.getPointAtLength((i / n) * sl)));
       if (ring.length >= 3) rings.push(ring);
      });
     } finally {
      tmp.remove();
     }
     return;
    }
   }

   const n = Math.max(samplesPerShape || 64, Math.min(220, Math.round(len / 4)));
   const ring = [];
   for (let i = 0; i < n; i++) {
    ring.push(mapPt(node.getPointAtLength((i / n) * len)));
   }
   if (ring.length >= 3) rings.push(ring);
  };
  collect(el);
  return rings;
 }

 // Point-in-polygon (even-odd rule) across multiple rings
 function pointInRings(x, y, rings) {
  let inside = false;
  for (let r = 0; r < rings.length; r++) {
   const pts = rings[r];
   for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
   }
  }
  return inside;
 }

 function segIntersectT(a, b, c, d) {
  const rX = b.x - a.x, rY = b.y - a.y;
  const sX = d.x - c.x, sY = d.y - c.y;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-9) return null;
  const qpX = c.x - a.x, qpY = c.y - a.y;
  const t = (qpX * sY - qpY * sX) / denom;
  const u = (qpX * rY - qpY * rX) / denom;
  if (t > 1e-6 && t < 1 - 1e-6 && u > -1e-6 && u < 1 + 1e-6) {
   return { t, u };
  }
  return null;
 }

 function ringsToSegments(rings) {
  const segs = [];
  for (const ring of rings) {
   for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    if (Math.hypot(b.x - a.x, b.y - a.y) > 0.05) segs.push({ a, b });
   }
  }
  return segs;
 }

 function splitSegmentsAgainst(segsA, segsB) {
  const out = [];
  for (let i = 0; i < segsA.length; i++) {
   const s = segsA[i];
   const ts = [0, 1];
   for (let j = 0; j < segsB.length; j++) {
    const hit = segIntersectT(s.a, s.b, segsB[j].a, segsB[j].b);
    if (hit) ts.push(hit.t);
   }
   ts.sort((x, y) => x - y);
   for (let k = 0; k < ts.length - 1; k++) {
    if (ts[k + 1] - ts[k] < 1e-5) continue;
    const t0 = ts[k], t1 = ts[k + 1];
    const p0 = { x: s.a.x + (s.b.x - s.a.x) * t0, y: s.a.y + (s.b.y - s.a.y) * t0 };
    const p1 = { x: s.a.x + (s.b.x - s.a.x) * t1, y: s.a.y + (s.b.y - s.a.y) * t1 };
    if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 0.05) out.push({ a: p0, b: p1 });
   }
  }
  return out;
 }

 function simplifyRing(pts, tol) {
  if (pts.length <= 4) return pts;
  // Ramer-Douglas-Peucker on closed ring
  const perpDist = (p, a, b) => {
   const dx = b.x - a.x, dy = b.y - a.y;
   const len2 = dx * dx + dy * dy;
   if (len2 < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y);
   const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
   return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  };
  const rdp = (arr) => {
   if (arr.length <= 2) return arr;
   let maxD = 0, idx = 0;
   const first = arr[0], last = arr[arr.length - 1];
   for (let i = 1; i < arr.length - 1; i++) {
    const d = perpDist(arr[i], first, last);
    if (d > maxD) { maxD = d; idx = i; }
   }
   if (maxD > tol) {
    const left = rdp(arr.slice(0, idx + 1));
    const right = rdp(arr.slice(idx));
    return left.slice(0, -1).concat(right);
   }
   return [first, last];
  };
  const closed = pts.concat([pts[0]]);
  const res = rdp(closed);
  if (res.length > 1) res.pop();
  return res.length >= 3 ? res : pts;
 }

 // Boolean operation between two ring sets A and B: 'unite' | 'subtract' | 'intersect' | 'exclude'
 function booleanRings(ringsA, ringsB, op) {
  const segsA = ringsToSegments(ringsA);
  const segsB = ringsToSegments(ringsB);
  const splitA = splitSegmentsAgainst(segsA, segsB);
  const splitB = splitSegmentsAgainst(segsB, segsA);

  const keepFn = (inA, inB) => {
   if (op === 'unite') return inA || inB;
   if (op === 'subtract') return inA && !inB;
   if (op === 'intersect') return inA && inB;
   if (op === 'exclude') return inA !== inB;
   return false;
  };

  const kept = [];
  const dedupSet = new Set();
  const keyPt = p => `${Math.round(p.x * 10)},${Math.round(p.y * 10)}`;

  const testAndKeep = segs => {
   for (const s of segs) {
    const mx = (s.a.x + s.b.x) / 2, my = (s.a.y + s.b.y) / 2;
    const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
    const len = Math.hypot(dx, dy);
    if (len < 0.05) continue;
    // Left normal (-dy/len, dx/len) & right normal (dy/len, -dx/len)
    const nx = -dy / len * 0.12, ny = dx / len * 0.12;
    const inAL = pointInRings(mx + nx, my + ny, ringsA);
    const inBL = pointInRings(mx + nx, my + ny, ringsB);
    const inAR = pointInRings(mx - nx, my - ny, ringsA);
    const inBR = pointInRings(mx - nx, my - ny, ringsB);
    const kL = keepFn(inAL, inBL);
    const kR = keepFn(inAR, inBR);
    if (kL === kR) continue;
    // Orient so kept interior is always on the LEFT
    const a = kL ? s.a : s.b;
    const b = kL ? s.b : s.a;
    const ek = keyPt(a) + '>' + keyPt(b);
    if (dedupSet.has(ek)) continue;
    dedupSet.add(ek);
    kept.push({ a, b, used: false });
   }
  };

  testAndKeep(splitA);
  testAndKeep(splitB);
  if (!kept.length) return [];

  // Chain directed edges into closed loops using vertex proximity
  const SNAP = 0.6;
  const outRings = [];
  for (let i = 0; i < kept.length; i++) {
   if (kept[i].used) continue;
   const chain = [kept[i].a];
   let cur = kept[i];
   cur.used = true;
   let safety = 0;
   while (safety++ < kept.length + 5) {
    const endPt = cur.b;
    // Check if loop closed back to start
    if (chain.length >= 3 && Math.hypot(endPt.x - chain[0].x, endPt.y - chain[0].y) <= SNAP) {
     break;
    }
    chain.push(endPt);
    // Find best unused outgoing edge starting near endPt
    let bestIdx = -1, bestDist = SNAP;
    for (let j = 0; j < kept.length; j++) {
     if (kept[j].used) continue;
     const d = Math.hypot(kept[j].a.x - endPt.x, kept[j].a.y - endPt.y);
     if (d <= bestDist) { bestDist = d; bestIdx = j; }
    }
    if (bestIdx < 0) {
     // Slightly wider snap fallback for curved intersections
     let wideBest = -1, wideDist = 2.5;
     for (let j = 0; j < kept.length; j++) {
      if (kept[j].used) continue;
      const d = Math.hypot(kept[j].a.x - endPt.x, kept[j].a.y - endPt.y);
      if (d <= wideDist) { wideDist = d; wideBest = j; }
     }
     bestIdx = wideBest;
    }
    if (bestIdx < 0) break;
    cur = kept[bestIdx];
    cur.used = true;
   }
   if (chain.length >= 3) {
    outRings.push(simplifyRing(chain, 0.35));
   }
  }
  return outRings;
 }

 function ringsToSvgPath(rings) {
  return rings.map(ring => {
   if (!ring.length) return '';
   let d = `M ${round1(ring[0].x)} ${round1(ring[0].y)}`;
   for (let i = 1; i < ring.length; i++) {
    d += ` L ${round1(ring[i].x)} ${round1(ring[i].y)}`;
   }
   return d + ' Z';
  }).filter(Boolean).join(' ');
 }

 function ringsBounds(rings) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of rings) {
   for (const p of r) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
   }
  }
  if (!isFinite(minX)) return null;
  return { x: round1(minX), y: round1(minY), w: Math.max(4, round1(maxX - minX)), h: Math.max(4, round1(maxY - minY)) };
 }

 // Convert a primitive Vector Studio item (rect, ellipse, poly) into editable Bezier nodes!
 function itemToEditableNodes(it) {
  if (!it) return null;
  if (it.nodes && it.nodes.length >= 2) return it.nodes;
  const x = it.x || 0, y = it.y || 0, w = Math.max(8, it.w || 100), h = Math.max(8, it.h || 100);
  if (it.type === 'rect') {
   const rx = Math.min(it.rx || 0, w / 2, h / 2);
   if (rx > 1) {
    const k = rx * 0.55228475;
    return [
     { x: round1(x + rx), y: round1(y), ix: round1(x + rx - k), iy: round1(y), ox: null, oy: null, smooth: false },
     { x: round1(x + w - rx), y: round1(y), ix: null, iy: null, ox: round1(x + w - rx + k), oy: round1(y), smooth: false },
     { x: round1(x + w), y: round1(y + rx), ix: round1(x + w), iy: round1(y + rx - k), ox: null, oy: null, smooth: false },
     { x: round1(x + w), y: round1(y + h - rx), ix: null, iy: null, ox: round1(x + w), oy: round1(y + h - rx + k), smooth: false },
     { x: round1(x + w - rx), y: round1(y + h), ix: round1(x + w - rx + k), iy: round1(y + h), ox: null, oy: null, smooth: false },
     { x: round1(x + rx), y: round1(y + h), ix: null, iy: null, ox: round1(x + rx - k), oy: round1(y + h), smooth: false },
     { x: round1(x), y: round1(y + h - rx), ix: round1(x), iy: round1(y + h - rx + k), ox: null, oy: null, smooth: false },
     { x: round1(x), y: round1(y + rx), ix: null, iy: null, ox: round1(x), oy: round1(y + rx - k), smooth: false }
    ];
   }
   return [
    { x: round1(x), y: round1(y), ix: null, iy: null, ox: null, oy: null, smooth: false },
    { x: round1(x + w), y: round1(y), ix: null, iy: null, ox: null, oy: null, smooth: false },
    { x: round1(x + w), y: round1(y + h), ix: null, iy: null, ox: null, oy: null, smooth: false },
    { x: round1(x), y: round1(y + h), ix: null, iy: null, ox: null, oy: null, smooth: false }
   ];
  }
  if (it.type === 'ellipse') {
   const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
   const kx = rx * 0.55228475, ky = ry * 0.55228475;
   return [
    { x: round1(cx), y: round1(cy - ry), ix: round1(cx - kx), iy: round1(cy - ry), ox: round1(cx + kx), oy: round1(cy - ry), smooth: true },
    { x: round1(cx + rx), y: round1(cy), ix: round1(cx + rx), iy: round1(cy - ky), ox: round1(cx + rx), oy: round1(cy + ky), smooth: true },
    { x: round1(cx), y: round1(cy + ry), ix: round1(cx + kx), iy: round1(cy + ry), ox: round1(cx - kx), oy: round1(cy + ry), smooth: true },
    { x: round1(cx - rx), y: round1(cy), ix: round1(cx - rx), iy: round1(cy + ky), ox: round1(cx - rx), oy: round1(cy - ky), smooth: true }
   ];
  }
  if (it.type === 'poly') {
   const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
   const n = Math.max(3, Math.round(it.sides || 6));
   const isStar = !!it.isStar;
   const total = isStar ? n * 2 : n;
   const innerR = Math.max(0.15, Math.min(0.9, it.innerRatio || 0.45));
   const nodes = [];
   for (let i = 0; i < total; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / total;
    const r = (isStar && i % 2 === 1) ? innerR : 1;
    nodes.push({
     x: round1(cx + Math.cos(ang) * rx * r),
     y: round1(cy + Math.sin(ang) * ry * r),
     ix: null, iy: null, ox: null, oy: null, smooth: false
    });
   }
   return nodes;
  }
  return null;
 }

 window.VectorPathfinder = {
  sampleSvgElToRings,
  booleanRings,
  ringsToSvgPath,
  ringsBounds,
  simplifyRing,
  itemToEditableNodes
 };
})();
