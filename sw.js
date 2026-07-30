// Service worker — activates only when hosted over HTTPS (GitHub Pages / Netlify)
// Enables "Add to Home Screen" as installable app on Pixel
const CACHE = 'pace-v2-' + Date.now();
const ASSETS = [
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/state.js',
  './js/program.js',
  './js/exercises.js',
  './js/sessions.js',
  './js/progress.js',
  './js/match.js',
  './js/charts.js',
  './js/reminders.js',
  './js/animations.js',
  './js/ui.js',
  './js/main.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      const clone = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
