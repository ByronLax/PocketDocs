const SHELL_CACHE = 'pocketdocs-shell-v449';
const ASSETS_CACHE = 'pocketdocs-assets-v1';
const RUNTIME_CACHE = 'pocketdocs-runtime-v1';
const KEEP_CACHES = new Set([SHELL_CACHE, ASSETS_CACHE, RUNTIME_CACHE]);

const SHELL_FILES = [
  '/manifest.webmanifest',
  '/downloads.js',
  '/usb-print.js',
  '/converter-engine.js',
  '/tool-bridge.js',
  '/vector-pathfinder.js',
  '/vector-studio.js',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png'
];

const VENDOR_CORE = [
  '/vendor/qrcode.min.js',
  '/vendor/flexsearch.bundle.min.js',
  '/vendor/xlsx.full.min.js',
  '/vendor/ag-psd.min.js',
  '/vendor/pdf.min.js',
  '/vendor/pdf.worker.min.js',
  '/vendor/pdf-lib.min.js',
  '/vendor/jspdf.umd.min.js',
  '/vendor/jszip.min.js',
  '/vendor/jsQR.js',
  '/vendor/ocr/tesseract.min.js',
  '/vendor/ocr/worker.min.js'
];

const OCR_CORE = [
  '/vendor/ocr/tesseract-core-simd-lstm.wasm.js',
  '/vendor/ocr/tesseract-core-lstm.wasm.js',
  '/vendor/ocr/eng.traineddata.gz'
];

const EXTRA_ASSETS = [
  '/icon-maskable-512.png',
  '/logo.png',
  '/src/assets/images/workflow_showcase_1795526221943.jpg',
  '/src/assets/images/offline_devices_blue_1795527582249.jpg'
];

const CDN_LOCAL_FALLBACK = [
  { match: u => u.includes('/tesseract.min.js'), local: '/vendor/ocr/tesseract.min.js' },
  { match: u => u.includes('/pdf.min.js'), local: '/vendor/pdf.min.js' },
  { match: u => u.includes('/pdf.worker.min.js'), local: '/vendor/pdf.worker.min.js' },
  { match: u => u.includes('/pdf-lib.min.js'), local: '/vendor/pdf-lib.min.js' },
  { match: u => u.includes('/jspdf.umd.min.js'), local: '/vendor/jspdf.umd.min.js' },
  { match: u => u.includes('/jszip.min.js'), local: '/vendor/jszip.min.js' },
  { match: u => u.includes('/jsQR.js'), local: '/vendor/jsQR.js' }
];

async function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  const body = await res.arrayBuffer();
  const headers = new Headers(res.headers);
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers
  });
}

function fetchWithTimeout(url, opts, ms) {
  const hasAbort = typeof AbortController !== 'undefined';
  const ctrl = hasAbort ? new AbortController() : null;
  const fetchOpts = ctrl ? Object.assign({}, opts, { signal: ctrl.signal }) : opts;
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => {
      if (ctrl) {
        try { ctrl.abort(); } catch (_) {}
      }
      reject(new Error('network_timeout'));
    }, ms);
    fetch(url, fetchOpts).then(
      res => { clearTimeout(t); resolve(res); },
      err => { clearTimeout(t); reject(err); }
    );
  });
}

async function fetchForCache(url, { attempts = 2, cacheMode = 'reload', timeoutMs = 15000 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetchWithTimeout(
        url,
        { cache: cacheMode, credentials: 'same-origin' },
        timeoutMs
      );
      if (res && res.ok) return await cleanResponse(res);
      lastErr = new Error('HTTP ' + (res ? res.status : 0) + ' for ' + url);
    } catch (err) {
      lastErr = err;
    }
  }
  const existing = await caches.match(url, { ignoreSearch: true });
  if (existing && existing.ok) return await cleanResponse(existing);
  throw lastErr || new Error('Failed to cache ' + url);
}

async function cacheShellDocument(shellCache) {
  let res = null;
  try {
    res = await fetchForCache('/', { attempts: 2, cacheMode: 'reload', timeoutMs: 12000 });
  } catch (_) {
    res = await fetchForCache('/index.html', { attempts: 2, cacheMode: 'reload', timeoutMs: 12000 });
  }
  const clean = await cleanResponse(res);
  await Promise.all([
    shellCache.put('/', clean.clone()),
    shellCache.put('/index.html', clean.clone())
  ]);
}

async function cacheMissingList(cache, urls, { concurrency = 4, required = false, attempts = 2, forceRefresh = false } = {}) {
  let idx = 0;
  async function worker() {
    while (idx < urls.length) {
      const u = urls[idx++];
      try {
        if (!forceRefresh) {
          const hit = await cache.match(u, { ignoreSearch: true });
          if (hit && hit.ok && !hit.redirected) continue;
        }
        const res = await fetchForCache(u, { attempts, cacheMode: forceRefresh ? 'reload' : 'default' });
        await cache.put(u, res);
      } catch (err) {
        if (required) throw err;
      }
    }
  }
  const n = Math.min(concurrency, urls.length);
  await Promise.all(Array.from({ length: n }, () => worker()));
}

