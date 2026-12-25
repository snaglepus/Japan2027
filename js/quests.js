// Side quests. The words live in index.html, one <details class="q"> on each day's card.
// This file shows them in a single sheet, by day or by quest, and keeps the tag at the bottom on the day in view.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const THEMES = { vinyl: ['Vinyl', '盤'], clothes: ['Clothes', '服'], bars: ['Bars', '杯'], food: ['Food', '食'], cars: ['Cars', '車'], shoes: ['Shoes', '靴'], animals: ['Animal cafes', '猫'], drinks: ['Sake, whisky, beer', '酒'] };
const icon = (t) => `<svg aria-hidden="true"><use href="#t-${t}"/></svg>`;

// The ski guide: the same tickets, marked class="q g", in a sheet of their own with one tab for each.
function guide() {
  const blocks = $$('details.g'); if (!blocks.length || !window.HTMLDialogElement) return { open: () => false };
  const sheet = document.createElement('dialog'); sheet.id = 'ski'; sheet.setAttribute('aria-labelledby', 'ski-title');
  sheet.innerHTML = `<div class="qh"><div class="row"><span class="yo" lang="ja" aria-hidden="true">滑<br>走</span><h2 id="ski-title">Ski guide</h2><button type="button" class="x">Close</button></div><div class="chips"></div></div><div class="qb" tabindex="-1"></div>`;
  document.body.append(sheet); const chips = $('.chips', sheet), body = $('.qb', sheet), tabs = [...blocks].sort((a, b) => a.dataset.tab - b.dataset.tab);
  chips.innerHTML = tabs.map((d) => { const [a, b] = d.dataset.chip.split('|'); return `<button type="button" data-k="${d.id}"><b>${a}</b>${b}</button>`; }).join('');
  const draw = (id) => {
    const d = document.getElementById(id), s = document.createElement('section'); s.innerHTML = '<p class="when"></p><h3></h3>'; $('.when', s).textContent = d.dataset.day; $('h3', s).textContent = $('summary .t b', d).textContent;
    const q = $('.ql', d).cloneNode(true), go = document.createElement('button'); go.type = 'button'; go.className = 'back'; go.dataset.go = id; go.textContent = 'Show it on the trip'; q.append(go); s.append(q); body.replaceChildren(s); body.scrollTop = 0;
    $$('li', s).forEach((l, i) => l.style.setProperty('--i', Math.min(i, 12))); $$('button', chips).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === id));
    const on = $('[aria-pressed=true]', chips); chips.scrollTo({ left: on.offsetLeft - chips.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2, behavior: 'instant' });
  };
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.x')) return sheet.close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) draw(b.dataset.k); else if (b.dataset.go) { sheet.close(); const s = $(`#${b.dataset.go} summary`); s.closest('.card').scrollIntoView({ block: 'center', behavior: 'instant' }); s.focus({ preventScroll: true }); }
  });
  const open = (id) => { if (!blocks.some((d) => d.id === id)) return false; if (!sheet.open) sheet.showModal(); draw(id); body.focus({ preventScroll: true }); return true; };
  blocks.forEach((d) => { const s = $('summary', d); s.setAttribute('aria-haspopup', 'dialog'); s.addEventListener('click', (e) => { e.preventDefault(); open(d.id); }); });
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#ski-"]'); if (a && open(a.hash.slice(1))) { e.preventDefault(); e.stopPropagation(); } }, true);
  return { open };
}

