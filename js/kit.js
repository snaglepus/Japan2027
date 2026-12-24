// Paper-craft kit: everything in the 3D scenes is folded, cut or stacked from these parts.
import * as T from '../vendor/three-subset.min.js';
import GLYPHS from './glyphs.js';

export { T };
export const C = (h) => new T.Color(h);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let xf = x - xi, yf = y - yi;
  xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), xf), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), xf), yf);
}
export const fbm = (x, y, o = 4) => { let a = 0.5, s = 0, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f + i * 17.3, y * f - i * 9.1); a *= 0.5; f *= 2.03; } return s; };
export const ridge = (x, y, o = 4) => { let a = 0.5, s = 0, f = 1; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(noise(x * f + i * 7.7, y * f + i * 3.1) * 2 - 1)); a *= 0.5; f *= 2.1; } return s; };

/* ---------- materials ---------- */
export const uni = {
  uGrain: { value: null },
  uMist: { value: { x: 0, y: 1, z: 0, w: 1 } }, // low, high, amount, distance
  uLit: { value: 0 },
};
function grainTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(7);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.07})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 260; i++) { // long washi fibres
    const v = r() < 0.6 ? 255 : 40; g.strokeStyle = `rgba(${v},${v},${v},${0.07 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 0.9;
    const x = r() * 256, y = r() * 256, a = r() * 6.28, l = 8 + r() * 30;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 12, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 12, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; return t;
}
function patch(mat, { windows = false, grain = 0.16, lit = true, mist = true, key = '' } = {}) {
  uni.uGrain.value ||= grainTexture();
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + (lit ? '\nvarying vec3 vWN;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          q = instanceMatrix * q;
          #endif
          vWP = (modelMatrix * q).xyz;
          ${lit ? `vec3 on = objectNormal;
          #ifdef USE_INSTANCING
          on = mat3(instanceMatrix) * on;
          #endif
          vWN = mat3(modelMatrix) * on;` : ''} }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWP; ${lit ? 'varying vec3 vWN;' : ''}
        uniform sampler2D uGrain; uniform vec4 uMist; uniform float uLit;
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${lit ? `vec3 an = abs(vWN);
        vec2 guv = an.y > an.x && an.y > an.z ? vWP.xz : (an.x > an.z ? vWP.zy : vWP.xy);` : 'vec2 guv = vWP.xy;'}
        float gr = texture2D(uGrain, guv * 0.11).r * 0.6 + texture2D(uGrain, guv * 0.43).r * 0.4;
        diffuseColor.rgb *= 1.0 + (gr - 0.5) * ${(grain * 2).toFixed(3)};
        ${windows ? `vec3 winGlow = vec3(0.0);
        if (an.y < 0.5) {
          vec2 cell = vec2(guv.x / 0.95, guv.y / 1.25), id = floor(cell), f = fract(cell);
          vec2 fw = fwidth(cell); float keep = 1.0 - smoothstep(0.35, 0.9, max(fw.x, fw.y));
          float w = step(0.2, f.x) * step(f.x, 0.8) * step(0.26, f.y) * step(f.y, 0.76) * keep;
          float r = h21(id + floor(vWP.xz * 0.03) * 7.0);
          float on = step(0.48, r);
          vec3 tint = r > 0.93 ? vec3(0.45, 0.92, 1.0) : r > 0.86 ? vec3(1.0, 0.45, 0.62) : vec3(1.0, 0.82, 0.46);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62, w * (1.0 - uLit));
          winGlow = tint * w * on * uLit + tint * 0.10 * on * uLit * (1.0 - keep);
        }` : ''}`)
      .replace('#include <opaque_fragment>', `${windows ? 'outgoingLight += winGlow;' : ''}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', mist ? `#ifdef USE_FOG
        float fd = smoothstep(fogNear, fogFar, vFogDepth);
        float md = smoothstep(uMist.y, uMist.x, vWP.y) * uMist.z * smoothstep(uMist.w * 0.25, uMist.w, vFogDepth);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(max(fd, md), 0.0, 1.0));
        #endif` : '#include <fog_fragment>');
  };
  mat.customProgramCacheKey = () => `paper${+windows}${+lit}${+mist}${grain}${key}`;
  return mat;
}
export const M = {
  paper: patch(new T.MeshLambertMaterial({ vertexColors: true })),
  two: patch(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })),
  city: patch(new T.MeshLambertMaterial({ vertexColors: true }), { windows: true }),
  glow: patch(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), { lit: false, grain: 0.05 }),
  disc: patch(new T.MeshBasicMaterial({ vertexColors: true, fog: false }), { lit: false, mist: false, grain: 0.07, key: 'd' }),
};
export const ghost = (hex, opacity) => patch(new T.MeshBasicMaterial({ color: hex, transparent: true, opacity, depthWrite: false }), { lit: false, grain: 0.04, key: 'g' });
export const water = (hex, opacity) => patch(new T.MeshLambertMaterial({ color: hex, transparent: true, opacity }), { grain: 0.1, key: 'w' });