let warmingPromise = null;
function warmMissingAssets() {
  if (warmingPromise) return warmingPromise;
  warmingPromise = (async () => {
    try {
      const [shellCache, assetsCache] = await Promise.all([
        caches.open(SHELL_CACHE),
        caches.open(ASSETS_CACHE)
      ]);
      const hasDoc = await shellCache.match('/');
      if (!hasDoc) {
        try { await cacheShellDocument(shellCache); } catch (_) {}
      }
      await cacheMissingList(shellCache, SHELL_FILES, { concurrency: 3, required: false, attempts: 2 });
      await cacheMissingList(assetsCache, VENDOR_CORE, { concurrency: 4, required: false, attempts: 2 });
      await cacheMissingList(assetsCache, OCR_CORE, { concurrency: 2, required: false, attempts: 3 });
      await cacheMissingList(assetsCache, EXTRA_ASSETS, { concurrency: 2, required: false, attempts: 2 });
    } catch (_) {
      // Non-fatal; retried on next online session
    } finally {
      warmingPromise = null;
    }
  })();
  return warmingPromise;
}

async function matchDocCache(req) {
  const shellCache = await caches.open(SHELL_CACHE);
  const hit =
    (await shellCache.match('/', { ignoreSearch: true })) ||
    (await shellCache.match('/index.html', { ignoreSearch: true })) ||
    (await caches.match(req, { ignoreSearch: true })) ||
    (await caches.match('/', { ignoreSearch: true })) ||
    (await caches.match('/index.html', { ignoreSearch: true }));
  return hit ? cleanResponse(hit) : null;
}

async function matchStaticCache(req, pathname) {
  const hit =
    (await caches.match(req, { ignoreSearch: true })) ||
    (pathname ? await caches.match(pathname, { ignoreSearch: true }) : null);
  return hit ? cleanResponse(hit) : null;
}

