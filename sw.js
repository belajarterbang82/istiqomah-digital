const CACHE_NAME = 'istiqomah-v2.0';
const STATIC_ASSETS = ['/', '/index.html', '/css/style.css', '/js/data.js', '/js/app.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('api.aladhan.com') || e.request.url.includes('api.fonnte.com') || e.request.url.includes('firestore')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const cl = r.clone();
      caches.open(CACHE_NAME).then(c => c.put(e.request, cl));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
