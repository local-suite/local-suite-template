const CACHE_NAME = 'local-suite-template-__ASSET_HASH__';
const VERSIONED_PREFIX = '/assets/__ASSET_HASH__/';
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/assets/__ASSET_HASH__/styles.css',
  '/assets/__ASSET_HASH__/theme-init.js',
  '/assets/__ASSET_HASH__/app.js',
  '/assets/__ASSET_HASH__/dom.js',
  '/assets/__ASSET_HASH__/palette.js',
  '/assets/__ASSET_HASH__/registry.js',
  '/assets/__ASSET_HASH__/lucide-icons.js',
  '/assets/__ASSET_HASH__/fonts/newsreader-latin-opsz-normal.woff2',
  '/assets/__ASSET_HASH__/fonts/dm-sans-latin-opsz-normal.woff2',
  '/assets/__ASSET_HASH__/fonts/jetbrains-mono-latin-wght-normal.woff2',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('local-suite-template-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (url.pathname.startsWith(VERSIONED_PREFIX)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('/')));
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
