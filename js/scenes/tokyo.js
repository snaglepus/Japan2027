import { T, M, Paper, paper, mtx, kokeshi, FIVE, lantern, kasumi, curve, C, lerp, smooth, clamp, rng } from '../kit.js';

// The big city from sunset to neon, down to the crossing.
export default {
  env: [[0, { top: '#e86a8f', mid: '#ffab93', hor: '#ffe3a8', band: '#a83a78', fog: [110, 420], mist: [0, 26, 0.55, 300], sun: '#ffc48e', sunI: 3.1, dir: [-0.8, 0.42, 0.1], sky: '#ffd6cc', ground: '#b0648a', hemi: 1.7, lit: 0.35, snow: 0 }],
    [0.42, { top: '#6a3f9c', mid: '#e8709a', hor: '#ffbd8a', band: '#432372', fog: [100, 380], mist: [0, 22, 0.4, 280], sun: '#ff9f8a', sunI: 2.2, dir: [-0.8, 0.45, 0.2], sky: '#e0a0cc', ground: '#8a4a86', hemi: 1.5, lit: 0.85, snow: 0 }],
    [1, { top: '#25185c', mid: '#7a3a92', hor: '#ff8fa0', band: '#160d3d', fog: [80, 340], mist: [0, 18, 0.35, 260], sun: '#d9a8ff', sunI: 1.4, dir: [-0.5, 0.75, 0.4], sky: '#9a68c4', ground: '#74407e', hemi: 1.45, lit: 1, snow: 0 }]],
  cam: [[0, [-20, 78, 92], [14, 30, -70]], [0.34, [26, 52, 56], [-6, 18, -40]], [0.66, [15, 11, 25], [-3, 5.5, -10]], [1, [-15, 5.5, 20], [16, 30, -80]]],
  build() {
    const g = new T.Group(), R = rng(61), p = new Paper(), G = new Paper(), B = new Paper();
    p.box(0, -1, -60, 700, 1, 500, '#6d5a86'); p.box(0, 0, 0, 40, 0.05, 40, '#574873'); p.box(0, 0, -60, 13, 0.06, 420, '#574873'); p.box(0, 0, 0, 420, 0.06, 13, '#574873');
    // scramble crossing stripes
    for (const s of [-1, 1]) { for (let i = -7; i <= 7; i++) { p.box(i * 1.5, 0.07, s * 13.5, 0.85, 0.05, 6, '#fbf6f0'); p.box(s * 13.5, 0.07, i * 1.5, 6, 0.05, 0.85, '#fbf6f0'); } }
    for (let i = -8; i <= 8; i++) p.at(mtx(0, 0.08, 0, Math.PI / 4), () => p.box(i * 1.5, 0, 0, 0.85, 0.05, 5.5, '#fbf6f0'));
    const pal = ['#8d6bb0', '#a5739f', '#6f5a9e', '#c2839a', '#57508f', '#d59a96'];
    for (let i = -15; i <= 15; i++) for (let j = -17; j <= 3; j++) { const x = i * 13.5 + (R() - 0.5) * 2, z = j * 13.5 + 2 + (R() - 0.5) * 2; if ((Math.abs(x) < 14 || Math.abs(z) < 14) && (Math.abs(x) < 23 && Math.abs(z) < 23)) continue; if (Math.abs(x) < 11 || Math.abs(z) < 11) continue; if (Math.hypot(x - 52, z + 118) < 15 || (z > 24 && Math.abs(x) < 50)) continue; const d = Math.hypot(x, z), h = 6 + Math.pow(R(), 2.2) * (d < 60 ? 34 : 44) + (Math.hypot(x + 70, z + 130) < 48 ? 22 : 0), w = 9 + R() * 2.2; B.box(x, 0, z, w, h, w, pal[Math.floor(R() * 6)]); if (R() < 0.4) p.box(x, h, z, w * 0.4, 1.6, w * 0.4, '#cbb5d8'); if (R() < 0.12) G.ball(x, h + 2.4, z, 0.4, '#ff4a4a', 1); }
    // corner buildings with invented screens
    const scr = (x, z, h, ry, cols, word) => { B.box(x, 0, z, 13, h, 13, '#7a62a8', ry); const m = mtx(x, h * 0.52, z, ry); p.at(m, () => p.box(0, -0.4, 6.6, 11.6, h * 0.4 + 0.8, 0.3, '#fbf6f0')); G.at(m, () => { G.box(0, 0, 6.8, 10.8, h * 0.4, 0.12, cols[0]); G.add(new T.CylinderGeometry(h * 0.13, h * 0.13, 0.1, 30), cols[1], mtx(2.2, h * 0.2, 6.92, 0, 1, 1, 1, Math.PI / 2)); for (let i = 0; i < 5; i++) G.box(-5 + i * 0.75, 0.2, 6.93, 0.4, 1 + ((i * 7) % 5) * 0.7, 0.06, cols[2]); if (word) G.word(word, 3.4, 0.12, cols[2], mtx(-2.1, h * 0.15, 6.95), { vertical: false }); }); };
    scr(-20, -20, 30, Math.PI / 4, ['#ff5b8a', '#ffe45c', '#ffffff'], '冬'); scr(20, -20, 36, -Math.PI / 4, ['#1fb6c9', '#ff6a3c', '#ffffff'], '旅'); scr(-21, 20, 18, Math.PI * 0.75, ['#ffb52e', '#e0402a', '#7b1230']); scr(21, 21, 20, -Math.PI * 0.75, ['#7a4be0', '#ffe45c', '#ffffff']);
    // rooftop deck
    p.box(20, 36, -20, 14, 0.5, 14, '#fbf6f0', -Math.PI / 4); G.box(20, 36.5, -20, 13.2, 0.2, 13.2, '#ffe9a8', -Math.PI / 4);
    // tower
    const tx = 52, tz = -118; for (const s of [-1, 1]) for (const q of [-1, 1]) { let a = [tx + s * 13, 0, tz + q * 13]; for (const [r, y] of [[7, 20], [4, 38], [2.4, 58], [1.2, 80]]) { const b = [tx + s * r, y, tz + q * r]; p.bar(a, b, 0.7, y === 38 ? '#ffffff' : '#ff5a34'); a = b; } } for (const [y, r, c] of [[12, 9.4, '#ff5a34'], [20, 7, '#ffffff'], [29, 5.4, '#ff5a34'], [46, 3.3, '#ff5a34'], [58, 2.4, '#ffffff'], [69, 1.8, '#ff5a34']]) p.box(tx, y, tz, r * 2 + 0.8, 0.9, r * 2 + 0.8, c); p.box(tx, 37, tz, 11, 4.4, 11, '#ffffff'); G.box(tx, 38, tz, 11.3, 1.7, 11.3, '#ffe28a'); p.box(tx, 59, tz, 5.6, 2, 5.6, '#ffffff'); p.cyl(tx, 80, tz, 0.6, 0.15, 17, '#ff5a34', 6);
    // Fuji on the horizon, evening moon-white
    p.cut([[-70, -4], [-34, 11], [-14, 25], [-8, 27.5], [8, 27.5], [15, 24.5], [36, 11], [74, -4]].reverse(), 1, '#8a5f9e', mtx(-150, 6, -330)); p.cut([[-20, 20.4], [-14, 25], [-8, 27.5], [8, 27.5], [15, 24.5], [20, 21], [14, 20], [9, 22.4], [3, 18.4], [-3, 22], [-9, 18.6], [-14, 21.6]].reverse(), 0.5, '#fff1ee', mtx(-150, 6, -328.8));
    p.word('東京', 16, 3, ['#ff5a34', '#a3283f'], mtx(-38, 20, -66, 0.3));
    kasumi(p, -110, 40, -190, 100, '#ffd9cf', 7, 2); kasumi(p, 110, 56, -210, 90, '#ffe6d6', 3, 2);
    // yokocho lanterns by the kerb
    for (let i = 0; i < 9; i++) { lantern(p, G, -11.8, 3.2, 15 + i * 1.6, 1, i % 2 ? '#ff4a35' : '#ffdba0'); }
    g.add(p.mesh(), G.mesh(M.glow), B.mesh(M.city));
    const who = new Paper(); who.cyl(0, 0, 0, 0.3, 0.2, 0.95, '#ffffff', 8); who.ball(0, 1.16, 0, 0.26, '#f6dcc0', 1); const N = 120, crowd = who.many(Array.from({ length: N }, () => mtx())); const cc = ['#23408f', '#2a2433', '#7b3fa0', '#1f8a72', '#d8c7d8', '#a83a5a', '#33507a'], W = []; for (let i = 0; i < N; i++) { crowd.setColorAt(i, C(cc[i % 7])); const a = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][i % 4] + (R() < 0.5 ? Math.PI : 0); W.push([a, R(), (R() - 0.5) * 9, 0.055 + R() * 0.03]); } g.add(crowd);
    const um = new Paper(); um.cone(0, 1.55, 0, 0.85, 0.4, '#ffffff', 12); um.cyl(0, 0.6, 0, 0.03, 0.03, 1.2, '#5b2a55', 4); const U = um.many(Array.from({ length: 20 }, () => mtx())); for (let i = 0; i < 20; i++) U.setColorAt(i, C(['#ff5a34', '#ffe45c', '#1fb6c9', '#ff5b8a', '#ffffff'][i % 5])); g.add(U);
    const five = FIVE.map((f, i) => { const m = paper((q) => kokeshi(q, f, { s: 1.15, hat: false })); g.add(m); return m; });
    const car = new Paper(); car.box(0, 0.35, 0, 1.8, 0.8, 4, '#ffffff'); car.box(0, 1.1, -0.1, 1.6, 0.7, 2.2, '#2a2646'); car.box(0, 1.78, -0.1, 1.5, 0.08, 2.1, '#ffffff'); const cars = car.many(Array.from({ length: 26 }, () => mtx())); for (let i = 0; i < 26; i++) cars.setColorAt(i, C(['#ffd23c', '#ffffff', '#e0402a', '#3c5bb0', '#2a2433'][i % 5])); g.add(cars);
    return { group: g, update(t, time) {
      W.forEach(([a, o, off, sp], i) => { const k = ((time * sp + o) % 1) * 2 - 1, r = k * 19, bob = Math.abs(Math.sin(time * 7 + i)) * 0.1; const x = Math.cos(a) * r - Math.sin(a) * off, z = Math.sin(a) * r + Math.cos(a) * off; crowd.setMatrixAt(i, mtx(x, 0.1 + bob, z)); if (i < 20) U.setMatrixAt(i, mtx(x + 0.1, 0.25 + bob, z)); }); crowd.instanceMatrix.needsUpdate = U.instanceMatrix.needsUpdate = true;
      five.forEach((m, i) => { const k = ((time * 0.04 + 0.16) % 1) * 2 - 1; m.position.set(k * 9 + (i - 2) * 1.15, 0.1 + Math.abs(Math.sin(time * 6 + i)) * 0.12, k * 9 - (i - 2) * 1.15); m.rotation.y = Math.PI / 4; });
      for (let i = 0; i < 26; i++) { const lane = i % 2 ? 1 : -1, s = ((time * 0.02 + i / 26) % 1); cars.setMatrixAt(i, i < 13 ? mtx(lane * 3.2, 0.1, -(30 + (lane > 0 ? s : 1 - s) * 190), lane > 0 ? Math.PI : 0) : mtx((i % 4 < 2 ? 1 : -1) * (30 + (lane > 0 ? s : 1 - s) * 150), 0.1, lane * 3.2, Math.PI / 2 * lane)); } cars.instanceMatrix.needsUpdate = true;
    } };
  },
};
