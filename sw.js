// Service worker v4 — network-first (updates show immediately), cache fallback when offline
const CACHE = 'pace-v4';
const ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/state.js', './js/program.js', './js/faults.js', './js/backcare.js', './js/exercises.js',
  './js/sessions.js', './js/progress.js', './js/match.js', './js/charts.js', './js/reminders.js',
  './js/animations.js', './js/ui.js', './js/main.js',
  './assets/icon-192.png', './assets/icon-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
