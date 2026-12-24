// Renders one paper scene at a time behind the page.
import { T, uni, lerp, clamp, smooth, rng } from './kit.js';

const LOAD = {
  hero: () => import('./scenes/hero.js'), haneda: () => import('./scenes/haneda.js'), drive: () => import('./scenes/drive.js'),
  hakuba: () => import('./scenes/hakuba.js'), okuhida: () => import('./scenes/okuhida.js'), kyoto: () => import('./scenes/kyoto.js'),
  osaka: () => import('./scenes/osaka.js'), shinkansen: () => import('./scenes/shinkansen.js'), tokyo: () => import('./scenes/tokyo.js'), home: () => import('./scenes/home.js'),
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mixEnv = (a, b, t) => { const o = {}; for (const k in a) { const p = a[k], q = b[k] ?? p; if (typeof p === 'number') o[k] = lerp(p, q, t); else { const P = typeof p === 'string' ? hex(p) : p, Q = typeof q === 'string' ? hex(q) : q; o[k] = P.map((v, i) => lerp(v, Q[i], t)); } } return o; };
const track = (keys, t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; if (keys.length === 1) return [0, 0, 0]; return [i, i + 1, clamp((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))]; };

export class World {
  constructor(canvas, { small = false } = {}) {
    this.small = small; this.scenes = {}; this.current = null; this.time = 0;
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }));
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.autoClear = true;
    this.scene = new T.Scene(); this.scene.fog = new T.Fog(0xffffff, 10, 100);
    this.cam = new T.PerspectiveCamera(42, 1, 0.3, 700); this.scene.add(this.cam);
    this.hemi = new T.HemisphereLight(0xffffff, 0x888888, 1); this.sun = new T.DirectionalLight(0xffffff, 2); this.sun.castShadow = true;
    const s = small ? 1024 : 2048; this.sun.shadow.mapSize.set(s, s); const c = this.sun.shadow.camera; c.left = -46; c.right = 46; c.top = 46; c.bottom = -46; c.near = 1; c.far = 240; this.sun.shadow.bias = -0.0012; this.sun.shadow.normalBias = 0.05;
    this.lamp = new T.PointLight(0xffb066, 0, 60, 1.4); // one warm lamp for lanterns and lit windows
    this.scene.add(this.hemi, this.sun, this.sun.target, this.lamp);
    // printed sky: a bokashi gradient with the dark band along the top edge
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const v3 = () => ({ value: new T.Vector3() });
    this.sky = new T.Mesh(tri, new T.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, uniforms: { top: v3(), mid: v3(), hor: v3(), band: v3(), h: { value: 0.4 }, asp: { value: 1 }, uGrain: uni.uGrain },
      vertexShader: 'varying vec2 u; void main(){ u = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `varying vec2 u; uniform vec3 top, mid, hor, band; uniform float h, asp; uniform sampler2D uGrain;
        void main(){ float y = (u.y - h) * 1.25; vec3 c = mix(hor, mid, smoothstep(0.0, 0.34, y)); c = mix(c, top, smoothstep(0.24, 0.86, y));
          float n = texture2D(uGrain, u * vec2(asp, 1.0) * 2.2).r; float b = smoothstep(0.84, 1.0, u.y + (n - 0.5) * 0.10); c = mix(c, band, b * 0.85);
          c *= 1.0 + (n - 0.5) * 0.10; gl_FragColor = vec4(c, 1.0); }` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    // snow
    const N = small ? 700 : 1500, P = new Float32Array(N * 3), S = new Float32Array(N), q = rng(3); for (let i = 0; i < N; i++) { P[i * 3] = q(); P[i * 3 + 1] = q(); P[i * 3 + 2] = q(); S[i] = q(); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(P, 3)); sg.setAttribute('s', new T.BufferAttribute(S, 1));
    this.snow = new T.Points(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, amt: { value: 0 }, c: { value: new T.Vector3() }, px: { value: 1 } },
      vertexShader: `attribute float s; uniform float t, amt, px; uniform vec3 c; varying float a;
        void main(){ vec3 box = vec3(60.0, 36.0, 60.0); vec3 p = position * box; p.y -= t * (1.6 + s * 1.8); p.x += sin(t * 0.6 + s * 40.0) * 1.4 + t * 0.5; p = mod(p - c, box) - box * 0.5 + c;
          vec4 m = viewMatrix * vec4(p, 1.0); a = step(s, amt) * smoothstep(1.0, 5.0, -m.z) * (1.0 - smoothstep(24.0, 32.0, -m.z)); gl_Position = projectionMatrix * m; gl_PointSize = px * (0.10 + s * 0.12) * 900.0 / max(1.0, -m.z) * 0.12 + 1.0; }`,
      fragmentShader: 'varying float a; void main(){ vec2 q = gl_PointCoord - 0.5; if (a < 0.02 || dot(q, q) > 0.25) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, a * 0.92); }' }));
    this.snow.frustumCulled = false; this.scene.add(this.snow);
    this.out = { pos: new T.Vector3(), look: new T.Vector3() }; this.sway = { x: 0, y: 0 }; this.paths = {};
  }
  async ensure(id) {
    const e = (this.scenes[id] ||= {}); if (e.ready || e.loading) return e.loading;
    return (e.loading = LOAD[id]().then(({ default: def }) => {
      const b = def.build(); b.group.visible = false; this.scene.add(b.group); Object.assign(e, def, b, { ready: true });
      if (def.cam) { const c = (k) => new T.CatmullRomCurve3(def.cam.map((q) => new T.Vector3(...q[k])), false, 'centripetal'); e.pc = c(1); e.lc = c(2); }
    }));
  }
  show(id) { if (this.current === id) return; for (const k in this.scenes) if (this.scenes[k].group) this.scenes[k].group.visible = k === id; this.current = id; }
  size(w, h, dpr) { this.w = w; this.h = h; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.sky.material.uniforms.asp.value = w / h; this.snow.material.uniforms.px.value = dpr * (h / 900); }
  // t scene time 0..1, side -1..1 pushes the subject away from the card, lift 0..1 raises it on phones
  render(id, t, dt, side = 0, lift = 0) {
    const e = this.scenes[id]; if (!e?.ready) { this.ensure(id); return false; }
    this.show(id); e.group.visible = true; this.time += dt; const { cam, out } = this;
    e.update(t, this.time);
    if (e.camera) e.camera(t, this.time, out);
    else { const [i, , f] = track(e.cam, t), n = e.cam.length - 1, u = (i + smooth(0, 1, f)) / n; e.pc.getPoint(u, out.pos); e.lc.getPoint(u, out.look); }
    const tall = clamp(1.05 - cam.aspect, 0, 0.6); cam.fov = 42 + tall * 38; // phones see a taller slice
    cam.position.copy(out.pos); const d = out.pos.distanceTo(out.look); cam.up.set(0, 1, 0); cam.lookAt(out.look);
    cam.translateX(this.sway.x * Math.min(1.6, d * 0.02) + Math.sin(this.time * 0.35) * 0.05); cam.translateY(-this.sway.y * Math.min(0.9, d * 0.012) + Math.sin(this.time * 0.5) * 0.04); cam.lookAt(out.look);
    cam.setViewOffset(this.w, this.h, -side * this.w * 0.17, lift * this.h * 0.2, this.w, this.h); cam.updateProjectionMatrix();
    // light and air
    const [a, b, f] = track(e.env, t), E = mixEnv(e.env[a][1], e.env[b][1], f), sk = this.sky.material.uniforms;
    for (const k of ['top', 'mid', 'hor', 'band']) sk[k].value.set(...E[k]);
    const dir = cam.getWorldDirection(new T.Vector3()), pitch = Math.asin(dir.y), half = Math.tan((cam.fov * Math.PI) / 360); sk.h.value = 0.5 - Math.tan(pitch) / (2 * half) + lift * 0.2;
    this.scene.fog.color.setRGB(...E.hor, T.SRGBColorSpace); this.scene.fog.near = E.fog[0]; this.scene.fog.far = E.fog[1];
    const m = uni.uMist.value; m.x = E.mist[0]; m.y = E.mist[1]; m.z = E.mist[2]; m.w = E.mist[3]; uni.uLit.value = E.lit;
    this.hemi.color.setRGB(...E.sky, T.SRGBColorSpace); this.hemi.groundColor.setRGB(...E.ground, T.SRGBColorSpace); this.hemi.intensity = E.hemi; this.sun.color.setRGB(...E.sun, T.SRGBColorSpace); this.sun.intensity = E.sunI;
    const lp = E.lamp || [0, 0, 0, 0]; this.lamp.intensity = lp[3]; this.lamp.position.set(lp[0], lp[1], lp[2]);
    const c = this.sun.target.position; c.copy(out.look).sub(out.pos).setLength(Math.min(38, d * 0.6)).add(out.pos); c.y = Math.min(c.y, 12); c.set(Math.round(c.x / 2) * 2, Math.round(c.y / 2) * 2, Math.round(c.z / 2) * 2);
    this.sun.position.set(...E.dir).normalize().multiplyScalar(110).add(c);
    this.snow.visible = E.snow > 0.01; this.snow.material.uniforms.t.value = this.time; this.snow.material.uniforms.amt.value = E.snow; this.snow.material.uniforms.c.value.copy(cam.position);
    this.r.render(this.scene, cam); return true;
  }
}
