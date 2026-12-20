const CACHE_NAME = 'ash-and-crown-cache-v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon.svg',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/hero-banner.jpg',
  './assets/scene-war.jpg',
  './assets/scene-court.jpg',
  './assets/scene-estates.jpg',
  './css/styles.css',
  './js/i18n.js',
  './js/audio.js',
  './js/careers.js',
  './js/nobility.js',
  './js/estates.js',
  './js/governance.js',
  './js/chronicle.js',
  './js/world.js',
  './js/state.js',
  './js/events.js',
  './js/actions.js',
  './js/ui.js',
  './js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
