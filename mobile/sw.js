const cacheName = 'cvd-research-v4';
const assets = [
  './index.html', './config.js', './tailwind.js', './app.webmanifest',
  './192.png', './512.png', './180.png', './0.jpg', './1.jpg',
  './install.js', './assessment.html', './assessment.css', './assessment.js', './assessment-core.js'
];
const precached = new Set(assets.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('cvd-research-') && key !== cacheName).map(key => caches.delete(key))
  )));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  const path = new URL(url.pathname, url.origin).href;
  const key = path === self.registration.scope ? new URL('./index.html', path).href : path;
  if (!precached.has(key)) return;
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) || Response.error();
  }));
});
