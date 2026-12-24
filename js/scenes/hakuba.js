import { T, M, Paper, paper, mtx, terrain, cedar, gable, ribbon, curve, ridge, fbm, noise, kokeshi, FIVE, lantern, kasumi, puffs, C, lerp, smooth, clamp, rng } from '../kit.js';

// Three summits, five skiers, one chalet. The light runs from morning to night skiing.
const run = curve([[-6, 0, -78], [6, 0, -66], [-8, 0, -54], [8, 0, -42], [-6, 0, -30], [7, 0, -18], [-2, 0, -6], [3, 0, 6]]);
const peaks = [[-46, -150, 74, 46], [4, -168, 88, 50], [50, -150, 72, 44], [-96, -160, 54, 46], [100, -165, 56, 50]];
const height = (x, z) => {
  const slope = smooth(4, -92, z) * 27, piste = Math.exp(-((x / 17) ** 2)); let y = slope + fbm(x * 0.05, z * 0.05, 4) * 5 * (1 - piste) * smooth(20, 0, z) + (1 - piste) * smooth(10, -80, z) * 4;
  let m = 0; for (const [px, pz, h, r] of peaks) { const d = Math.hypot(x - px, (z - pz) * 1.15) / r; m = Math.max(m, h * Math.pow(Math.max(0, 1 - d * 0.62), 1.35)); }
  return y + m * (0.62 + 0.5 * ridge(x * 0.035 + 5, z * 0.035, 4)) * smooth(-70, -120, z);
};
const at = (u) => { const p = run.getPoint(u); p.y = height(p.x, p.z) + 0.1; return p; };
const day = { top: '#0a66c9', mid: '#58aeea', hor: '#d8f0fb', band: '#0a3f9a', fog: [120, 420], mist: [0, 30, 0.35, 260], sun: '#fff8ea', sunI: 2.2, dir: [-0.7, 0.62, 0.45], sky: '#cde6fa', ground: '#a9bfe0', hemi: 1.55, lit: 0, snow: 0.35, lamp: [-15, 8, 18, 0] };
export default {
  env: [[0, day], [0.5, day], [0.72, { ...day, top: '#3f62b8', mid: '#f3a6a0', hor: '#ffd9a8', band: '#27408f', sun: '#ffb089', sunI: 2.6, dir: [-0.85, 0.34, 0.5], sky: '#c9b9e6', ground: '#c99db0', lit: 0.4, snow: 0.2, lamp: [-15, 8, 18, 40] }], [1, { ...day, top: '#0c1f58', mid: '#2b4fa6', hor: '#86a8e0', band: '#081339', sun: '#a9c4ff', sunI: 1.5, dir: [-0.4, 0.8, 0.5], sky: '#5f82cf', ground: '#4a62a0', hemi: 1.5, lit: 1, snow: 1, lamp: [-15, 8, 18, 80] }]],
  cam: [[0, [-26, 38, 26], [2, 44, -150]], [0.2, [-14, 16, 26], [4, 26, -90]], [0.42, [15, 22, -20], [-2, 17, -52]], [0.6, [-16, 13, 12], [6, 13, -34]], [0.8, [18, 7.5, 34], [-10, 7, -6]], [1, [6, 5.4, 33], [-15, 5.4, 8]]],
  build() {
    const g = new T.Group(), R = rng(77), w = C('#ffffff'), b1 = C('#a9c8ee'), b2 = C('#7fa6dd'), rk = C('#51658f'), piste = C('#eef6fd'), mix = new T.Color();
    g.add(terrain(330, 260, 96, 78, height, (x, y, z, nx, ny) => (z < -92 && ny < 0.42 && noise(x * 0.2, z * 0.2) > 0.42 ? rk : ny < 0.62 ? b2 : ny < 0.8 ? b1 : Math.abs(x) < 15 ? piste : mix.copy(b1).lerp(w, smooth(0.8, 0.95, ny))), 0, -94).mesh());
    const tree = new Paper(); cedar(tree, { snow: 1, green: '#2f6f74', dark: '#23575f' }); const L = [];
    for (let i = 0; i < 520; i++) { const x = (R() < 0.5 ? -1 : 1) * (18 + Math.pow(R(), 1.4) * 80), z = 16 - R() * 104; if (Math.hypot(x + 20, z - 8) < 13 || Math.hypot(x - 24, z + 34) < 8 || (Math.abs(x - 27) < 14 && z > -56 && z < -36)) continue; L.push(mtx(x, height(x, z) - 0.2, z, R() * 6, 0.8 + R() * 0.9)); } g.add(tree.many(L));
    g.add(paper((p) => { p.word('白馬', 13, 2.4, ['#e23f27', '#a92a1a'], mtx(27, height(27, -50) + 4.5, -52, -0.42)); }));
    // chalet
    const hy = height(-20, 8); const lampP = new Paper(), lampG = new Paper();
    g.add(paper((p) => p.at(mtx(-20, hy - 0.1, 8, 0.5), () => { p.box(0, 0, 0, 9, 3.2, 7, '#5b3a2c'); p.box(0, 3.2, 0, 9, 2.6, 7, '#7a4e38'); for (let i = 0; i < 9; i++) p.box(-4 + i, 3.25, 3.53, 0.12, 2.5, 0.06, '#5b3a2c'); gable(p, 0, 5.8, 0, 11, 9.2, 3.6, '#2a2f3d', { snow: 0.75, over: 1, end: '#7a4e38' }); p.box(0, 3, 4.4, 9.6, 0.2, 2, '#5b3a2c'); for (let i = 0; i < 13; i++) p.box(-4.6 + i * 0.77, 3.2, 5.3, 0.1, 0.9, 0.1, '#5b3a2c'); p.box(0, 4.1, 5.3, 9.6, 0.12, 0.16, '#5b3a2c'); p.box(3, 7, -1, 1, 3.4, 1, '#8c8f9a'); p.box(0, -0.4, 7, 14, 0.5, 6, '#ffffff'); })));
    g.add(paper((p) => p.at(mtx(-20, hy - 0.1, 8, 0.5), () => { for (const x of [-3, -1, 1, 3]) { p.box(x, 0.7, 3.52, 1.3, 1.7, 0.06, '#ffc36b'); p.box(x, 3.7, 3.55, 1.3, 1.5, 0.06, '#ffd68f'); } p.cut([[-1.6, 0], [1.6, 0], [0, 1.6]], 0.06, '#ffd68f', mtx(0, 6.2, 4.64)); for (const z of [-2, 0.2]) p.box(4.52, 1, z, 0.06, 1.5, 1.4, '#ffc36b'); }), M.glow));
    lantern(lampP, lampG, -14.6, hy + 1.2, 12.6, 0.9); lantern(lampP, lampG, -24.2, hy + 1.2, 17, 0.9); g.add(lampP.mesh(), lampG.mesh(M.glow));
    const smoke = puffs(5, [0.4, 0.4], hy + 10.5, 5, '#ffffff', 0.5); smoke.position.set(-17.8, 0, 5.6); g.add(smoke);
    // gondola
    const top = [22, height(22, -88) + 7, -88], bot = [15, height(15, 6) + 7, 6], span = (u) => { const y0 = lerp(bot[1], top[1], u), n = 4, f = (u * n) % 1; return [lerp(bot[0], top[0], u), y0 - Math.sin(f * Math.PI) * 1.3 + Math.sin(u * Math.PI) * 1.5, lerp(bot[2], top[2], u)]; };
    g.add(paper((p) => { for (let i = 0; i <= 4; i++) { const q = span(i / 4 - 1e-6 < 0 ? 0 : i / 4 - 1e-6), gy = height(q[0], q[2]); p.cyl(q[0], gy, q[2], 0.4, 0.28, q[1] - gy + 0.4, '#e8edf5', 8); p.box(q[0], q[1] + 0.1, q[2], 5, 0.3, 0.5, '#e23f27'); } for (const s of [-2.2, 2.2]) for (let i = 0; i < 64; i++) { const a = span(i / 64), b = span((i + 1) / 64); p.bar([a[0] + s, a[1], a[2]], [b[0] + s, b[1], b[2]], 0.05, '#2a3350', 3); } }));
    const cab = new Paper(); cab.box(0, -2.5, 0, 1.7, 1.7, 1.5, '#e23f27'); cab.box(0, -1.9, 0, 1.74, 0.75, 1.54, '#22314f'); cab.box(0, -0.85, 0, 1.9, 0.18, 1.7, '#ffffff'); cab.box(0, -0.8, 0, 0.1, 0.9, 0.1, '#2a3350'); const cabins = cab.many(Array.from({ length: 14 }, () => mtx())); g.add(cabins);
    const sk = FIVE.map((f) => { const m = paper((p) => kokeshi(p, f, { s: 0.95, skis: true })); g.add(m); return m; });
    const tracks = FIVE.map((f, i) => { const c = curve(Array.from({ length: 90 }, (_, j) => { const u = j / 89, p = at(u); p.x += Math.sin(u * 40 + i * 1.3) * 1.5 + (i - 2) * 1.5; return [p.x, height(p.x, p.z) + 0.06, p.z]; })); return c; });
    tracks.forEach((c) => g.add(ribbon(c, 0.42, '#9dbfe8', { n: 260, y: 0.03 }).mesh(M.two, false)));
    const floods = new Paper(); for (const z of [-60, -40, -20, 0]) for (const s of [-1, 1]) floods.ball(s * 15.5, height(s * 15.5, z) + 5.2, z, 0.45, '#fff2c2', 1); const fl = floods.mesh(M.glow); g.add(fl);
    g.add(paper((p) => { for (const z of [-60, -40, -20, 0]) for (const s of [-1, 1]) p.cyl(s * 15.5, height(s * 15.5, z), z, 0.12, 0.1, 5, '#5b6b92', 5); }));
    g.add(paper((p) => { kasumi(p, -64, 44, -122, 50, '#ffffff', 2, 1); kasumi(p, 58, 34, -112, 44, '#ffffff', 9, 1); }));
    const a = new T.Vector3();
    return { group: g, update(t, time) {
      for (let i = 0; i < 14; i++) { const u = (time * 0.014 + i / 7) % 1, up = i < 7, q = span(up ? u : 1 - u); cabins.setMatrixAt(i, mtx(q[0] + (up ? 2.2 : -2.2), q[1], q[2])); } cabins.instanceMatrix.needsUpdate = true;
      sk.forEach((m, i) => { const u = clamp((t * 1.05 + time * 0.012 + 0.9 - i * 0.055) % 1.06, 0, 0.995), p = tracks[i].getPoint(u), d = tracks[i].getTangent(u); m.position.copy(p); m.position.y += 0.08; a.copy(m.position).add(d); m.lookAt(a); m.rotateZ(-d.x * 0.5); });
      smoke.tick(time); smoke.visible = t > 0.7; fl.visible = t > 0.66;
    } };
  },
};
