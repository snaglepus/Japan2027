import { T, M, Paper, paper, mtx, torii, pagoda, roof, cedar, terrain, curve, kokeshi, FIVE, lantern, kasumi, ribbon, ridge, fbm, noise, C, lerp, smooth, clamp, rng } from '../kit.js';

// Through the thousand gates, over the roofs, into a lantern lane.
const path = curve([[0, 0, 40], [2, 1.2, 28], [7, 3, 14], [6, 5.4, -2], [-2, 7.6, -16], [-6, 9.6, -30]]);
const height = (x, z) => { let d = 1e9, y = 0; for (const p of PTS) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; y = p.y; } } d = Math.sqrt(d); const town = smooth(-34, -52, z); const hill = lerp(y - 0.12, y * 0.6 + 1 + fbm(x * 0.09, z * 0.09, 3) * 5, smooth(2.4, 12, d)); return hill * (1 - town) + smooth(-125, -190, z) * 44 * (0.55 + 0.6 * ridge(x * 0.014 + 2, z * 0.02, 3)); };
const PTS = path.getSpacedPoints(80);
export default {
  env: [[0, { top: '#d8583a', mid: '#f3a45f', hor: '#ffe6b5', band: '#9c2b22', fog: [30, 190], mist: [-2, 14, 0.4, 120], sun: '#ffd9a0', sunI: 3, dir: [-0.7, 0.55, 0.3], sky: '#ffe0bd', ground: '#a86a55', hemi: 1.7, lit: 0.2, snow: 0.12, lamp: [6, 4.2, -62, 0] }],
    [0.45, { top: '#3fa0ad', mid: '#b9dcc9', hor: '#fdf0cf', band: '#1f6f84', fog: [70, 280], mist: [-2, 16, 0.6, 200], sun: '#fff0d2', sunI: 3, dir: [-0.5, 0.75, 0.45], sky: '#e3f1ea', ground: '#c2ad92', hemi: 1.8, lit: 0, snow: 0.35, lamp: [6, 4.2, -62, 0] }],
    [0.68, { top: '#3b7fa6', mid: '#e8b98f', hor: '#ffd99a', band: '#23507d', fog: [70, 260], mist: [-2, 16, 0.55, 200], sun: '#ffbf80', sunI: 2.9, dir: [-0.85, 0.4, 0.35], sky: '#f2d6bd', ground: '#a9806c', hemi: 1.6, lit: 0.5, snow: 0.2, lamp: [6, 4.2, -62, 10] }],
    [1, { top: '#1b2f63', mid: '#6a5b96', hor: '#f0a27c', band: '#101b42', fog: [40, 220], mist: [-2, 14, 0.4, 170], sun: '#c5b4ff', sunI: 1.4, dir: [-0.6, 0.7, 0.4], sky: '#8b7fc0', ground: '#7d5560', hemi: 1.4, lit: 1, snow: 0.35, lamp: [6, 4.2, -62, 60] }]],
  build() {
    const g = new T.Group(), R = rng(19), k = new T.Color();
    g.add(terrain(260, 250, 80, 78, height, (x, y, z, nx, ny) => { const s = noise(x * 0.12, z * 0.12); if (z < -36 && z > -122) return k.set('#d9c7a8'); return k.set(ny < 0.75 ? '#3f6d5a' : s > 0.6 ? '#eef3f0' : '#6f8f63'); }, 0, -80).mesh());
    g.add(ribbon(path, 3, '#cbb79c', { y: 0.06 }).mesh(M.two));
    const gate = new Paper(); torii(gate, { w: 3, h: 3.7 }); const T0 = []; for (let i = 0; i < 62; i++) { const u = 0.1 + (i / 61) * 0.86, a = path.getPointAt(u), d = path.getTangentAt(u); T0.push(mtx(a.x, a.y, a.z, Math.atan2(d.x, d.z), 0.94 + R() * 0.1)); } g.add(gate.many(T0));
    g.add(paper((p) => { torii(p, { x: 0, y: -0.1, z: 40, w: 6.5, h: 7.5 }); }));
    const tree = new Paper(); cedar(tree, { snow: 0.25, green: '#2f6a50', dark: '#23523f' }); const L = []; let n = 0; while (L.length < 190 && n++ < 4000) { const x = (R() - 0.5) * 80, z = 48 - R() * 84; let d = 1e9; for (const q of PTS) d = Math.min(d, (q.x - x) ** 2 + (q.z - z) ** 2); if (d < 13 || (z < -20 && Math.abs(x + 6) < 13) || (z > 30 && Math.abs(x) < 9)) continue; L.push(mtx(x, height(x, z) - 0.2, z, R() * 6, 1 + R() * 1.3)); }
    for (let i = 0; i < 130; i++) { const x = (R() - 0.5) * 230, z = -128 - R() * 40; if (Math.abs(x - 34) < 26 && z < -132) continue; L.push(mtx(x, height(x, z) - 0.2, z, 0, 1.1 + R())); } g.add(tree.many(L));
    const p = new Paper(), G = new Paper();
    for (const [i, f] of FIVE.entries()) { const u = 0.3 + i * 0.028, a = path.getPointAt(u), d = path.getTangentAt(u); kokeshi(p, f, { x: a.x + (i % 2 ? 0.55 : -0.55), y: a.y, z: a.z, ry: Math.atan2(d.x, d.z), s: 0.8 }); }
    // town of tiled roofs
    const lane = 6; for (let j = 0; j < 9; j++) for (let i = -9; i <= 9; i++) { const x = i * 9.4 + (j % 2) * 3 + (R() - 0.5) * 2, z = -52 - j * 8.4; if (Math.abs(x - lane) < 6.6 || Math.hypot(x + 24, z + 86) < 14) continue; const w = 7 + R() * 1.6, h = 3 + R() * 1.8; p.box(x, 0, z, w, h, 5.2, ['#8a5b43', '#6d4634', '#e9dcc3'][Math.floor(R() * 3)]); roof(p, x, h, z, w + 1.6, 7.2, 2, { ridge: w * 0.86, lift: 0.12, colour: ['#4a566e', '#3d4860', '#56617a'][i & 1 ? 1 : 2], under: '#3a2c2a', snow: R() < 0.4 ? 0.5 : 0 }); }
    // lantern lane of machiya
    for (let j = 0; j < 10; j++) for (const s of [-1, 1]) { const z = -46 - j * 7.2, x = lane + s * 5.6; p.box(x, 0, z, 5, 3, 7, '#5a392b'); p.box(x, 3, z, 4.8, 2.3, 7, '#6d4634'); const f = x - s * 2.52; for (let q = 0; q < 12; q++) p.box(f, 0.5, z - 3.2 + q * 0.58, 0.1, 2.1, 0.12, '#2f1d18'); G.box(f + s * 0.06, 0.5, z - 0.2, 0.04, 2.1, 6.2, '#ffbd63'); G.box(f + s * 0.02, 3.5, z, 0.06, 1.1, 5, '#ffcf85'); for (let q = 0; q < 16; q++) p.box(f - s * 0.05, 3.4, z - 2.5 + q * 0.33, 0.06, 1.3, 0.1, '#2f1d18');
      p.add(new T.BoxGeometry(1.7, 0.16, 7.2), '#434e66', mtx(f - s * 0.55, 3.05, z, 0, 1, 1, 1, 0, s * 0.3)); roof(p, x, 5.2, z, 6.8, 7.4, 1.7, { ridge: 0.3, lift: 0.1, colour: '#434e66', under: '#3a2c2a', snow: j % 3 === 0 ? 0.5 : 0 });
      for (let q = 0; q < 3; q++) p.box(f - s * 0.1, 1.5, z - 0.75 + q * 0.75, 0.05, 1.15, 0.68, ['#e0402a', '#23408f', '#1f8a72', '#f0ab1c'][(j + (s > 0)) % 4]); lantern(p, G, f - s * 0.6, 2, z + 2.7, 0.9, j % 2 ? '#ff6a3c' : '#ffd9a0'); }
    p.box(lane, 0.02, -78, 6.2, 0.06, 74, '#a8977f'); for (let i = 0; i < 40; i++) p.box(lane, 0.07, -43 - i * 1.8, 5.8, 0.03, 0.07, '#8f7f69');
    FIVE.forEach((f, i) => kokeshi(p, f, { x: lane - 1.9 + i * 0.95, y: 0.08, z: -66 - (i % 2) * 1.4, ry: Math.PI + (i - 2) * 0.05, s: 0.86, hat: false, umbrella: ['#e0402a', '#ffffff', '#f0ab1c', '#1f8a72', '#f07fa4'][i] }));
    pagoda(p, -24, 0, -86, 1.75, { snow: 0.35 });
    // 大 on the mountain and gold cloud bands
    G.word('大', 19, 0.6, '#ff9b3d', mtx(33, height(33, -152) + 5, -150, 0, 1, 1, 1, -0.55));
    p.word('京都', 11, 2, ['#d83a24', '#8c2417'], mtx(34, 10, -112, -0.25));
    kasumi(p, -58, 20, -112, 52, '#f0bf3f', 4, 1); kasumi(p, 22, 7, -100, 60, '#f4cb58', 6, 1); kasumi(p, -4, 33, -132, 64, '#f0bf3f', 11, 1); kasumi(p, 70, 24, -122, 46, '#f7d676', 3, 1);
    g.add(p.mesh(), G.mesh(M.glow)); const v = new T.Vector3(), d = new T.Vector3();
    const A = [[0.5, [-6, 24, -34], [-20, 12, -90]], [0.68, [2, 30, -26], [4, 14, -110]], [0.84, [6, 4.6, -40], [6, 3.4, -80]], [1, [6, 2.6, -58], [6, 3, -96]]];
    return { group: g, update() {}, camera(t, time, out) {
      const u = clamp(0.02 + (t / 0.38) * 0.95, 0, 0.97); path.getPointAt(u, v); path.getTangentAt(Math.min(0.99, u + 0.03), d); const P = [v.x, v.y + 2.05, v.z + 0.1], L = [v.x + d.x * 8, v.y + 2.3 + d.y * 8, v.z + d.z * 8];
      if (t < 0) { out.pos.set(0, 2.6 - t * 6, 50 - t * 40); out.look.set(0, 3.2, 30); return; }
      if (t < 0.04) { const e = smooth(0, 0.04, t); out.pos.set(lerp(0, P[0], e), lerp(2.6, P[1], e), lerp(50, P[2], e)); out.look.set(lerp(0, L[0], e), lerp(3.2, L[1], e), lerp(30, L[2], e)); return; }
      if (t <= 0.36) { out.pos.set(...P); out.look.set(...L); return; }
      const K = [[0.36, P, L], ...A]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const e = smooth(K[i][0], K[i + 1][0], t); out.pos.set(...[0, 1, 2].map((q) => lerp(K[i][1][q], K[i + 1][1][q], e))); out.look.set(...[0, 1, 2].map((q) => lerp(K[i][2][q], K[i + 1][2][q], e)));
    } };
  },
};
