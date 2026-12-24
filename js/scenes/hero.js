import { T, M, Paper, paper, mtx, range, kasumi, cedar, flock, curve, C, lerp, smooth, clamp, rng } from '../kit.js';

// Opening: a paper theatre. The flats part and we fly into the sun.
export default {
  env: [[0, { top: '#0f8f9f', mid: '#7fcdd0', hor: '#f6e6da', band: '#0b5f78', fog: [70, 260], mist: [-6, 14, 0.75, 170], sun: '#fff1dd', sunI: 2.7, dir: [-0.45, 0.75, 0.6], sky: '#dff4f6', ground: '#c9b7ac', hemi: 1.9, lit: 0, snow: 0.5 }]],
  cam: [[0, [0, 9, 44], [0, 12, -60]], [0.35, [0, 11, 16], [0, 15, -90]], [0.7, [0, 17, -50], [0, 26, -150]], [1, [0, 28.5, -128], [0, 29, -160]]],
  build() {
    const g = new T.Group(), R = rng(4);
    const sun = paper((p) => p.add(new T.CylinderGeometry(25, 25, 1, 72), '#d93820', mtx(0, 29, -158, 0, 1, 1, 1, Math.PI / 2)), M.disc); g.add(sun);
    const flats = [];
    const pair = (z, seed, w, h, top, foot, snow, side) => { for (const s of [-1, 1]) { const m = paper((p) => range(p, { w, h, z: 0, seed: seed + s, peaks: 5, top, foot, snow, sides: '#ffffff', x0: s * w * 0.44, base: -70, footAt: -14 })); m.position.z = z; m.userData = { s, z }; flats.push(m); g.add(m); } };
    pair(-132, 3, 130, 34, '#4fa3b5', '#d9ecec', '#ffffff'); pair(-104, 8, 110, 29, '#2c8296', '#b9dcdd', '#ffffff'); pair(-76, 14, 96, 23, '#17637c', '#8fc4c9', '#f6fbfc'); pair(-48, 21, 84, 16, '#0f4a66', '#4d97a3', '#eef7f8');
    // cedars on the nearest flat
    const trees = new Paper(); cedar(trees, { s: 1, green: '#0e5a5b', dark: '#0b4850' }); const spots = [];
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1; spots.push(mtx(s * (13 + R() * 34), -6 + R() * 3, -14 - R() * 26, R() * 6, 0.9 + R() * 1.3)); } g.add(trees.many(spots));
    g.add(paper((p) => { for (const s of [-1, 1]) p.add(new T.SphereGeometry(1, 20, 10), '#f7fbfc', mtx(s * 34, -10, -26, 0, 30, 9, 24)); }));
    // seigaiha waves: rows of concentric paper discs
    const wave = new Paper(); [[1, '#ffffff'], [0.86, '#0f8f9f'], [0.68, '#ffffff'], [0.55, '#e9f6f6'], [0.4, '#0b5f78'], [0.22, '#ffffff']].forEach(([r, c], i) => wave.add(new T.CylinderGeometry(r * 2.3, r * 2.3, 0.18, 20), c, mtx(0, 0, i * 0.06, 0, 1, 1, 1, Math.PI / 2)));
    const geo = wave.geometry(), rows = [];
    for (let j = 0; j < 7; j++) { const im = new T.InstancedMesh(geo, M.paper, 22); for (let i = 0; i < 22; i++) im.setMatrixAt(i, mtx((i - 10.5) * 4.2 + (j % 2) * 2.1, 0, 0)); im.position.set(0, -1.6 - j * 1.25, 4 + j * 1.5); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; rows.push(im); g.add(im); }
    const clouds = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const m = paper((p) => kasumi(p, 0, 0, 0, 22 - i * 3, ['#ffffff', '#fbe9df', '#ffffff'][i], i + 3 * (s + 2))); m.position.set(s * (24 + i * 9), 9 + i * 7, -34 - i * 26); m.userData = { s, x: m.position.x }; g.add(m); return m; }));
    const birds = flock(1.15); g.add(birds); const path = curve([[-34, 8, -6], [-12, 13, -24], [10, 20, -52], [2, 27, -100], [0, 30, -150]]);
    return { group: g, update(t, time) {
      const open = smooth(0.12, 0.95, t);
      flats.forEach((m) => { const near = (m.userData.z + 132) / 84; m.position.x = m.userData.s * open * lerp(26, 62, near); m.position.y = -open * lerp(4, 12, near); });
      rows.forEach((r, j) => { r.position.x = Math.sin(time * 0.5 + j * 0.9) * 0.7; r.position.y = -1.6 - j * 1.25 + Math.sin(time * 0.9 + j) * 0.22 - open * 6; });
      clouds.forEach((c, i) => { c.position.x = c.userData.x + c.userData.s * open * 26 + Math.sin(time * 0.12 + i) * 1.2; });
      birds.fly(path, clamp(0.13 + t * 0.95 + Math.sin(time * 0.2) * 0.01), time);
    } };
  },
};