/* ---------- builder: many parts, one draw call ---------- */
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _n = new T.Vector3(), _col = new T.Color();
export function mtx(x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
  return new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
}
export class Paper {
  constructor() { this.parts = []; this.count = 0; this.stack = [new T.Matrix4()]; }
  get m() { return this.stack[this.stack.length - 1]; }
  at(m, fn) { this.stack.push(this.m.clone().multiply(m)); fn(this); this.stack.pop(); return this; }
  // colour: hex, [capHex, sideHex] for extrusions, or fn(x,y,z,nx,ny,nz) in world space returning a Color
  add(geo, colour, m) {
    const g = geo.index ? geo.toNonIndexed() : geo, src = g.attributes.position.array, n = src.length / 3;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    _m.copy(this.m); if (m) _m.multiply(m); const flip = _m.determinant() < 0;
    const fn = typeof colour === 'function', arr = Array.isArray(colour);
    const c0 = fn ? null : C(arr ? colour[0] : colour), c1 = arr ? C(colour[1]) : c0;
    const capEnd = arr && g.groups.length ? g.groups[0].start + g.groups[0].count : n;
    for (let i = 0; i < n; i += 3) {
      _a.fromArray(src, i * 3).applyMatrix4(_m); _b.fromArray(src, i * 3 + (flip ? 6 : 3)).applyMatrix4(_m); _c.fromArray(src, i * 3 + (flip ? 3 : 6)).applyMatrix4(_m);
      _n.copy(_b).sub(_a).cross(_s.copy(_c).sub(_a)).normalize();
      const v = [_a, _b, _c];
      for (let k = 0; k < 3; k++) {
        const o = (i + k) * 3; v[k].toArray(pos, o); _n.toArray(nor, o);
        const c = fn ? colour(v[k].x, v[k].y, v[k].z, _n.x, _n.y, _n.z) : (i < capEnd ? c0 : c1);
        col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
      }
    }
    this.parts.push([pos, nor, col]); this.count += n; return this;
  }
  box(x, y, z, w, h, d, colour, ry = 0) { return this.add(BOX, colour, mtx(x, y + h / 2, z, ry, w, h, d)); }
  cyl(x, y, z, r0, r1, h, colour, seg = 10) { return this.add(new T.CylinderGeometry(r1, r0, h, seg), colour, mtx(x, y + h / 2, z)); }
  cone(x, y, z, r, h, colour, seg = 7) { return this.add(new T.ConeGeometry(r, h, seg), colour, mtx(x, y + h / 2, z)); }
  ball(x, y, z, r, colour, d = 1, sy = 1) { return this.add(new T.IcosahedronGeometry(r, d), colour, mtx(x, y, z, 0, 1, sy, 1)); }
  bar(a, b, r, colour, seg = 5) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return this.add(new T.CylinderGeometry(r, r, l, seg), colour, new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1)));
  }
  cut(points, depth, colour, m) { return this.add(new T.ExtrudeGeometry(points instanceof T.Shape ? points : shape(points), { depth, bevelEnabled: false, curveSegments: 10 }), colour, m); }
  word(str, size, depth, colour, m = mtx(), { vertical = false, gap = 1.04 } = {}) {
    [...str].forEach((ch, i) => {
      const L = [...str].length, x = vertical ? -0.5 : (i - L / 2) * gap, y = vertical ? (L / 2 - 1 - i) * gap + 0.12 : 0.12;
      this.add(glyphGeo(ch, depth / size), colour, m.clone().multiply(mtx(x * size, y * size, 0, 0, size)));
    }); return this;
  }
  geometry() {
    const g = new T.BufferGeometry(), P = new Float32Array(this.count * 3), N = new Float32Array(this.count * 3), K = new Float32Array(this.count * 3); let o = 0;
    for (const [p, n, c] of this.parts) { P.set(p, o); N.set(n, o); K.set(c, o); o += p.length; }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); this.parts = []; return g;
  }
  mesh(mat = M.paper, shadow = true) { const o = new T.Mesh(this.geometry(), mat); o.castShadow = shadow && mat !== M.glow && mat !== M.disc; o.receiveShadow = o.castShadow; return o; }
  many(list, mat = M.paper, shadow = true) {
    const o = new T.InstancedMesh(this.geometry(), mat, list.length); list.forEach((m, i) => o.setMatrixAt(i, m));
    o.castShadow = shadow && mat !== M.glow; o.receiveShadow = o.castShadow; o.frustumCulled = false; return o;
  }
}
export const paper = (fn, mat, shadow) => { const p = new Paper(); fn(p); return p.mesh(mat, shadow); };
const BOX = new T.BoxGeometry(1, 1, 1);
export const shape = (pts) => new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
const glyphCache = {};
export function glyphGeo(ch, depth) {
  const k = ch + depth.toFixed(3); if (glyphCache[k]) return glyphCache[k];
  const sp = new T.ShapePath(), re = /([MLQCZ])([^MLQCZ]*)/g; let m;
  while ((m = re.exec(GLYPHS[ch] || ''))) {
    const v = m[2].trim().split(/\s+/).map(Number);
    if (m[1] === 'M') sp.moveTo(v[0], v[1]); else if (m[1] === 'L') sp.lineTo(v[0], v[1]);
    else if (m[1] === 'Q') sp.quadraticCurveTo(...v); else if (m[1] === 'C') sp.bezierCurveTo(...v);
  }
  return (glyphCache[k] = new T.ExtrudeGeometry(sp.toShapes(), { depth, bevelEnabled: false, curveSegments: 3 }));
}

