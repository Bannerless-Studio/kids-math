const CACHE = 'kids-math-v1';
const ASSETS = [
  './',
  './index.html',
  './sw.js'
];
for (let i = 0; i <= 20; i++) {
  ASSETS.push(`./audio/en_n${i}.mp3`, `./audio/bn_n${i}.mp3`);
}
for (const k of ['howmany','bigger','smaller','plus','minus','equals','missing','praise1','praise2','praise3','try']) {
  ASSETS.push(`./audio/en_${k}.mp3`, `./audio/bn_${k}.mp3`);
}

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res && res.ok && e.request.url.startsWith(self.location.origin)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
