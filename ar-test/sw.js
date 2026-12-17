// 북항 돔 AR — 한 번 열어 두면 인터넷 없이도 다시 열리게 (오프라인 캐시)
const CACHE = 'dome-ar-v2';
const T = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
const PRE = [
  './', './index.html', './materials.js?v=21', './interior.js?v=11', './roof.js?v=18', './dome.glb?v=21',
  './tex_roof.jpg?v=1', './tex_lobby.jpg?v=1', './tex_concourse.jpg?v=1', './crowd.jpg?v=8',
  './poster1.jpg', './poster2.jpg', './poster3.jpg', './view.html', './view_closed.jpg', './view_open.jpg',
  T + 'build/three.module.js', T + 'examples/jsm/controls/OrbitControls.js', T + 'examples/jsm/environments/RoomEnvironment.js',
  T + 'examples/jsm/loaders/GLTFLoader.js', T + 'examples/jsm/libs/meshopt_decoder.module.js', T + 'examples/jsm/utils/BufferGeometryUtils.js',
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
  if (r.mode === 'navigate') {   // 페이지는 인터넷 되면 새것, 안 되면 저장본
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  })));
});
