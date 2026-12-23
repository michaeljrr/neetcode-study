/* Backtracking, Graphs, Advanced Graphs */
(function () {
const { def, V: { A, B, G, L, M, X, N, H, grow } } = NCA;
const D4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const path = (t, col, k) => { const c = { ...col }; for (let p = k; p != null; p = t.n[p].parent) c[p] = 'a'; return c; };
const br = a => '[' + a.join(', ') + ']';

def('bt-subsets', { title: 'Subsets: take it or leave it, then undo', key: { a: 'current path', g: 'saved subset' }, want: 8,
  code: `
def go(i):
    if i == len(nums):
        res.append(path[:])      @save
        return
    path.append(nums[i])         @take
    go(i + 1)
    path.pop()                   @undo
    go(i + 1)                    @skip`,
  run(f) {
    const a = [1, 2, 3], t = grow(44, 54), res = [], p = [], col = {}; const v = k => [t.view(path(t, col, k)), L('path', p), L('saved', res.map(br), { c: { [res.length - 1]: 'g' } })];
    const go = (i, k) => { if (i === 3) { res.push([...p]); f('save', `Every number has been decided. Save a <b>copy</b> of the path: ${br(p)}.`, ...v(k)); col[k] = 'g'; return; } p.push(a[i]); let c = t.add('+' + a[i], k); f('take', `<b>Take ${a[i]}</b>.`, ...v(c)); go(i + 1, c); p.pop(); f('undo', `<b>Undo</b>: remove ${a[i]} again, back to ${br(p)}.`, ...v(k)); c = t.add('✗' + a[i], k); f('skip', `<b>Leave ${a[i]} out</b> this time (✗${a[i]}).`, ...v(c)); go(i + 1, c); };
    const r = t.add('[ ]', null); f(0, 'Every number is either in the subset or not. That gives a tree of choices, and each leaf is one subset.', ...v(r)); go(0, r); f(0, '3 numbers, 2 choices each: 2³ = <b>8</b> subsets.', t.view(col), L('saved', res.map(br), { c: () => 'g' })); return res.length;
  } });

def('bt-permutations', { title: 'Permutations: choose any unused element', key: { a: 'current path', g: 'saved', d: 'explored' }, want: 6,
  code: `
def go():
    if len(path) == len(nums): save a copy @save
    for i in range(len(nums)):
        if used[i]: continue
        used[i] = True; path.append(nums[i])  @take
        go()
        used[i] = False; path.pop()           @undo`,
  run(f) {
    const a = [1, 2, 3], t = grow(56, 54), res = [], p = [], used = [0, 0, 0], col = {}; const v = k => [t.view(path(t, col, k)), A(a, { l: 'nums (blue = used in the path)', i: false, c: i => used[i] ? 'a' : 0, cw: 34 }), L('saved', res.map(br), { c: { [res.length - 1]: 'g' } })];
    const go = k => { if (p.length === 3) { res.push([...p]); f('save', `All three are placed: save ${br(p)}.`, ...v(k)); col[k] = 'g'; return; } a.forEach((x, i) => { if (used[i]) return; used[i] = 1; p.push(x); const c = t.add(x, k); if (p.length < 3) f('take', `Position ${p.length}: put <b>${x}</b>.`, ...v(c)); go(c); used[i] = 0; p.pop(); if (p.length < 2) f('undo', `Take ${x} back out, so it can be used in another position.`, ...v(k)); }); };
    const r = t.add('[ ]', null); f(0, 'Order matters now. For each position, try <b>every element not used yet</b>.', ...v(r)); go(r); f(0, '3 × 2 × 1 = <b>6</b> permutations.', t.view(col), L('saved', res.map(br), { c: () => 'g' })); return res.length;
  } });

def('bt-combsum', { title: 'Combination Sum: prune when the total is too big', key: { a: 'current path', b: 'pruned', g: 'target hit' }, want: '2,2,3|7',
  code: `
def go(start, remaining):
    if remaining == 0: save; return    @hit
    for i in range(start, len(c)):
        if c[i] > remaining: break     @cut
        path.append(c[i])              @take
        go(i, remaining - c[i])   # i: may reuse
        path.pop()`,
  run(f) {
    const a = [2, 3, 6, 7], t = grow(44, 54), res = [], p = [], col = {}; const v = k => [t.view(path(t, col, k)), L('path', p), L('found', res.map(br), { c: () => 'g' })];
    const go = (s, rem, k) => { for (let i = s; i < a.length; i++) { if (a[i] > rem) { const c = t.add(a[i], k); col[c] = 'b'; f('cut', `${a[i]} is more than the ${rem} that is left. The candidates are sorted, so everything after it is too big as well. <b>Cut</b> this branch.`, ...v(k)); break; } p.push(a[i]); const c = t.add(a[i], k); if (rem === a[i]) { res.push([...p]); f('hit', `Add ${a[i]}: the total is exactly 7. <b>Save ${br(p)}.</b>`, ...v(c)); col[c] = 'g'; } else { f('take', `Add ${a[i]}. Still ${rem - a[i]} to go.`, ...v(c)); go(i, rem - a[i], c); } p.pop(); } };
    const r = t.add('7', null); f(0, 'Reach a total of 7 from 2, 3, 6, 7, each usable many times. We only move <b>forward</b> through the list, so 2+2+3 is never repeated as 3+2+2.', ...v(r)); go(0, 7, r); f(0, 'Pruning is what makes backtracking fast: whole branches were never explored.', t.view(col), L('found', res.map(br), { c: () => 'g' })); return res.map(x => x.join()).join('|');
  } });

def('bt-duplicates', { title: 'Skipping duplicates: same level, same value', key: { a: 'current path', b: 'skipped duplicate', g: 'saved' }, want: 6,
  code: `
nums.sort()
def go(start):
    res.append(path[:])                 @save
    for i in range(start, n):
        if i > start and nums[i] == nums[i-1]:
            continue                    @dup
        path.append(nums[i]); go(i + 1); path.pop()`,
  run(f) {
    const a = [1, 2, 2], t = grow(58, 56), res = [], p = [], col = {}; const v = k => [t.view(path(t, col, k)), A(a, { l: 'nums (sorted)' }), L('saved', res.map(br), { c: { [res.length - 1]: 'g' } })];
    const go = (s, k) => { res.push([...p]); f('save', `Save ${br(p)}.`, ...v(k)); col[k] = 'g'; for (let i = s; i < 3; i++) { if (i > s && a[i] === a[i - 1]) { const c = t.add(a[i], k); col[c] = 'b'; f('dup', `At this same level we already tried a 2. Starting with the other 2 would give <b>identical</b> subsets. Skip it.`, ...v(k)); continue; } p.push(a[i]); go(i + 1, t.add(a[i], k)); p.pop(); } };
    const r = t.add('[ ]', null); f(0, 'The list [1, 2, 2] has two equal 2s. Sorting puts them side by side, which makes repeats easy to spot.', ...v(r)); go(0, r); f(0, `<b>${res.length}</b> different subsets. [1, 2, 2] was still allowed, because there the second 2 is one level <b>deeper</b>, not on the same level.`, t.view(col), L('saved', res.map(br), { c: () => 'g' })); return res.length;
  } });

def('bt-wordsearch', { title: 'Word Search: walk, get stuck, step back', key: { a: 'on the path', b: 'wrong letter', g: 'found' }, want: true,
  code: `
def dfs(r, c, i):
    if i == len(word): return True
    if outside or board[r][c] != word[i]:
        return False                @no
    board[r][c] = '#'     # mark    @yes
    found = any(dfs(neighbour, i + 1))
    board[r][c] = word[i] # unmark  @undo
    return found`,
  run(f) {
    const g = ['ABCE', 'SFCS', 'ADEE'].map(r => [...r]), w = 'SEEC'; const p = []; const v = (bad, ok) => [G(g, { c: (r, c) => bad && bad[0] === r && bad[1] === c ? 'b' : p.some(x => x[0] === r && x[1] === c) ? (ok ? 'g' : 'a') : 0 }), A(w, { i: false, l: 'word', c: i => i < p.length ? (ok ? 'g' : 'a') : 0 })]; f(0, 'Find "SEEC" by moving up, down, left or right, using each cell once.', ...v());
    const go = (r, c, i) => { const ch = (g[r] || [])[c]; if (!ch || p.some(x => x[0] === r && x[1] === c)) return false; if (ch !== w[i]) { if (i) f('no', `Need "${w[i]}", but this is "${ch}". No.`, ...v([r, c])); return false; } p.push([r, c]); f('yes', `"${ch}" matches letter ${i + 1}. Mark the cell so it cannot be used twice.`, ...v()); if (i === w.length - 1) { f(0, 'All letters matched. <b>Found.</b>', ...v(null, 1)); return true; } for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (go(r + a, c + b, i + 1)) return true; p.pop(); f('undo', `Stuck: no neighbour of this "${ch}" fits. <b>Unmark it and step back.</b>`, ...v()); return false; };
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (go(r, c, 0)) return true; return false;
  } });

def('bt-queens', { title: 'N-Queens: one queen per row, back up when stuck', key: { g: 'queen', b: 'attacked', a: 'trying this row' }, want: '1,3,0,2',
  code: `
def place(r):
    if r == n: save                         @end
    for c in range(n):
        if c in cols or r-c in d1 or r+c in d2:
            continue                        @att
        put the queen; place(r + 1)         @put
        take the queen away                 @undo`,
  run(f) {
    const n = 4, q = []; const at = (r, c) => q.some((x, i) => x === c || Math.abs(x - c) === Math.abs(i - r)); const v = row => G(Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => q[r] === c ? 'Q' : '')), { cw: 44, c: (r, c) => q[r] === c ? 'g' : r >= q.length && at(r, c) ? 'b' : r === row ? 'a' : 0 }); f(0, 'Place 4 queens so that none attacks another. Go row by row. Red squares are attacked.', v(0));
    const go = r => { if (r === n) { f('end', 'Four queens and no conflicts: <b>a solution.</b>', v(-1)); return true; } for (let c = 0; c < n; c++) { if (at(r, c)) continue; q.push(c); f('put', `Row ${r}: column ${c} is free. Place a queen.`, v(-1)); if (go(r + 1)) return true; q.pop(); f('undo', `That led nowhere. <b>Remove</b> the queen from row ${r}, column ${c} and try the next column.`, v(r)); } f('att', `Row ${r}: no free square left. Go back to row ${r - 1}.`, v(r)); return false; }; go(0); return q.join();
  } });