self.addEventListener('install', e => {
  e.waitUntil(
    (async () => {
      const [shellCache, assetsCache] = await Promise.all([
        caches.open(SHELL_CACHE),
        caches.open(ASSETS_CACHE)
      ]);
      await cacheShellDocument(shellCache);
      await cacheMissingList(shellCache, SHELL_FILES, {
        concurrency: 4,
        required: false,
        attempts: 2,
        forceRefresh: true
      });
      await cacheMissingList(assetsCache, VENDOR_CORE, {
        concurrency: 4,
        required: false,
        attempts: 2,
        forceRefresh: false
      });
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    (async () => {
      const ks = await caches.keys();
      await Promise.all(ks.filter(k => !KEEP_CACHES.has(k)).map(k => caches.delete(k)));
      await self.clients.claim();
      warmMissingAssets();
    })()
  );
});

let refreshPromise = null;
function refreshShellOnline() {
  if (refreshPromise) return refreshPromise;
  if (self.navigator && self.navigator.onLine === false) return Promise.resolve(false);
  refreshPromise = (async () => {
    try {
      const shellCache = await caches.open(SHELL_CACHE);
      const prevRes = await shellCache.match('/', { ignoreSearch: true });
      const prevText = prevRes ? await prevRes.clone().text().catch(() => '') : '';
      const freshRes = await fetchWithTimeout('/', { cache: 'no-store', credentials: 'same-origin' }, 12000);
      const ct = (freshRes && freshRes.headers && freshRes.headers.get('content-type')) || '';
      let changed = false;
      if (freshRes && freshRes.ok && ct.includes('text/html')) {
        const clean = await cleanResponse(freshRes);
        const freshText = await clean.clone().text().catch(() => '');
        if (prevText && freshText && prevText !== freshText) changed = true;
        await Promise.all([
          shellCache.put('/', clean.clone()),
          shellCache.put('/index.html', clean.clone())
        ]);
      }
      await cacheMissingList(shellCache, ['/downloads.js', '/converter-engine.js', '/usb-print.js', '/manifest.webmanifest'], {
        concurrency: 3,
        required: false,
        attempts: 1,
        forceRefresh: true
      });
      if (changed) {
        const clis = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        clis.forEach(c => { try { c.postMessage({ type: 'APP_UPDATE_AVAILABLE' }); } catch (_) {} });
      }
      return changed;
    } catch (_) {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (e.data === 'WARM_OFFLINE') {
    e.waitUntil(warmMissingAssets());
  } else if (e.data === 'REFRESH_SHELL') {
    e.waitUntil(refreshShellOnline());
  }
});

const isRuntimeCacheableCrossOrigin = url => (
  url.startsWith('https://fonts.googleapis.com/') ||
  url.startsWith('https://fonts.gstatic.com/') ||
  url.includes('@tesseract.js-data/') ||
  url.includes('tessdata.projectnaptha.com/') ||
  url.includes('@mediapipe/tasks-vision') ||
  url.startsWith('https://storage.googleapis.com/mediapipe-models/')
);

const isImmutableAssetPath = pathname => (
  pathname.startsWith('/vendor/') ||
  pathname.startsWith('/src/assets/')
);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;

  const u = req.url;
  let parsed;
  try { parsed = new URL(u); } catch (_) { return; }

  const sameOrigin = parsed.origin === self.location.origin;

  if (
    u.includes('firebase-applet-config.json') ||
    u.includes('accounts.google.com') ||
    u.includes('facebook.com') ||
    u.includes('www.googleapis.com') ||
    u.includes('gstatic.com/firebasejs')
  ) {
    return;
  }

  if (req.mode === 'navigate' || req.destination === 'document') {
    if (parsed.searchParams.has('__session_index')) {
      return;
    }
    e.respondWith(
      (async () => {
        const cached = await matchDocCache(req);
        if (cached && self.navigator && self.navigator.onLine === false) {
          return cached;
        }
        try {
          const r = await fetchWithTimeout(
            parsed.pathname === '/index.html' ? '/' : req.url,
            { cache: 'no-store', credentials: 'same-origin' },
            cached ? 10000 : 15000
          );
          const ct = (r && r.headers && r.headers.get('content-type')) || '';
          if (r && r.ok && ct.includes('text/html')) {
            const cleanRes = await cleanResponse(r);
            const cl1 = cleanRes.clone();
            const cl2 = cleanRes.clone();
            caches.open(SHELL_CACHE).then(c => {
              c.put('/', cl1).catch(() => {});
              c.put('/index.html', cl2).catch(() => {});
            });
            return cleanRes;
          }
          if (cached) return cached;
          return r ? cleanResponse(r) : Response.error();
        } catch (_) {
          if (cached) return cached;
          return fetch(req).catch(() => Response.error());
        }
      })()
    );
    return;
  }

  const NETWORK_FIRST_SHELL = new Set(['/downloads.js', '/converter-engine.js', '/usb-print.js', '/manifest.webmanifest']);
  if (sameOrigin && NETWORK_FIRST_SHELL.has(parsed.pathname)) {
    e.respondWith(
      (async () => {
        const cached = await matchStaticCache(req, parsed.pathname);
        if (cached && self.navigator && self.navigator.onLine === false) return cached;
        try {
          const r = await fetchWithTimeout(
            parsed.pathname,
            { cache: 'no-store', credentials: 'same-origin' },
            cached ? 2500 : 10000
          );
          if (r && r.ok) {
            const cleanRes = await cleanResponse(r);
            const cl = cleanRes.clone();
            caches.open(SHELL_CACHE).then(c => c.put(parsed.pathname, cl).catch(() => {}));
            return cleanRes;
          }
          return cached || r;
        } catch (_) {
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  if (sameOrigin) {
    e.respondWith(
      (async () => {
        const cached = await matchStaticCache(req, parsed.pathname);
        if (cached) return cached;
        try {
          const r = await fetch(req);
          if (r && r.ok) {
            const cleanRes = await cleanResponse(r);
            const cl = cleanRes.clone();
            const target = isImmutableAssetPath(parsed.pathname) ? ASSETS_CACHE : SHELL_CACHE;
            caches.open(target).then(c => c.put(parsed.pathname, cl).catch(() => {}));
            return cleanRes;
          }
          if (parsed.pathname === '/favicon.ico') {
            return (await matchStaticCache('/icon-192.png', '/icon-192.png')) || r;
          }
          return r;
        } catch (_) {
          if (parsed.pathname === '/favicon.ico') {
            return (await matchStaticCache('/icon-192.png', '/icon-192.png')) || new Response('', { status: 404 });
          }
          return Response.error();
        }
      })()
    );
    return;
  }

  const cdnFallback = CDN_LOCAL_FALLBACK.find(x => x.match(u));
  if (cdnFallback) {
    e.respondWith(
      matchStaticCache(cdnFallback.local, cdnFallback.local).then(
        cached => cached || fetch(cdnFallback.local).catch(() => fetch(req))
      )
    );
    return;
  }

  if (isRuntimeCacheableCrossOrigin(u)) {
    e.respondWith(
      (async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (self.navigator && self.navigator.onLine === false) {
          if (req.destination === 'style' || u.startsWith('https://fonts.googleapis.com/')) {
            return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
          }
          return Response.error();
        }
        const timeoutMs = (u.includes('@tesseract.js-data/') || u.includes('mediapipe')) ? 15000 : 4000;
        try {
          const r = await fetchWithTimeout(req, undefined, timeoutMs);
          if (r && r.ok) {
            const cl = r.clone();
            caches.open(RUNTIME_CACHE).then(c => c.put(req, cl).catch(() => {}));
          }
          return r;
        } catch (_) {
          if (req.destination === 'style' || u.startsWith('https://fonts.googleapis.com/')) {
            return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
          }
          return Response.error();
        }
      })()
    );
  }
});
