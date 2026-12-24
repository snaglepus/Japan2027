import { T, M, Paper, paper, mtx, van, terrain, cedar, roof, ribbon, curve, noise, fbm, ridge, C, lerp, smooth, clamp, rng, kasumi } from '../kit.js';

// Sunday: Tokyo bay to the Alps, with a black castle on the way.
const road = curve([[4, 0, 40], [0, 0, 0], [-10, 0.6, -40], [8, 1.6, -82], [26, 3, -120], [10, 5, -164], [-22, 8, -200], [-20, 11, -242], [10, 14.5, -280], [30, 18, -320], [18, 21, -366]]);
const near = road.getSpacedPoints(260);
function roadAt(x, z) { let d = 1e9, y = 0; for (const p of near) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; y = p.y; } } return [Math.sqrt(d), y]; }
const height = (x, z) => { const [d, y] = roadAt(x, z), k = smooth(3.2, 34, d), up = smooth(20, -330, z); const m = ridge(x * 0.018 + 3, z * 0.018, 4) * lerp(9, 62, up) * k * smooth(4, 90, d + up * 40) + fbm(x * 0.07, z * 0.07, 3) * 3.2 * k; return y - 0.25 + m; };
export default {
  env: [[0, { top: '#3f8fc4', mid: '#a9d6e6', hor: '#fdeccb', band: '#1f5f9e', fog: [60, 210], mist: [0, 16, 0.45, 150], sun: '#ffe2ad', sunI: 2.5, dir: [0.75, 0.5, 0.35], sky: '#cfeaf5', ground: '#b8a68c', hemi: 1.7, lit: 0, snow: 0 }],
    [0.55, { top: '#2f86c9', mid: '#a5d8ec', hor: '#f3f1e6', band: '#175a9c', fog: [70, 230], mist: [0, 22, 0.4, 170], sun: '#fff3dc', sunI: 2.1, dir: [0.7, 0.6, 0.4], sky: '#cfe8f8', ground: '#b9c7d6', hemi: 1.6, lit: 0, snow: 0.15 }],
    [1, { top: '#5c9fc4', mid: '#bcdbe6', hor: '#f4f6f6', band: '#2d6d9a', fog: [40, 170], mist: [6, 40, 0.5, 140], sun: '#ffffff', sunI: 1.9, dir: [0.6, 0.65, 0.45], sky: '#d5e8f4', ground: '#b4c4d6', hemi: 1.65, lit: 0, snow: 0.8 }]],
  cam: null,
  build() {
    const g = new T.Group(), R = rng(31);
    const cSnow = C('#fbfdff'), cShade = C('#bcd3ea'), cGrass = C('#c9b36b'), cGreen = C('#5f8f5a'), cRock = C('#6c7a94'), k = new T.Color(), tmp = new T.Color();
    g.add(terrain(300, 470, 76, 118, height, (x, y, z, nx, ny) => { const s = smooth(-60, -190, z + (noise(x * 0.05, z * 0.05) - 0.5) * 80 - y * 1.5); k.copy(cGrass).lerp(cGreen, smooth(3, 16, y)); if (ny < 0.72) k.lerp(cRock, 0.45); return k.lerp(tmp.copy(cShade).lerp(cSnow, smooth(0.62, 0.95, ny)), s); }, 0, -170).mesh());
    g.add(ribbon(road, 6.4, '#f2f3f4', { n: 300, y: 0.1 }).mesh(M.two)); g.add(ribbon(road, 5.6, '#5a6072', { n: 300, y: 0.16 }).mesh(M.two));
    const dash = new Paper(); dash.box(0, 0, 0, 0.16, 0.04, 1.7, '#ffffff'); const D = []; for (let i = 0; i < 110; i++) { const u = (i + 0.5) / 110, a = road.getPointAt(u), d = road.getTangentAt(u); D.push(mtx(a.x, a.y + 0.2, a.z, Math.atan2(d.x, d.z), 1, 1, 1)); } g.add(dash.many(D, M.paper, false));
    const mk = (snow, zones, n) => { const p = new Paper(); cedar(p, { snow, green: snow ? '#2d6554' : '#2f7357', dark: snow ? '#24523f' : '#255c46' }); const L = []; let guard = 0; while (L.length < n && guard++ < n * 12) { const z = lerp(zones[0], zones[1], R()), x = (R() - 0.5) * 170; const [d] = roadAt(x, z); if (d < 5.5 || Math.hypot(x + 34, z + 118) < 25) continue; const y = height(x, z); L.push(mtx(x, y - 0.2, z, R() * 6, 0.8 + R() * 1.1)); } g.add(p.many(L)); };
    mk(0, [30, -120], 170); mk(0.8, [-110, -380], 330);
    // small-town roofs near the start
    g.add(paper((p) => { for (let i = 0; i < 46; i++) { const z = 24 - R() * 86, s = R() < 0.5 ? -1 : 1, x = s * (10 + R() * 44); const [d] = roadAt(x, z); if (d < 8) continue; const y = height(x, z), w = 3 + R() * 2.4, h = 2 + R() * 1.8; p.box(x, y - 1, z, w, h + 1, 3.4, ['#fff6e3', '#f0dfc0', '#e9ecec'][i % 3]); roof(p, x, y + h, z, w + 1.2, 4.8, 1.5, { ridge: w * 0.7, lift: 0.1, colour: ['#3f5f8a', '#b84a38', '#4b5568'][i % 3], under: '#8a7a66' }); } }));
    // black castle on its moat
    const cy = height(-34, -118) + 0.4; g.add(paper((p) => p.at(mtx(-34, cy, -118, 0.55), () => {
      p.cyl(0, -3, 0, 21, 21, 3.1, '#4f8fb4', 36); p.add(new T.CylinderGeometry(9.2, 12, 5, 4, 1), '#a9a294', mtx(0, 2.2, 0, Math.PI / 4)); let y = 4.6; const W = [14, 12.4, 10, 7.8, 5.6];
      W.forEach((w, i) => { const d = w * 0.86, h = [2.6, 2.3, 2.3, 2.1, 2.2][i]; p.box(0, y, 0, w, h, d, '#f6f3ea'); p.box(0, y, 0, w + 0.12, h * 0.6, d + 0.12, '#22242e'); for (let q = 0; q < 5 - i * 0.6; q++) p.box((q - (4 - i * 0.6) / 2) * 1.9, y + h * 0.66, d / 2 + 0.02, 0.7, 0.5, 0.12, '#22242e'); roof(p, 0, y + h - 0.1, 0, w + 2.9, d + 2.9, i === 4 ? 2.6 : 1.5, { ridge: i === 4 ? 3.2 : w * 0.45, lift: 0.7, colour: '#39404f', under: '#f0ece2', snow: 0.5 }); y += h + (i === 4 ? 0 : 0.75); });
      for (const s of [-1, 1]) p.cone(s * 1.7, y + 2.5, 0, 0.22, 1, '#d8ab3c', 5);
      p.at(mtx(10.4, 0, 1), () => { p.box(0, 3.4, 0, 6, 3, 6, '#f6f3ea'); p.box(0, 3.4, 0, 6.1, 1.7, 6.1, '#22242e'); roof(p, 0, 6.3, 0, 8.4, 8.4, 2, { ridge: 2.4, lift: 0.6, colour: '#39404f', under: '#f0ece2', snow: 0.5 }); });
      p.at(mtx(0, 0.35, 15.5, 0), () => { for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; p.box(0, 0.9 - u * u * 0.9, u * 4.4, 2.2, 0.2, 0.76, '#d63d28'); if (i % 2 === 0) for (const s of [-1, 1]) p.box(s * 1.05, 1 - u * u * 0.9, u * 4.4, 0.16, 1, 0.16, '#d63d28'); } });
    })));
    g.add(paper((p) => { kasumi(p, -40, 26, -160, 34, '#ffffff', 5); kasumi(p, 46, 38, -230, 40, '#ffffff', 8); kasumi(p, -50, 54, -300, 46, '#fdf3e4', 12); }));
    const car = new T.Group(), a = new Paper(), b = new Paper(); van(a, b); car.add(a.mesh(), b.mesh(M.glow)); g.add(car);
    const cam = new T.Vector3(), look = new T.Vector3(), fwd = new T.Vector3(), side = new T.Vector3();
    return { group: g, update(t, time) {
      const u = clamp(0.045 + t * 0.86, 0, 0.985); const p0 = road.getPointAt(u); fwd.copy(road.getTangentAt(u));
      car.position.copy(p0); car.position.y += 0.16 + Math.sin(time * 9) * 0.012; look.copy(p0).add(fwd); car.lookAt(look.x, p0.y + 0.16 + fwd.y, look.z);
    }, camera(t, time, out) {
      const u = clamp(0.045 + t * 0.86, 0, 0.985), p0 = road.getPointAt(u); fwd.copy(road.getTangentAt(u)); side.set(-fwd.z, 0, fwd.x).normalize();
      const swing = Math.sin(t * Math.PI * 2.2 + 0.4), castle = Math.exp(-(((t - 0.38) / 0.19) ** 2));
      cam.copy(p0).addScaledVector(fwd, lerp(-14, -13, castle)).addScaledVector(side, lerp(swing * 6, 25, castle)); cam.y = Math.max(p0.y + lerp(5.6, 10.5, castle), height(cam.x, cam.z) + 2.6);
      out.pos.copy(cam); out.look.copy(p0).addScaledVector(fwd, 7); out.look.y += 1.8 + smooth(0.75, 1, t) * 1.6; look.set(lerp(p0.x, -34, 0.45), p0.y + 5.2, lerp(p0.z, -118, 0.45)); out.look.lerp(look, castle * 0.86);
    } };
  },
};
