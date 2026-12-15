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
    x.fillStyle = '#ccd3db'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(60,72,90,.5)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke();
  });
  const crowdTex = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#2a2230'; x.fillRect(0, 0, w, h);
    const cs = ['#e9b9c8', '#c98aa8', '#efe2e8', '#9d7cbc', '#6e5f86', '#f6dcc0', '#3c3346'];
    for (let i = 0; i < 26000; i++) { x.fillStyle = cs[i % 7]; x.globalAlpha = .5 + (i % 5) / 10; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    x.globalAlpha = 1;
  }, 4, 6);
  const M = {
    plaza: new THREE.MeshStandardMaterial({ color: 0x9c998f, roughness: .95 }),
    roofin: new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: .8, side: THREE.DoubleSide }),
    white: new THREE.MeshStandardMaterial({ color: 0xf2f4f6, metalness: .3, roughness: .35 }),
    lobby: new THREE.MeshStandardMaterial({ map: lobTex, emissive: 0xffffff, emissiveMap: lobTex, emissiveIntensity: .22, roughness: .25, metalness: .2, side: THREE.DoubleSide }),
    bandglass: new THREE.MeshStandardMaterial({ color: 0x6e7f93, metalness: .6, roughness: .25, side: THREE.DoubleSide }),
    lattice: new THREE.MeshStandardMaterial({ color: 0xf4f6f8, metalness: .3, roughness: .35, emissive: 0x444a50 }),
    roof: new THREE.MeshStandardMaterial({ map: roofTex, color: 0xc4d0dc, metalness: .55, roughness: .36, side: THREE.DoubleSide }),
    archglass: new THREE.MeshStandardMaterial({ color: 0x5c6f86, metalness: .5, roughness: .1, transparent: true, opacity: .55, side: THREE.DoubleSide }),
    crowd: new THREE.MeshLambertMaterial({ map: crowdTex, emissive: 0x2a1c34, side: THREE.DoubleSide }),
    poster: new THREE.MeshBasicMaterial({ map: posterTex, side: THREE.DoubleSide }),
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
