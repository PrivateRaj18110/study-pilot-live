// Study Pilot PWA Service Worker (works on both root domains and GitHub Pages subpaths)
// - Network-First for HTML/navigation so new deployments always serve fresh bundles
// - Cache-First for content-hashed assets/*
// - Background Sync: on 'study-pilot-sync', asks open pages to flush the IndexedDB queue
const CACHE_NAME = 'study-pilot-v7';
const SCOPE_URL = self.registration.scope;
const INDEX_URL = new URL('index.html', SCOPE_URL).href;
const ASSETS_TO_CACHE = [
  SCOPE_URL,
  INDEX_URL,
  new URL('manifest.json', SCOPE_URL).href,
  new URL('icon.svg', SCOPE_URL).href,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-First for HTML navigations so users never get stale index.html
  if (event.request.mode === 'navigate' || url.href === SCOPE_URL || url.href === INDEX_URL) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(INDEX_URL, copy));
          }
          return networkResponse;
        })
        .catch(() => caches.match(INDEX_URL))
    );
    return;
  }

  // Cache-First for immutable hashed assets
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Network-First fallback to cache for everything else
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});

// Background Sync (Chromium). The queue lives in the page's IndexedDB, so we
// delegate the flush to any open client.
self.addEventListener('sync', (event) => {
  if (event.tag !== 'study-pilot-sync') return;
  event.waitUntil(
    self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clients) => {
      clients.forEach((client) => client.postMessage({ type: 'STUDY_PILOT_SYNC' }));
    })
  );
});
