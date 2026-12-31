const CACHE_NAME = 'vidora-shell-v23';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192-v21.png', './icons/icon-512-v21.png', './icons/logo-v21.png', 'https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.url === 'https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js') { event.respondWith(caches.match(req.url).then(c => c || fetch(req))); return; }

  // Never cache YouTube API/player requests or requests containing API credentials.
  if (url.origin !== self.location.origin || req.method !== 'GET') return;
  if (url.pathname.startsWith('/api/')) return;

  // App shell: use cached copy offline, update from network when available.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.webmanifest')) {
    event.respondWith(
      fetch(req).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return response;
      }).catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
      }
      return response;
    }))
  );
});
