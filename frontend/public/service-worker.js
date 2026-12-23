self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('altar-v2').then((cache) =>
      cache.addAll(['./', './index.html', './imgs/altar-logo.svg', './manifest.webmanifest', './offline.html'])
    )
  );
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== 'altar-v2').map((k) => caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.pathname.includes('/api') || url.pathname.includes('/backend/')) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open('altar-v2').then((c) => c.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match('./offline.html')))
  );
});