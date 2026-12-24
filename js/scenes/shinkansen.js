import { T, M, Paper, paper, mtx, cedar, roof, terrain, kasumi, flock, curve, noise, fbm, C, lerp, smooth, clamp, rng } from '../kit.js';

// Kyoto to Tokyo with the mountain on the left.
function train() {
  const p = new Paper(), G = new Paper(), white = C('#fcfdfd'), blue = C('#1557c0'), glass = C('#1b2740'), grey = C('#c9d2dc');
  // cross-sections along x: [x, half width, floor, top]
  const S = [[0, 0.32, 0.75, 1.25], [0.6, 0.75, 0.55, 1.65], [1.8, 1.12, 0.45, 2.05], [3.4, 1.36, 0.42, 2.45], [5, 1.5, 0.42, 3], [6.4, 1.58, 0.42, 3.5], [8, 1.62, 0.42, 3.72], [24.6, 1.62, 0.42, 3.72]];
  const ring = ([x, w, b, h]) => { const o = [], N = 20; for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, c = Math.cos(a), s = Math.sin(a), e = 0.55; o.push([x, (b + h) / 2 + Math.sign(s) * Math.pow(Math.abs(s), e) * (h - b) / 2, Math.sign(c) * Math.pow(Math.abs(c), e) * w]); } return o; };
  const loft = (sec, tone) => { const P = []; for (let k = 0; k < sec.length - 1; k++) { const A = ring(sec[k]), B = ring(sec[k + 1]), n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; P.push(...A[i], ...B[i], ...B[j], ...A[i], ...B[j], ...A[j]); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return [g, tone]; };
  const tone = (x, y, z) => (y < 0.72 ? grey : white);
  p.add(...loft(S, tone));
  const cars = 7; for (let c = 1; c < cars; c++) { const x = c * 25; p.add(...loft([[x, 1.62, 0.42, 3.72], [x + 24.6, 1.62, 0.42, 3.72]], tone)); p.box(x - 0.2, 0.55, 0, 0.6, 3, 2.95, '#3a4458'); }
  for (let c = 0; c < cars; c++) { const x0 = c * 25 + (c ? 0.5 : 6), x1 = c * 25 + 24.4; for (const s of [-1, 1]) { p.box((x0 + x1) / 2, 1.12, s * 1.6, x1 - x0, 0.32, 0.1, '#1557c0'); p.box((x0 + x1) / 2, 0.95, s * 1.6, x1 - x0, 0.08, 0.1, '#1557c0'); for (let i = 0; i < 9; i++) G.box(c * 25 + 9 + i * 1.62, 1.95, s * 1.6, 1.05, 0.72, 0.1, '#22355c'); p.box(c * 25 + 23.2, 0.75, s * 1.6, 0.9, 2.1, 0.12, '#e4e9ee'); } p.box(c * 25 + 13, 0, 0, 18, 0.5, 2.3, '#5a6478'); }
  p.add(new T.SphereGeometry(1, 12, 8), '#1b2740', mtx(5.2, 2.72, 0, 0, 1.35, 0.55, 0.98, 0, 0.42)); for (const s of [-1, 1]) { p.add(new T.BoxGeometry(2.6, 0.12, 0.1), '#1557c0', mtx(4.4, 1.15, s * 1.45, 0, 1)); G.add(new T.SphereGeometry(0.24, 10, 6), '#fff6d8', mtx(1.9, 1.62, s * 0.82, 0, 1.4, 0.7, 1)); }
  const g = new T.Group(); g.add(p.mesh(), G.mesh(M.glow, false)); return g;
}
export default {
  env: [[0, { top: '#1f78d1', mid: '#8fc9ee', hor: '#fde9dd', band: '#0f4fa3', fog: [120, 520], mist: [0, 34, 0.5, 420], sun: '#fff3dd', sunI: 3.1, dir: [0.45, 0.7, 0.65], sky: '#d8edf9', ground: '#b7b39b', hemi: 1.8, lit: 0, snow: 0 }]],
  cam: [[0, [-46, 24, 46], [10, 12, -60]], [0.4, [-22, 7, 21], [16, 13, -60]], [0.7, [4, 5.8, 13.5], [40, 15, -60]], [1, [44, 12, 34], [4, 22, -120]]],
  build() {
    const g = new T.Group(), R = rng(41), k = new T.Color();
    // Fuji, as a turned paper cone with a torn snow cap
    const prof = []; for (let i = 0; i <= 26; i++) { const u = i / 26; const q = Math.pow(u, 1.4); prof.unshift(new T.Vector2(11 + q * 205, 98 * Math.pow(1 - q, 1.75) - 2)); }
    const cone = new T.LatheGeometry([...prof, new T.Vector2(6, 94), new T.Vector2(0, 90)], 84), pa = cone.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), gully = (noise(Math.cos(a) * 6 + 9, Math.sin(a) * 6 + 9) - 0.5) * r * 0.09; pa.setXYZ(i, x * (1 + gully / (r + 1)), y + (noise(x * 0.09, z * 0.09) - 0.5) * 2.6, z * (1 + gully / (r + 1))); }
    const ink = C('#3f67a8'), low = C('#7fa0c8'), sn = C('#ffffff'), sh = C('#c4d8f0'); g.add(paper((p) => p.add(cone, (x, y, z, nx, ny, nz) => { const a = Math.atan2(z + 270, x - 30), line = 50 + (noise(a * 7 + 40, 3) - 0.5) * 40 + (noise(a * 22 + 70, 8) - 0.5) * 18; return y > line ? (nx < -0.2 ? sh : sn) : k.copy(low).lerp(ink, smooth(4, 60, y)); }, mtx(30, -6, -270))));
    const h = (x, z) => smooth(-14, -70, z) * (2 + fbm(x * 0.03, z * 0.03, 3) * 12) - 1.2; g.add(terrain(640, 260, 90, 40, h, (x, y, z, nx, ny) => { const row = Math.floor((z + x * 0.12) / 4.2) & 1; return k.set(z > -8 ? '#c9bd8a' : z > -78 ? (row ? '#5f9455' : '#86b56a') : '#7ea27a'); }, 0, -96).mesh());
    // tea rows
    const tea = new Paper(); tea.add(new T.CylinderGeometry(1, 1, 1, 8, 1, false, 0, Math.PI), '#4f8a4b', mtx(0, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2)); const L = []; for (let j = 0; j < 11; j++) for (let i = -14; i < 15; i++) { const x = i * 19 + (j % 2) * 5, z = -17 - j * 4.4; L.push(mtx(x, h(x, z) + 0.1, z, 0, 17, 1.2, 1.15)); } g.add(tea.many(L));
    const town = new Paper(); for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 420, z = -74 - R() * 44, y = h(x, z), w = 4 + R() * 3; town.box(x, y - 1, z, w, 4, 4, ['#fff6e8', '#f0e2c8', '#e2ebf0'][i % 3]); roof(town, x, y + 3, z, w + 1.4, 5.6, 1.7, { ridge: w * 0.7, lift: 0.1, colour: ['#4b6791', '#b2503f', '#59647a'][i % 3], under: '#8a7a66' }); } g.add(town.mesh());
    const tree = new Paper(); cedar(tree, { snow: 0, green: '#3f7a5b', dark: '#32654a' }); g.add(tree.many(Array.from({ length: 130 }, () => { const x = (R() - 0.5) * 460, z = -96 - R() * 60; return mtx(x, h(x, z) - 0.3, z, R() * 6, 1.2 + R() * 1.4); })));
    // viaduct
    g.add(paper((p) => { p.box(0, 1.1, 0, 640, 1.1, 9, '#e6e8ea'); p.box(0, 2.2, 4.4, 640, 1, 0.35, '#f7f7f5'); p.box(0, 2.2, -4.4, 640, 0.7, 0.35, '#f7f7f5'); for (let i = -26; i < 27; i++) p.box(i * 12, -3, 0, 2, 4.2, 6, '#cfd4d8'); for (const z of [-2.8, -1.4, 1.4, 2.8]) p.box(0, 2.2, z, 640, 0.14, 0.14, '#6d7788'); }));
    const pole = new Paper(); pole.box(0, 2.2, -4.7, 0.3, 7.4, 0.3, '#8fa0b4'); pole.box(0, 9.2, -2.2, 0.2, 0.2, 5.2, '#8fa0b4'); const poles = pole.many(Array.from({ length: 26 }, () => mtx())); g.add(poles);
    g.add(paper((p) => { for (const z of [-2.1, 2.1]) p.box(0, 8.4, z, 640, 0.06, 0.06, '#5a6a80'); kasumi(p, -40, 40, -200, 120, '#ffffff', 5, 2); kasumi(p, 110, 58, -210, 110, '#ffe9df', 8, 2); kasumi(p, 40, 22, -170, 150, '#ffffff', 13, 2); }));
    g.add(paper((p) => p.word('新幹線', 15, 2.6, ['#1557c0', '#0d3a86'], mtx(-66, 9, -92, 0.3))));
    const tr = train(); tr.rotation.y = Math.PI; tr.scale.setScalar(1.05); g.add(tr); const birds = flock(1.6); g.add(birds); const path = curve([[-70, 16, -30], [-10, 24, -44], [40, 30, -40], [110, 42, -60]]);
    return { group: g, update(t, time) {
      tr.position.set(lerp(-30, 78, smooth(-0.1, 1.05, t)) + Math.sin(time * 1.4) * 0.05, 2.25 + Math.sin(time * 11) * 0.008, 1.9);
      const run = (time * 26) % 24; for (let i = 0; i < 26; i++) poles.setMatrixAt(i, mtx((i - 13) * 24 - run, 0, 0)); poles.instanceMatrix.needsUpdate = true;
      birds.fly(path, clamp(0.1 + t * 0.8), time, 1.5);
    } };
  },
};