export function quests() {
  const ski = guide();
  const blocks = $$('details.q:not(.g)'), key = (d) => d.dataset.tab.slice(0, 5) + (d.dataset.chip ? d.dataset.tab.slice(5) : ''), none = { measure() {}, at() {}, open: ski.open };
  if (!blocks.length || !window.HTMLDialogElement) return none;
  const tabs = blocks.filter((d) => d.dataset.chip).sort((a, b) => (a.dataset.tab < b.dataset.tab ? -1 : 1)).map((d) => ({ key: key(d), chip: d.dataset.chip.split('|'), blocks: blocks.filter((b) => key(b) === key(d)), sec: d.closest('section') }));
  const colour = (el) => getComputedStyle(el).getPropertyValue('--link').trim(), theme = (li) => li.dataset.t, items = (t) => $$(`li[data-t="${t}"]`, document.querySelector('main'));

  /* the sheet */
  const sheet = document.createElement('dialog'); sheet.id = 'quests'; sheet.setAttribute('aria-labelledby', 'q-title');
  sheet.innerHTML = `<div class="qh"><div class="row"><span class="yo" lang="ja" aria-hidden="true">寄り<br>道</span><h2 id="q-title">Side quests</h2><button type="button" class="x">Close</button></div><div class="seg"><button type="button" data-v="day">By day</button><button type="button" data-v="quest">By quest</button></div><div class="chips"></div></div><div class="qb" tabindex="-1"></div>`;
  document.body.append(sheet);
  const chips = $('.chips', sheet), body = $('.qb', sheet), state = { view: 'day', day: tabs[0].key, quest: 'vinyl' };

  function draw(focusBlock) {
    const day = state.view === 'day', tab = tabs.find((t) => t.key === state.day), at = chips.dataset.v === state.view ? chips.scrollLeft : null;
    $$('.seg button', sheet).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === state.view));
    chips.dataset.v = state.view;
    chips.innerHTML = day ? tabs.map((t) => `<button type="button" data-k="${t.key}" aria-pressed="${t === tab}"><b>${t.chip[0]}</b>${t.chip[1]}</button>`).join('')
      : Object.entries(THEMES).map(([t, [n]]) => `<button type="button" data-t="${t}" data-k="${t}" aria-pressed="${t === state.quest}">${icon(t)}<b>${n}</b><span>${items(t).length} ideas</span></button>`).join('');
    body.replaceChildren();
    if (day) {
      sheet.style.setProperty('--qc', colour(tab.sec)); sheet.style.setProperty('--link', colour(tab.sec));
      for (const b of tab.blocks) {
        const s = document.createElement('section'), q = $('.ql', b).cloneNode(true); s.dataset.for = b.id;
        s.innerHTML = `<p class="when"></p><h3></h3>`; $('.when', s).textContent = b.dataset.day; $('h3', s).textContent = $('summary .t b', b).textContent;
        const go = document.createElement('button'); go.type = 'button'; go.className = 'back'; go.dataset.go = b.id; go.textContent = 'Show it on the trip'; q.append(go); s.append(q); body.append(s);
      }
    } else {
      const [name, jp] = THEMES[state.quest]; const s = document.createElement('section'); s.className = 'ql'; s.dataset.t = state.quest; s.innerHTML = `<p class="jp" lang="ja" aria-hidden="true">${jp}</p><h3>${name}</h3><p>Every idea on the trip, in the order we get there.</p>`; body.append(s);
      const c = getComputedStyle(s).getPropertyValue('--tc').trim(); sheet.style.setProperty('--qc', c); sheet.style.setProperty('--link', c);
      for (const t of tabs) for (const b of t.blocks) {
        const li = $$(`li[data-t="${state.quest}"]`, b); if (!li.length) continue;
        const h = document.createElement('h4'), j = document.createElement('button'), ul = document.createElement('ul'); j.type = 'button'; j.dataset.day = t.key; j.dataset.block = b.id; j.textContent = b.dataset.day; h.append(j); ul.append(...li.map((l) => l.cloneNode(true))); s.append(h, ul);
      }
    }
    $$('li', body).forEach((l, i) => l.style.setProperty('--i', Math.min(i, 12)));
    body.scrollTop = 0; if (at !== null) chips.scrollLeft = at;
    const on = $('[aria-pressed=true]', chips); if (on) chips.scrollTo({ left: on.offsetLeft - chips.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2, behavior: at === null || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    if (focusBlock) { const s = $(`[data-for="${focusBlock}"]`, body); if (s && s !== body.firstElementChild) body.scrollTop = s.offsetTop - body.offsetTop - 8; }
  }
  function open(id, view = 'day') {
    if (id && ski.open(id)) return true;
    const b = blocks.find((d) => d.id === id); if (b) state.day = tabs.find((t) => t.blocks.includes(b)).key; else if (id) return false;
    state.view = view; if (!sheet.open) sheet.showModal(); draw(id); body.focus({ preventScroll: true }); return true;
  }
  const show = (id) => { sheet.close(); const c = document.getElementById(id).closest('.card'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); $('summary', c)?.focus({ preventScroll: true }); };

  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.x')) return sheet.close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v) { state.view = b.dataset.v; draw(); } else if (b.dataset.go) show(b.dataset.go); else if (b.dataset.day) { state.view = 'day'; state.day = b.dataset.day; draw(b.dataset.block); body.focus({ preventScroll: true }); } else if (b.dataset.k) { state[state.view] = b.dataset.k; draw(); $('[aria-pressed=true]', chips).focus({ preventScroll: true }); }
  });
  blocks.forEach((d) => { d.open = false; const s = $('summary', d); s.setAttribute('aria-haspopup', 'dialog'); s.addEventListener('click', (e) => { e.preventDefault(); open(d.id); }); });
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#q-"]'); if (a && open(a.hash.slice(1))) { e.preventDefault(); e.stopPropagation(); } }, true);
  $$('.qall').forEach((b) => { b.hidden = false; b.addEventListener('click', () => open(null, 'quest')); });

  /* the tag that follows the scroll */
  const tag = document.createElement('button'); tag.type = 'button'; tag.id = 'qtag'; tag.className = 'off'; tag.setAttribute('aria-haspopup', 'dialog');
  tag.innerHTML = '<span class="yo" lang="ja" aria-hidden="true">寄り<br>道</span><span class="t"><small>Side quests</small><b></b></span><span class="ic" aria-hidden="true"></span>'; $('#sign').after(tag);
  let marks = [], now, target; tag.addEventListener('click', () => open(target)); tag.addEventListener('animationend', () => tag.classList.remove('flip'));
  const label = (q) => { const d = q.tagName === 'A' ? document.getElementById(q.hash.slice(1)) : q, [when, where] = q.dataset.day.split(', '); return { id: d.id, ski: d.classList.contains('g'), text: q.dataset.short || `${when.replace(/^(\w{3})\w*day (\d+) (\w{3})\w*$/, '$1 $2 $3')}, ${where}`, icons: d.dataset.icon ? icon(d.dataset.icon) : [...new Set($$('li', d).map(theme))].slice(0, 3).map(icon).join(''), c: colour(q) }; };
  const marked = $$('.ch').map((el) => { const own = $$('.card', el).flatMap((c) => $$('.q', c).slice(0, 1).map((q) => ({ card: c, ...label(q) }))), first = el.dataset.q && blocks.find((b) => b.id === el.dataset.q); return { el, own, first: first ? label(first) : own[0] }; }).filter((m) => m.first);
  return {
    open,
    measure() { marks = marked.map((m) => { const r = m.el.getBoundingClientRect(); return { a: r.top + scrollY, b: r.bottom + scrollY, first: m.first, own: m.own.map((o) => ({ y: o.card.getBoundingClientRect().top + scrollY, o })) }; }); },
    at(y) { // called on every frame: reads nothing from the page
      const mid = y + innerHeight * 0.55, m = marks.find((k) => mid >= k.a && mid < k.b); let o = m && m.first; if (m) for (const c of m.own) if (c.y <= y + innerHeight * 0.72) o = c.o;
      if (o === now) return; const was = now; now = o; tag.classList.toggle('off', !o); if (!o) return; target = o.id;
      tag.classList.toggle('g', o.ski); $('.yo', tag).innerHTML = o.ski ? '滑<br>走' : '寄り<br>道'; $('small', tag).textContent = o.ski ? 'Ski guide' : 'Side quests'; $('b', tag).textContent = o.text; $('.ic', tag).innerHTML = o.icons; tag.style.setProperty('--link', o.c); if (was) { tag.classList.remove('flip'); void tag.offsetWidth; tag.classList.add('flip'); }
    },
  };
}