/* ---------- ground and mountains ---------- */
export function terrain(w, d, nx, nz, h, colour, cx = 0, cz = 0) {
  const p = new Paper(), g = new T.BufferGeometry(), P = new Float32Array(nx * nz * 18); let o = 0;
  const X = (i) => cx - w / 2 + (w * i) / nx, Z = (j) => cz - d / 2 + (d * j) / nz;
  const H = []; for (let j = 0; j <= nz; j++) { H[j] = []; for (let i = 0; i <= nx; i++) H[j][i] = h(X(i), Z(j)); }
  const put = (i, j) => { P[o++] = X(i); P[o++] = H[j][i]; P[o++] = Z(j); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    if ((i + j) & 1) { put(i, j); put(i, j + 1); put(i + 1, j); put(i + 1, j); put(i, j + 1); put(i + 1, j + 1); }
    else { put(i, j); put(i, j + 1); put(i + 1, j + 1); put(i, j); put(i + 1, j + 1); put(i + 1, j); }
  }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); return p.add(g, colour);
}
// a flat, cut-out mountain range with a snow line, like a stage flat
export function range(p, { w, h, base = -8, z, depth = 1.2, seed = 1, peaks = 7, top, foot, snow, rough = 1, x0 = 0, sides, footAt = base }) {
  const N = 90, pts = [], r = rng(seed), pk = Array.from({ length: peaks }, (_, i) => [((i + 0.2 + r() * 0.6) / peaks - 0.5) * w, (0.55 + r() * 0.45) * h, w / peaks * (0.7 + r() * 0.5)]);
  const f = (x) => { let y = 0; for (const [px, py, pw] of pk) y = Math.max(y, py * (1 - Math.pow(Math.abs(x - px) / pw, 0.86))); return y + (noise(x * 0.35 + seed * 9, seed) - 0.5) * 1.6 * rough; };
  for (let i = 0; i <= N; i++) { const x = -w / 2 + (w * i) / N; pts.push([x, f(x)]); }
  const T0 = C(top), F0 = C(foot);
  const grad = (x, y) => _col.copy(F0).lerp(T0, smooth(footAt, h * 0.75, y));
  p.cut([[-w / 2, base], ...pts, [w / 2, base]].reverse(), depth, sides ? (x, y, zz, nx, ny, nz) => (Math.abs(nz) > 0.5 ? grad(x, y) : C(sides)) : grad, mtx(x0, 0, z));
  if (snow) {
    const cap = pts.filter(([, y]) => y > h * 0.42).length > 4;
    if (cap) { let run = []; const flush = () => { if (run.length > 3) { const under = run.map(([x, y], i) => [x, Math.max(h * 0.4, y - (y - h * 0.4) * (0.42 + 0.34 * noise(x * 0.9, seed * 3 + 1)) * (i % 2 ? 1 : 0.55))]); under[0] = run[0]; under[under.length - 1] = run[run.length - 1]; p.cut([...run, ...under.slice(1, -1).reverse()].reverse(), 0.5, snow, mtx(x0, 0.05, z + depth)); } run = []; };
      for (const q of pts) if (q[1] > h * 0.42) run.push(q); else flush(); flush(); }
  }
}
export function cedar(p, { x = 0, y = 0, z = 0, s = 1, snow = 0.7, green = '#1f4a3d', dark = '#17382f', tiers = 4 } = {}) {
  p.cyl(x, y, z, 0.16 * s, 0.12 * s, 1.1 * s, '#4a342b', 5);
  for (let i = 0; i < tiers; i++) {
    const k = i / tiers, r = (1.25 - k * 0.95) * s, yy = y + (0.7 + i * 0.86) * s;
    p.add(new T.ConeGeometry(r, 1.5 * s, 7), i % 2 ? green : dark, mtx(x, yy + 0.75 * s, z, i * 0.7));
    if (snow > 0) p.add(new T.ConeGeometry(r * (0.55 + 0.35 * snow), 1.15 * s, 7), '#f4f8fb', mtx(x, yy + 0.98 * s, z, i * 0.7));
  }
}
// low rounded cloud bands from old picture scrolls (suyari-gasumi)
export function kasumi(p, x, y, z, w, colour, seed = 1, depth = 0.35) {
  const r = rng(seed); const n = 2 + Math.floor(r() * 2), h = clamp(w * 0.034, 0.9, 3.4);
  for (let i = 0; i < n; i++) { const ww = w * (0.5 + r() * 0.5), ox = (r() - 0.5) * w * 0.5; const s = new T.Shape(); s.moveTo(-ww / 2, 0); s.lineTo(ww / 2, 0); s.absarc(ww / 2, h / 2, h / 2, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-ww / 2, h); s.absarc(-ww / 2, h / 2, h / 2, Math.PI / 2, Math.PI * 1.5, false); p.cut(s, depth, colour, mtx(x + ox, y + i * h * 0.91, z + i * 0.12)); }
}

