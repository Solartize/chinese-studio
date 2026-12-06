const CACHE_NAME = 'hanzi-studio-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './icon.svg',
  './data/vocab.json',
  './data/grammar.json',
  './js/storage.js',
  './js/ai.js',
  './js/vocab.js',
  './js/quiz.js',
  './js/handwriting.js',
  './js/grammar.js',
  './js/main.js'
];

const CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'unpkg.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    if (CDN_HOSTS.has(url.hostname)) {
      // Stale-While-Revalidate for critical CDN assets (Tailwind, Lucide, HanziWriter, Google Fonts)
      event.respondWith(
        caches.open(CACHE_NAME).then((cache) =>
          cache.match(req).then((cached) => {
            const networkFetch = fetch(req)
              .then((res) => {
                if (res && (res.status === 200 || res.type === 'opaque')) {
                  cache.put(req, res.clone());
                }
                return res;
              })
              .catch(() => cached);
            return cached || networkFetch;
          })
        )
      );
      return;
    }
    return;
  }

  // Network-first for same-origin app files so updates arrive promptly, with offline cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html', { ignoreSearch: true })))
  );
});