def('bt-partition', { title: 'Palindrome Partitioning: choose the next cut', key: { a: 'current path', b: 'not a palindrome', g: 'saved' }, want: 'a,a,b|aa,b',
  code: `
def go(start):
    if start == len(s): save          @save
    for end in range(start + 1, len(s) + 1):
        piece = s[start:end]
        if piece is a palindrome:
            path.append(piece); go(end); path.pop() @ok
        # else: skip it               @no`,
  run(f) {
    const s = 'aab', t = grow(64, 54), res = [], p = [], col = {}; const v = k => [t.view(path(t, col, k)), L('path', p), L('saved', res.map(br), { c: () => 'g' })]; const go = (i, k) => { if (i === 3) { res.push([...p]); f('save', `Reached the end of the string: save ${br(p)}.`, ...v(k)); col[k] = 'g'; return; } for (let e = i + 1; e <= 3; e++) { const w = s.slice(i, e), c = t.add(w, k); if (w !== [...w].reverse().join('')) { col[c] = 'b'; f('no', `"${w}" is not a palindrome. Do not go down this branch.`, ...v(k)); continue; } p.push(w); f('ok', `"${w}" is a palindrome: cut here and continue with "${s.slice(e) || 'nothing'}".`, ...v(c)); go(e, c); p.pop(); } };
    const r = t.add('aab', null); f(0, 'Split "aab" so that every piece is a palindrome. The choice at each step: <b>how long is the next piece?</b>', ...v(r)); go(0, r); return res.map(x => x.join()).join('|');
  } });

