// 움직이는 지붕 두 장 (좌우로 갈라지며 열림). Blender 고정 지붕과 같은 식을 씀. 좌표 m, 앞쪽 +z.
export function buildRoof(THREE, roofMat, steelMat, P = {}) {
  {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#e9eef4'); gr.addColorStop(.5, '#cfd8e2'); gr.addColorStop(1, '#e9eef4');
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(80,95,115,.45)'; x.lineWidth = 3;
    for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(0, k * 64); x.lineTo(256, k * 64); x.stroke(); }
    x.lineWidth = 2; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 256); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    roofMat = new THREE.MeshStandardMaterial({ map: t, metalness: .7, roughness: .22, side: THREE.DoubleSide });
  }
  const A = P.A ?? 125, B = P.B ?? 108, RIM = P.RIM ?? .915, WALL = P.WALL ?? 48, RISE = P.RISE ?? 46;
  const RA = A * RIM, RB = B * RIM, OX = (P.OX ?? .5) * RA, OZ = (P.OZ ?? 1.06) * RB, OP = P.OP ?? 6;
  const LIP = 4, LIFT = 3.5, SKIRT = 3.6, TRAVEL = .42 * RA;
  const roofY = (x, z) => { const q = 1 - (x / RA) ** 2 - (z / RB) ** 2; return q >= 0 ? WALL + RISE * Math.sqrt(q) : Math.max(WALL - 18, WALL - RISE * .9 * Math.sqrt(-q)); };
  const EX = OX + LIP, EZ = OZ + LIP;
  const Xr = z => RA * Math.sqrt(Math.max(0, 1 - (z / RB) ** 2));
  const xe = z => Math.min(EX * Math.pow(Math.max(0, 1 - (z / EZ) ** 2), 1 / OP), Xr(z) + LIP);
  const NZ = 72, NX = 40;
  const group = new THREE.Group(); group.name = 'roof_moving';
  const panels = [];
  for (const s of [-1, 1]) {
    // 격자 + 가장자리 치마(두께)용 한 줄씩 더
    const base = [], drop = [];
    for (let i = -1; i <= NZ + 1; i++) {
      const ii = Math.min(Math.max(i, 0), NZ);
      const z = (-RB + 2 * RB * ii / NZ) * .998;
      for (let j = -1; j <= NX + 1; j++) {
        const jj = Math.min(Math.max(j, 0), NX);
        const x0 = -1 + (xe(z) + 1) * jj / NX;
        base.push([x0, z]);
        drop.push(i < 0 || i > NZ || j < 0 || j > NX ? SKIRT : 0);
      }
    }
    const W = NX + 3, H = NZ + 3;
    const pos = new Float32Array(base.length * 3), uv = new Float32Array(base.length * 2), idx = [];
    base.forEach(([x0, z], k) => { uv[2 * k] = s * x0 / 9; uv[2 * k + 1] = z / 9; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const top = [], skirt = [];
    for (let i = 0; i < H - 1; i++) for (let j = 0; j < W - 1; j++) {
      const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
      const edge = i === 0 || j === 0 || i === H - 2 || j === W - 2;
      (edge ? skirt : top).push(...(s > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
    geo.setIndex([...top, ...skirt]);
    geo.addGroup(0, top.length, 0); geo.addGroup(top.length, skirt.length, 1);
    const mesh = new THREE.Mesh(geo, [roofMat, steelMat]);
    mesh.frustumCulled = false;
    group.add(mesh);
    panels.push({ s, base, drop, geo });
  }
  // 두 장이 맞닿는 가운데 이음 보 (닫혔을 때만 보이게 각 장 끝에 달림)
  let f = 0;
  const update = () => {
    for (const { s, base, drop, geo } of panels) {
      const p = geo.attributes.position.array;
      base.forEach(([x0, z], k) => {
        const x = s * (x0 + f * TRAVEL);
        p[3 * k] = x; p[3 * k + 1] = roofY(x, z) + LIFT - drop[k]; p[3 * k + 2] = z;
      });
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals(); geo.computeBoundingSphere();
    }
  };
  update();
  const OPEN_MS = 5000, HOLD_MS = 3000, CYCLE = 2 * (OPEN_MS + HOLD_MS);
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  let auto = true, start = null, frozenAt = 0;
  const cycleF = ph => ph < OPEN_MS ? ease(ph / OPEN_MS) : ph < OPEN_MS + HOLD_MS ? 1
    : ph < 2 * OPEN_MS + HOLD_MS ? 1 - ease((ph - OPEN_MS - HOLD_MS) / OPEN_MS) : 0;
  return {
    group,
    get auto() { return auto; },
    toggleAuto(now) {
      if (auto) { auto = false; frozenAt = (now - start) % CYCLE; }
      else { auto = true; start = now - frozenAt; }
    },
    tick(now) {
      if (start === null) start = now;
      if (!auto) return false;
      const nf = cycleF((now - start) % CYCLE);
      if (Math.abs(nf - f) < 1e-4) return false;
      f = nf; update(); return true;
    },
  };
}
