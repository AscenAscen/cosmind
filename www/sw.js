// Cosmind 오프라인 캐시: 한 번 열면 인터넷 없이도 열려요.
const CACHE = 'cosmind-v10';
const FILES = ['./', 'index.html', 'native.js', 'cloud.js', 'firebase-config.js', 'manifest.webmanifest', 'fonts/space-grotesk-latin-500-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// 새 버전이 있으면 받아 오고, 인터넷이 없으면 저장해 둔 것을 보여 줘요.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // cache:'no-cache' → GitHub 쪽 10분 캐시를 건너뛰고 항상 최신 확인
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
