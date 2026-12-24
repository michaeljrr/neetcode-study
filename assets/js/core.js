/* NeetCode 150 study site: shared runtime (nav, theme, search, TOC, problem cards, progress, Python highlighting).
   Same engine and layout as the cloud-iot / network-sec revision sites; localStorage prefix "nc.". */
(function () {
  'use strict';

  const PAGES = [
    { id: 'home', file: 'index.html', title: 'Home', short: 'Home' },
    { id: 'foundations', file: 'foundations.html', title: 'Complexity & the interview method', short: 'Foundations', group: 'start' },
    { id: 'python', file: 'python.html', title: 'Python toolkit for interviews', short: 'Python', group: 'start' },
    { id: 'patterns', file: 'patterns.html', title: 'Recognising the pattern', short: 'Patterns', group: 'start' },
    { id: 'arrays', file: 'arrays.html', title: 'Arrays & Hashing', short: 'Arrays', topic: 1 },
    { id: 'two-pointers', file: 'two-pointers.html', title: 'Two Pointers', short: 'Two pointers', topic: 1 },
    { id: 'sliding-window', file: 'sliding-window.html', title: 'Sliding Window', short: 'Sliding window', topic: 1 },
    { id: 'stack', file: 'stack.html', title: 'Stack', short: 'Stack', topic: 1 },
    { id: 'binary-search', file: 'binary-search.html', title: 'Binary Search', short: 'Binary search', topic: 1 },
    { id: 'linked-list', file: 'linked-list.html', title: 'Linked List', short: 'Linked list', topic: 1 },
    { id: 'trees', file: 'trees.html', title: 'Trees', short: 'Trees', topic: 1 },
    { id: 'tries', file: 'tries.html', title: 'Tries', short: 'Tries', topic: 1 },
    { id: 'heap', file: 'heap.html', title: 'Heap / Priority Queue', short: 'Heap', topic: 1 },
    { id: 'backtracking', file: 'backtracking.html', title: 'Backtracking', short: 'Backtracking', topic: 1 },
    { id: 'graphs', file: 'graphs.html', title: 'Graphs', short: 'Graphs', topic: 1 },
    { id: 'advanced-graphs', file: 'advanced-graphs.html', title: 'Advanced Graphs', short: 'Adv. graphs', topic: 1 },
    { id: 'dp-1d', file: 'dp-1d.html', title: '1-D Dynamic Programming', short: '1-D DP', topic: 1 },
    { id: 'dp-2d', file: 'dp-2d.html', title: '2-D Dynamic Programming', short: '2-D DP', topic: 1 },
    { id: 'greedy', file: 'greedy.html', title: 'Greedy', short: 'Greedy', topic: 1 },
    { id: 'intervals', file: 'intervals.html', title: 'Intervals', short: 'Intervals', topic: 1 },
    { id: 'math', file: 'math.html', title: 'Math & Geometry', short: 'Math', topic: 1 },
    { id: 'bits', file: 'bits.html', title: 'Bit Manipulation', short: 'Bits', topic: 1 },
    { id: 'tracker', file: 'tracker.html', title: 'Problem tracker', short: 'Tracker', group: 'practice' },
    { id: 'drill', file: 'drill.html', title: 'Pattern drill', short: 'Drill', group: 'practice' },
  ];
  const GROUPS = [
    { name: null, ids: ['home'] },
    { name: 'Start here', ids: PAGES.filter(p => p.group === 'start').map(p => p.id) },
    { name: 'Topics (roadmap order)', ids: PAGES.filter(p => p.topic).map(p => p.id) },
    { name: 'Practice', ids: PAGES.filter(p => p.group === 'practice').map(p => p.id) },
  ];
  const groupOf = id => { const g = GROUPS.find(g => g.ids.includes(id)); return g && g.name ? g.name.replace(/ \(.*/, '') : null; };

  const PROBLEMS = (window.NC_PROBLEMS || []).map((r, i) => ({ id: r[0], title: r[1], diff: r[2], topic: r[3], pattern: r[4], n: i + 1 }));
  const PROB = Object.fromEntries(PROBLEMS.map(p => [p.id, p]));
  const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  const STATUS = [
    { v: 0, label: 'Not started' },
    { v: 1, label: 'Attempted' },
    { v: 2, label: 'Solved with help' },
    { v: 3, label: 'Solved alone' },
  ];

  // ---------- storage ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('nc.' + key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem('nc.' + key, JSON.stringify(value)); } catch (e) { /* ignore */ } },
  };
  // status map: { id: { s: 0..3, t: timestamp, r: reviewFlag } }
  const getStatus = id => (store.get('status', {})[id] || { s: 0 });
  function setStatus(id, patch) {
    const all = store.get('status', {});
    all[id] = Object.assign({ s: 0 }, all[id], patch, { t: Date.now() });
    store.set('status', all);
    document.dispatchEvent(new CustomEvent('statuschange', { detail: { id } }));
  }
  function stats(filter) {
    const list = PROBLEMS.filter(filter || (() => true));
    const all = store.get('status', {});
    const solved = list.filter(p => (all[p.id] || {}).s >= 2).length;
    const alone = list.filter(p => (all[p.id] || {}).s === 3).length;
    return { total: list.length, solved, alone };
  }

  // ---------- theme ----------
  function applyTheme(t) {
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  }
  applyTheme(store.get('theme', 'auto'));

  // ---------- DOM helpers ----------
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const slugify = (t, i) => (t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section') + (document.getElementById(t) ? '-' + i : '');
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const ICON = {
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.6" y2="16.6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  };
  function themeLabel(t) { return t === 'dark' ? 'Dark' : t === 'light' ? 'Light' : 'Auto'; }
  function themeIcon(t) { return t === 'dark' ? ICON.moon : t === 'light' ? ICON.sun : ICON.auto; }

  // ---------- problem cards ----------
  // <section class="prob" data-id="two-sum"> … </section> gets a numbered heading, badges, a LeetCode link and a status picker.
  function statusPicker(id, onChange) {
    const sel = h('select', { class: 'status-sel', 'aria-label': 'Status' }, STATUS.map(o => h('option', { value: o.v }, o.label)));
    const st = getStatus(id);
    sel.value = st.s;
    sel.dataset.s = st.s;
    sel.addEventListener('change', () => { setStatus(id, { s: +sel.value }); sel.dataset.s = sel.value; if (onChange) onChange(); });
    return sel;
  }
  function reviewStar(id) {
    const b = h('button', { class: 'star', title: 'Flag for review', 'aria-label': 'Flag for review' }, '★');
    const paint = () => b.classList.toggle('on', !!getStatus(id).r);
    b.onclick = () => { setStatus(id, { r: !getStatus(id).r }); paint(); };
    paint();
    return b;
  }
  const lcUrl = id => `https://leetcode.com/problems/${id}/`;
  const PREMIUM = new Set(['encode-and-decode-strings', 'walls-and-gates', 'meeting-rooms', 'meeting-rooms-ii', 'alien-dictionary', 'graph-valid-tree', 'number-of-connected-components-in-an-undirected-graph']);
  function decorateProblems() {
    $$('section.prob').forEach(sec => {
      const p = PROB[sec.dataset.id];
      if (!p) { sec.prepend(h('p', { class: 'bad-text' }, 'Unknown problem id: ' + sec.dataset.id)); return; }
      sec.id = p.id;
      const head = h('h3', { class: 'toc-item prob-title', id: 'h-' + p.id }, h('span', { class: 'prob-n' }, '#' + p.n), ' ', p.title);
      const meta = h('div', { class: 'prob-meta' },
        h('span', { class: 'diff diff-' + p.diff }, DIFF[p.diff]),
        h('span', { class: 'pill' }, p.pattern),
        h('a', { class: 'pill link', href: lcUrl(p.id), target: '_blank', rel: 'noopener', html: 'LeetCode ' + ICON.ext }),
        PREMIUM.has(p.id) ? h('a', { class: 'pill link', href: 'https://neetcode.io/practice', target: '_blank', rel: 'noopener', title: 'LeetCode Premium problem: free on neetcode.io', html: 'Premium · free on NeetCode ' + ICON.ext }) : null,
        h('span', { class: 'prob-right' }, statusPicker(p.id), reviewStar(p.id)));
      sec.prepend(head, meta);
    });
  }

  // ---------- Python syntax highlighting (pre > code.py) ----------
  const PY_KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
  const PY_BI = new Set('len range enumerate zip sorted reversed min max sum abs map filter list dict set tuple str int float bool print any all ord chr isinstance iter next divmod pow hash id type super object frozenset bin hex round heapq deque defaultdict Counter OrderedDict bisect math inf self cls'.split(' '));
  const PY_RE = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[rbf]?"(?:\\.|[^"\\\n])*"|[rbf]?'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b0x[0-9a-f]+\b)|(@\w+)|([A-Za-z_]\w*)/gi;
  function highlightPy(code) {
    const src = code.textContent;
    let out = '', last = 0, m, prevKw = '';
    PY_RE.lastIndex = 0;
    while ((m = PY_RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = m[0];
      if (m[1]) out += `<span class="tk-c">${esc(t)}</span>`;
      else if (m[2]) out += `<span class="tk-s">${esc(t)}</span>`;
      else if (m[3]) out += `<span class="tk-n">${esc(t)}</span>`;
      else if (m[4]) out += `<span class="tk-d">${esc(t)}</span>`;
      else if (prevKw === 'def' || prevKw === 'class') out += `<span class="tk-f">${esc(t)}</span>`;
      else if (PY_KW.has(t)) out += `<span class="tk-k">${esc(t)}</span>`;
      else if (PY_BI.has(t)) out += `<span class="tk-b">${esc(t)}</span>`;
      else out += esc(t);
      prevKw = m[5] ? t : '';
      last = PY_RE.lastIndex;
    }
    out += esc(src.slice(last));
    code.innerHTML = out;
  }
  function decorateCode() {
    $$('pre > code').forEach(code => {
      const pre = code.parentElement;
      // strip one leading newline and the common indentation so code can be indented in the HTML source
      let txt = code.textContent.replace(/^\n/, '').replace(/\s+$/, '');
      const ind = Math.min(...txt.split('\n').filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
      if (ind > 0 && Number.isFinite(ind)) txt = txt.split('\n').map(l => l.slice(ind)).join('\n');
      code.textContent = txt;
      if (code.classList.contains('py')) highlightPy(code);
      if (!pre.querySelector('.copy-btn')) {
        const btn = h('button', { class: 'copy-btn', title: 'Copy code' }, 'Copy');
        btn.onclick = () => {
          const done = () => { btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = 'Copy'), 1200); };
          if (navigator.clipboard) navigator.clipboard.writeText(code.textContent).then(done, () => {}); else done();
        };
        pre.classList.add('has-copy');
        pre.append(btn);
      }
    });
  }

  // ---------- page chrome ----------
  function buildChrome() {
    const pageId = document.body.dataset.page || 'home';
    const page = PAGES.find(p => p.id === pageId) || PAGES[0];
    const content = $('.content');
    decorateProblems();
    decorateCode();

    const heads = content ? $$('h2, h3.toc-item', content) : [];
    heads.forEach((hd, i) => { if (!hd.id) hd.id = slugify(hd.textContent, i); });
    const headText = hd => hd.textContent.trim();

    // ----- sidebar -----
    const side = h('aside', { class: 'side-bar' });
    const menu = h('button', { class: 'menu-btn', 'aria-label': 'Menu', onclick: () => side.classList.toggle('open') }, '☰');
    side.append(h('div', { style: 'display:flex;align-items:center' },
      h('a', { class: 'site-title', href: 'index.html' }, h('span', { class: 'site-logo' }, '150'), h('span', null, 'NeetCode 150', h('small', null, 'Patterns, deeply'))), menu));
    const scroll = h('nav', { class: 'nav-scroll', 'aria-label': 'Site' });
    for (const g of GROUPS) {
      const grp = h('div', { class: 'nav-group' });
      if (g.name) grp.append(h('div', { class: 'nav-group-title' }, g.name));
      const ul = h('ul', { class: 'nav-list' });
      for (const id of g.ids) {
        const p = PAGES.find(x => x.id === id); if (!p) continue;
        const isCur = id === pageId;
        const li = h('li', { class: isCur ? 'open' : null });
        let count = null;
        if (p.topic) {
          const st = stats(q => q.topic === id);
          count = h('span', { class: 'lec' + (st.solved === st.total ? ' full' : '') }, `${st.solved}/${st.total}`);
        }
        li.append(h('a', { class: 'nav-link' + (isCur ? ' active' : ''), href: p.file, title: p.title }, h('span', null, p.title), count));
        const subs = isCur ? heads.filter(x => x.tagName === 'H2') : [];
        if (subs.length) {
          const exp = h('button', { class: 'nav-expander', 'aria-label': 'Toggle sections', html: ICON.chev });
          exp.onclick = e => { e.preventDefault(); li.classList.toggle('open'); };
          const sub = h('ul', { class: 'nav-sub' });
          subs.forEach(hd => sub.append(h('li', null, h('a', { href: '#' + hd.id, 'data-target': hd.id, onclick: () => side.classList.remove('open') }, headText(hd)))));
          li.prepend(exp); li.append(sub);
        }
        ul.append(li);
      }
      grp.append(ul); scroll.append(grp);
    }
    scroll.prepend(h('a', { class: 'nav-link hub-link', href: 'https://michaeljrr.github.io/study/' }, h('span', null, '← All study sites')));
    side.append(scroll);
    const tot = stats();
    side.append(h('div', { class: 'side-foot', html: `Solved <b>${tot.solved}</b> / ${tot.total} · alone <b>${tot.alone}</b>` }));

    // ----- header -----
    const wrap = h('div', { class: 'main' });
    const header = h('header', { class: 'main-header' });
    const search = h('div', { class: 'search' });
    const input = h('input', { class: 'search-input', type: 'search', placeholder: 'Search problems, patterns, concepts', 'aria-label': 'Search the site', autocomplete: 'off' });
    const results = h('div', { class: 'search-results', role: 'listbox' });
    search.append(h('span', { class: 'search-icon', html: ICON.search }), input, h('span', { class: 'search-kbd' }, h('kbd', null, '/')), results);
    const cur = store.get('theme', 'auto');
    const theme = h('button', { class: 'icon-btn', title: 'Theme: auto → dark → light', html: `${themeIcon(cur)}<span>${themeLabel(cur)}</span>` });
    theme.onclick = () => {
      const c = store.get('theme', 'auto'), next = c === 'auto' ? 'dark' : c === 'dark' ? 'light' : 'auto';
      store.set('theme', next); applyTheme(next); theme.innerHTML = `${themeIcon(next)}<span>${themeLabel(next)}</span>`;
    };
    header.append(search, h('div', { class: 'header-right' },
      h('a', { class: 'header-link', href: 'patterns.html' }, 'Patterns'),
      h('a', { class: 'header-link', href: 'tracker.html' }, 'Tracker'),
      h('a', { class: 'header-link', href: 'drill.html' }, 'Drill'), theme));
    const main = $('main');
    document.body.prepend(side, wrap);
    wrap.append(header);
    if (main) wrap.append(main);
    document.body.append(h('footer', { class: 'site-footer' },
      'A study companion for the NeetCode 150 list. Problem statements are paraphrased; solve them on LeetCode. Progress is saved in this browser only.'));
    const top = h('button', { class: 'back-top', 'aria-label': 'Back to top', html: ICON.up, onclick: () => window.scrollTo({ top: 0 }) });
    document.body.append(top);

    // ----- breadcrumb -----
    const grpName = groupOf(pageId);
    if (content && grpName) {
      content.prepend(h('nav', { class: 'breadcrumb', 'aria-label': 'Breadcrumb' }, h('a', { href: 'index.html' }, 'Home'), h('span', null, '/'), grpName, h('span', null, '/'), page.title));
    }

    // ----- topic progress bar + prev/next -----
    const slot = $('[data-progress]');
    if (slot && page.topic) {
      const bar = h('div', { class: 'progress-bar' }, h('div'));
      const label = h('span', { class: 'small muted' });
      const paint = () => { const st = stats(q => q.topic === pageId); bar.firstChild.style.width = (100 * st.solved / st.total) + '%'; label.textContent = `${st.solved} of ${st.total} solved (${st.alone} alone)`; };
      slot.append(h('div', { class: 'topic-progress' }, bar, label));
      paint();
      document.addEventListener('statuschange', paint);
    }
    if (content && (page.topic || page.group === 'start')) {
      const seq = PAGES.filter(p => p.topic || p.group === 'start');
      const i = seq.findIndex(p => p.id === pageId);
      const prev = seq[i - 1], next = seq[i + 1];
      content.append(h('nav', { class: 'pager' },
        prev ? h('a', { class: 'card', href: prev.file }, h('span', { class: 'sub' }, '← Previous'), h('b', null, prev.title)) : h('span'),
        next ? h('a', { class: 'card', href: next.file, style: 'text-align:right' }, h('span', { class: 'sub' }, 'Next →'), h('b', null, next.title)) : h('span')));
    }

    // ----- right-hand TOC with scroll-spy -----
    const toc = $('.toc');
    if (toc && heads.length) {
      toc.append(h('h4', null, 'On this page'));
      heads.forEach(hd => toc.append(h('a', { href: '#' + hd.id, 'data-target': hd.id, class: hd.tagName === 'H3' ? 'sub' : null }, headText(hd))));
    }
    const spyLinks = $$('[data-target]');
    let ticking = false;
    function spy() {
      ticking = false;
      top.classList.toggle('show', window.scrollY > 600);
      if (!heads.length) return;
      const y = window.scrollY + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 60) + 30;
      let curId = heads[0].id, curH2 = null;
      for (const hd of heads) { if (hd.getBoundingClientRect().top + window.scrollY <= y) { curId = hd.id; if (hd.tagName === 'H2') curH2 = hd.id; } else break; }
      spyLinks.forEach(a => { const t = a.dataset.target; a.classList.toggle('current', a.closest('.nav-sub') ? t === curH2 : t === curId); });
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();

    // ----- search: page titles, h2/h3 sections of every page, and every problem -----
    let index = null, sel = -1, shown = [];
    function textAfter(hd) {
      let t = '', n = hd.nextElementSibling;
      while (n && !/^H[123]$/.test(n.tagName) && t.length < 600) { if (!n.matches('script, pre')) t += ' ' + n.textContent; n = n.nextElementSibling; }
      return t.replace(/\s+/g, ' ').trim();
    }
    async function buildIndex() {
      const items = PAGES.map(p => ({ page: p, title: p.title, href: p.file, text: p.short, isPage: true }));
      PROBLEMS.forEach(p => {
        const pg = PAGES.find(x => x.id === p.topic);
        items.push({ page: pg, title: `#${p.n} ${p.title}`, href: `${pg.file}#${p.id}`, text: `${DIFF[p.diff]} · ${p.pattern}`, isProb: true });
      });
      const add = (p, doc) => {
        $$('.content h2, .content h3.toc-item:not(.prob-title)', doc).forEach((hd, i) => {
          const id = hd.id || slugify(hd.textContent, i);
          items.push({ page: p, title: hd.textContent.trim(), href: `${p.file}#${id}`, text: textAfter(hd) });
        });
      };
      if (/^https?:/.test(location.protocol)) {
        await Promise.all(PAGES.map(async p => {
          try {
            if (p.id === pageId) { add(p, document); return; }
            const html = await (await fetch(p.file)).text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            $$('.content h2, .content h3.toc-item', doc).forEach((hd, i) => { if (!hd.id) hd.id = (hd.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'); });
            add(p, doc);
          } catch (e) { /* offline: titles only */ }
        }));
      } else add(page, document);
      return items;
    }
    function hilite(s, words) {
      let out = esc(s);
      for (const w of words) if (w.length > 1) out = out.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
      return out;
    }
    function snippet(text, words) {
      const low = text.toLowerCase(); let at = -1;
      for (const w of words) { at = low.indexOf(w); if (at >= 0) break; }
      if (at < 0) return text.slice(0, 120);
      const st = Math.max(0, at - 40);
      return (st ? '…' : '') + text.slice(st, st + 140);
    }
    async function runSearch() {
      const q = input.value.trim().toLowerCase();
      if (!q) { search.classList.remove('active'); return; }
      if (!index) { results.innerHTML = '<div class="search-empty">Building index…</div>'; search.classList.add('active'); index = await buildIndex(); }
      const words = q.split(/\s+/).filter(Boolean);
      shown = index.map(it => {
        const t = it.title.toLowerCase(), b = (it.text || '').toLowerCase();
        if (!words.every(w => t.includes(w) || b.includes(w))) return null;
        const score = words.reduce((s, w) => s + (t.includes(w) ? 10 : 0) + (t.startsWith(w) ? 5 : 0) + (b.includes(w) ? 1 : 0), 0) + (it.isPage ? 3 : 0) + (it.isProb ? 2 : 0);
        return { it, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 14).map(x => x.it);
      sel = shown.length ? 0 : -1;
      results.innerHTML = shown.length ? shown.map((it, i) =>
        `<a class="search-result${i === sel ? ' sel' : ''}" href="${it.href}"><span class="sr-title">${hilite(it.title, words)}</span> <span class="sr-page">${it.isPage ? 'Page' : esc(it.page.title)}</span>${it.text && !it.isPage ? `<span class="sr-snip">${hilite(snippet(it.text, words), words)}</span>` : ''}</a>`).join('')
        : `<div class="search-empty">No results for “${esc(input.value.trim())}”.</div>`;
      search.classList.add('active');
    }
    input.addEventListener('input', runSearch);
    input.addEventListener('focus', () => { if (input.value.trim()) runSearch(); });
    input.addEventListener('keydown', e => {
      const links = $$('.search-result', results);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!links.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach((l, i) => l.classList.toggle('sel', i === sel)); links[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && links[sel]) { e.preventDefault(); location.href = links[sel].getAttribute('href'); search.classList.remove('active'); input.blur(); }
      else if (e.key === 'Escape') { search.classList.remove('active'); input.blur(); }
    });
    results.addEventListener('click', () => { search.classList.remove('active'); input.blur(); side.classList.remove('open'); });
    document.addEventListener('click', e => { if (!search.contains(e.target)) search.classList.remove('active'); });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && e.target && e.target.matches && !e.target.matches('input, textarea, select, [contenteditable]')) { e.preventDefault(); input.focus(); }
    });

    // jump to a problem anchor after decoration (ids were added by JS)
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) setTimeout(() => t.scrollIntoView(), 0); }
  }

  window.NC = { PAGES, PROBLEMS, PROB, DIFF, STATUS, store, getStatus, setStatus, stats, h, $, $$, esc, shuffle, statusPicker, reviewStar, lcUrl, PREMIUM, highlightPy };
  buildChrome();
})();
