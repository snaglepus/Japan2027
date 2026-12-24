import { T, M, Paper, paper, mtx, van, terrain, cedar, gable, ribbon, curve, ridge, fbm, noise, kokeshi, FIVE, lantern, puffs, water, C, lerp, smooth, clamp, rng } from '../kit.js';

// A mountain ryokan, a steaming bath, a wall of blue ice and a ropeway above it all.
const lane = curve([[46, 0, 60], [30, 0, 38], [12, 0, 24], [2, 0, 17]]);
const height = (x, z) => { const [bx, bz] = [x / 34, (z - 4) / 26], bowl = smooth(0.85, 2.4, Math.hypot(bx, bz)) * (1 - 0.94 * smooth(8, 30, z) * smooth(70, 34, Math.abs(x - 18))); const back = smooth(-14, -120, z); const river = Math.exp(-(((x - 26 + z * 0.2) / 3.2) ** 2)) * smooth(-30, 0, z); return bowl * (9 + 22 * ridge(x * 0.03, z * 0.03, 4)) * 0.8 + back * 46 * (0.5 + ridge(x * 0.02 + 8, z * 0.02, 4)) + fbm(x * 0.15, z * 0.15, 2) * 0.7 - river * 1.6 * (1 - back); };
const night = { top: '#0b2b2e', mid: '#155055', hor: '#4f9a92', band: '#061a1d', fog: [50, 230], mist: [0, 22, 0.5, 170], sun: '#a8dcd4', sunI: 1.15, dir: [-0.5, 0.85, 0.35], sky: '#4f9c98', ground: '#3b5f5c', hemi: 1.45, lit: 1, snow: 1, lamp: [-7, 10, 18, 115] };
const noon = { top: '#2b83b8', mid: '#9fd4e4', hor: '#f6efe2', band: '#17608f', fog: [90, 300], mist: [0, 26, 0.35, 220], sun: '#fff2da', sunI: 2.1, dir: [0.65, 0.62, 0.45], sky: '#cfe6f4', ground: '#b2c3d4', hemi: 1.6, lit: 0.15, snow: 0.25, lamp: [-7, 10, 18, 0] };
export default {
  env: [[0, { ...night, top: '#1a4c63', mid: '#4d8fa0', hor: '#e9b48f', sun: '#ffc9a0', sunI: 1.8, hemi: 1.5, lit: 0.8 }], [0.2, night], [0.52, night], [0.64, noon], [0.76, noon], [0.88, { ...night, top: '#1a4c63', mid: '#5b98a4', hor: '#f0c3a2', sunI: 1.6 }], [1, { ...noon, hor: '#ffe5c4' }]],
  cam: [[0, [40, 13, 58], [2, 6, 0]], [0.2, [5, 5.4, 27], [-3, 5.2, -4]], [0.33, [-25, 4.2, 22], [-20.5, 1.6, 4]], [0.45, [23, 4.6, 13], [19, 5.8, -14]], [0.53, [26, 7, 14], [20, 7.4, -14]], [0.7, [6, 41, 8], [-6, 45, -70]], [0.86, [-22, 5.5, 25], [-17, 3, 2]], [1, [14, 9, 40], [2, 7, 0]]],
  build() {
    const g = new T.Group(), R = rng(5), w = C('#fbfdff'), s1 = C('#bcd8e2'), s2 = C('#8db4c4'), rk = C('#48636e');
    g.add(terrain(240, 220, 76, 70, height, (x, y, z, nx, ny) => (ny < 0.42 ? rk : ny < 0.62 ? s2 : ny < 0.82 ? s1 : w), 0, -40).mesh());
    const tree = new Paper(); cedar(tree, { snow: 0.95, green: '#23564b', dark: '#1a453d' }); const L = [];
    for (let i = 0; i < 420; i++) { const x = (R() - 0.5) * 190, z = 52 - R() * 150; if (Math.hypot(x / 34, (z - 6) / 27) < 1.06 || (x > 0 && z > 14 && Math.abs(x - lerp(6, 46, (z - 14) / 46)) < 8)) continue; L.push(mtx(x, height(x, z) - 0.3, z, R() * 6, 0.9 + R() * 1.2)); } g.add(tree.many(L));
    g.add(ribbon(lane, 5, '#dfe9ee', { y: 0.55 }).mesh(M.two));
    const G = new Paper(), p = new Paper();
    // main farmhouse: steep thatch, timber and plaster front
    const dark = '#4a2f25', plaster = '#f1e7d3';
    p.at(mtx(0, 0.2, -3), () => {
      p.box(0, 0, 0, 21, 4.6, 11, plaster); for (let i = 0; i <= 10; i++) if (i !== 5) p.box(-10.4 + i * 2.08, 0, 5.52, 0.3, 4.6, 0.2, dark); for (const y of [0, 2.2, 4.35]) p.box(0, y, 5.52, 21, 0.28, 0.24, dark);
      gable(p, 0, 4.6, 0, 24, 14.5, 9.4, '#6b5344', { over: 1.6, thick: 0.9, snow: 0.9, end: '#5b3d30' });
      p.box(0, 4.4, 7, 22.5, 0.3, 3.6, '#3a3430'); p.add(new T.BoxGeometry(22.5, 0.6, 3.6), '#f6fafc', mtx(0, 4.95, 7, 0, 1, 1, 1, 0.12)); for (const x of [-10, -5, 5, 10]) p.box(x, 0, 8.4, 0.34, 4.4, 0.34, dark);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { G.box(s * (3.12 + i * 2.08), 2.55, 5.6, 1.72, 1.6, 0.08, i % 2 ? '#ffbe6a' : '#ffd08a'); G.box(s * (3.12 + i * 2.08), 0.4, 5.6, 1.72, 1.6, 0.08, i % 2 ? '#ffd08a' : '#ffb45c'); for (const q of [-0.42, 0, 0.42]) { p.box(s * (3.12 + i * 2.08) + q, 0.4, 5.66, 0.06, 3.75, 0.05, dark); } }
      G.box(0, 0.2, 5.56, 3.8, 3.4, 0.06, '#ffdf9f'); for (let i = 0; i < 4; i++) { p.box(-1.28 + i * 0.86, 2.3, 5.8, 0.78, 1.5, 0.06, '#1f6b66'); } p.word('湯', 1.15, 0.06, '#ffffff', mtx(0, 2.5, 5.86));
      G.cut([[-1.6, 0], [1.6, 0], [0, 1.9]], 0.1, '#ffc97a', mtx(11.42, 8.6, 1.6, Math.PI / 2));
    });
    p.at(mtx(-17, 0.2, -9, 0.35), () => { p.box(0, 0, 0, 10, 3.6, 7, plaster); for (let i = 0; i <= 5; i++) p.box(-4.9 + i * 1.96, 0, 3.52, 0.26, 3.6, 0.2, dark); for (let i = 0; i < 5; i++) G.box(-3.9 + i * 1.96, 0.9, 3.56, 1.5, 1.7, 0.08, '#ffc472'); gable(p, 0, 3.6, 0, 12, 9.4, 5.2, '#5d4a40', { over: 1.2, thick: 0.7, snow: 0.8, end: '#5b3d30' }); });
    for (const [x, z] of [[5, 13], [-6, 12], [12, 20], [22, 30], [33, 44], [-13, 15]]) { const y = height(x, z); p.cyl(x, y, z, 0.12, 0.1, 2.2, dark, 6); p.box(x, y + 2.2, z, 0.9, 0.12, 0.9, '#3a3430'); p.cone(x, y + 2.3, z, 0.8, 0.5, '#f6fafc', 4); lantern(p, G, x, y + 1.1, z, 1, '#ff8a3d'); }
    // open-air bath
    const bx = -20.5, bz = 7; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, r = 1 + 0.12 * Math.sin(i * 3); p.ball(bx + Math.cos(a) * 6.4 * r, 0.55, bz + Math.sin(a) * 4.6 * r, 0.85 + R() * 0.5, i % 3 ? '#63707a' : '#4c5862', 1, 0.75); p.ball(bx + Math.cos(a) * 6.5 * r, 1.12, bz + Math.sin(a) * 4.7 * r, 0.62 + R() * 0.3, '#f8fbfd', 1, 0.5); }
    const pool = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 0.2, 40), water('#6fc3bd', 0.92)); pool.position.set(bx, 0.72, bz); pool.scale.z = 0.72; g.add(pool);
    FIVE.forEach((f, i) => kokeshi(p, f, { x: bx - 3.6 + i * 1.75, y: 0.86, z: bz - 0.8 + Math.sin(i * 1.7) * 0.9, ry: 0.15, s: 1.15, bath: true }));
    p.box(bx, 0.1, bz - 6.4, 15, 3, 0.2, '#6d5038'); for (let i = 0; i < 22; i++) p.box(bx - 7.3 + i * 0.7, 0.1, bz - 6.26, 0.1, 3.1, 0.12, '#8a6a48'); lantern(p, G, bx + 6.2, 1.9, bz - 5.4, 1, '#ff8a3d'); lantern(p, G, bx - 6.2, 1.9, bz - 5.4, 1, '#ff8a3d');
    // blue ice walkway
    for (let i = 0; i < 120; i++) { const u = i / 119, x = 9 + u * 24, z = -13 - Math.sin(u * 3.1) * 4 + (R() - 0.5) * 2.4, y = height(x, z), h = 3 + R() * 7.5; (i % 4 !== 1 ? G : p).add(new T.ConeGeometry(0.45 + R() * 0.55, h, 6), ['#4fc4f2', '#8fe6ff', '#1f8fd0', '#a9e8fb'][i % 4], mtx(x, y + 7.6 - h / 2 + 2 - R() * 1.5, z, R(), 1, 1, 1, Math.PI)); if (i % 3 === 0) p.add(new T.ConeGeometry(0.7 + R() * 0.6, 2.4 + R() * 3.4, 6), '#a9ecff', mtx(x, y + 1.3, z + 0.8, R())); }
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 9 + u * 24, z = -14 - Math.sin(u * 3.1) * 4; p.cyl(x, height(x, z), z, 0.2, 0.16, 10, '#3f342e', 6); p.box(x, height(x, z) + 9.2, z, 3.4, 0.4, 2, '#f6fafc'); }
    for (const [i, f] of FIVE.entries()) { const x = 14.5 + i * 1.5, z = -7.8 + (i % 2) * 0.8; kokeshi(p, f, { x, y: height(x, z), z, ry: Math.PI + (i - 2) * 0.12, s: 1.1 }); }
    G.word('奥飛騨', 5.4, 1, ['#ff9a4d', '#c25a1e'], mtx(-3, 23, -26));
    // ropeway
    const rp = curve([[-62, 24, 2], [3, 45, -32], [40, 68, -96]]), P = rp.getPoints(40); for (let i = 0; i < 40; i++) p.bar(P[i].toArray(), P[i + 1].toArray(), 0.07, '#2a3a44', 3);
    const cab = paper((q) => { q.box(0, -4.6, 0, 3.4, 1.5, 2.2, '#ffffff'); q.box(0, -3.1, 0, 3.4, 1.5, 2.2, '#e23f27'); q.box(0, -4.1, 0, 3.46, 0.75, 2.26, '#22394a'); q.box(0, -2.6, 0, 3.46, 0.75, 2.26, '#22394a'); q.box(0, -1.6, 0, 0.16, 1.7, 0.16, '#2a3a44'); }); cab.scale.setScalar(2); g.add(cab);
    g.add(p.mesh(), G.mesh(M.glow));
    const steam = puffs(16, [11, 6.5], 0.8, 8, '#eafaf7', 0.34); steam.position.set(bx, 0, bz); g.add(steam); const st2 = puffs(5, [1, 1], 13, 3, '#eafaf7', 0.3); st2.position.set(4, 0, -4); g.add(st2);
    const car = new T.Group(), a = new Paper(), b = new Paper(); van(a, b); car.add(a.mesh(), b.mesh(M.glow)); g.add(car); const v = new T.Vector3();
    return { group: g, update(t, time) {
      const u = t < 0.6 ? smooth(-0.12, 0.2, t) * 0.96 : 0.96 - smooth(0.9, 1.06, t) * 0.7, q = lane.getPoint(u), d = lane.getTangent(u); if (t > 0.6) d.multiplyScalar(-1); car.position.copy(q); car.position.y = 0.62; car.lookAt(v.copy(car.position).add(d));
      steam.tick(time); st2.tick(time); const c = rp.getPoint(clamp(smooth(0.5, 0.95, t) * 0.96 + 0.02 + Math.sin(time * 0.3) * 0.004)); cab.position.copy(c);
    } };
  },
};
