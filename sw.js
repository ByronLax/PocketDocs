const C = 'docscan-v278';

const CORE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/downloads.js',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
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

const EXTRA = [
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

async function fetchForCache(url, attempts = 2) {
  let lastErr;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const req = new Request(url, { cache: 'reload', credentials: 'same-origin' });
      const res = await fetch(req);
      if (res && res.ok) return res;
      lastErr = new Error('HTTP ' + (res ? res.status : 0) + ' for ' + url);
    } catch (err) {
      lastErr = err;
    }
  }
  const existing = await caches.match(url, { ignoreSearch: true });
  if (existing && existing.ok) return existing;
  throw lastErr || new Error('Failed to cache ' + url);
}

async function precacheList(cache, urls, { concurrency = 4, required = true, attempts = 2 } = {}) {
  let idx = 0;
  async function worker() {
    while (idx < urls.length) {
      const u = urls[idx++];
      try {
        const res = await fetchForCache(u, attempts);
        await cache.put(u, res);
      } catch (err) {
        if (required) throw err;
      }
    }
  }
  const n = Math.min(concurrency, urls.length);
  await Promise.all(Array.from({ length: n }, () => worker()));
}

async function matchDocCache(req) {
  return (
    (await caches.match(req, { ignoreSearch: true })) ||
    (await caches.match('/index.html')) ||
    (await caches.match('/'))
  );
}

function fetchWithTimeout(url, opts, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('network_timeout')), ms);
    fetch(url, opts).then(
      res => { clearTimeout(t); resolve(res); },
      err => { clearTimeout(t); reject(err); }
    );
  });
}

self.addEventListener('install', e => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(C);
      await precacheList(cache, CORE, { concurrency: 4, required: true, attempts: 2 });
      await precacheList(cache, OCR_CORE, { concurrency: 2, required: false, attempts: 3 });
      await precacheList(cache, EXTRA, { concurrency: 2, required: false, attempts: 2 });
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

const isRuntimeCacheableCrossOrigin = url => (
  url.startsWith('https://fonts.googleapis.com/') ||
  url.startsWith('https://fonts.gstatic.com/') ||
  url.includes('@tesseract.js-data/') ||
  url.includes('tessdata.projectnaptha.com/') ||
  url.includes('@mediapipe/tasks-vision') ||
  url.startsWith('https://storage.googleapis.com/mediapipe-models/')
);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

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
            req.url,
            { cache: 'no-store', credentials: 'same-origin' },
            cached ? 3500 : 10000
          );
          if (r && r.ok) {
            const cleanRes = r.redirected
              ? new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers })
              : r;
            const cl1 = cleanRes.clone();
            const cl2 = cleanRes.clone();
            const cl3 = cleanRes.clone();
            caches.open(C).then(c => {
              c.put(req, cl1).catch(() => {});
              if (parsed.pathname === '/' || parsed.pathname === '/index.html') {
                c.put('/', cl2).catch(() => {});
                c.put('/index.html', cl3).catch(() => {});
              }
            });
            return cleanRes;
          }
          if (cached) return cached;
          return r || fetch(req).catch(() => Response.error());
        } catch (_) {
          if (cached) return cached;
          return fetch(req).catch(() => Response.error());
        }
      })()
    );
    return;
  }

  if (sameOrigin && parsed.pathname === '/downloads.js') {
    e.respondWith(
      (async () => {
        const cached = await caches.match('/downloads.js', { ignoreSearch: true });
        if (cached && self.navigator && self.navigator.onLine === false) return cached;
        try {
          const r = await fetchWithTimeout(req.url, { cache: 'no-store', credentials: 'same-origin' }, cached ? 3500 : 10000);
          if (r && r.ok) {
            const cl = r.clone();
            caches.open(C).then(c => c.put('/downloads.js', cl).catch(() => {}));
          }
          return (r && r.ok) ? r : (cached || r);
        } catch (_) {
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  if (sameOrigin) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        return fetch(req)
          .then(r => {
            if (r && r.ok) {
              const cl = r.clone();
              caches.open(C).then(c => c.put(req, cl).catch(() => {}));
              return r;
            }
            if (parsed.pathname === '/favicon.ico') {
              return caches.match('/icon-192.png').then(ico => ico || r);
            }
            return r;
          })
          .catch(() => {
            if (parsed.pathname === '/favicon.ico') {
              return caches.match('/icon-192.png').then(ico => ico || new Response('', { status: 404 }));
            }
            return Response.error();
          });
      })
    );
    return;
  }

  const cdnFallback = CDN_LOCAL_FALLBACK.find(x => x.match(u));
  if (cdnFallback) {
    e.respondWith(
      caches.match(cdnFallback.local, { ignoreSearch: true }).then(cached => cached || fetch(cdnFallback.local).catch(() => fetch(req)))
    );
    return;
  }

  if (isRuntimeCacheableCrossOrigin(u)) {
    e.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        if (self.navigator && self.navigator.onLine === false) {
          if (req.destination === 'style' || u.startsWith('https://fonts.googleapis.com/')) {
            return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
          }
          return Response.error();
        }
        const timeoutMs = (u.includes('@tesseract.js-data/') || u.includes('mediapipe')) ? 15000 : 4000;
        return fetchWithTimeout(req, undefined, timeoutMs)
          .then(r => {
            if (r && r.ok) {
              const cl = r.clone();
              caches.open(C).then(c => c.put(req, cl).catch(() => {}));
            }
            return r;
          })
          .catch(() => {
            if (req.destination === 'style' || u.startsWith('https://fonts.googleapis.com/')) {
              return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
            }
            return Response.error();
          });
      })
    );
  }
});
