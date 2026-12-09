const C = 'docscan-v252';
const F = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/downloads.js',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/logo.png',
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
  '/vendor/ocr/worker.min.js',
  '/vendor/ocr/tesseract-core-simd-lstm.wasm.js',
  '/vendor/ocr/tesseract-core-lstm.wasm.js',
  '/vendor/ocr/eng.traineddata.gz',
  '/src/assets/images/workflow_showcase_1795526221943.jpg',
  '/src/assets/images/offline_devices_blue_1795527582249.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C)
      .then(c => Promise.all(F.map(u => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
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
    e.respondWith(
      fetch(new Request(req, { cache: 'no-store' }))
        .then(r => {
          if (r && r.ok) {
            const cl = r.clone();
            caches.open(C).then(c => c.put(req, cl).catch(() => {}));
          }
          return r;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true })
            .then(r => r || caches.match('/index.html') || caches.match('/'))
        )
    );
    return;
  }

  if (sameOrigin && parsed.pathname === '/downloads.js') {
    e.respondWith(
      fetch(req)
        .then(r => {
          if (r && r.ok) {
            const cl = r.clone();
            caches.open(C).then(c => c.put('/downloads.js', cl).catch(() => {}));
          }
          return r;
        })
        .catch(() => caches.match('/downloads.js'))
    );
    return;
  }

  if (sameOrigin) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        return fetch(req).then(r => {
          if (r && r.ok) {
            const cl = r.clone();
            caches.open(C).then(c => c.put(req, cl).catch(() => {}));
          }
          return r;
        });
      })
    );
    return;
  }

  if (isRuntimeCacheableCrossOrigin(u)) {
    e.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(r => {
          if (r && (r.ok || r.type === 'opaque')) {
            const cl = r.clone();
            caches.open(C).then(c => c.put(req, cl).catch(() => {}));
          }
          return r;
        });
      })
    );
  }
});