def('bt-phone', { title: 'Phone letters: one level of the tree per digit', key: { a: 'current path', g: 'complete' }, want: 9,
  run(f) { const m = { 2: 'abc', 3: 'def' }, d = '23', t = grow(40, 58), res = [], col = {}; const r = t.add('""', null); const v = k => [A(d, { i: false, l: 'digits' }), t.view(path(t, col, k)), L('results', res, { c: { [res.length - 1]: 'g' } })]; f(0, 'Digit 2 is a, b or c. Digit 3 is d, e or f. Choose one letter per digit.', ...v(r)); for (const x of m[2]) { const k = t.add(x, r); f(0, `First digit: choose <b>${x}</b>.`, ...v(k)); for (const y of m[3]) { const c = t.add(y, k); res.push(x + y); f(0, `Second digit: choose ${y}. Complete: "<b>${x + y}</b>".`, ...v(c)); col[c] = 'g'; } } return res.length; } });

// ===== Graphs =====
const cell = g => g.map(r => r.map(x => x));
def('island-dfs', { title: 'Counting islands: flood fill each new one', key: { a: 'exploring', g: 'already counted', s: 'land' }, want: 3,
  code: `
for each cell (r, c):
    if grid[r][c] == '1':
        count += 1               @new
        sink(r, c)

def sink(r, c):
    if outside or water: return
    grid[r][c] = '0'             @sink
    sink the 4 neighbours        @sink`,
  run(f) {
    const g = ['11000', '11000', '00100', '00011'].map(r => [...r].map(Number)), seen = {}; let n = 0; const v = k => [G(g, { c: (r, c) => r + ',' + c === k ? 'a' : seen[r + ',' + c] ? 'g' : g[r][c] ? 's' : 0 }), X({ islands: n }, k && !seen[k] ? 'islands' : [])]; f(0, '1 is land, 0 is water. Scan the cells. The first time we touch an island, count it and mark <b>all of it</b>.', ...v());
    const go = (r, c, first) => { const k = r + ',' + c; if (!(g[r] || [])[c] || seen[k]) return; if (!first) f('sink', 'Connected land: part of the same island. Mark it.', ...v(k)); seen[k] = 1; D4.forEach(([a, b]) => go(r + a, c + b)); };
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if (g[r][c] && !seen[r + ',' + c]) { n++; f('new', `Unmarked land at row ${r}, column ${c}: a <b>new island</b>. That makes ${n}.`, ...v(r + ',' + c)); go(r, c, 1); } f(0, `Every cell was marked at most once: O(rows × columns). Islands: <b>${n}</b>.`, ...v()); return n;
  } });

const WALL = '█';
def('bfs-grid', { title: 'BFS spreads like a wave, so the first arrival is the shortest', key: { a: 'current wave', g: 'reached (steps shown)', s: 'target' }, want: 8,
  code: `
queue = deque([start]); dist = {start: 0}
while queue:
    r, c = queue.popleft()          @pop
    for each open neighbour not in dist:
        dist[neighbour] = dist[r, c] + 1  @add
        queue.append(neighbour)           @add`,
  run(f) {
    const g = ['..#..', '..#..', '.....', '.##..'].map(r => [...r]), d = { '0,0': 0 }; let q = [[0, 0]]; const v = w => [G(g.map((r, i) => r.map((x, j) => x === '#' ? WALL : d[i + ',' + j] !== undefined ? d[i + ',' + j] : '')), { c: (r, c) => w.some(x => x[0] === r && x[1] === c) ? 'a' : d[r + ',' + c] !== undefined ? 'g' : r === 0 && c === 4 ? 's' : 0 })]; f(0, 'Fewest steps from the top-left to the blue cell? Explore everything 1 step away, then 2 steps, then 3…', ...v(q)); let k = 0;
    while (q.length) { const nq = []; for (const [r, c] of q) for (const [a, b] of D4) { const y = r + a, x = c + b, s = y + ',' + x; if ((g[y] || [])[x] === '.' && d[s] === undefined) { d[s] = k + 1; nq.push([y, x]); } } k++; if (!nq.length) break; q = nq; const hit = d['0,4']; f(['pop', 'add'], hit ? `The wave reaches the target at step <b>${hit}</b>. No shorter way exists, or an earlier wave would have found it.` : `Wave ${k}: ${nq.length} new cell${nq.length > 1 ? 's' : ''}, all exactly ${k} step${k > 1 ? 's' : ''} away.`, ...v(q)); if (hit) return hit; }
  } });

def('bfs-vs-dfs', { title: 'DFS and BFS side by side', key: { a: 'just visited', g: 'visited (number = order)' }, want: 'same cells',
  run(f) {
    const R = 4, C = 5, dO = {}, bO = {}, dl = [], bl = []; const go = (r, c) => { if (r < 0 || c < 0 || r >= R || c >= C || dO[r + ',' + c]) return; dl.push(r + ',' + c); dO[r + ',' + c] = dl.length; D4.forEach(([a, b]) => go(r + a, c + b)); }; go(0, 0); const q = [[0, 0]]; bO['0,0'] = 1; while (q.length) { const [r, c] = q.shift(); bl.push(r + ',' + c); for (const [a, b] of D4) { const y = r + a, x = c + b; if (y >= 0 && x >= 0 && y < R && x < C && !bO[y + ',' + x]) { bO[y + ',' + x] = 1; q.push([y, x]); } } }
    const v = n => [['DFS (stack): one path, as deep as possible', dl], ['BFS (queue): in rings around the start', bl]].map(([l, o]) => G(Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => { const i = o.indexOf(r + ',' + c); return i >= 0 && i < n ? i + 1 : ''; })), { l, c: (r, c) => { const i = o.indexOf(r + ',' + c); return i === n - 1 ? 'a' : i >= 0 && i < n ? 'g' : 0; } }));
    f(0, 'Both start in the top-left corner and visit the same cells. Watch the <b>order</b>.', ...v(1)); for (let n = 2; n <= 20; n += n < 8 ? 1 : 2) f(0, n < 8 ? 'DFS runs away in one direction. BFS stays close and finishes the near cells first.' : n < 16 ? 'DFS winds through the grid. BFS grows as an even front.' : 'Nearly done: same cells, very different order.', ...v(n));
    f(0, 'Use <b>BFS</b> for the shortest path in steps. Use <b>DFS</b> to explore everything, count areas or detect cycles.', ...v(20)); return [...dl].sort().join() === [...bl].sort().join() ? 'same cells' : 'different';
  } });

