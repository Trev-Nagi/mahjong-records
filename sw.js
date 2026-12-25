/* Keeps a full copy of the app on the phone so it opens offline. VERSION is filled in by build.sh.
   A new version downloads in the background and takes over the next time the app is opened. */
const VERSION = 'mahjong-0832b9fb2d', FILES = ["./", "app.js", "engine.js", "fonts.css", "fonts/figtree.woff2", "fonts/montserrat.woff2", "fonts/tiles.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "solo.js", "style.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mahjong-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
