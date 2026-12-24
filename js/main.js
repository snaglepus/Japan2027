// Scroll story: page position drives the paper scenes, the cloud bands, the map and the station sign.
import { World } from './world.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), DEBUG = new URLSearchParams(location.search).has('debug');
const Q = new URLSearchParams(location.search);
if (Q.has('sheet')) { // contact sheet for checking: press n for the next set
  const [w, h] = Q.get('sheet').split('x').map(Number), cols = w < 700 ? 4 : 2, k = Math.min((innerWidth / cols) / w, (innerHeight / (w < 700 ? 1 : 2)) / h), n = w < 700 ? 4 : 4, L = ['hero:0', 'hero:.75', 'route:0.02', 'route:.35', 'route:.62', 'route:.99'];
  $$('.ch').forEach((c) => { L.push(...['y-.35', 'y.25', 'y.8'].slice(0, c.id === 'haneda' || c.id === 'okuhida' ? 3 : 2).map((v) => c.id + ':' + v)); $$('.card', c).forEach((q) => L.push(c.id + ':' + q.dataset.cam)); }); L.push('x:#plan', 'x:#todo', 'x:#stamps', 'x:footer'); let i = -n; if (Q.has('i')) i = +Q.get('i') - n;
  addEventListener('keydown', (e) => { if (e.key !== 'n' && e.key !== 'b') return; i += e.key === 'n' ? n : -n; document.body.innerHTML = L.slice(i, i + n).map((v, j) => { const u = new URL(location); u.searchParams.delete('sheet'); u.searchParams.set('at', v); return `<iframe src="${u}" style="position:fixed;border:0;width:${w}px;height:${h}px;transform-origin:0 0;transform:translate(${(j % cols) * w * k}px,${Math.floor(j / cols) * h * k}px) scale(${k * 0.99})"></iframe>`; }).join('') + `<b style="position:fixed;bottom:0;right:0;background:#fff">${i} ${L.slice(i, i + n)}</b>`; });
  document.body.innerHTML = 'ready'; throw new Error('sheet');
}
let panel; const say = (m) => { if (!DEBUG) return; if (!panel) { panel = document.body.appendChild(document.createElement('pre')); panel.style.cssText = 'position:fixed;right:0;bottom:0;z-index:99;background:#000;color:#0f0;font:12px monospace;padding:4px;margin:0;max-width:60vw;white-space:pre-wrap'; $$('main,dialog,footer,#sign').forEach((e) => e.setAttribute('aria-hidden', 'true')); } panel.textContent = m; };
if (DEBUG) { say('start'); addEventListener('error', (e) => say('ERR ' + e.message + ' ' + e.filename + ':' + e.lineno)); addEventListener('unhandledrejection', (e) => say('REJ ' + (e.reason?.stack || e.reason))); }

/* ---------- things that work without any animation ---------- */
const sections = $$('main > section'), chapters = $$('.ch');
const names = sections.map((s) => ({ el: s, id: s.id, jp: s.dataset.jp, name: s.dataset.name }));
const dialog = $('#line'), signBtn = $('#sign button');
signBtn.addEventListener('click', () => dialog.showModal());
$('.close', dialog).addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
const go = (id, push = true) => {
  const el = document.getElementById(id); if (!el) return;
  const y = el.getBoundingClientRect().top + scrollY + (root.classList.contains('anim') && el.classList.contains('ch') ? innerHeight * 0.12 : 0);
  scrollTo({ top: id === 'top' ? 0 : y, behavior: 'instant' }); if (push) history.replaceState(null, '', '#' + id);
  const h = $('h1,h2', el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
};
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); if (dialog.open) dialog.close(); go(a.hash.slice(1)); });