def('rotting', { title: 'Many starting points at once (Rotting Oranges)', key: { b: 'rotten', a: 'rotted this minute', s: 'fresh' }, want: 4,
  code: `
queue = all rotten oranges        @init
while queue and fresh:
    minutes += 1                  @min
    for _ in range(len(queue)):
        rot the fresh neighbours  @min`,
  run(f) { const g = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]; let q = [[0, 0]], m = 0; const v = w => [G(g.map(r => r.map(x => x ? '●' : '')), { cw: 48, c: (r, c) => w.some(x => x[0] === r && x[1] === c) && m ? 'a' : g[r][c] === 2 ? 'b' : g[r][c] === 1 ? 's' : 0 }), X({ minutes: m, fresh: g.flat().filter(x => x === 1).length }, 'minutes')]; f('init', 'Every minute, rotten oranges infect their neighbours. Put <b>all</b> rotten oranges in the queue at the start; each BFS level is one minute.', ...v(q)); for (;;) { const nq = []; q.forEach(([r, c]) => D4.forEach(([a, b]) => { if ((g[r + a] || [])[c + b] === 1) { g[r + a][c + b] = 2; nq.push([r + a, c + b]); } })); if (!nq.length) break; m++; q = nq; f('min', `Minute ${m}: ${nq.length} more orange${nq.length > 1 ? 's rot' : ' rots'}.`, ...v(q)); } f(0, `No fresh orange is left after <b>${m}</b> minutes. If one were still fresh, the answer would be −1.`, ...v([])); return m; } });

def('topo-sort', { title: 'Topological sort: take what has no prerequisites left', key: { a: 'taking now', w: 'ready (in the queue)', g: 'done' }, want: 'A,B,C,D,E,F',
  code: `
queue = every node with indegree 0      @init
while queue:
    node = queue.popleft()              @take
    order.append(node)                  @take
    for nxt in graph[node]:
        indegree[nxt] -= 1              @dec
        if indegree[nxt] == 0:
            queue.append(nxt)           @dec`,
  run(f) {
    const P = { A: [34, 40], B: [34, 130], C: [134, 40], D: [134, 130], E: [234, 85], F: [330, 85] }, E = [['A', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'E'], ['D', 'E'], ['E', 'F']], ind = { A: 0, B: 0, C: 1, D: 2, E: 2, F: 1 }, q = ['A', 'B'], o = []; const v = a => [N(Object.keys(P).map(k => [k, ...P[k], k, k === a ? 'a' : o.includes(k) ? 'g' : q.includes(k) ? 'w' : 0, 'needs ' + ind[k]]), E.map(([x, y]) => [x, y, { dir: 1, c: x === a ? 'a' : o.includes(x) ? 'd' : null }]), { w: 368, h: 176 }), L('queue', q), L('order', o, { c: () => 'g' })];
    f('init', 'An arrow A → C means "A before C". Under each course: how many prerequisites are still missing. A and B need none.', ...v()); while (q.length) { const k = q.shift(); o.push(k); const nx = E.filter(e => e[0] === k).map(e => e[1]); f('take', `Take <b>${k}</b>: nothing blocks it.`, ...v(k)); if (nx.length) { const r = nx.filter(x => --ind[x] === 0); q.push(...r); f('dec', `${nx.join(' and ')} need${nx.length > 1 ? '' : 's'} one prerequisite less.${r.length ? ` <b>${r.join(', ')}</b> reached 0, so ${r.length > 1 ? 'they are' : 'it is'} ready.` : ''}`, ...v(k)); } } f(0, 'All 6 nodes were taken, so the order is valid. If there were a <b>cycle</b>, its nodes would never reach 0 and the list would be too short.', ...v()); return o.join();
  } });

def('union-find', { title: 'Union-find: every group has one leader', key: { a: 'being joined', s: 'root (leader)', b: 'cycle' }, want: 'edge 1-4',
  code: `
def find(x):
    while parent[x] != x: x = parent[x]   @find
    return x

for a, b in edges:
    ra, rb = find(a), find(b)      @find
    if ra == rb: cycle!            @cyc
    parent[rb] = ra                @uni`,
  run(f) {
    const p = [0, 1, 2, 3, 4, 5].map(x => x), sz = Array(6).fill(1), find = x => p[x] === x ? x : find(p[x]); const v = (hot = [], c = 'a') => { const kids = i => [1, 2, 3, 4, 5].filter(j => j !== i && p[j] === i); const n = [], e = []; let x = 0; const go = (i, d) => { const k = kids(i); if (!k.length) { n.push([i, 30 + 58 * x++, 34 + 60 * d, i, 0]); } else { const s = x; k.forEach(j => { go(j, d + 1); e.push([j, i, { dir: 1 }]); }); n.push([i, 30 + 58 * (s + x - 1) / 2, 34 + 60 * d, i, 0]); } }; [1, 2, 3, 4, 5].filter(i => p[i] === i).forEach(i => go(i, 0)); n.forEach(m => m[4] = hot.includes(m[0]) ? c : p[m[0]] === m[0] ? 's' : 0); return [N(n.sort((a, b) => a[0] - b[0]), e, { w: 300, h: 176 }), A(p.slice(1), { l: 'parent', i: [1, 2, 3, 4, 5], cw: 40 })]; };
    f(0, 'At first every node is alone and is its own leader. Each edge joins two groups.', ...v());
    for (const [a, b] of [[1, 2], [3, 4], [4, 5], [2, 3], [1, 4]]) { const ra = find(a), rb = find(b); f('find', `Edge ${a}–${b}: follow parents up. ${a}'s leader is <b>${ra}</b>, ${b}'s leader is <b>${rb}</b>.`, ...v([a, b])); if (ra === rb) { f('cyc', `Same leader! ${a} and ${b} were already connected, so this edge closes a <b>cycle</b>.`, ...v([a, b], 'b')); return `edge ${a}-${b}`; } const [x, y] = sz[ra] >= sz[rb] ? [ra, rb] : [rb, ra]; p[y] = x; sz[x] += sz[y]; f('uni', `Different leaders: join the groups by putting leader ${y} under leader <b>${x}</b> (the smaller group goes under the bigger one).`, ...v([x, y])); }
  } });

