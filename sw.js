const CACHE_VERSION = 'v22';
const CACHE_NAME = `hanzi-studio-static-${CACHE_VERSION}`;
const DATA_CACHE_NAME = `hanzi-studio-data-${CACHE_VERSION}`;
const ACTIVE_CACHES = new Set([CACHE_NAME, DATA_CACHE_NAME]);

const CORE_ASSETS = [
  './',
  './index.html',
  './tailwind.min.css',
  './style.css',
  './manifest.json',
  './icon.svg',
  './js/storage.js',
  './js/ai.js',
  './js/vocab.js',
  './js/quiz.js',
  './js/handwriting.js',
  './js/deep-study.js',
  './js/grammar.js',
  './js/modals.js',
  './js/main.js'
];

const DATA_ASSETS = [
  './data/vocab.json',
  './data/grammar.json'
];

const CDN_HOSTS = new Set([
  'unpkg.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)),
      caches.open(DATA_CACHE_NAME).then((cache) => cache.addAll(DATA_ASSETS))
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !ACTIVE_CACHES.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 1. Third-party CDN assets: Stale-While-Revalidate
  if (url.origin !== self.location.origin) {
    if (CDN_HOSTS.has(url.hostname)) {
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
    }
    return;
  }

  // Never cache backend API calls even on same-origin
  if (url.pathname.startsWith('/api/')) return;

  // 2. Data JSON files (/data/vocab.json, /data/grammar.json): Strict Network-First (bypass HTTP cache) with offline Cache fallback
  if (url.pathname.includes('/data/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(DATA_CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.open(DATA_CACHE_NAME).then((cache) => cache.match(req, { ignoreSearch: true })))
    );
    return;
  }

  // 3. Static app files (HTML, CSS, JS, manifest, icons): Stale-While-Revalidate for fast loads + background cache update
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached || cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? cache.match('./index.html', { ignoreSearch: true }) : undefined));
        // HTML navigation prefers fresh network; CSS/JS/icons serve cached immediately and revalidate
        if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname === '/') {
          return networkFetch;
        }
        return cached || networkFetch;
      })
    )
  );
});
