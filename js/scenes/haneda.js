import { T, M, Paper, paper, mtx, plane, curve, C, lerp, smooth, clamp, rng, water } from '../kit.js';

// Saturday night: the runway, the bay, the city lights.
export default {
  env: [[0, { top: '#17134a', mid: '#4b2f8f', hor: '#f08a7d', band: '#0d0b2c', fog: [60, 300], mist: [-2, 16, 0.55, 260], sun: '#b9b4ff', sunI: 1.3, dir: [0.5, 0.8, 0.35], sky: '#6f63d6', ground: '#8a4b6b', hemi: 1.5, lit: 1, snow: 0 }]],
  cam: [[0, [-30, 26, 58], [6, 16, -30]], [0.3, [-14, 9, 34], [8, 7, -24]], [0.62, [16, 5.5, 30], [2, 4.5, -16]], [1, [34, 14, 34], [-4, 9, -40]]],
  build() {
    const g = new T.Group(), R = rng(11);
    g.add(paper((p) => { p.box(0, -1, 40, 420, 1, 200, '#2d2a55'); p.box(0, 0, 0, 420, 0.06, 15, '#24214a'); p.box(0, 0, -34, 420, 0.06, 9, '#24214a'); for (let i = -30; i < 30; i++) p.box(i * 7, 0.05, 0, 3.4, 0.05, 0.45, '#d9d6f2'); for (let i = 0; i < 8; i++) p.box(-52, 0.06, -5.6 + i * 1.6, 9, 0.04, 0.8, '#d9d6f2'); }));
    const sea = new T.Mesh(new T.PlaneGeometry(700, 300), water('#2a2f78', 1)); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.6, -200); g.add(sea);
    const dots = new Paper(); dots.ball(0, 0.25, 0, 0.2, '#ffffff', 1); const L = [], cols = [];
    for (let i = -46; i < 46; i++) for (const s of [-1, 1]) { L.push(mtx(i * 4.4, 0, s * 8.2)); cols.push('#ffe7a6'); L.push(mtx(i * 4.4 + 2, 0, -34 + s * 5.2)); cols.push('#58b7ff'); }
    for (let i = 0; i < 26; i++) for (let k = -2; k <= 2; k++) { L.push(mtx(-76 - i * 3, 0, k * 1.5)); cols.push(i % 5 ? '#ffffff' : '#ff6a5a'); }
    const lamps = dots.many(L, M.glow, false); cols.forEach((c, i) => lamps.setColorAt(i, C(c))); g.add(lamps);
    // terminal and tower
    g.add(paper((p) => { p.box(8, 0, -52, 92, 7.5, 12, '#4a4590'); p.box(8, 7.5, -52, 78, 3, 9, '#5c55a8'); p.cut([[-46, 0], [46, 0], [40, 3.6], [0, 5.2], [-40, 3.6]], 15, ['#8a83d8', '#cfcaf5'], mtx(8, 10.5, -60)); p.cyl(-50, 0, -50, 2, 1.6, 20, '#6b64bd', 12); p.cyl(-50, 20, -50, 2.4, 4, 2.2, '#cfcaf5', 12); p.cyl(-50, 22.2, -50, 4, 4.3, 2.4, '#2a2756', 12); p.cyl(-50, 24.6, -50, 4.6, 3.4, 0.9, '#cfcaf5', 12); for (let i = 0; i < 5; i++) p.box(-26 + i * 17, 3.2, -43, 2, 2, 10, '#6b64bd'); }, M.city));
    g.add(paper((p) => { p.cyl(-50, 22.6, -50, 4.12, 4.38, 1.6, '#ffcf7a', 12); p.box(8, 1, -45.9, 90, 2.6, 0.1, '#ffd48a'); p.box(8, 5, -45.9, 90, 0.35, 0.1, '#8fd4ff'); }, M.glow));
    g.add(paper((p) => p.word('羽田', 11, 1.6, ['#ffffff', '#ff7c66'], mtx(24, 14.4, -58)), M.glow));
    // skyline
    g.add(paper((p) => { for (let i = 0; i < 150; i++) { const x = -190 + i * 2.6 + R() * 2, z = -140 - R() * 50, h = 6 + Math.pow(R(), 2.4) * 36; p.box(x, -1, z, 4 + R() * 5, h, 4 + R() * 4, ['#3a3480', '#463d92', '#2f2a6d'][i % 3]); } }, M.city));
    // lattice tower and bridge
    g.add(paper((p) => { for (const s of [-1, 1]) for (const q of [-1, 1]) { p.bar([-62 + s * 6, 0, -128 + q * 6], [-62 + s * 1.2, 26, -128 + q * 1.2], 0.55, '#ff5a3c'); p.bar([-62 + s * 1.2, 26, -128 + q * 1.2], [-62, 52, -128], 0.35, '#ff5a3c'); } for (let i = 0; i < 6; i++) p.box(-62, 6 + i * 6.4, -128, 10.4 - i * 1.7, 0.6, 10.4 - i * 1.7, i % 2 ? '#ffffff' : '#ff5a3c'); p.box(-62, 26, -128, 6, 2.6, 6, '#ffe2b0');
      for (const x of [44, 92]) { for (const s of [-1, 1]) p.box(x + s * 2.4, -1, -112, 1.2, 25, 1.4, '#fff6e6'); p.box(x, 16, -112, 6, 1.4, 1.4, '#fff6e6'); p.box(x, 22.4, -112, 6, 1.4, 1.4, '#fff6e6'); }
      p.box(68, 8, -112, 120, 0.9, 3, '#fff6e6'); let last; for (let i = 0; i <= 48; i++) { const x = 8 + i * 2.5, u = x < 44 ? (44 - x) / 36 : x > 92 ? (x - 92) / 36 : Math.abs((x - 68) / 24); const y = x < 44 || x > 92 ? lerp(24, 8.9, Math.min(1, u)) - Math.sin(Math.min(1, u) * Math.PI) * 2 : lerp(11, 24, u * u); if (last) p.bar(last, [x, y, -112], 0.2, '#ffd48a', 4); if (i % 2) p.bar([x, y, -112], [x, 8.6, -112], 0.08, '#ffd48a', 3); last = [x, y, -112]; } }, M.glow));
    const craft = new T.Group(), a = new Paper(), b = new Paper(); plane(a, b); craft.add(a.mesh(), b.mesh(M.glow)); craft.scale.setScalar(0.95); g.add(craft);
    const beacon = paper((p) => p.ball(0, 0, 0, 0.28, '#ff4433', 1), M.glow); g.add(beacon);
    const path = curve([[-120, 34, 0], [-70, 18, 0], [-34, 5.5, 0], [-18, 2.1, 0], [-4, 1.75, 0], [13, 1.75, 0]]);
    return { group: g, update(t, time) {
      const u = 1 - Math.pow(1 - clamp((t + 0.05) / 0.95), 2.1); const at = path.getPoint(u), dir = path.getTangent(Math.min(0.999, u));
      craft.position.copy(at); craft.rotation.set(Math.sin(time * 0.8) * 0.02 * (1 - u), 0, Math.asin(clamp(dir.y, -1, 1)) + 0.09 * (1 - smooth(0.55, 0.75, u)));
      beacon.position.set(at.x, at.y + 1.15, 0); beacon.visible = time % 1.2 < 0.18;
    } };
  },
};