def('path-compress', { title: 'Path compression: the second lookup is instant', key: { a: 'on the path', s: 'root' }, want: '1,1,1,1',
  run(f) { const p = { 1: 1, 2: 1, 3: 2, 4: 3 }; const v = (hot, flat) => N([1, 2, 3, 4].map((i) => [i, flat ? (i === 1 ? 110 : 40 + 70 * (i - 2)) : 110, flat ? (i === 1 ? 30 : 110) : 30 + 58 * (i - 1), i, hot.includes(i) ? 'a' : i === 1 ? 's' : 0]), [2, 3, 4].map(i => [i, p[i], { dir: 1 }]), { w: 220, h: 230 }); f(0, 'Unlucky joins can create a long chain. find(4) then has to walk all of it.', v([])); f(0, 'find(4): 4 → 3 …', v([4, 3])); f(0, '… → 2 → 1. The leader is 1, after 3 steps.', v([4, 3, 2, 1])); p[2] = p[3] = p[4] = 1; f(0, 'On the way back, point <b>every node we passed</b> directly at the leader.', v([4, 3, 2], 1)); f(0, 'From now on, each of them finds the leader in 1 step. That is why union-find is almost O(1) per operation.', v([], 1)); return Object.values(p).join(); } });

def('reverse-flood', { title: 'Pacific Atlantic: start from the oceans, walk uphill', key: { s: 'reaches the Pacific', w: 'reaches the Atlantic', g: 'reaches both' }, want: 5,
  run(f) {
    const h = [[1, 2, 2, 5], [3, 2, 3, 4], [2, 4, 5, 3], [5, 1, 1, 2]], n = 4, P = new Set(), Q = new Set(); const v = () => G(h, { cw: 46, c: (r, c) => { const k = r + ',' + c, a = P.has(k), b = Q.has(k); return a && b ? 'g' : a ? 's' : b ? 'w' : 0; } }); f(0, 'Water flows to equal or lower cells. The Pacific touches the top and left edges, the Atlantic the bottom and right. Which cells reach <b>both</b>? Testing each cell separately is slow.', v());
    const flood = (S, st, name, edge) => { let q = st; st.forEach(([r, c]) => S.add(r + ',' + c)); f(0, `Turn it around. Start at the ${name} (${edge}) and climb to cells that are <b>equal or higher</b>.`, v()); while (q.length) { const nq = []; q.forEach(([r, c]) => D4.forEach(([a, b]) => { const y = r + a, x = c + b, k = y + ',' + x; if ((h[y] || [])[x] >= h[r][c] && !S.has(k)) { S.add(k); nq.push([y, x]); } })); q = nq; if (q.length) f(0, `Climb one step further: ${q.length} new cell${q.length > 1 ? 's' : ''}.`, v()); } };
    const i4 = [0, 1, 2, 3]; flood(P, [...i4.map(i => [0, i]), ...i4.slice(1).map(i => [i, 0])], 'Pacific', 'top and left'); flood(Q, [...i4.map(i => [3, i]), ...i4.slice(0, 3).map(i => [i, 3])], 'Atlantic', 'bottom and right'); const n2 = [...P].filter(k => Q.has(k)).length; f(0, `<b>${n2}</b> cells were reached from both oceans. Two floods instead of one search per cell.`, v()); return n2;
  } });

def('surrounded', { title: 'Surrounded Regions: save what touches the border', key: { g: 'safe', b: 'captured', s: 'open O' }, want: 'XXXXX|XXXXX|XXOXX|XXOXX',
  run(f) { const g = ['XXXXX', 'XOOXX', 'XXOXX', 'XXOXX'].map(r => [...r]); g[1] = [...'XOXXX']; const safe = new Set(); const v = cap => G(g, { cw: 42, c: (r, c) => safe.has(r + ',' + c) ? 'g' : g[r][c] === 'O' ? (cap ? 'b' : 's') : 0 }); f(0, 'Capture every group of O that is fully surrounded by X. It is easier to find the ones that are <b>not</b> surrounded.', v()); const go = (r, c, m) => { if ((g[r] || [])[c] !== 'O' || safe.has(r + ',' + c)) return; safe.add(r + ',' + c); f(0, m, v()); D4.forEach(([a, b]) => go(r + a, c + b, 'It is connected to a safe O, so it is safe too.')); }; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if (!r || !c || r === 3 || c === 4) go(r, c, 'An O on the border can never be surrounded: mark it <b>safe</b>.'); f(0, 'Any O that is not safe must be surrounded.', v(1)); g.forEach((r, i) => r.forEach((x, j) => { if (x === 'O' && !safe.has(i + ',' + j)) r[j] = 'X'; })); f(0, 'Capture it. Safe ones stay.', v()); return g.map(r => r.join('')).join('|'); } });

def('word-ladder', { title: 'Word Ladder: words are nodes, one-letter changes are edges', key: { a: 'current level', g: 'reached (level shown)', s: 'target' }, want: 5,
  run(f) { const P = { hit: [30, 80], hot: [106, 80], dot: [182, 36], lot: [182, 124], dog: [262, 36], log: [262, 124], cog: [340, 80] }, ws = Object.keys(P), adj = (a, b) => [...a].filter((c, i) => c !== b[i]).length === 1, E = []; ws.forEach((a, i) => ws.slice(i + 1).forEach(b => adj(a, b) && E.push([a, b]))); const d = { hit: 1 }; let q = ['hit']; const v = () => N(ws.map(w => [w, ...P[w], w, q.includes(w) ? 'a' : d[w] ? 'g' : w === 'cog' ? 's' : 0, d[w] || '']), E, { w: 372, h: 170 }); f(0, 'Turn "hit" into "cog", changing one letter at a time. Draw a line between words that differ by one letter: now it is a <b>shortest path</b>, so use BFS.', v()); while (!d.cog) { const nq = []; q.forEach(w => ws.forEach(x => { if (!d[x] && adj(w, x)) { d[x] = d[w] + 1; nq.push(x); } })); q = nq; f(0, `One change further: ${q.join(', ')}.`, v()); } f(0, `"cog" is word number <b>${d.cog}</b> in the chain: hit → hot → dot → dog → cog.`, v()); return d.cog; } });

