/**
 * Service Worker para funcionamiento offline PWA
 */
const CACHE_NAME = 'oi-cache-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/main.css',
  './css/components.css',
  './css/responsive.css',
  './css/themes.css',
  './js/app.js',
  './js/config.js',
  './js/state.js',
  './js/storage.js',
  './js/api.js',
  './js/auth.js',
  './js/orthography.js',
  './js/exercises.js',
  './js/rules.js',
  './js/gamification.js',
  './js/analytics.js',
  './js/accessibility.js',
  './js/tests.js',
  './js/utils.js',
  './data/rules.js',
  './data/words.js',
  './data/readings.js',
  './data/achievements.js',
  './data/challenges.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(cached => {
      const network = fetch(e.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy));
        }
        return response;
      });
      return cached || network;
    })
  );
});
