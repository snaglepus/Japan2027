import { T, M, Paper, paper, mtx, plane, kasumi, range, flock, curve, C, lerp, smooth, clamp, rng } from '../kit.js';

// Sunrise at 6:30, wheels up at 6:55. We leave through the sun we came in by.
const base = (j) => -3 - j * 0.18 - Math.max(0, j - 9) * 1.1;
export default {
  env: [[0, { top: '#2f5fa8', mid: '#f08f7e', hor: '#ffd58c', band: '#1f3f86', fog: [90, 420], mist: [-6, 14, 0.5, 300], sun: '#ffc490', sunI: 3, dir: [0.1, 0.45, -0.6], sky: '#ffd9c4', ground: '#c9707a', hemi: 2.5, lit: 0, snow: 0 }], [1, { top: '#f0a58a', mid: '#ffc79a', hor: '#ffe9b8', band: '#e2603f', fog: [120, 460], mist: [-6, 14, 0.4, 300], sun: '#ffd7a8', sunI: 3.2, dir: [0.1, 0.6, -0.5], sky: '#ffe6d2', ground: '#e09a86', hemi: 2.6, lit: 0, snow: 0 }]],
  cam: [[0, [-10, 5, 46], [4, 12, -60]], [0.5, [2, 13, 34], [0, 22, -90]], [0.8, [2, 24, -30], [0, 29, -150]], [1, [0, 30, -122], [0, 30, -160]]],
  build() {
    const g = new T.Group();
    const sun = paper((p) => p.add(new T.CylinderGeometry(27, 27, 1, 72), '#d93820', mtx(0, 0, 0, 0, 1, 1, 1, Math.PI / 2)), M.disc); g.add(sun);
    const wave = new Paper(); [[1, '#fff3e6'], [0.86, '#2f6fb0'], [0.68, '#fff3e6'], [0.55, '#ffd9c0'], [0.4, '#24509a'], [0.22, '#fff3e6']].forEach(([r, c], i) => wave.add(new T.CylinderGeometry(r * 3, r * 3, 0.2, 18), c, mtx(0, 0, i * 0.07, 0, 1, 1, 1, Math.PI / 2))); const geo = wave.geometry(), rows = [];
    for (let j = 0; j < 14; j++) { const n = 30, im = new T.InstancedMesh(geo, M.paper, n); for (let i = 0; i < n; i++) im.setMatrixAt(i, mtx((i - n / 2) * 5.4 + (j % 2) * 2.7, 0, 0)); im.position.set(0, base(j), -76 + j * 7.4); im.frustumCulled = false; im.receiveShadow = true; g.add(im); rows.push(im); }
    g.add(paper((p) => { range(p, { w: 520, h: 12, z: -128, seed: 6, peaks: 17, top: '#7a5b96', foot: '#e59a94', snow: null, sides: '#fff3e6', base: -10 }); p.box(-4, -60, 22, 220, 60.1, 9, '#8d6f8e'); for (let i = 0; i < 24; i++) p.box(-96 + i * 8, 0.12, 22, 4, 0.04, 0.4, '#fff3e6'); }));
    g.add(paper((p) => { kasumi(p, -52, 22, -100, 60, '#fff6ea', 2, 1.4); kasumi(p, 56, 34, -110, 56, '#ffe3cf', 5, 1.4); kasumi(p, -30, 46, -120, 70, '#fff6ea', 9, 1.4); kasumi(p, 40, 12, -84, 50, '#fff6ea', 12, 1.4); }, M.glow));
    const craft = new T.Group(), a = new Paper(), b = new Paper(); plane(a, b); craft.add(a.mesh(), b.mesh(M.glow)); g.add(craft); const birds = flock(1.5); g.add(birds);
    const path = curve([[-46, 1.9, 22], [-20, 2, 22], [2, 7, 16], [20, 17, 0], [18, 26, -40], [4, 33, -84], [-6, 40, -132]]), fp = curve([[-40, 6, 10], [-18, 14, -14], [-14, 22, -50], [-10, 27, -100], [-4, 31, -150]]); const v = new T.Vector3(), q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0);
    return { group: g, update(t, time) {
      sun.position.set(0, lerp(8, 30, smooth(-0.1, 0.7, t)), -160); rows.forEach((r, j) => { r.position.x = Math.sin(time * 0.4 + j * 0.8) * 0.9; r.position.y = base(j) + Math.sin(time * 0.8 + j) * 0.25; });
      const u = clamp(smooth(-0.08, 1, t) * 0.96 + 0.02), d = path.getTangent(u); path.getPoint(u, v); craft.position.copy(v); q.setFromUnitVectors(ax, d); craft.quaternion.copy(q); craft.scale.setScalar(lerp(1, 0.8, u)); birds.fly(fp, clamp(0.16 + t * 0.84), time, 1.2);
    } };
  },
};
