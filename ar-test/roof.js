// 움직이는 지붕 두 장 (좌우로 갈라지며 열림). Blender 고정 지붕과 같은 식을 씀. 좌표 m, 앞쪽 +z.
export function buildRoof(THREE, roofMat, steelMat, P = {}) {
  const A = P.A ?? 125, B = P.B ?? 108, RIM = P.RIM ?? .915, WALL = P.WALL ?? 48, RISE = P.RISE ?? 46;
  const RA = A * RIM, RB = B * RIM, OX = (P.OX ?? .40) * RA, OZ = (P.OZ ?? .55) * RB, OP = P.OP ?? 4;
  const LIP = 3, LIFT = 1.8, SKIRT = 2.2, TRAVEL = OX + 5;
  const roofY = (x, z) => WALL + RISE * Math.sqrt(Math.max(0, 1 - (x / RA) ** 2 - (z / RB) ** 2));
  const EX = OX + LIP, EZ = OZ + LIP;
  const xe = z => EX * Math.pow(Math.max(0, 1 - (z / EZ) ** 2), 1 / OP);
  const NZ = 56, NX = 34;
  const group = new THREE.Group(); group.name = 'roof_moving';
  const panels = [];
  for (const s of [-1, 1]) {
    // 격자 + 가장자리 치마(두께)용 한 줄씩 더
    const base = [], drop = [];
    for (let i = -1; i <= NZ + 1; i++) {
      const ii = Math.min(Math.max(i, 0), NZ);
      const z = -EZ + 2 * EZ * ii / NZ;
      for (let j = -1; j <= NX + 1; j++) {
        const jj = Math.min(Math.max(j, 0), NX);
        const x0 = -1 + (xe(z) + 1) * jj / NX;
        base.push([x0, z]);
        drop.push(i < 0 || i > NZ || j < 0 || j > NX ? SKIRT : 0);
      }
    }
    const W = NX + 3, H = NZ + 3;
    const pos = new Float32Array(base.length * 3), uv = new Float32Array(base.length * 2), idx = [];
    base.forEach(([x0, z], k) => { uv[2 * k] = s * x0 / 7; uv[2 * k + 1] = z / 7; });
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
  let target = 0, from = 0, t0 = 0, dur = 6000;
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  return {
    group,
    get open() { return target === 1; },
    toggle(now) { from = f; target = target ? 0 : 1; t0 = now; },
    tick(now) {
      if (f === target) return false;
      const k = Math.min(1, (now - t0) / dur);
      f = from + (target - from) * ease(k);
      if (k >= 1) f = target;
      update(); return true;
    },
  };
}
