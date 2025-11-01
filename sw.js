
// Basic service worker for caching shell assets and enabling offline access.
// Place this file as /sw.js at the server root.
const CACHE_NAME = 'cfp-shell-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/a_jour_sync.html',
  // Note: add here any critical assets your app needs (CSS, JS, logos).
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('Some assets failed to cache', err);
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // For API requests, try network first then fallback to cache
  if (req.url.includes('/api/')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }
  // For navigation or assets, use cache-first
  event.respondWith(
    caches.match(req).then((resp) => resp || fetch(req).then((fetchResp) => {
      // Optionally cache the fetched asset
      return caches.open(CACHE_NAME).then(cache => {
        try { cache.put(req, fetchResp.clone()); } catch(e) {}
        return fetchResp;
      });
    })).catch(() => {
      // Fallback HTML if you have an offline shell
      return caches.match('/a_jour_sync.html');
    })
  );
});
