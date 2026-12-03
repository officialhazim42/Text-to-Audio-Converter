/* VoiceCraftX — Safe Static-Shell Service Worker */
const CACHE_NAME = 'voicecraftx-static-v4';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.webmanifest',
  './favicon.svg',
  './favicon.ico',
  './apple-touch-icon.png',
  './assets/logo.png',
  './assets/logo-compact.svg',
  './assets/voicecraftx-social-preview.png',
  './assets/og-image.png',
  './assets/hazim-bashir-dev.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './pages/about.html',
  './pages/privacy-policy.html',
  './pages/terms-of-service.html',
  './pages/disclaimer.html',
  './pages/acceptable-use.html',
  './pages/accessibility.html',
  './pages/contact.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only cache same-origin static shell requests; never intercept third-party CDN or user-data streams
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML documents to avoid serving stale pages after updates
  if (request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname === '/') {
    event.respondWith(
      fetch(request)
        .then((networkResp) => {
          if (networkResp && networkResp.ok) {
            const copy = networkResp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResp;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Stale-while-revalidate for static CSS, JS, icons, and images
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((networkResp) => {
          if (networkResp && networkResp.ok) {
            const copy = networkResp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResp;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
