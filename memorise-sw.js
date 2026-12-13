// Offline support for the Step Memory Trainer only (registered by memorise.js with scope './memorise', so it controls
// memorise.html and nothing else; the 3D app's pages and files are never touched).
// Network first: with signal you always get the current page, data and pictures (and the copy here is refreshed);
// without signal the last copy is used. Picture paths carry ?v=<build>; one copy per file is kept (query ignored).
const CACHE = 'bbdc-memorise-v1'; // memorise.js uses the same name for "Save all pictures"
const CORE = ['./memorise.html', './memorise.css', './memorise.js', './memorise-data.js'];
const MINE = /\/memorise(?:\.html|\.css|\.js|-data\.js|\/[^?#]+\.jpg)$/;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(CORE.map((u) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? c.put(u, r) : null)).catch(() => null))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.indexOf('bbdc-memorise-') === 0 && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !MINE.test(url.pathname)) return;
  const key = url.origin + url.pathname;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
      return res;
    }).catch(() => caches.open(CACHE).then((c) => c.match(key)).then((hit) => hit || Response.error()))
  );
});
