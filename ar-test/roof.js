// 움직이는 지붕 두 장. 단단한 판이 앞뒤축(z) 둘레로 회전하며 좌우로 열림 (모양은 안 변함).
// 고정 지붕(Blender)과 같은 회전면: y = YC + sqrt(Rc(z)^2 - x^2), Rc(z)^2 = Xr(z)^2 + DD^2
export function buildRoof(THREE, _unused, steelMat, P = {}) {
  const A = P.A ?? 125, B = P.B ?? 108, RIM = P.RIM ?? .915, WALL = P.WALL ?? 48, RISE = P.RISE ?? 46;
  const RA = A * RIM, RB = B * RIM;
  const DD = (RA ** 2 - RISE ** 2) / (2 * RISE), YC = WALL - DD;
  const TH = (P.THETA ?? 17) * Math.PI / 180, LIP = 4, MARGIN = 1.5, LIFT = 1.0, SKIRT = 1.6;
  const Xr = z => RA * Math.sqrt(Math.max(0, 1 - (z / RB) ** 2));
  const Rc = z => Math.sqrt(Xr(z) ** 2 + DD ** 2);
  const ZE = (P.ZE ?? .72) * RB;
  const PHI = Math.atan2(Xr(ZE), DD) - TH - Math.PI / 180;   // 폭(각도) 일정: 반원통 조각
  let mat;
  if (P.mat) mat = P.mat;
  else if (P.tex) mat = new THREE.MeshStandardMaterial({ map: P.tex, color: 0xdfe6ee, metalness: .82, roughness: .26, side: THREE.DoubleSide });
  else {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#e9eef4'); gr.addColorStop(.5, '#cfd8e2'); gr.addColorStop(1, '#e9eef4');
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(80,95,115,.45)'; x.lineWidth = 3;
    for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(0, k * 64); x.lineTo(256, k * 64); x.stroke(); }
    x.lineWidth = 2; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    mat = new THREE.MeshStandardMaterial({ map: t, metalness: .7, roughness: .22, side: THREE.DoubleSide });
  }
  const group = new THREE.Group(); group.name = 'roof_moving';
  const pivots = [];
  const NZ = 60, NA = 40;
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(0, YC, 0); pivot.userData.roofS = s; group.add(pivot);
    const lift = LIFT + (s > 0 ? .25 : 0);
    const pos = [], uv = [];
    const W = NA + 3, H = NZ + 3;
    for (let i = -1; i <= NZ + 1; i++) {
      const ii = Math.min(Math.max(i, 0), NZ), z = -ZE + 2 * ZE * ii / NZ;
      const R = Rc(z) + lift, p1 = PHI, p0 = -.5 / R;
      for (let j = -1; j <= NA + 1; j++) {
        const jj = Math.min(Math.max(j, 0), NA), ph = p0 + (Math.max(p1, p0) - p0) * jj / NA;
        const r = R - ((i < 0 || i > NZ || j < 0 || j > NA) ? SKIRT : 0);
        pos.push(s * r * Math.sin(ph), r * Math.cos(ph), z);
        uv.push(R * ph / 12, z / 12);
      }
    }
    const top = [], skirt = [];
    for (let i = 0; i < H - 1; i++) for (let j = 0; j < W - 1; j++) {
      const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
      const edge = i === 0 || j === 0 || i === H - 2 || j === W - 2;
      (edge ? skirt : top).push(...(s > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex([...top, ...skirt]); geo.addGroup(0, top.length, 0); geo.addGroup(top.length, skirt.length, 1);
    geo.computeVertexNormals();
    pivot.add(new THREE.Mesh(geo, [mat, steelMat]));
    pivots.push({ s, pivot });
  }
  let f = 0;
  const apply = () => { for (const { s, pivot } of pivots) pivot.rotation.z = -s * TH * f; };
  // AR용 복제본의 지붕도 같이 돌림
  const adopt = root => root.traverse(o => { if (o.userData.roofS && !pivots.some(p => p.pivot === o)) pivots.push({ s: o.userData.roofS, pivot: o }); });
  const OPEN_MS = 5000, HOLD_MS = 3000, CYCLE = 2 * (OPEN_MS + HOLD_MS);
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const cycleF = ph => ph < OPEN_MS ? ease(ph / OPEN_MS) : ph < OPEN_MS + HOLD_MS ? 1
    : ph < 2 * OPEN_MS + HOLD_MS ? 1 - ease((ph - OPEN_MS - HOLD_MS) / OPEN_MS) : 0;
  let auto = true, start = null, frozenAt = 0;
  return {
    group,
    adopt,
    get auto() { return auto; },
    toggleAuto(now) {
      if (auto) { auto = false; frozenAt = (now - start) % CYCLE; } else { auto = true; start = now - frozenAt; }
    },
    tick(now) {
      if (start === null) start = now;
      if (!auto) return false;
      f = cycleF((now - start) % CYCLE); apply(); return true;
    },
  };
}
