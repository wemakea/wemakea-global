// 북항 돔 AR — 한 번 열어 두면 인터넷 없이도 다시 열리게 (오프라인 캐시)
const CACHE = 'dome-ar-v17';
const PRE = [
  './', './index.html', './manifest.json', './icon192.png', './icon512.png', './kv.jpg',
  './materials.js?v=31', './interior.js?v=11', './roof.js?v=19', './dome.glb?v=24',
  './tex_roof.jpg?v=1', './tex_lobby.jpg?v=1', './tex_concourse.jpg?v=1', './crowd.jpg?v=8',
  './poster1.jpg', './poster2.jpg', './poster3.jpg', './view.html', './view_closed.jpg', './view_open.jpg',
  './lib/three.module.min.js', './lib/jsm/controls/OrbitControls.js', './lib/jsm/environments/RoomEnvironment.js',
  './lib/jsm/loaders/GLTFLoader.js', './lib/jsm/libs/meshopt_decoder.module.js', './lib/jsm/utils/BufferGeometryUtils.js', './lib/jsm/webxr/XREstimatedLight.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {   // 페이지는 인터넷 되면 새것, 안 되면 저장본 (페이지별로 따로 저장)
    const key = new URL(r.url); key.search = '';
    const k = key.pathname.endsWith('/') ? key.href + 'index.html' : key.href;
    e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(k, cp)); return res; })
      .catch(() => caches.match(k).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  })));
});
