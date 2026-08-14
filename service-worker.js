/**
 * Service Worker para funcionamiento offline PWA
 */
const CACHE_NAME = 'oi-cache-v1';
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
  './js/exercises.js',
  './js/rules.js',
  './js/gamification.js',
  './js/analytics.js',
  './js/accessibility.js',
  './js/utils.js',
  './data/rules.js',
  './data/words.js',
  './data/readings.js',
  './data/achievements.js',
  './data/challenges.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