def('clone-graph', { title: 'Cloning a graph with a map', key: { a: 'copying now', g: 'copied' }, want: 4,
  code: `
def clone(node):
    if node in copy: return copy[node]   @seen
    copy[node] = Node(node.val)          @new
    for nb in node.neighbors:
        copy[node].neighbors.append(clone(nb)) @go
    return copy[node]`,
  run(f) { const P = { 1: [40, 36], 2: [150, 36], 3: [150, 126], 4: [40, 126] }, adj = { 1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3] }, cp = []; const v = k => [N(Object.keys(P).map(i => [i, ...P[i], i, +i === k ? 'a' : cp.includes(+i) ? 'g' : 0]), [[1, 2], [2, 3], [3, 4], [4, 1]], { w: 190, h: 164 }), M('copy (old → new)', cp.map(i => [i, i + "'"]))]; f(0, 'The graph has a cycle: 1 – 2 – 3 – 4 – 1. Copying blindly would go round forever.', ...v()); const go = (k, from) => { if (cp.includes(k)) { f('seen', `${from}'s neighbour ${k} is already in the map. Reuse ${k}' and <b>do not go in again</b>.`, ...v(from)); return; } cp.push(k); f(['new', 'go'], `Create ${k}' and put it in the map <b>before</b> visiting its neighbours.`, ...v(k)); adj[k].forEach(j => go(j, k)); }; go(1); f(0, 'Four nodes, four copies, all links set.', ...v()); return cp.length; } });

// ===== Advanced graphs =====
const WG = { P: { A: [32, 90], B: [130, 32], C: [130, 148], D: [248, 32], E: [248, 148] }, E: [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2]] };
def('dijkstra', { title: 'Dijkstra: always settle the nearest node next', key: { a: 'settling now', w: 'has a tentative distance', g: 'final' }, want: 'A0,B3,C1,D8,E10',
  code: `
heap = [(0, start)]
while heap:
    d, u = heappop(heap)            @pop
    if u in dist: continue  # stale @old
    dist[u] = d                     @pop
    for v, w in graph[u]:
        if v not in dist:
            heappush(heap, (d + w, v)) @relax`,
  run(f) {
    const dist = {}, best = { A: 0 }; let h = [[0, 'A']]; const v = (k, hot = []) => [N(Object.keys(WG.P).map(x => [x, ...WG.P[x], x, x === k ? 'a' : x in dist ? 'g' : x in best ? 'w' : 0, x in dist ? '' + dist[x] : x in best ? best[x] + '?' : '∞']), WG.E.map(([a, b, w]) => [a, b, { w, dir: 1, c: hot.includes(a + b) ? 'a' : null }]), { w: 284, h: 190 }), L('heap (distance, node)', h.map(x => x.join(' ')), { pre: 'smallest →' })];
    f(0, 'Shortest distance from A to every node. Under each node: the best distance known so far. "?" means it may still improve.', ...v());
    while (h.length) { h.sort((a, b) => a[0] - b[0]); const [d, u] = h.shift(); if (u in dist) { f(['pop', 'old'], `(${d}, ${u}) is an <b>old entry</b>: ${u} was already settled with ${dist[u]}. Ignore it.`, ...v(u)); continue; } dist[u] = d; f('pop', `The nearest unsettled node is <b>${u}</b> at distance ${d}. Any other route to it would first pass a node that is further away, so ${d} is <b>final</b>.`, ...v(u)); const m = []; WG.E.filter(e => e[0] === u && !(e[1] in dist)).forEach(([, x, w]) => { h.push([d + w, x]); const o = best[x]; if (o === undefined || d + w < o) { best[x] = d + w; m.push(`${x}: ${d} + ${w} = ${d + w}${o !== undefined ? `, better than ${o}` : ''}`); } else m.push(`${x}: ${d} + ${w} = ${d + w}, not better than ${o}`); }); h.sort((a, b) => a[0] - b[0]); if (m.length) f('relax', `Look at its neighbours. ${m.join('. ')}.`, ...v(u, WG.E.filter(e => e[0] === u).map(e => e[0] + e[1]))); }
    f(0, 'Done. This needs weights that are not negative: a negative edge could improve a node that was already final.', ...v()); return Object.keys(dist).sort().map(k => k + dist[k]).join();
  } });

def('bellman-ford', { title: 'Bellman-Ford: round k allows k flights', key: { a: 'improved this round', g: 'known' }, want: 400,
  code: `
dist = [inf] * n; dist[src] = 0
for _ in range(k + 1):              @round
    new = dist[:]        # copy!    @round
    for u, v, w in edges:           @relax
        new[v] = min(new[v], dist[u] + w) @relax
    dist = new`,
  run(f) {
    const n = ['A', 'B', 'C', 'D'], P = { A: [32, 90], B: [130, 32], C: [230, 90], D: [130, 150] }, E = [['A', 'B', 100], ['B', 'C', 100], ['C', 'D', 100], ['A', 'D', 500], ['B', 'D', 300]]; let d = { A: 0, B: null, C: null, D: null }; const s = x => x == null ? '∞' : x; const v = (hot = [], ed = []) => [N(n.map(k => [k, ...P[k], k, hot.includes(k) ? 'a' : d[k] != null ? 'g' : 0, s(d[k])]), E.map(([a, b, w]) => [a, b, { w, dir: 1, c: ed.includes(a + b) ? 'a' : null }]), { w: 270, h: 196 }), M('cheapest price so far', n.map(k => [k, s(d[k])]), { c: Object.fromEntries(hot.map(k => [k, 'a'])) })];
    f(0, 'Cheapest flight from A to D with <b>at most 1 stop</b>, so at most 2 flights.', ...v()); for (let r = 1; r <= 2; r++) { const o = d; d = { ...o }; const m = [], ed = []; for (const [a, b, w] of E) if (o[a] != null && (d[b] == null || o[a] + w < d[b])) { m.push(`${b}: ${s(d[b])} → <b>${o[a] + w}</b>`); d[b] = o[a] + w; ed.push(a + b); } f(['round', 'relax'], `Round ${r}: try every flight once, starting from last round's prices. ${m.join(', ')}.`, ...v([...new Set(ed.map(x => x[1]))], ed)); }
    f(0, `With 2 flights the best price is <b>${d.D}</b> (A → B → D). The route A → B → C → D costs only 300, but it needs 3 flights. Using a <b>copy</b> each round is what stops it from sneaking in.`, ...v()); return d.D;
  } });

