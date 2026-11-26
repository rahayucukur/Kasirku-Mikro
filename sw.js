const CACHE_NAME = 'kasirku-mikro-v3';
const APP_FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './enhancements.js', './payments.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    let response = cached;
    if (!response) {
      response = await fetch(event.request);
      if (response.ok && new URL(event.request.url).origin === self.location.origin) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
    }
    const url = new URL(event.request.url);
    const isAppPage = event.request.mode === 'navigate' || url.pathname.endsWith('/index.html');
    if (isAppPage && response.ok) {
      const html = await response.clone().text();
      let updated = html;
      if (!updated.includes('enhancements.js')) updated = updated.replace(/<\/body>/i, '<script src="./enhancements.js"></script></body>');
      if (!updated.includes('payments.js')) updated = updated.replace(/<\/body>/i, '<script src="./payments.js"></script></body>');
      if (updated !== html) return new Response(updated, { status: response.status, statusText: response.statusText, headers: response.headers });
    }
    return response;
  })().catch(() => caches.match('./index.html')));
});