{ // countdown, in Japan's calendar
  const jst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date()), days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), left = days(jst, '2027-01-30'), n = 1 - left;
  $('#count').textContent = left > 1 ? `${left} days to go.` : left === 1 ? 'We leave tomorrow.' : n <= 16 ? `Day ${n} of 16.` : '';
  $(`tr[data-day="${jst}"]`)?.classList.add('today');
}
let nowAt = -1;
function sign(y) {
  let i = 0; for (let k = 0; k < names.length; k++) if (names[k].top <= y + innerHeight * 0.45) i = k;
  const s = names[i], next = names[i + 1]; const p = clamp((y + innerHeight * 0.45 - s.top) / Math.max(1, (next?.top ?? root.scrollHeight) - s.top)); signBtn.style.setProperty('--p', p.toFixed(3));
  if (i === nowAt) return; nowAt = i; $('#s-jp').textContent = s.jp; $('#s-name').textContent = s.name; $('#s-prev').textContent = names[i - 1]?.name ?? 'Sydney'; $('#s-next').textContent = next?.name ?? 'Sydney';
  signBtn.style.setProperty('--line', getComputedStyle(s.el).getPropertyValue('--link').trim() || '#0b5f78');
  $$('a', dialog).forEach((a) => (a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}

/* ---------- layout ---------- */
let vh = innerHeight, stops = {}, mapTop = 0, mapH = 0, story = [];
const small = () => innerWidth <= 860;
function measure() {
  vh = innerHeight; const y = scrollY; for (const n of names) n.top = n.el.getBoundingClientRect().top + y;
  if (!root.classList.contains('anim')) return;
  story = [$('#top'), ...chapters].map((el) => {
    const r = el.getBoundingClientRect(), S = [];
    if (el.id === 'top') S.push([0, 0, 0]);
    for (const c of $$('[data-cam]', el)) { const q = c.getBoundingClientRect(), card = c.classList.contains('card'); let at = q.top + y + q.height / 2 - vh * (card && small() ? 0.62 : 0.5); if (S.length && at <= S.at(-1)[0]) at = S.at(-1)[0] + 1; S.push([at, +c.dataset.cam, card ? (c.classList.contains('l') ? 1 : -1) : 0]); }
    const title = $('.title', el); return { el, id: el.id === 'top' ? 'hero' : el.id, top: r.top + y, end: r.bottom + y, S, title, tTop: title ? title.getBoundingClientRect().top + y : 0 };
  });
  const m = $('#route').getBoundingClientRect(); mapTop = m.top + y; mapH = m.height;
}

/* ---------- animated version ---------- */
function start() {
  let world; const canvas = $('#world');
  try { world = DEBUG && new URLSearchParams(location.search).has('stub') ? { r: { info: { render: {} } }, sun: {}, sway: {}, size() {}, ensure: async () => {}, render(id) { root.style.background = `url(img/${id}.webp) center/cover fixed`; document.body.style.background = 'none'; return true; } } : new World(canvas, { small: small() }); } catch (e) { say('no WebGL: ' + e.message); root.classList.remove('anim'); return; }
  root.classList.add('anim');
  canvas.addEventListener('webglcontextlost', () => { root.classList.remove('anim'); measure(); });
  const kas = $('#kasumi'), N = 9, bands = Array.from({ length: N }, (_, i) => { const d = document.createElement('div'); d.style.top = `${i * 11.1 - 2}%`; kas.append(d); return { d, s: i % 2 ? 1 : -1, o: ((i * 5) % N) / N }; });
  chapters.forEach((c) => $$('.kanji span', c).forEach((s, i) => s.style.setProperty('--i', i + 1)));
  $$('#stamps li').forEach((l, i) => l.style.setProperty('--k', i));
  const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add(e.target.matches('.card') ? 'seen' : 'in')), { rootMargin: '0px 0px -14% 0px' });
  $$('.card').forEach((c) => seen.observe(c)); seen.observe($('#stamps ul').parentElement);
  const legs = $$('.leg'), rows = $$('.legs li'), dots = $$('.stops g'), mover = $('#mover'), len = legs.map((l) => l.getTotalLength()), kind = ['plane', 'car', 'car', 'car', 'train', 'train', 'plane'];

  let q = Math.min(devicePixelRatio || 1, small() ? 1.75 : 2), slow = 0, frames = 0, ts = 0, sd = 0, lf = 0, cur = '', last = performance.now(), W = 0, H = 0;
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;top:0;height:100lvh;width:0;visibility:hidden'; document.body.append(box);
  const resize = (force) => { const w = root.clientWidth, h = box.offsetHeight || innerHeight; if (force || w !== W || h !== H) { W = w; H = h; world.size(w, h, q); } measure(); };
  resize(true); new ResizeObserver(() => resize()).observe(document.body); addEventListener('resize', () => resize()); document.fonts?.ready.then(measure);
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (e) => { world.aim = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]; }, { passive: true });

  const order = story.map((s) => s.id); let warm = 0; const preload = () => { const id = order[warm++]; if (!id) return; world.ensure(id).then(() => (window.requestIdleCallback || setTimeout)(preload, { timeout: 900 })); };
  const place = (s, y) => { const S = s.S; let i = 0; while (i < S.length - 1 && y > S[i + 1][0]) i++; if (y <= S[0][0]) { const k = clamp((S[0][0] - y) / vh, 0, 1.6); return [S[0][1] - k * 0.05, S[0][2] * (1 - k)]; } if (i >= S.length - 1) return [S.at(-1)[1] + clamp((y - S.at(-1)[0]) / vh) * 0.03, S.at(-1)[2]]; const f = (y - S[i][0]) / (S[i + 1][0] - S[i][0]); return [lerp(S[i][1], S[i + 1][1], f), lerp(S[i][2], S[i + 1][2], ease(f))]; };

  function map(y) {
    const p = clamp((y - mapTop) / Math.max(1, mapH - vh)) * 7.6, at = Math.min(6, Math.floor(p));
    legs.forEach((l, i) => { const d = clamp((p - i) / 0.72); l.style.setProperty('--d', d); l.style.setProperty('--o', d > 0 ? 1 : 0); });
    rows.forEach((r, i) => r.classList.toggle('on', p < 7.3 && i === at && p - i > 0.3)); dots.forEach((g) => { const i = +g.dataset.leg; g.classList.toggle('on', p > i + 0.62 || (i === 5 && p > 0.62 && false)); });
    const f = clamp((p - at) / 0.72), pt = legs[at].getPointAtLength(len[at] * f); mover.setAttribute('transform', `translate(${pt.x} ${pt.y}) scale(${small() ? 1.5 : 1.05})`); mover.setAttribute('class', kind[at]);
  }
  function clouds(y) {
    let hit = null; for (const s of story) if (s.title) { const k = (y - s.tTop) / vh; if (k > -0.9 && k < 1.3) hit = [s, k]; s.on = s.title; }
    if (!hit) { if (kas.dataset.on) { kas.dataset.on = ''; bands.forEach((b) => (b.d.style.transform = 'translate3d(260vw,0,0)')); } return; }
    const [s, k] = hit; if (kas.dataset.on !== s.id) { kas.dataset.on = s.id; const c = getComputedStyle(s.el), a = [c.getPropertyValue('--c'), c.getPropertyValue('--c2')]; bands.forEach((b, i) => b.d.style.setProperty('--k', a[i % 2])); }
    bands.forEach((b) => { const i = ease(clamp((k + 0.82 - b.o * 0.3) / 0.46)), o = ease(clamp((k - 0.46 - b.o * 0.26) / 0.5)); b.d.style.transform = `translate3d(${((1 - i) * b.s - o * b.s) * 175}vw,0,0)`; });
    const v = clamp((k + 0.22) / 0.2) * (1 - clamp((k - 0.5) / 0.14)); s.title.firstElementChild.style.setProperty('--in', v.toFixed(3)); s.title.classList.toggle('hit', k > 0.12);
  }

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000), raw = now - last; last = now; const y = scrollY;
    sign(y); clouds(y); if (y > mapTop - vh && y < mapTop + mapH) map(y);
    // swap scenes while the clouds are closed
    let s = story[0]; for (const c of story) if (c.title && y >= c.tTop + vh * 0.12) s = c;
    const covered = (y > mapTop && y < mapTop + mapH - vh) || y > story.at(-1).end - 2; canvas.style.visibility = covered ? 'hidden' : 'visible'; if (covered || document.hidden) return;
    const [t, side] = place(s, y); if (cur !== s.id) { cur = s.id; ts = t; sd = side; const n = story[story.indexOf(s) + 1]; if (n) world.ensure(n.id); } const k = 1 - Math.exp(-dt * 7); ts += (t - ts) * k; sd += (side - sd) * k; lf += ((small() ? Math.abs(side) : 0) - lf) * k;
    if (world.aim) { world.sway.x += (world.aim[0] * 1.4 - world.sway.x) * dt * 3; world.sway.y += (world.aim[1] * 1.4 - world.sway.y) * dt * 3; }
    if (!world.render(s.id, ts, dt, small() ? 0 : sd, lf)) return;
    // keep it smooth on slower machines
    if (raw < 200 && ++frames > 20) { slow = slow * 0.95 + raw * 0.05; if (frames > 70 && slow > 26 && q > 0.7) { q = Math.max(0.7, q * 0.8); frames = 21; slow = 16; world.size(W, H, q); } else if (frames > 70 && slow > 30 && world.sun.castShadow) { world.sun.castShadow = false; frames = 21; slow = 16; } }
    if (DEBUG) say(`${s.id} t=${ts.toFixed(2)} ${slow.toFixed(0)}ms q=${q.toFixed(2)} calls=${world.r.info.render.calls} tris=${world.r.info.render.triangles} ${W}x${H}`);
  }
  world.ensure('hero').then(() => { root.classList.add('ready'); warm = 1; preload(); });
  const jump = () => { const at = new URLSearchParams(location.search).get('at'); if (at) { const [id, v] = at.split(':'), s = story.find((c) => c.id === id); if (s) { const S = s.S, w = +v; let i = 0; while (i < S.length - 2 && w > S[i + 1][1]) i++; scrollTo({ top: v === undefined ? s.tTop + vh * 0.2 : v[0] === 'y' ? s.tTop + vh * +v.slice(1) : lerp(S[i][0], S[i + 1]?.[0] ?? S[i][0], clamp((w - S[i][1]) / ((S[i + 1]?.[1] ?? 1) - S[i][1] || 1))), behavior: 'instant' }); } else if (id === 'x') { const e = $(v); scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }); } else if (id === 'route') scrollTo(0, mapTop + (mapH - vh) * +(v || 0)); } else if (location.hash.length > 1) go(location.hash.slice(1), false); };
  requestAnimationFrame(() => { measure(); jump(); requestAnimationFrame(frame); });
}

say(`calm=${calm.matches} gl2=${!!window.WebGL2RenderingContext}`);
if (calm.matches || !window.WebGL2RenderingContext) still(); else start();
if (!root.classList.contains('anim')) still();
function still() {
  measure(); const pic = (el, id) => el.style.setProperty('--still', `url(${new URL(`img/${id}.webp`, document.baseURI)})`); pic($('.hero'), 'hero'); chapters.forEach((c) => pic($('.scene', c), c.id));
  addEventListener('scroll', () => sign(scrollY), { passive: true }); addEventListener('resize', () => { measure(); sign(scrollY); }); sign(scrollY); document.fonts?.ready.then(() => { measure(); sign(scrollY); });
  if (location.hash.length > 1) go(location.hash.slice(1), false);
}