const MP = { a: [40, 36], b: [150, 30], c: [250, 60], d: [70, 140], e: [190, 150] }, ME = [['a', 'b', 3], ['a', 'd', 4], ['b', 'd', 5], ['b', 'c', 2], ['b', 'e', 6], ['c', 'e', 3], ['d', 'e', 7]];
def('prim', { title: 'Prim: grow one tree by its cheapest exit', key: { a: 'edge being added', g: 'in the tree', w: 'possible exits' }, want: 12,
  code: `
heap = [(0, start)]
while len(visited) < n:
    cost, u = heappop(heap)       @pop
    if u in visited: continue
    visited.add(u); total += cost @pop
    push the edges leaving u      @push`,
  run(f) { const vis = ['a'], used = []; let tot = 0; const v = hot => [N(Object.keys(MP).map(k => [k, ...MP[k], k, vis.includes(k) ? 'g' : 0]), ME.map(([a, b, w]) => [a, b, { w, c: hot === a + b ? 'a' : used.includes(a + b) ? 'g' : vis.includes(a) !== vis.includes(b) ? 'w' : null }]), { w: 290, h: 184 }), X({ total: tot })]; f('push', 'Connect all points as cheaply as possible. Start anywhere, say at a. The yellow edges leave the tree.', ...v()); while (vis.length < 5) { const e = ME.filter(([a, b]) => vis.includes(a) !== vis.includes(b)).sort((x, y) => x[2] - y[2])[0]; f('pop', `The cheapest edge that leaves the tree is ${e[0]}–${e[1]}, cost <b>${e[2]}</b>.`, ...v(e[0] + e[1])); used.push(e[0] + e[1]); vis.push(vis.includes(e[0]) ? e[1] : e[0]); tot += e[2]; f('push', `Add it. The tree now has ${vis.length} points, total ${tot}.`, ...v()); } f(0, `All connected with cost <b>${tot}</b>. n points always need exactly n − 1 edges.`, ...v()); return tot; } });
def('kruskal', { title: 'Kruskal: cheapest edges first, skip cycles', key: { a: 'looking at', g: 'chosen', b: 'would make a cycle' }, want: 12,
  run(f) { const g = { a: 'a', b: 'b', c: 'c', d: 'd', e: 'e' }, find = x => g[x] === x ? x : find(g[x]), used = [], rej = []; let tot = 0; const es = [...ME].sort((x, y) => x[2] - y[2]); const v = hot => [N(Object.keys(MP).map(k => [k, ...MP[k], k, used.some(e => e.includes(k)) ? 'g' : 0]), ME.map(([a, b, w]) => [a, b, { w, c: hot === a + b ? 'a' : used.includes(a + b) ? 'g' : rej.includes(a + b) ? 'b' : null }]), { w: 290, h: 184 }), L('edges, cheapest first', es.map(e => e[0] + e[1] + ' ' + e[2]), { c: i => { const k = es[i][0] + es[i][1]; return k === hot ? 'a' : used.includes(k) ? 'g' : rej.includes(k) ? 'b' : 0; } })]; f(0, 'The same goal by another road: sort all edges and take the cheapest ones. Union-find tells us whether an edge joins two <b>different</b> groups.', ...v()); for (const [a, b, w] of es) { if (used.length === 4) break; const x = find(a), y = find(b); if (x === y) { rej.push(a + b); f(0, `${a}–${b} (${w}): both ends are already in the same group. It would make a cycle. Skip.`, ...v()); } else { g[x] = y; used.push(a + b); tot += w; f(0, `${a}–${b} (${w}): different groups. <b>Take it.</b> Total ${tot}.`, ...v(a + b)); } } f(0, `4 edges for 5 points: finished. Total <b>${tot}</b>, the same as Prim.`, ...v()); return tot; } });

def('hierholzer', { title: 'Hierholzer: dead ends belong at the end', key: { a: 'here now', g: 'in the route' }, want: 'JFK,NRT,JFK,KUL',
  code: `
def visit(a):
    while tickets[a]:
        visit(tickets[a].pop_smallest())  @fly
    route.append(a)                       @add
return reversed(route)                    @rev`,
  run(f) { const P = { JFK: [150, 40], KUL: [60, 130], NRT: [240, 130] }, T = { JFK: ['KUL', 'NRT'], NRT: ['JFK'], KUL: [] }, st = [], ro = []; const v = k => [N(Object.keys(P).map(a => [a, ...P[a], a, a === k ? 'a' : 0]), [...T.JFK.map(b => ['JFK', b, { dir: 1, curve: b === 'NRT' ? -16 : 0 }]), ...T.NRT.map(b => ['NRT', b, { dir: 1, curve: 16 }])], { w: 300, h: 170, l: 'unused tickets' }), L('call stack', st, { post: '← here' }), L('route (built backwards)', ro, { c: () => 'g' })]; f(0, 'Use every ticket exactly once, starting at JFK, choosing the alphabetically smaller city first. KUL comes first, but it is a <b>dead end</b>.', ...v('JFK')); const go = a => { st.push(a); while (T[a].length) { const b = T[a].shift(); f('fly', `From ${a}, use the ticket to <b>${b}</b>.`, ...v(b)); go(b); } ro.push(a); st.pop(); f('add', `${a} has no tickets left. <b>Only now</b> write it down.${st.length ? ` Go back to ${st[st.length - 1]}.` : ''}`, ...v(a)); }; go('JFK'); ro.reverse(); f('rev', 'Reverse the list. The dead end KUL was written first, so it comes last: exactly right.', L('route', ro, { c: () => 'g' })); return ro.join(); } });

