// 塗布現場計算：離線快取。改版時 VERSION 要跟 index.html 的 APPVER 一起改。
const VERSION = 'coatapp-v22';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './lib/html2canvas.min.js', './lib/jspdf.umd.min.js', './lib/pptxgen.bundle.js'];
self.addEventListener('install', e => {
  // cache:'reload' 直接向 GitHub 抓，不用瀏覽器暫存，避免拿到舊檔
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('./index.html'))));
});
