// 돔 GLB 재질 입히기 (재질 이름 기준). THREE를 받아 쓴다.
export function applyDomeMaterials(THREE, root, posterTex) {
  const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.flipY = false; return t;
  };
  const lobTex = canvasTex(256, 256, (x, w, h) => {
    for (const [y0, y1] of [[0, h * .45], [h * .52, h]]) {
      const gr = x.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, '#2d2a28'); gr.addColorStop(.5, '#8a6c48'); gr.addColorStop(1, '#e9c98f');
      x.fillStyle = gr; x.fillRect(0, y0, w, y1 - y0);
      x.fillStyle = 'rgba(255,230,180,.5)'; for (let i = 0; i < 4; i++) x.fillRect(i * w / 4 + 14, y1 - (y1 - y0) * .35, w / 4 - 28, (y1 - y0) * .12);
    }
    x.fillStyle = '#c9ced4'; x.fillRect(0, h * .45, w, h * .07);
    x.fillStyle = '#3a3f46'; for (let i = 0; i < 8; i++) x.fillRect(i * w / 8, 0, 4, h);
  });
  const roofTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#d4dbe3'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 0, w / 2, h / 2); x.fillRect(w / 2, h / 2, w / 2, h / 2);
    x.strokeStyle = 'rgba(70,82,98,.55)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h);
    x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
  });
  const innerTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#3a2c22'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const gr = x.createLinearGradient(0, i * h / 4, 0, (i + 1) * h / 4); gr.addColorStop(0, '#ffe2b0'); gr.addColorStop(.25, '#c8965e'); gr.addColorStop(1, '#4a3626'); x.fillStyle = gr; x.fillRect(4, i * h / 4 + 6, w - 8, h / 4 - 10); }
    x.fillStyle = 'rgba(40,30,30,.7)'; for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.floor(Math.random() * 4) * h / 4 + h / 4 - 22, 4, 14);
  });
  const imgTex = (f, mirror) => {
    const t = new THREE.TextureLoader().load(new URL('./' + f, import.meta.url).href);
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8;
    t.wrapS = mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; return t;
  };
  const roofImg = imgTex('tex_roof.jpg?v=1'), lobImg = imgTex('tex_lobby.jpg?v=1', true), conImg = imgTex('tex_concourse.jpg?v=1', true);
  conImg.repeat.set(1, 4);
  const crowdTex = new THREE.TextureLoader().load(new URL('./crowd.jpg?v=8', import.meta.url).href);
  crowdTex.colorSpace = THREE.SRGBColorSpace; crowdTex.wrapS = crowdTex.wrapT = THREE.MirroredRepeatWrapping; crowdTex.flipY = false;
  crowdTex.repeat.set(1.6, 1.6);
  // 외벽: 은색 마름모 격자 (KV 이미지 기준) — 한 칸 = 둘레 약 6m, 높이 1/8
  const glassTex = canvasTex(256, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3e4a58'); gr.addColorStop(1, '#2b3440');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(150,175,200,.18)'; x.beginPath(); x.moveTo(w / 2, h * .2); x.lineTo(w * .8, h / 2); x.lineTo(w / 2, h * .8); x.lineTo(w * .2, h / 2); x.closePath(); x.fill();
    x.lineCap = 'square';
    for (const [lw, col] of [[30, '#8d969f'], [22, '#dfe4e9'], [8, '#f7f9fb']]) {
      x.strokeStyle = col; x.lineWidth = lw; x.beginPath();
      for (const [ax, ay, bx, by] of [[-w, 0, w, 2 * h], [0, 0, w, h], [0, -h, 2 * w, h], [w, 0, 0, h], [2 * w, 0, 0, 2 * h], [w, -h, -w, h]]) { x.moveTo(ax, ay); x.lineTo(bx, by); }
      x.stroke();
    }
  }, 1, 8);
  // 지붕: 매끈한 흰 금속판 + 가는 줄눈 (한 칸 12m = 3m x 6m 판 8장)
  const roofPanel = canvasTex(512, 512, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f1f3f6'); gr.addColorStop(1, '#e2e7ec');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '160,170,185'},${(Math.random() * .08).toFixed(3)})`; x.fillRect(i * w / 4, j * h / 2, w / 4, h / 2); }
    x.strokeStyle = 'rgba(105,116,130,.55)'; x.lineWidth = 2.5; x.beginPath();
    for (let i = 0; i <= 4; i++) { x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); }
    for (let j = 0; j <= 2; j++) { x.moveTo(0, j * h / 2); x.lineTo(w, j * h / 2); }
    x.stroke();
  });
  const M = {
    plaza: new THREE.MeshStandardMaterial({ color: 0x9c998f, roughness: .95 }),
    roofin: new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: .8, side: THREE.DoubleSide }),
    white: new THREE.MeshStandardMaterial({ color: 0xf2f4f6, metalness: .3, roughness: .35 }),
    lobby: new THREE.MeshStandardMaterial({ map: lobImg, emissive: 0xffffff, emissiveMap: lobImg, emissiveIntensity: .55, roughness: .3, metalness: .1, side: THREE.DoubleSide }),
    bandglass: new THREE.MeshStandardMaterial({ color: 0x6e7f93, metalness: .6, roughness: .25, side: THREE.DoubleSide }),
    lattice: new THREE.MeshStandardMaterial({ color: 0xf4f6f8, metalness: .3, roughness: .35, emissive: 0x444a50 }),
    roof: new THREE.MeshStandardMaterial({ map: roofPanel, color: 0xffffff, metalness: .45, roughness: .3, side: THREE.DoubleSide }),
    archglass: new THREE.MeshStandardMaterial({ color: 0x5c6f86, metalness: .5, roughness: .1, transparent: true, opacity: .55, side: THREE.DoubleSide }),
    crowd: new THREE.MeshBasicMaterial({ map: crowdTex, color: 0xa8a2a8, side: THREE.DoubleSide }),
    floor: new THREE.MeshBasicMaterial({ map: crowdTex, color: 0xa8a2a8 }),
    poster: new THREE.MeshBasicMaterial({ map: posterTex, side: THREE.DoubleSide }),
    glass: new THREE.MeshStandardMaterial({ map: glassTex, color: 0xffffff, metalness: .7, roughness: .3, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ color: 0xe8ecf0, metalness: .85, roughness: .22, emissive: 0x2e3238 }),
    canopy: new THREE.MeshStandardMaterial({ color: 0xeef1f4, metalness: .3, roughness: .4, side: THREE.DoubleSide }),
    slab: new THREE.MeshStandardMaterial({ color: 0xe9dcc6, emissive: 0xffbf73, emissiveIntensity: .45, roughness: .6 }),
    innerwall: new THREE.MeshStandardMaterial({ map: conImg, emissive: 0xffffff, emissiveMap: conImg, emissiveIntensity: .45, roughness: .7 }),
    truss: new THREE.MeshStandardMaterial({ color: 0x2a2f37, metalness: .6, roughness: .5 }),
    ledsoft: new THREE.MeshBasicMaterial({ color: 0xffe6bf, toneMapped: false, side: THREE.DoubleSide }),
    ledstrip: new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false }),
    skylight: new THREE.MeshStandardMaterial({ color: 0x3d5873, metalness: .9, roughness: .08 }),
    portal: new THREE.MeshStandardMaterial({ color: 0xffe2b5, emissive: 0xffc98a, emissiveIntensity: .8, roughness: .2, side: THREE.DoubleSide }),
    stone: new THREE.MeshStandardMaterial({ color: 0xcfcac2, roughness: .9 }),
    tree: new THREE.MeshStandardMaterial({ color: 0x5c9440, roughness: .9, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x6b5440 }),
  };
  root.traverse(o => {
    if (!o.isMesh) return;
    const fix = m => M[m.name] || m;
    o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
  });
  return M;
}
