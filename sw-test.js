const C = 'train-v2';
const PRECACHE = ['./', 'index.html', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(c => c.addAll(PRECACHE).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && (r.ok || r.type === 'opaque')) {
          const cp = r.clone();
          caches.open(C).then(c => c.put(e.request, cp)).catch(() => {});
        }
        return r;
      })
      .catch(() =>
        caches.match(e.request).then(h => {
          if (h) return h;
          if (e.request.mode === 'navigate') return caches.match('./');
          return new Response('', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