def('swim', { title: 'Swim in Rising Water: Dijkstra on the highest cell', key: { a: 'entering', g: 'reached', w: 'possible next cells' }, want: 5,
  code: `
heap = [(grid[0][0], 0, 0)]
while heap:
    t, r, c = heappop(heap)              @pop
    if (r, c) is the goal: return t      @end
    for each unvisited neighbour:
        push max(t, height of neighbour) @push`,
  run(f) { const g = [[0, 2, 9], [7, 3, 8], [6, 5, 4]], seen = new Set(['0,0']), done = new Set(); let h = [[0, 0, 0]]; const v = k => [G(g, { cw: 50, c: (r, c) => { const s = r + ',' + c; return s === k ? 'a' : done.has(s) ? 'g' : seen.has(s) ? 'w' : 0; } }), L('heap (time needed, cell height)', h.map(([t, r, c]) => `${t} (${g[r][c]})`), { pre: 'smallest →' })]; f(0, 'You can enter a cell once the water is as high as the cell. The cost of a path is its <b>highest cell</b>, not a sum. Always go to the cell reachable earliest.', ...v()); for (;;) { h.sort((a, b) => a[0] - b[0]); const [t, r, c] = h.shift(), k = r + ',' + c; if (r === 2 && c === 2) { f(['pop', 'end'], `Reached the bottom-right corner. The time needed is <b>${t}</b>, the highest cell on the way.`, ...v(k)); return t; } D4.forEach(([a, b]) => { const y = r + a, x = c + b, s = y + ',' + x; if ((g[y] || [])[x] !== undefined && !seen.has(s)) { seen.add(s); h.push([Math.max(t, g[y][x]), y, x]); } }); h.sort((a, b) => a[0] - b[0]); f(['pop', 'push'], `Enter the cell with height ${g[r][c]} at time <b>${t}</b>. Add its neighbours, each with max(${t}, its height).`, ...v(k)); done.add(k); } } });

def('alien', { title: 'Alien Dictionary: neighbouring words reveal the order', key: { a: 'first difference', g: 'order known' }, want: 'w,e,r,t,f',
  run(f) { const ws = ['wrt', 'wrf', 'er', 'ett', 'rftt'], E = [], P = { t: [40, 40], f: [130, 40], w: [40, 120], e: [130, 120], r: [220, 120] }; P.t = [220, 40]; P.f = [310, 40]; const g = () => N(Object.keys(P).map(k => [k, ...P[k], k, 0]), E.map(e => [...e, { dir: 1 }]), { w: 350, h: 156, l: 'x → y means x comes before y' }); f(0, 'These words are sorted in an unknown alphabet. Compare each word with the next one.', L('words', ws), g()); for (let i = 0; i < 4; i++) { const a = ws[i], b = ws[i + 1]; let j = 0; while (a[j] === b[j]) j++; E.push([a[j], b[j]]); f(0, `"${a}" comes before "${b}". The first letters that differ are ${a[j]} and ${b[j]}, so <b>${a[j]} comes before ${b[j]}</b>. The letters after that tell us nothing.`, A(a, { c: { [j]: 'a' }, i: false }), A(b, { c: { [j]: 'a' }, i: false }), g()); } const o = [], ind = {}; Object.keys(P).forEach(k => ind[k] = E.filter(e => e[1] === k).length); while (o.length < 5) { const k = Object.keys(P).find(k => !ind[k] && !o.includes(k)); o.push(k); E.filter(e => e[0] === k).forEach(e => ind[e[1]]--); } f(0, 'Now it is a normal topological sort.', g(), L('alphabet', o, { c: () => 'g' })); return o.join(); } });

def('graph-repr', { title: 'From an edge list to an adjacency list', key: { a: 'edge being added', g: 'already added' }, want: 'B C|A D|A D|B C',
  code: `
graph = defaultdict(list)
for a, b in edges:          @e
    graph[a].append(b)      @e
    graph[b].append(a)      @e`,
  run(f) { const es = ['AB', 'AC', 'BD', 'CD'], g = { A: [], B: [], C: [], D: [] }, ns = [['A', 40, 90], ['B', 140, 35], ['C', 140, 145], ['D', 240, 90]]; const v = k => [NCA.V.N(ns.map(n => [...n, n[0], k >= 0 && es[k] && es[k].includes(n[0]) ? 'a' : 0]), es.map((e, i) => [e[0], e[1], { c: i === k ? 'a' : i < k ? 'g' : 0 }]), { w: 280, h: 180 }), NCA.V.L('edges (the input)', es.map(e => `[${e[0]}, ${e[1]}]`), { c: i => i === k ? 'a' : i < k ? 'g' : 0 }), NCA.V.M('graph (node → neighbours)', Object.entries(g).map(([a, b]) => [a, b.join(' ') || '–']), { c: k >= 0 && es[k] ? { [es[k][0]]: 'a', [es[k][1]]: 'a' } : {} })]; f(0, 'The input is often just a list of edges. To walk through the graph, you need to ask quickly: <b>who are the neighbours of this node?</b>', ...v(-1)); es.forEach((e, k) => { g[e[0]].push(e[1]); g[e[1]].push(e[0]); f('e', `Edge ${e[0]}–${e[1]}: add ${e[1]} to the list of ${e[0]}, and ${e[0]} to the list of ${e[1]}.${k ? '' : ' (In a directed graph, add only the first one.)'}`, ...v(k)); }); f(0, 'Now the neighbours of any node are one lookup away. Building it takes O(V + E).', ...v(4)); return Object.values(g).map(x => x.join(' ')).join('|'); } });
})();
