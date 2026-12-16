// 돔 내부 콘서트 연출 (three.js에서 직접 생성). 좌표 m, 앞쪽 +z, 무대는 뒤쪽(-z).
// Blender 모델과 같은 값: A, B, 관람석(TIERS), 앞쪽 높이 비율(FRONTH)
export function buildInterior(THREE, P = {}) {
  const A = P.A ?? 125, B = P.B ?? 104, FRONTH = P.FRONTH ?? .38;
  const TIERS = P.TIERS ?? [[.30, .50, 1.0, 18, 12], [.53, .68, 21, 44, 12], [.71, .85, 47, 76, 12]];
  const g = new THREE.Group(); g.name = 'interior';
  const mats = [];
  // Blender 각도 t (x=cos t, y_b=sin t, +y_b = 뒤) → three (x, z=-y_b)
  const kf = t => FRONTH + (1 - FRONTH) * Math.pow((1 + Math.sin(t)) / 2, .8);
  const P3 = (t, r, z) => new THREE.Vector3(Math.cos(t) * A * r, 1 + (z - 1) * kf(t), -Math.sin(t) * B * r);

  // ---- 관객 (응원봉 점) ----
  const pos = [], col = [];
  const palette = [[1, .45, .75], [1, .6, .85], [.75, .5, 1], [1, .9, .95], [.55, .6, 1], [1, .75, .55]];
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const push = (v) => { pos.push(v.x, v.y + 1.1, v.z); const c = palette[Math.floor(rnd() * palette.length)], k = .55 + rnd() * .45; col.push(c[0] * k, c[1] * k, c[2] * k); };
  const stageZ = P.stageZ ?? -26, stageHalfW = 30;
  for (const [r0, r1, z0, z1, n] of TIERS) {
    for (let k = 0; k < n; k++) {
      const r = r0 + (r1 - r0) * (k + .5) / n, z = z0 + (z1 - z0) * (k + 1) / n;
      const circ = 2 * Math.PI * r * (A + B) / 2, cnt = Math.floor(circ / .95);
      for (let i = 0; i < cnt; i++) {
        const t = (i + rnd() * .3) / cnt * Math.PI * 2;
        if (((i % 40) < 2)) continue;                          // 통로
        const v = P3(t, r, z);
        if (v.z < stageZ + 6 && Math.abs(v.x) < stageHalfW + 6 && z < 22) continue; // 무대 뒤 1층 비움
        push(v);
      }
    }
  }
  // 플로어 관객 (무대 앞, 런웨이 비움)
  const fr = TIERS[0][0];
  for (let x = -A * fr; x <= A * fr; x += .85) for (let z = -B * fr; z <= B * fr; z += .85) {
    if ((x / (A * fr)) ** 2 + (z / (B * fr)) ** 2 > .97) continue;
    if (z < stageZ + 9) continue;
    if (Math.abs(x) < 3.5 && z < stageZ + 40) continue;
    if (rnd() < .12) continue;
    push(new THREE.Vector3(x + (rnd() - .5) * .4, 1, z + (rnd() - .5) * .4));
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  cg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const crowdMat = new THREE.PointsMaterial({ size: 1.6, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const crowd = new THREE.Points(cg, crowdMat); crowd.name = 'crowd_points'; g.add(crowd);

  // ---- 무대 ----
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: .5 });
  const stage = new THREE.Mesh(new THREE.BoxGeometry(56, 3, 14), black); stage.position.set(0, 2.5, stageZ); g.add(stage);
  const topMat = new THREE.MeshBasicMaterial({ color: 0xd9ccff }); mats.push(topMat);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(54, 12), topMat); top.rotation.x = -Math.PI / 2; top.position.set(0, 4.02, stageZ); g.add(top);
  const runway = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 34), black); runway.position.set(0, 2.3, stageZ + 24); g.add(runway);
  const rwTop = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 34), topMat); rwTop.rotation.x = -Math.PI / 2; rwTop.position.set(0, 3.62, stageZ + 24); g.add(rwTop);
  const sub = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 2.7, 32), black); sub.position.set(0, 2.35, stageZ + 43); g.add(sub);
  const subTop = new THREE.Mesh(new THREE.CircleGeometry(5.6, 32), topMat); subTop.rotation.x = -Math.PI / 2; subTop.position.set(0, 3.72, stageZ + 43); g.add(subTop);

  // ---- LED (추상 그래픽, 실존 인물 없음) ----
  const ledCanvas = document.createElement('canvas'); ledCanvas.width = 512; ledCanvas.height = 256;
  const lx = ledCanvas.getContext('2d');
  const ledTex = new THREE.CanvasTexture(ledCanvas); ledTex.colorSpace = THREE.SRGBColorSpace;
  const drawLED = (t) => {
    const w = 512, h = 256, gr = lx.createLinearGradient(0, 0, w, h);
    const a = (Math.sin(t * .6) + 1) / 2;
    gr.addColorStop(0, `hsl(${265 + a * 40},85%,${30 + a * 10}%)`); gr.addColorStop(.5, `hsl(${300 + a * 30},90%,55%)`); gr.addColorStop(1, `hsl(${215 + a * 20},90%,45%)`);
    lx.fillStyle = gr; lx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { lx.fillStyle = `rgba(255,255,255,${.06 + .05 * Math.sin(t * 2 + i)})`; lx.beginPath(); lx.moveTo(w / 2, -10); lx.lineTo(w / 2 + (i - 4) * 90 - 30, h); lx.lineTo(w / 2 + (i - 4) * 90 + 30, h); lx.fill(); }
    lx.fillStyle = 'rgba(15,10,30,.85)';   // 무대 위 공연자 실루엣
    lx.beginPath(); lx.arc(w / 2, h * .38, 22, 0, Math.PI * 2); lx.fill();
    lx.beginPath(); lx.moveTo(w / 2 - 46, h); lx.quadraticCurveTo(w / 2 - 44, h * .52, w / 2, h * .52); lx.quadraticCurveTo(w / 2 + 44, h * .52, w / 2 + 46, h); lx.fill();
    ledTex.needsUpdate = true;
  };
  drawLED(0);
  const ledMat = new THREE.MeshBasicMaterial({ map: ledTex, side: THREE.DoubleSide, toneMapped: false }); mats.push(ledMat);
  const frame = new THREE.MeshStandardMaterial({ color: 0x15151a });
  const addLED = (w, h, x, y, z) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ledMat); s.position.set(x, y, z); g.add(s);
    const f = new THREE.Mesh(new THREE.BoxGeometry(w + 1, h + 1, .6), frame); f.position.set(x, y, z - .4); g.add(f);
  };
  addLED(46, 20, 0, 16, stageZ - 7.5);
  addLED(18, 11, -38, 14, stageZ - 4);
  addLED(18, 11, 38, 14, stageZ - 4);
  const col2 = new THREE.MeshStandardMaterial({ color: 0x1a1a22 });
  for (const x of [-30, 30]) { const c = new THREE.Mesh(new THREE.BoxGeometry(3, 26, 2), col2); c.position.set(x, 13, stageZ - 8); g.add(c); }

  // ---- 조명 트러스 + 빔 ----
  const white = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: .5, roughness: .4 });
  for (const z of [stageZ - 2, stageZ + 6]) { const t = new THREE.Mesh(new THREE.BoxGeometry(60, 1.2, 1.2), white); t.position.set(0, 30, z); g.add(t); }
  for (const x of [-29.5, 29.5]) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 9), white); t.position.set(x, 30, stageZ + 2); g.add(t); }
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xcfc2ff, transparent: true, opacity: .14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const beamMat2 = beamMat.clone(); beamMat2.color.set(0xff8fd0); mats.push(beamMat, beamMat2);
  const beams = new THREE.Group(); g.add(beams);
  for (let i = 0; i < 12; i++) {
    const len = 34, geo = new THREE.ConeGeometry(3.2, len, 18, 1, true); geo.translate(0, -len / 2, 0);
    const b = new THREE.Mesh(geo, i % 2 ? beamMat : beamMat2);
    b.position.set(-27 + i * 4.9, 26.5, stageZ + (i % 2 ? 6 : -2));
    b.rotation.set(.55 + (i % 3) * .12, 0, (i - 5.5) * .07); beams.add(b);
  }
  // 객석 쪽으로 쏘는 큰 빔
  for (let i = 0; i < 6; i++) {
    const len = 58, geo = new THREE.ConeGeometry(5, len, 18, 1, true); geo.translate(0, -len / 2, 0);
    const b = new THREE.Mesh(geo, i % 2 ? beamMat : beamMat2);
    b.position.set(-25 + i * 10, 27, stageZ + 2); b.rotation.set(1.2, 0, (i - 2.5) * .22); beams.add(b);
  }

  // ---- 층마다 띠 조명 ----
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false });
  for (const [r0, r1, z0, z1] of TIERS.slice(1)) {
    const pts = []; for (let i = 0; i <= 160; i++) pts.push(P3(i / 160 * Math.PI * 2, r0 - .012, z0 - 1));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 320, .35, 5, true), ringMat));
  }

  return {
    group: g,
    setScale(s) { crowdMat.size = 1.6 * s; },
    update(time) {
      const t = time / 1000;
      drawLED(t);
      beamMat.opacity = .11 + .05 * (Math.sin(t * 1.7) + 1) / 2;
      beamMat2.opacity = .11 + .05 * (Math.sin(t * 1.3 + 1) + 1) / 2;
      topMat.color.setHSL(.72 + .08 * Math.sin(t * .5), .6, .78);
    },
  };
}