/* ---------- buildings ---------- */
// Curved Japanese roof. w/d are eave sizes, ridge is the ridge length.
export function roof(p, x, y, z, w, d, h, { ridge = 0, lift = 0.35, colour = '#3a4152', under = '#2a2f3d', snow = 0, ry = 0 } = {}) {
  const K = 6, S = 6, ring = (s) => {
    const out = [], hw = lerp(w / 2, ridge / 2, s), hd = lerp(d / 2, 0.02, s), yy = h * Math.pow(s, 1.45);
    for (let side = 0; side < 4; side++) for (let i = 0; i < S; i++) {
      const u = (i / S) * 2 - 1, corner = Math.pow(Math.abs(u), 3) * lift * (1 - s) * (1 - s);
      out.push(side === 0 ? [u * hw, yy + corner, hd] : side === 1 ? [hw, yy + corner, -u * hd] : side === 2 ? [-u * hw, yy + corner, -hd] : [-hw, yy + corner, u * hd]);
    } return out;
  };
  const P = [], push = (...v) => v.forEach((q) => P.push(...q)); let prev = ring(0); const eave = prev, n = prev.length;
  for (let k = 1; k <= K; k++) { const cur = ring(k / K); for (let i = 0; i < n; i++) { const j = (i + 1) % n; push(prev[i], prev[j], cur[j], prev[i], cur[j], cur[i]); } prev = cur; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); const m = mtx(x, y, z, ry);
  p.add(g, colour, m);
  if (snow) { const g2 = g.clone(); p.add(g2, '#f3f7fb', m.clone().multiply(mtx(0, 0.16 * snow, 0, 0, 0.96, 1.03, 0.96))); }
  const U = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; U.push(...eave[j], ...eave[i], 0, -0.02, 0); }
  const gu = new T.BufferGeometry(); gu.setAttribute('position', new T.BufferAttribute(new Float32Array(U), 3)); p.add(gu, under, m);
  if (ridge) p.add(BOX, colour, m.clone().multiply(mtx(0, h + 0.08, 0, 0, ridge + 0.5, 0.28, 0.34)));
}
// steep straight gable, ridge along x
export function gable(p, x, y, z, w, d, h, colour, { over = 0.5, thick = 0.22, snow = 0, ry = 0, end = '#efe6d2' } = {}) {
  p.at(mtx(x, y, z, ry), () => {
    p.cut([[-d / 2, 0], [d / 2, 0], [0, h]], w - over, end, mtx(-(w - over) / 2, 0, 0, Math.PI / 2));
    const a = Math.atan2(h, d / 2), l = Math.hypot(h, d / 2) + over;
    for (const s of [1, -1]) {
      const cy = h - Math.sin(a) * l / 2, cz = s * Math.cos(a) * l / 2;
      p.add(BOX, colour, mtx(0, cy + thick / 2, cz, 0, w + over, thick, l, s * a));
      if (snow) p.add(BOX, '#f3f7fb', mtx(0, cy + thick + snow * 0.5, cz, 0, w + over * 0.7, snow, l * 0.95, s * a));
    }
  });
}
export function torii(p, { x = 0, y = 0, z = 0, ry = 0, w = 3, h = 3.6, red = '#e0402a', dark = '#1d1b26' } = {}) {
  p.at(mtx(x, y, z, ry), () => {
    for (const s of [-1, 1]) { p.add(new T.CylinderGeometry(0.15, 0.19, h, 9), red, mtx(s * w / 2, h / 2, 0, 0, 1, 1, 1, 0, s * 0.03)); p.cyl(s * (w / 2 + 0.05), 0, 0, 0.25, 0.22, 0.4, dark, 9); }
    p.box(0, h * 0.74, 0, w + 0.75, 0.22, 0.17, red); p.box(0, h * 0.8, 0, 0.32, h * 0.17, 0.1, red);
    const L = w / 2 + 0.75, top = [], bot = []; for (let i = 0; i <= 10; i++) { const u = (i / 10) * 2 - 1; const yy = 0.2 * Math.pow(Math.abs(u), 2.4); top.push([u * (L + 0.1), yy + 0.24]); bot.push([u * L, yy]); }
    p.cut([...bot, ...top.slice().reverse()], 0.3, red, mtx(0, h - 0.06, -0.15)); p.cut([...bot.map(([a, b]) => [a * 1.05, b]), ...top.map(([a, b]) => [a * 1.05, b - 0.08]).reverse()], 0.42, dark, mtx(0, h + 0.17, -0.21));
  });
}
export function pagoda(p, x, y, z, s = 1, { snow = 0, wall = '#c8452f', tile = '#3b4358' } = {}) {
  p.at(mtx(x, y, z, 0, s), () => {
    p.box(0, 0, 0, 5.6, 0.6, 5.6, '#b9b4aa'); let yy = 0.6;
    for (let i = 0; i < 5; i++) {
      const w = 3.7 - i * 0.36; p.box(0, yy, 0, w, 1.7, w, wall);
      for (const q of [0, 1, 2, 3]) p.at(mtx(0, yy, 0, q * Math.PI / 2), () => { p.box(0, 0.15, w / 2, w * 0.3, 1.2, 0.08, '#2a2430'); for (const e of [-1, 1]) p.box(e * w * 0.33, 0.35, w / 2, w * 0.18, 0.8, 0.07, '#f5ead0'); p.box(0, -0.02, w / 2 + 0.35, w + 0.9, 0.12, 0.5, '#8d2c20'); });
      roof(p, 0, yy + 1.65, 0, w + 3.1, w + 3.1, 1.15, { ridge: 0.1, lift: 0.5, colour: tile, under: '#8d2c20', snow }); yy += 2.35;
    }
    p.cyl(0, yy + 0.2, 0, 0.12, 0.06, 4.2, '#c9a13b', 6); for (let i = 0; i < 7; i++) p.cyl(0, yy + 1 + i * 0.38, 0, 0.42 - i * 0.03, 0.42 - i * 0.03, 0.1, '#e0b648', 10);
  });
}
export function lantern(p, g, x, y, z, s = 1, colour = '#ff7a3c') { // p paper, g glow
  p.cyl(x, y + 0.92 * s, z, 0.2 * s, 0.2 * s, 0.1 * s, '#1d1b26', 9); p.cyl(x, y - 0.04 * s, z, 0.2 * s, 0.2 * s, 0.1 * s, '#1d1b26', 9);
  for (let i = 0; i < 5; i++) { const r = [0.26, 0.36, 0.4, 0.36, 0.26][i] * s; g.cyl(x, y + (0.05 + i * 0.175) * s, z, r, [0.36, 0.4, 0.36, 0.26, 0.2][i] * s, 0.17 * s, i % 2 ? colour : _col.set(colour).offsetHSL(0, 0, 0.06).getStyle(), 9); }
}

