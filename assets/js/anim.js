/* Step-by-step animation player.
   An animation is a function that RUNS the algorithm and records a frame at each interesting moment:
     def('id', { title, key: {a:'meaning of colour'}, code: `python  @tag`, want, run(f) { f('tag', 'caption', view, view…); return answer } })
   `@tag` at the end of a code line names it, so frames can highlight it. `want` is the expected answer (tools/check-anims.js compares it).
   Colours: a = active, g = good/done, b = bad/rejected, w = being considered, s = selected, d = dimmed/ruled out.
   On a page: <div class="anim" data-anim="id"></div> */
(function () {
  const defs = {};
  const def = (id, o) => { if (defs[id]) throw Error('duplicate animation ' + id); defs[id] = o; };
  const snap = (c, keys) => { // colours may be an object or a function of the index/key
    if (typeof c !== 'function') { const o = { ...(c || {}) }; delete o.undefined; return o; }
    const o = {}; keys.forEach(k => { const v = Array.isArray(k) ? c(...k) : c(k); if (v) o[Array.isArray(k) ? k.join(',') : k] = v; }); return o;
  };
  // ----- views: plain snapshots of data -----
  const arrView = t => (a, o = {}) => { a = typeof a === 'string' ? [...a] : a.slice(); return { ...o, t, a, c: snap(o.c, a.map((_, i) => i)), p: { ...(o.p || {}) } }; };
  const V = {
    A: arrView('arr'), B: arrView('bars'),
    G(g, o = {}) { g = g.map(r => [...r]); return { ...o, t: 'grid', g, c: snap(o.c, g.flatMap((r, i) => r.map((_, j) => [i, j]))) }; },
    L(l, a, o = {}) { a = [...a]; return { ...o, t: 'list', l, a, c: snap(o.c, a.map((_, i) => i)) }; },
    M(l, m, o = {}) { const e = m instanceof Map ? [...m] : Array.isArray(m) ? m.map(x => [...x]) : Object.entries(m); return { ...o, t: 'map', l, e: e.map(([k, v]) => [String(k), Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v)]), c: snap(o.c, e.map(x => x[0])) }; },
    X: (v, hi) => ({ t: 'vars', v: Object.entries(v).map(([k, x]) => [k, String(x)]), hi: [].concat(hi || []) }),
    // n: [[id, x, y, label, colour, tag below]], e: [[from, to, {w, c, dir, curve}]]
    N: (n, e, o = {}) => ({ ...o, t: 'graph', n: n.map(x => [...x]), e: e.map(x => [x[0], x[1], { ...(x[2] || {}) }]) }),
    // iv: [{s, e, c, l}], o: {max, mark}
    I: (iv, o = {}) => ({ ...o, t: 'iv', iv: iv.map(x => ({ ...x })) }),
    H: html => ({ t: 'text', html }),
  };
  // binary tree from a level-order array with nulls; positions from in-order rank
  V.btree = arr => {
    const nodes = []; let rank = 0;
    if (!arr.length) return { nodes, edges: [], w: 0, h: 0, kids: () => [null, null] };
    const L = {}, R = {}, q = [0]; let i = 1;
    while (q.length && i < arr.length) { const p = q.shift(); if (arr[i] != null) { L[p] = i; q.push(i); } i++; if (i < arr.length && arr[i] != null) { R[p] = i; q.push(i); } i++; }
    let depth = 0;
    (function go(k, d) { if (k === undefined) return; go(L[k], d + 1); nodes.push([k, 26 + 40 * rank++, 26 + 58 * d, arr[k]]); depth = Math.max(depth, d); go(R[k], d + 1); })(0, 0);
    const edges = []; for (const p in L) edges.push([+p, L[p]]); for (const p in R) edges.push([+p, R[p]]);
    return { nodes, edges, L, R, val: k => arr[k], w: 40 * rank + 12, h: 58 * depth + 62 };
  };
  V.T = (t, o = {}) => { const c = o.c || {}, tag = o.tag || {}, get = (m, k) => typeof m === 'function' ? m(k) : m[k];
    return V.N(t.nodes.map(n => [n[0], n[1], n[2], n[3], get(c, n[0]), get(tag, n[0])]), t.edges.map(([a, b]) => [a, b, { c: o.ec && o.ec[a + '-' + b] }]), { w: t.w, h: t.h, l: o.l }); };
  // general tree that grows while an algorithm runs; layout uses the finished tree so nothing jumps around
  V.grow = (gap = 46, dy = 56) => {
    const t = { n: [], add(label, parent, el) { t.n.push({ label, parent, el, kids: [] }); const k = t.n.length - 1; if (parent != null) t.n[parent].kids.push(k); return k; },
      view: (c, o = {}) => ({ ...o, t: 'grow', tree: t, upto: t.n.length, c: snap(c, t.n.map((_, i) => i)), tag: { ...(o.tag || {}) } }),
      layout() { if (t.done) return; let x = 0, maxd = 0; (function go(k, d) { const n = t.n[k]; maxd = Math.max(maxd, d); n.y = 26 + dy * d; if (!n.kids.length) n.x = 28 + gap * x++; else { n.kids.forEach(c => go(c, d + 1)); n.x = (t.n[n.kids[0]].x + t.n[n.kids[n.kids.length - 1]].x) / 2; } })(0, 0); t.w = gap * x + 14; t.h = dy * maxd + 60; t.done = true; } };
    return t;
  };
  // singly linked list drawn left to right; next[i] = index or null
  V.LL = (vals, next, o = {}) => {
    const g = o.gap || 58, y = o.y || 40, end = vals.length;
    const pos = i => o.pos && o.pos[i] ? o.pos[i] : [30 + g * i, y];
    const c = snap(o.c, vals.map((_, i) => i)), tags = {};
    for (const [k, i] of Object.entries(o.p || {})) if (i != null && i >= 0) (tags[i] = tags[i] || []).push(k);
    const n = vals.map((v, i) => [i, ...pos(i), v, c[i], tags[i] && tags[i].join(', ')]).filter((_, i) => !(o.hide || []).includes(i));
    const e = []; next.forEach((b, a) => { if (b == null || (o.hide || []).includes(a)) return; const far = Math.abs(b - a) > 1 && !o.pos; e.push([a, b, { dir: 1, curve: far ? -(18 + 5 * Math.abs(b - a)) : (o.cv && o.cv[a]) || 0, c: o.ec && o.ec[a] }]); });
    return V.N(n, e, { w: o.w || 30 + g * (end - 1) + 34, h: o.h || y + 48, l: o.l });
  };
  const run = id => { const d = defs[id], frames = []; if (!d) throw Error('no animation ' + id);
    const lines = (d.code || '').replace(/^\n/, '').replace(/\s+$/, '').split('\n').map(s => { const m = s.match(/^(.*?)\s*@(\w+)$/); return m ? { s: m[1], tag: m[2] } : { s }; });
    const ans = d.run((tag, msg, ...v) => frames.push({ tag: tag ? [].concat(tag) : [], msg, v: v.filter(Boolean) }));
    return { ans, frames, lines: d.code ? lines : [] }; };
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.NCA = { defs, def, V, run };
  if (typeof document === 'undefined') return;

  // ================= rendering =================
  const { h, $$, highlightPy } = root.NC;
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]); e.append(...kids); return e; };
  const cls = c => c ? ' c-' + c : '';
  const label = v => v.l ? h('div', { class: 'av-l' }, v.l) : null;

  function strip(v, old, bars) {
    const n = v.a.length, W = v.cw || (bars ? 34 : 42);
    let el = old && old.dataset.n === String(n) ? old : null;
    if (!el) {
      el = h('div', { class: 'av-strip' + (bars ? ' bars' : ''), 'data-n': n, style: `width:min(100% - 26px, ${n * W}px)` },
        h('div', { class: 'av-win' }), h('div', { class: 'av-cells', style: `grid-template-columns:repeat(${Math.max(n, 1)},minmax(0,1fr))` }), h('div', { class: 'av-ptrs' }));
      v.a.forEach((_, i) => el.children[1].append(bars ? h('div', { class: 'av-col' }, h('i', { class: 'av-water' }), h('i', { class: 'av-bar' }), h('span')) : h('div', { class: 'av-cell' }, h('b'), h('small'))));
      if (n > 11) el.classList.add('tight');
    }
    const max = bars ? v.max || Math.max(...v.a, 1) : 0;
    v.a.forEach((x, i) => { const c = el.children[1].children[i], cl = cls(v.c[i]);
      if (bars) { c.className = 'av-col' + cl; c.children[1].style.height = x / max * 110 + 'px'; c.children[0].style.height = ((v.water && v.water[i]) || 0) / max * 110 + 'px'; c.children[2].textContent = x; }
      else { c.className = 'av-cell' + cl; c.children[0].textContent = x === null || x === undefined ? '' : x; c.children[1].textContent = v.i === false ? '' : v.i ? v.i[i] : i; } });
    const win = el.children[0], w = v.w;
    win.style.opacity = w && w[1] >= w[0] ? 1 : 0;
    if (w && w[1] >= w[0]) { win.style.left = w[0] / n * 100 + '%'; win.style.width = (w[1] - w[0] + 1) / n * 100 + '%'; if (bars) win.style.height = w[2] != null ? w[2] / max * 110 + 'px' : '110px'; }
    const ps = el.children[2], used = {}; let depth = 0; const seen = new Set();
    for (const [k, i] of Object.entries(v.p)) {
      if (i == null || i < 0 || i > n) continue;
      seen.add(k); const d = used[i] = (used[i] || 0) + 1; depth = Math.max(depth, d);
      let p = [...ps.children].find(x => x.dataset.k === k);
      if (!p) { p = h('span', { 'data-k': k }, k); ps.append(p); }
      p.style.left = (i + .5) / n * 100 + '%'; p.style.top = (d - 1) * 20 + 'px'; p.classList.toggle('first', d === 1);
    }
    [...ps.children].forEach(p => seen.has(p.dataset.k) || p.remove());
    ps.style.height = depth * 20 + (depth ? 8 : 0) + 'px'; el.style.setProperty('--ph', depth * 20 + (depth ? 8 : 0) + 18 + 'px');
    return el;
  }
  function grid(v, old) {
    const R = v.g.length, C = v.g[0].length, rl = v.rl, cl = v.cl, k = R + 'x' + C;
    let el = old && old.dataset.n === k ? old : null;
    if (!el) {
      el = h('div', { class: 'av-grid', 'data-n': k, style: `grid-template-columns:${rl ? 'auto ' : ''}repeat(${C},minmax(0,${v.cw || 38}px))` });
      if (cl) { if (rl) el.append(h('span', { class: 'gl' })); cl.forEach(() => el.append(h('span', { class: 'gl' }))); }
      for (let r = 0; r < R; r++) { if (rl) el.append(h('span', { class: 'gl' })); for (let c = 0; c < C; c++) el.append(h('div', { class: 'av-cell' })); }
    }
    const lab = [...(cl ? [...(rl ? [''] : []), ...cl] : []), ...(rl || [])];
    el.querySelectorAll('.gl').forEach((x, i) => x.textContent = lab[i]);
    el.querySelectorAll('.av-cell').forEach((x, i) => { const r = Math.floor(i / C), c = i % C, t = v.g[r][c]; x.className = 'av-cell' + cls(v.c[r + ',' + c]); x.textContent = t === null || t === undefined ? '' : t; });
    return el;
  }
  function graph(v, old) {
    let el = old && old.dataset.n === v.w + 'x' + v.h ? old : null;
    if (!el) { el = s('svg', { viewBox: `0 0 ${v.w} ${v.h}`, class: 'av-svg', style: `max-width:${v.w}px`, 'data-n': v.w + 'x' + v.h }, s('g', {}), s('g', {})); }
    const at = {}; v.n.forEach(n => at[n[0]] = n);
    const half = n => Math.max(16, String(n[3]).length * 4.2 + 8);
    const E = el.children[0]; E.textContent = '';
    for (const [a, b, o] of v.e) {
      const p = at[a], q = at[b]; if (!p || !q) continue;
      const cu = o.curve || 0;
      if (a === b) { E.append(s('path', { d: `M${p[1] - 8},${p[2] - 16} C${p[1] - 24},${p[2] - 46} ${p[1] + 24},${p[2] - 46} ${p[1] + 8},${p[2] - 18}`, class: 'av-e' + cls(o.c) })); continue; }
      let dx = q[1] - p[1], dy = q[2] - p[2], len = Math.hypot(dx, dy) || 1;
      const mx = (p[1] + q[1]) / 2 - dy / len * cu * (dx < 0 ? -1 : 1), my = (p[2] + q[2]) / 2 + dx / len * cu * (dx < 0 ? -1 : 1);
      const edge = (n, tx, ty) => { const ux = tx - n[1], uy = ty - n[2], hw = half(n) + 2, k = Math.min(hw / (Math.abs(ux) || 1e-6), 18 / (Math.abs(uy) || 1e-6)); return [n[1] + ux * k, n[2] + uy * k]; };
      const [x1, y1] = edge(p, mx, my), [x2, y2] = edge(q, mx, my);
      E.append(s('path', { d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, class: 'av-e' + cls(o.c) }));
      if (o.dir) { const an = Math.atan2(y2 - my, x2 - mx), z = 7; E.append(s('path', { d: `M${x2},${y2} L${x2 - z * Math.cos(an - .45)},${y2 - z * Math.sin(an - .45)} L${x2 - z * Math.cos(an + .45)},${y2 - z * Math.sin(an + .45)} Z`, class: 'av-ah' + cls(o.c) })); }
      if (o.w != null) { const lx = (mx + (p[1] + q[1]) / 2) / 2, ly = (my + (p[2] + q[2]) / 2) / 2; E.append(s('text', { x: lx, y: ly + 4, class: 'av-w' + cls(o.c) }, String(o.w))); }
    }
    const N = el.children[1], keep = new Set();
    for (const n of v.n) {
      const id = String(n[0]); keep.add(id);
      let g = [...N.children].find(x => x.dataset.id === id);
      if (!g) { g = s('g', { 'data-id': id }, s('rect', { rx: 16, height: 32, y: -16 }), s('text', { y: 5 }), s('text', { class: 'tag', y: 30 })); N.append(g); }
      const w = half(n); g.setAttribute('class', 'av-n' + cls(n[4])); g.style.transform = `translate(${n[1]}px,${n[2]}px)`;
      g.children[0].setAttribute('x', -w); g.children[0].setAttribute('width', 2 * w);
      g.children[1].textContent = n[3] === undefined ? n[0] : n[3]; g.children[2].textContent = n[5] === undefined || n[5] === null ? '' : n[5];
    }
    [...N.children].forEach(g => keep.has(g.dataset.id) || g.remove());
    return el;
  }
  function grow(v, old) {
    v.tree.layout(); const t = v.tree, n = [], e = [];
    for (let i = 0; i < v.upto; i++) { const k = t.n[i]; n.push([i, k.x, k.y, k.label, v.c[i], v.tag[i]]); if (k.parent != null) e.push([k.parent, i, { w: k.el, c: v.c[i] === 'd' || v.c[i] === 'b' ? 'd' : v.c[i] === 'a' ? 'a' : null }]); }
    return graph({ w: t.w, h: t.h, n, e }, old);
  }
  function list(v) {
    const box = h('div', { class: 'av-list' }); if (v.pre) box.append(h('small', null, v.pre));
    v.a.length ? v.a.forEach((x, i) => box.append(h('span', { class: 'chip' + cls(v.c[i]) }, String(x)))) : box.append(h('em', null, 'empty'));
    if (v.post) box.append(h('small', null, v.post)); return box;
  }
  function map(v) { const box = h('div', { class: 'av-list' }); v.e.length ? v.e.forEach(([k, x]) => box.append(h('span', { class: 'chip kvp' + cls(v.c[k]) }, h('b', null, k), h('i', null, x)))) : box.append(h('em', null, 'empty')); return box; }
  function vars(v) { return h('div', { class: 'av-vars' }, v.v.map(([k, x]) => h('span', { class: v.hi.includes(k) ? 'hi' : '' }, h('small', null, k), h('b', null, x)))); }
  function iv(v) {
    const max = v.max, P = x => x / max * 100 + '%', box = h('div', { class: 'av-iv' });
    v.iv.forEach(o => box.append(h('div', { class: 'row' }, h('div', { class: 'seg' + cls(o.c), style: `left:${P(o.s)};width:${P(o.e - o.s)}` }, o.l || `${o.s}–${o.e}`))));
    const ax = h('div', { class: 'axis' }); const st = max > 14 ? 5 : max > 9 ? 2 : 1; for (let x = 0; x <= max; x += st) ax.append(h('span', { style: `left:${P(x)}` }, x)); box.append(ax);
    if (v.mark != null) box.append(h('div', { class: 'mark', style: `left:${P(v.mark)}` })); return box;
  }
  const R = { arr: (v, o) => strip(v, o, false), bars: (v, o) => strip(v, o, true), grid, graph, grow, list, map, vars, iv, text: v => h('div', { class: 'av-text', html: v.html }) };
  function draw(stage, views) { // reuse elements of the same type so changes glide instead of jumping
    const olds = [...stage.children];
    views.forEach((v, i) => {
      const o = olds[i], same = o && o.dataset.t === v.t + (v.l || '');
      const inner = R[v.t](v, same ? o.lastElementChild : null);
      if (same) { if (inner !== o.lastElementChild) o.lastElementChild.replaceWith(inner); return; }
      const w = h('div', { class: 'av av-' + v.t, 'data-t': v.t + (v.l || '') }, label(v), inner);
      o ? o.replaceWith(w) : stage.append(w);
    });
    olds.slice(views.length).forEach(o => o.remove());
  }

  let playing = null;
  function mount(el) {
    const id = el.dataset.anim, d = defs[id]; if (!d) { el.textContent = 'Animation not found: ' + id; return; }
    const { frames, lines } = run(id); let k = 0, timer = null;
    const stage = h('div', { class: 'an-stage' }), msg = h('p', { class: 'an-msg' });
    const code = lines.length ? h('div', { class: 'an-code' }, lines.map(l => { const c = h('code', { class: 'py', 'data-tag': l.tag }, l.s || ' '); highlightPy(c); return c; })) : null;
    const btn = (t, name, fn, c) => h('button', { type: 'button', title: name, 'aria-label': name, class: c, onclick: fn }, t);
    const bar = h('input', { type: 'range', min: 0, max: frames.length - 1, value: 0, 'aria-label': 'Step' });
    const count = h('span', { class: 'an-n' }), speed = h('select', { 'aria-label': 'Speed' }, [['0.5', '0.5×'], ['1', '1×'], ['2', '2×']].map(([v, t]) => h('option', { value: v, selected: v === '1' }, t)));
    const play = btn('▶ Play', 'Play or pause (space)', () => timer ? stop() : start(), 'an-play');
    const show = i => { k = Math.max(0, Math.min(frames.length - 1, i)); const f = frames[k]; draw(stage, f.v); msg.innerHTML = f.msg; bar.value = k; count.textContent = `${k + 1} / ${frames.length}`;
      if (code) [...code.children].forEach(c => c.classList.toggle('on', f.tag.includes(c.dataset.tag))); };
    const stop = () => { clearTimeout(timer); timer = null; play.textContent = k === frames.length - 1 ? '↻ Replay' : '▶ Play'; if (playing === stop) playing = null; msg.setAttribute('aria-live', 'polite'); };
    const wait = () => (900 + Math.min(4600, msg.textContent.length * 36)) / +speed.value;
    const tick = () => { if (k >= frames.length - 1) return stop(); show(k + 1); timer = setTimeout(tick, wait()); };
    const start = () => { if (playing) playing(); playing = stop; msg.removeAttribute('aria-live'); if (k >= frames.length - 1) show(0); play.textContent = '❚❚ Pause'; timer = setTimeout(tick, k ? 300 : wait()); };
    const step = n => { stop(); show(k + n); stop(); };
    bar.addEventListener('input', () => { stop(); show(+bar.value); stop(); });
    const key = d.key ? h('div', { class: 'an-key' }, Object.entries(d.key).map(([c, t]) => h('span', null, h('i', { class: 'c-' + c }), t))) : null;
    const body = h('div', { class: 'an-body' + (code ? '' : ' nocode') }, h('div', { class: 'an-left' }, stage), code);
    el.append(h('div', { class: 'an-head' }, h('span', { class: 'an-tag' }, 'Step through'), h('b', null, d.title)), msg, body, key,
      h('div', { class: 'an-ctl' }, btn('⏮', 'Back to start', () => step(-1e9)), btn('◀', 'Previous step (←)', () => step(-1)), play, btn('▶', 'Next step (→)', () => step(1)), bar, count, speed));
    el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Animation: ' + d.title);
    el.addEventListener('keydown', e => { if (e.target !== el) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === ' ') timer ? stop() : start(); else return; e.preventDefault(); });
    // reserve the height of the tallest step so the page never moves while playing
    let lastW = 0;
    const measure = () => { const w = stage.clientWidth; if (!w || w === lastW) return; lastW = w;
      const box = h('div', { class: 'an-measure' }); const ms = [], ss = [];
      frames.forEach(f => { const st = h('div', { class: 'an-stage', style: `width:${w}px` }); draw(st, f.v); ss.push(st); const m = h('p', { class: 'an-msg', style: `width:${msg.clientWidth}px`, html: f.msg }); ms.push(m); box.append(st, m); });
      el.append(box); const H = a => Math.ceil(Math.max(...a.map(x => x.getBoundingClientRect().height))); const a = H(ss), b = H(ms); box.remove();
      stage.style.minHeight = a + 'px'; msg.style.minHeight = b + 'px'; };
    show(0); measure(); new ResizeObserver(measure).observe(stage);
    el.anim = { show: i => { stop(); show(i); }, n: frames.length };
  }
  root.NCA.mount = () => {
    $$('.anim[data-anim]').forEach(mount);
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) setTimeout(() => t.scrollIntoView(), 30); }
  };
})();