/* ---------- travellers and transport ---------- */
export const FIVE = [ // Rob, Kristen, Marcus, Christian, Veronica
  { body: '#23408f', hair: '#3b2a24', sash: '#f4c545' }, { body: '#e0402a', hair: '#5a3524', sash: '#f7f3ea' }, { body: '#f0ab1c', hair: '#2a2026', sash: '#23408f' },
  { body: '#1f8a72', hair: '#2f221e', sash: '#f7f3ea' }, { body: '#f07fa4', hair: '#4a2b22', sash: '#7b1e3b' }];
export function kokeshi(p, who, { x = 0, y = 0, z = 0, ry = 0, s = 1, hat = true, skis = false, bath = false, umbrella } = {}) {
  p.at(mtx(x, y, z, ry, s), () => {
    if (!bath) { const g = new T.LatheGeometry([[0, 0], [0.34, 0], [0.38, 0.1], [0.33, 0.55], [0.24, 0.95], [0, 0.98]].map(([a, b]) => new T.Vector2(a, b)), 12); p.add(g, (X, Y, Z) => C(who.body)); p.cyl(0, 0.44, 0, 0.375, 0.355, 0.14, who.sash, 12); }
    const hy = bath ? 0.2 : 1.24; p.ball(0, hy, 0, 0.34, '#f6dcc0', 2, 0.94); p.add(new T.SphereGeometry(0.365, 12, 6, 0, 6.29, 0, 1.25), who.hair, mtx(0, hy + 0.01, -0.02, 0, 1, 0.98, 1, -0.24));
    for (const e of [-1, 1]) p.box(e * 0.12, hy - 0.06, 0.32, 0.055, 0.05, 0.03, '#1d1b26'); p.box(0, hy - 0.17, 0.315, 0.07, 0.035, 0.03, '#d8412f');
    if (bath) p.box(0, hy + 0.32, 0, 0.42, 0.1, 0.3, '#ffffff'); else if (hat) { p.add(new T.SphereGeometry(0.385, 12, 5, 0, 6.29, 0, 1.15), who.body, mtx(0, hy + 0.05, 0, 0, 1, 1, 1, -0.12)); p.ball(0, hy + 0.46, -0.05, 0.1, '#ffffff', 1); }
    if (skis) { for (const e of [-1, 1]) { p.box(e * 0.2, -0.05, 0.1, 0.12, 0.05, 2, who.sash); p.bar([e * 0.42, 0.75, 0.1], [e * 0.62, 0, -0.5], 0.025, '#555', 4); } }
    if (umbrella) { p.cyl(0.42, 0.5, 0, 0.025, 0.025, 1.6, '#5a3b2a', 4); p.cone(0.42, 1.85, 0, 0.95, 0.42, umbrella, 12); }
  });
}
// boxy people mover, nose toward +z, wheels on y=0
export function van(p, g) {
  const W = 1.86, body = [[-2.45, 0.42], [2.42, 0.42], [2.5, 0.85], [2.32, 1.12], [1.62, 1.28], [0.95, 1.9], [-2.3, 1.93], [-2.48, 1.5]];
  const side = mtx(-W / 2, 0, 0, -Math.PI / 2, 1, 1, 1); // shape x -> z
  const turn = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0)).setPosition(W / 2, 0, 0);
  p.cut(body, W, ['#f5f5f2', '#fdfdfb'], turn);
  const glass = [[1.42, 1.3], [0.88, 1.8], [-2.2, 1.82], [-2.32, 1.3]];
  const tg = turn.clone().setPosition(W / 2 + 0.02, 0, 0); p.cut(glass, W + 0.04, '#232838', tg);
  for (const z of [0.25, -0.95]) p.box(0, 1.28, z, W + 0.07, 0.55, 0.09, '#f5f5f2');
  p.add(BOX, '#232838', mtx(0, 1.62, 1.31, 0, W * 0.9, 0.86, 0.06, -0.82)); p.box(0, 1.36, -2.47, W * 0.84, 0.42, 0.06, '#232838');
  p.box(0, 0.55, 2.47, W * 0.72, 0.42, 0.1, '#aeb4bd'); for (let i = 0; i < 4; i++) p.box(0, 0.6 + i * 0.09, 2.52, W * 0.68, 0.03, 0.05, '#4c5362');
  for (const x of [-1, 1]) { for (const z of [1.55, -1.5]) { p.add(new T.CylinderGeometry(0.36, 0.36, 0.24, 14), '#1c1c24', mtx(x * (W / 2 - 0.08), 0.36, z, 0, 1, 1, 1, 0, Math.PI / 2)); p.add(new T.CylinderGeometry(0.2, 0.2, 0.26, 8), '#c8ccd2', mtx(x * (W / 2 - 0.08), 0.36, z, 0, 1, 1, 1, 0, Math.PI / 2)); }
    g.box(x * 0.72, 0.9, 2.44, 0.34, 0.14, 0.14, '#fff3c4'); g.box(x * 0.78, 0.95, -2.47, 0.22, 0.36, 0.08, '#ff3b2f'); }
}
export function plane(p, g) { // nose +x
  const prof = [[0, -9], [0.35, -8.6], [0.8, -6.6], [1.05, -4], [1.08, 4.6], [0.9, 6.4], [0.55, 7.5], [0, 8.1]].map(([a, b]) => new T.Vector2(a, b));
  p.add(new T.LatheGeometry(prof, 14), (x, y, z, nx, ny) => C(ny < -0.72 ? '#cfd6df' : '#fbfbf9'), mtx(0, 0, 0, 0, 1, 1, 1, 0, -Math.PI / 2));
  for (const s of [1, -1]) {
    p.add(new T.ExtrudeGeometry(shape([[1.9, 0], [-1.4, 0], [-4.1, 8.4], [-3.1, 8.4]].map(([a, b]) => [a, b])), { depth: 0.16, bevelEnabled: false }), ['#e8edf2', '#ffffff'], mtx(0.6, -0.35, 0, 0, 1, s, 1, Math.PI / 2 * 1.0, 0));
    p.add(new T.ExtrudeGeometry(shape([[0.8, 0], [-0.8, 0], [-1.9, 3], [-1.2, 3]]), { depth: 0.12, bevelEnabled: false }), ['#e8edf2', '#ffffff'], mtx(-7.3, 0.4, 0, 0, 1, s, 1, Math.PI / 2, 0));
    p.add(new T.CylinderGeometry(0.42, 0.36, 1.7, 10), '#e0402a', mtx(1, -0.95, s * 2.7, 0, 1, 1, 1, 0, Math.PI / 2));
  }
  p.cut([[-6, 0.7], [-8.6, 0.6], [-9.6, 3.9], [-8.4, 3.9]], 0.2, '#e0402a', mtx(0, 0, -0.1));
  for (let i = 0; i < 17; i++) for (const s of [1, -1]) g.box(-5 + i * 0.62, 0.18, s * 1.045, 0.26, 0.3, 0.05, '#ffe9a8');
}
// origami crane, two wing meshes hinged for flapping
export function crane(colour) {
  const o = new T.Group(), light = C(colour).lerp(C('#ffffff'), 0.35), tri = (list) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(list.flat(2)), 3)); return g; };
  const body = new Paper(); const n = [0, 0.1, 0.9], tail = [0, 0.95, -1.75], head = [0, 1.05, 1.75], beak = [0, 0.75, 2.25], bl = [0, -0.35, 0], L = [-0.28, 0.1, 0], R = [0.28, 0.1, 0], back = [0, 0.32, 0];
  body.add(tri([[L, bl, n], [n, bl, R], [R, bl, [0, 0.1, -0.9]], [[0, 0.1, -0.9], bl, L], [L, n, back], [n, R, back], [R, [0, 0.1, -0.9], back], [[0, 0.1, -0.9], L, back], [[-0.12, 0.1, 0.7], [0.12, 0.1, 0.7], head], [[0.12, 0.1, 0.7], [0, -0.1, 0.75], head], [[0, -0.1, 0.75], [-0.12, 0.1, 0.7], head], [head, [0, 0.85, 1.7], beak], [[-0.12, 0.1, -0.7], tail, [0.12, 0.1, -0.7]], [[0, -0.1, -0.75], tail, [-0.12, 0.1, -0.7]], [[0.12, 0.1, -0.7], tail, [0, -0.1, -0.75]]]), (x, y, z, nx) => (nx > 0 ? light : C(colour)));
  o.add(body.mesh(M.two)); o.wings = [];
  for (const s of [1, -1]) { const w = new Paper(); w.add(tri([[[0, 0.05, 0.62], [s * 2.1, 0.15, -0.15], [0, 0.18, 0]], [[0, 0.18, 0], [s * 2.1, 0.15, -0.15], [0, 0.05, -0.62]]]), (x, y, z) => (z > 0 ? light : C(colour))); const m = w.mesh(M.two); o.add(m); o.wings.push([m, s]); }
  o.flap = (t) => { for (const [m, s] of o.wings) m.rotation.z = s * (0.18 + 0.55 * Math.sin(t)); }; return o;
}
export function flock(scale = 1) {
  const g = new T.Group(); g.birds = FIVE.map((w, i) => { const c = crane(['#ffffff', '#ffd2c8', '#ffe08a', '#c9ecdf', '#ffc9da'][i]); c.scale.setScalar(scale * (1 - i * 0.03)); g.add(c); return c; });
  g.fly = (path, u, time, spread = 1) => g.birds.forEach((b, i) => { const k = clamp(u - i * 0.03 * spread, 0, 1), a = path.getPoint(k), d = path.getTangent(k); b.position.copy(a); b.position.x += Math.sin(i * 2.4) * 2.2 * spread; b.position.y += Math.cos(i * 1.7) * 1.1 * spread + Math.sin(time * 1.3 + i) * 0.25; b.lookAt(b.position.clone().add(d)); b.flap(time * 5.2 + i * 1.1); });
  return g;
}
export const curve = (pts, closed = false) => new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), closed, 'centripetal');
export function ribbon(path, w, colour, { n = 160, y = 0.05, u0 = 0, u1 = 1 } = {}) {
  const P = [], up = new T.Vector3(0, 1, 0); let pl, pr;
  for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), a = path.getPoint(u), t = path.getTangent(u), r = t.cross(up).normalize().multiplyScalar(w / 2); const l1 = [a.x - r.x, a.y + y, a.z - r.z], r1 = [a.x + r.x, a.y + y, a.z + r.z]; if (pl) P.push(...pl, ...pr, ...r1, ...pl, ...r1, ...l1); pl = l1; pr = r1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return new Paper().add(g, colour);
}
export function puffs(n, area, y, seed, hex, opacity) { // slow rising steam
  const mat = ghost(hex, opacity), g = new T.Group(), r = rng(seed), geo = new T.IcosahedronGeometry(1, 2);
  g.items = Array.from({ length: n }, () => { const m = new T.Mesh(geo, mat); m.userData = { x: (r() - 0.5) * area[0], z: (r() - 0.5) * area[1], p: r(), s: 0.5 + r() * 0.9, w: r() * 6 }; g.add(m); return m; });
  g.tick = (time) => g.items.forEach((m) => { const u = m.userData, k = (time * 0.07 + u.p) % 1; m.position.set(u.x + Math.sin(time * 0.4 + u.w) * 0.6 * k, y + k * 5, u.z + k * 0.8); m.scale.set(u.s * (0.35 + k * 1.5), u.s * (0.25 + k * 0.8), u.s * (0.35 + k * 1.2)).multiplyScalar(Math.sin(Math.PI * Math.min(1, k * 1.05)) + 0.001); });
  return g;
}
