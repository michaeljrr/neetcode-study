/* Trees, Tries, Heap */
(function () {
const { def, V: { A, B, G, L, M, X, N, T, btree, grow, H } } = NCA;
const cm = (...p) => { const o = {}; p.forEach(([ks, c]) => ks.forEach(k => { if (!(k in o)) o[k] = c; })); return o; };

def('tree-depth', { title: 'The recursive leap of faith: maximum depth', key: { a: 'working here', w: 'waiting for its children', g: 'answer returned' }, want: 3,
  code: `
def depth(node):
    if not node: return 0          @base
    l = depth(node.left)           @go
    r = depth(node.right)          @go
    return 1 + max(l, r)           @ret`,
  run(f) {
    const t = btree([3, 9, 20, null, null, 15, 7]), ans = {}, st = [];
    const v = k => [T(t, { c: i => i === k ? 'a' : i in ans ? 'g' : st.includes(i) ? 'w' : 0, tag: i => i in ans ? '= ' + ans[i] : null }), L('call stack', st.map(i => `depth(${t.val(i)})`), { c: { [st.length - 1]: 'a' }, post: '← running' })];
    f(0, 'How deep is the tree? Each node trusts its children to answer for their own part, then adds 1.', ...v(-1));
    const go = k => { if (k === undefined) return 0; st.push(k); const leaf = t.L[k] === undefined && t.R[k] === undefined; f(leaf ? ['go', 'base'] : 'go', leaf ? `${t.val(k)} has no children. Both sides return 0.` : `At ${t.val(k)}: ask the left child first, then the right. This call waits.`, ...v(k)); const a = go(t.L[k]), b = go(t.R[k]); ans[k] = 1 + Math.max(a, b); f('ret', `${t.val(k)} returns 1 + max(${a}, ${b}) = <b>${ans[k]}</b> to its parent.`, ...v(k)); st.pop(); return ans[k]; };
    go(0); f(0, `The root's answer is the depth of the whole tree: <b>${ans[0]}</b>.`, ...v(-1)); return ans[0];
  } });

def('tree-orders', { title: 'Pre-order, in-order, post-order: same walk, different moment', key: { a: 'here now', g: 'written down' }, want: '4,2,1,3,6,5,7|1,2,3,4,5,6,7|1,3,2,5,7,6,4',
  run(f) {
    const t = btree([4, 2, 6, 1, 3, 5, 7]), res = [];
    const names = [['Pre-order', 'node, left, right', 'write the node when you <b>first arrive</b>'], ['In-order', 'left, node, right', 'write the node <b>between</b> its left and right side'], ['Post-order', 'left, right, node', 'write the node when you <b>leave for the last time</b>']];
    names.forEach(([n, o, why], w) => { const out = [], done = {}; const v = k => [T(t, { c: i => i === k ? 'a' : done[i] ? 'g' : 0 }), L(`${n} (${o})`, out, { c: { [out.length - 1]: 'a' } })]; f(0, `<b>${n}</b>: ${why}.`, ...v(-1));
      const go = k => { if (k === undefined) return; const vis = () => { out.push(t.val(k)); done[k] = 1; f(0, w === 1 && t.L[k] !== undefined ? `Everything left of ${t.val(k)} is done. Write ${t.val(k)}.` : w === 2 && t.L[k] !== undefined ? `Both sides of ${t.val(k)} are done. Write ${t.val(k)}.` : `Write ${t.val(k)}.`, ...v(k)); }; if (w === 0) vis(); go(t.L[k]); if (w === 1) vis(); go(t.R[k]); if (w === 2) vis(); };
      go(0); res.push(out.join()); if (w === 1) f(0, 'The result is <b>sorted</b>. This always happens for in-order on a binary search tree.', ...v(-1)); });
    return res.join('|');
  } });

def('tree-topdown', { title: 'Top-down: pass information to the children (Good Nodes)', key: { a: 'here now', g: 'good', b: 'not good' }, want: 4,
  code: `
def dfs(node, biggest):
    if not node: return 0
    good = node.val >= biggest      @chk
    biggest = max(biggest, node.val)
    return good + dfs(node.left, biggest)
                + dfs(node.right, biggest)`,
  run(f) {
    const t = btree([3, 1, 4, 3, null, 1, 5]), c = {}; let n = 0; const tag = {}; f(0, 'A node is good if nothing on the path above it is bigger. So each node must be <b>told</b> the biggest value above it.', T(t));
    const go = (k, m) => { if (k === undefined) return; const x = t.val(k), ok = x >= m; if (ok) n++; tag[k] = 'max ' + (m === -Infinity ? '–' : m); f('chk', `Node ${x} receives "biggest so far = ${m === -Infinity ? 'none' : m}". ${ok ? `${x} is at least that: <b>good</b>.` : `${x} is smaller: not good.`}`, T(t, { c: { ...c, [k]: 'a' }, tag }), X({ good: n })); c[k] = ok ? 'g' : 'b'; go(t.L[k], Math.max(m, x)); go(t.R[k], Math.max(m, x)); }; go(0, -Infinity);
    f(0, `<b>${n}</b> good nodes. Information flowed down, through the function's parameters.`, T(t, { c, tag }), X({ good: n }, 'good')); return n;
  } });

def('tree-diameter', { title: 'Return one thing, record another (Diameter)', key: { a: 'here now', g: 'height returned', s: 'longest path' }, want: 4,
  code: `
def height(node):
    if not node: return 0
    l, r = height(node.left), height(node.right)
    best = max(best, l + r)       # record  @rec
    return 1 + max(l, r)          # return  @ret`,
  run(f) {
    const t = btree([1, 2, 3, 4, 5, null, null, 6, null, null, 7]), ht = {}, tag = {}; let best = 0; f(0, 'The longest path may <b>bend</b> at any node: down the left side plus down the right side. But a parent can only use one side.', T(t), X({ best }));
    const go = k => { if (k === undefined) return 0; const l = go(t.L[k]), r = go(t.R[k]); const nb = l + r > best; best = Math.max(best, l + r); f('rec', `At ${t.val(k)}: left height ${l}, right height ${r}. A path bending here has ${l} + ${r} = <b>${l + r}</b> edges${nb ? '. New best.' : '.'}`, T(t, { c: i => i === k ? 'a' : i in ht ? 'g' : 0, tag }), X({ best }, nb ? 'best' : [])); ht[k] = 1 + Math.max(l, r); tag[k] = 'h=' + ht[k]; f('ret', `But return only 1 + max(${l}, ${r}) = <b>${ht[k]}</b>: the parent can extend just one side.`, T(t, { c: i => i === k ? 'a' : i in ht ? 'g' : 0, tag }), X({ best })); return ht[k]; }; go(0);
    f(0, `The longest path bends at node 2, not at the root: 6 – 4 – 2 – 5 – 7, <b>${best}</b> edges.`, T(t, { c: i => [2, 4, 5, 6, 7].includes(t.val(i)) ? 's' : 0, tag }), X({ best }, 'best')); return best;
  } });

def('tree-bfs', { title: 'BFS: level by level with a queue', key: { a: 'this level', w: 'in the queue', g: 'done' }, want: '3|9,20|15,7',
  code: `
queue = deque([root])
while queue:
    level = []
    for _ in range(len(queue)):   @size
        node = queue.popleft()    @pop
        level.append(node.val)    @pop
        push node's children      @pop
    res.append(level)             @save`,
  run(f) {
    const t = btree([3, 9, 20, null, null, 15, 7]), res = [], done = {}; let q = [0]; const v = (c = {}) => [T(t, { c: i => c[i] || (done[i] ? 'g' : q.includes(i) ? 'w' : 0) }), L('queue', q.map(t.val), { pre: 'front', post: 'back' }), L('levels', res.map(l => '[' + l.join(', ') + ']'))];
    f(0, 'Depth-first uses a stack. To go level by level, use a <b>queue</b>: first in, first out.', ...v());
    while (q.length) { const n = q.length, lv = []; f('size', `The queue holds exactly one level: ${n} node${n > 1 ? 's' : ''}. <b>Freeze that number</b> before adding children.`, ...v(Object.fromEntries(q.map(i => [i, 'a'])))); for (let j = 0; j < n; j++) { const k = q.shift(); lv.push(t.val(k)); const ch = [t.L[k], t.R[k]].filter(x => x !== undefined); q.push(...ch); f('pop', `Take ${t.val(k)} from the front. ${ch.length ? `Its children ${ch.map(t.val).join(' and ')} join the back.` : 'It has no children.'}`, ...v({ [k]: 'a' })); done[k] = 1; } res.push(lv); f('save', `Level finished: [${lv.join(', ')}].`, ...v()); }
    return res.map(l => l.join()).join('|');
  } });

def('tree-invert', { title: 'Inverting a tree: swap at every node', key: { a: 'swapping its children', g: 'done' }, want: '4,7,2,9,6,3,1',
  code: `
def invert(node):
    if not node: return None
    node.left, node.right = node.right, node.left @sw
    invert(node.left)
    invert(node.right)
    return node`,
  run(f) {
    const K = { 4: [2, 7], 2: [1, 3], 7: [6, 9] }, done = {}; const draw = a => { const n = [], e = []; let x = 0; const go = (k, d) => { const c = K[k]; if (c) go(c[0], d + 1); n.push([k, 28 + 44 * x++, 26 + 58 * d, k, k === a ? 'a' : done[k] ? 'g' : 0]); if (c) { go(c[1], d + 1); e.push([k, c[0]], [k, c[1]]); } }; go(4, 0); return N(n.sort((p, q) => p[0] - q[0]), e, { w: 320, h: 178 }); };
    f(0, 'Mirror the tree. If every node swaps its two children, the whole tree is mirrored.', draw());
    const go = k => { if (!K[k]) { done[k] = 1; return; } f('sw', `At ${k}: the children are ${K[k].join(' and ')}.`, draw(k)); K[k].reverse(); f('sw', `Swap them. Whole subtrees move together.`, draw(k)); done[k] = 1; K[k].forEach(go); }; go(4); f(0, 'Mirrored. Each node was visited once: O(n).', draw()); const q = [4], o = []; while (q.length) { const k = q.shift(); o.push(k); if (K[k]) q.push(...K[k]); } return o.join();
  } });

def('bst-lca', { title: 'Lowest common ancestor in a BST: where do the paths split?', key: { a: 'here now', s: 'p and q', d: 'ruled out', g: 'answer' }, want: 6,
  code: `
while node:
    if p < node.val and q < node.val: node = node.left    @l
    elif p > node.val and q > node.val: node = node.right @r
    else: return node                                     @s`,
  run(f) {
    const t = btree([10, 6, 14, 3, 8, 12, 16, null, null, 7, 9]), p = 3, q = 9; let k = 0; const sub = (r, o = []) => { if (r !== undefined) { o.push(r); sub(t.L[r], o); sub(t.R[r], o); } return o; }; const dead = []; const v = c => T(t, { c: i => i === k ? c : dead.includes(i) ? 'd' : [p, q].includes(t.val(i)) ? 's' : 0 });
    f(0, 'Find the lowest node that has both <b>3</b> and <b>9</b> below it. In a BST, smaller values are on the left and bigger ones on the right.', v(0));
    for (;;) { const x = t.val(k); if (p < x && q < x) { f('l', `3 and 9 are both smaller than ${x}: both are on the left. Go left and forget the rest.`, v('a')); dead.push(k, ...sub(t.R[k])); k = t.L[k]; } else if (p > x && q > x) { f('r', `Both are bigger than ${x}. Go right.`, v('a')); dead.push(k, ...sub(t.L[k])); k = t.R[k]; } else { f('s', `3 is smaller than ${x}, and 9 is bigger. They <b>split here</b>, so ${x} is the lowest common ancestor.`, v('g')); return x; } }
  } });

def('bst-validate', { title: 'Validate a BST: every node has an allowed range', key: { a: 'checking', g: 'fits its range', b: 'breaks its range' }, want: false,
  code: `
def ok(node, low, high):
    if not node: return True
    if not low < node.val < high: return False   @chk
    return ok(node.left, low, node.val)
       and ok(node.right, node.val, high)`,
  run(f) {
    const t = btree([8, 4, 12, 2, 9]), c = {}, tag = {}; const s = x => x === Infinity ? '∞' : x === -Infinity ? '−∞' : x; f(0, 'Each node looks fine next to its parent: 9 is bigger than 4. But is this a BST? Pass the allowed <b>range</b> down.', T(t));
    const go = (k, lo, hi) => { if (k === undefined) return true; const x = t.val(k), ok = lo < x && x < hi; tag[k] = `${s(lo)}..${s(hi)}`; c[k] = ok ? 'g' : 'b'; f('chk', ok ? `${x} must be between ${s(lo)} and ${s(hi)}. It is.` : `${x} must be between ${s(lo)} and ${s(hi)}. <b>It is not!</b> It sits in the left part of 8 but is bigger than 8. Comparing only with the parent would miss this.`, T(t, { c, tag })); return ok && go(t.L[k], lo, x) && go(t.R[k], x, hi); }; return go(0, -Infinity, Infinity);
  } });

def('bst-kth', { title: 'K-th smallest: in-order visits a BST in sorted order', key: { a: 'popped now', w: 'on the stack', g: 'counted' }, want: 3,
  code: `
while True:
    while node:                    @down
        stack.append(node)         @down
        node = node.left           @down
    node = stack.pop()             @pop
    k -= 1
    if k == 0: return node.val     @pop
    node = node.right              @r`,
  run(f) {
    const t = btree([5, 3, 6, 2, 4, null, null, 1]); let k = 3, n = 0; const st = [], c = {}; const v = a => [T(t, { c: i => i === a ? 'a' : c[i] || (st.includes(i) ? 'w' : 0) }), L('stack', st.map(t.val), { post: '← top' }), X({ k })]; f(0, 'Find the 3rd smallest. In-order (left, node, right) gives 1, 2, 3, … so just stop at the 3rd.', ...v(-1));
    for (;;) { if (n !== undefined) { const p = []; while (n !== undefined) { st.push(n); p.push(t.val(n)); n = t.L[n]; } f('down', `Go left as far as possible, pushing ${p.join(', ')}.`, ...v(-1)); } n = st.pop(); k--; f('pop', k ? `Pop <b>${t.val(n)}</b>: the next smallest. ${k} more to go.` : `Pop <b>${t.val(n)}</b>: that is the 3rd smallest. Stop, without visiting the rest.`, ...v(n)); if (!k) return t.val(n); c[n] = 'g'; const r = t.R[n]; n = r; }
  } });

def('tree-build', { title: 'Rebuilding a tree from pre-order and in-order', key: { a: 'root', s: 'left part', w: 'right part' }, want: '3,9,20,15,7',
  run(f) {
    const pre = [3, 9, 20, 15, 7], ino = [9, 3, 15, 20, 7], t = grow(60), order = [], cols = {}; let i = 0; f(0, 'Pre-order starts with the <b>root</b>. In-order has everything left of the root <b>before</b> it, and everything right of it after.', A(pre, { l: 'pre-order' }), A(ino, { l: 'in-order' }));
    const go = (l, r, par, side) => { if (l > r) return; const x = pre[i++], m = ino.indexOf(x); const k = t.add(x, par, side); order.push(x); const words = (a, b) => a > b ? 'nothing' : ino.slice(a, b + 1).join(', ');
      f(0, `The next value in pre-order is <b>${x}</b>, so it is the root of this part. In in-order: left of it is ${words(l, m - 1)}, right of it is ${words(m + 1, r)}.`, A(pre, { l: 'pre-order', c: { [i - 1]: 'a' } }), A(ino, { l: 'in-order', c: j => j === m ? 'a' : j >= l && j < m ? 's' : j > m && j <= r ? 'w' : 0, w: [l, r] }), t.view({ ...cols, [k]: 'a' })); go(l, m - 1, k, 'L'); go(m + 1, r, k, 'R'); };
    go(0, 4, null); return order.join();
  } });

def('tree-maxpath', { title: 'Maximum path sum: ignore sides that lose', key: { a: 'here now', g: 'gain returned', b: 'negative: dropped' }, want: 42,
  code: `
l = max(0, gain(node.left))         @rec
r = max(0, gain(node.right))        @rec
best = max(best, node.val + l + r)  @rec
return node.val + max(l, r)         @ret`,
  run(f) {
    const t = btree([-10, 9, 20, null, null, 15, 7]), g = {}, tag = {}; let best = -Infinity; f(0, 'The best path can start and end anywhere. At each node ask: what if the path <b>bends here</b>?', T(t));
    const go = k => { if (k === undefined) return 0; const l = Math.max(0, go(t.L[k])), r = Math.max(0, go(t.R[k])), x = t.val(k), s = x + l + r, nb = s > best; best = Math.max(best, s); g[k] = x + Math.max(l, r); tag[k] = 'gain ' + g[k]; f(['rec', 'ret'], `At ${x}: bending here gives ${x} + ${l} + ${r} = <b>${s}</b>${nb ? ', a new best' : ', not better'}. Return ${g[k]}: only one side can continue upwards.`, T(t, { c: i => i === k ? 'a' : i in g ? (g[i] < 0 ? 'b' : 'g') : 0, tag }), X({ best }, nb ? 'best' : [])); return g[k]; }; go(0); f(0, `The answer is <b>${best}</b>: 15 → 20 → 7. The root was not part of it.`, T(t, { c: i => [20, 15, 7].includes(t.val(i)) ? 'g' : 0 }), X({ best }, 'best')); return best;
  } });

// ===== Tries =====
const trie = () => { const t = grow(54, 54); t.add('·', null); t.next = [{}]; t.end = {}; t.step = (k, c) => { if (t.next[k][c] === undefined) { t.next[k][c] = t.add(c, k); t.next.push({}); } return t.next[k][c]; }; return t; };
def('trie-insert', { title: 'A trie: words that start alike share a path', key: { a: 'current letter', g: 'end of a word', b: 'dead end' }, want: 'true,false,true',
  code: `
def insert(word):
    node = root
    for c in word:
        if c not in node.children:    @new
            node.children[c] = Node() @new
        node = node.children[c]       @go
    node.end = True                   @end`,
  run(f) {
    const t = trie(); const v = (k, c = 'a') => { const m = {}; Object.keys(t.end).forEach(i => m[i] = 'g'); if (k != null) m[k] = c; return t.view(m); }; f(0, 'Each node is one letter. A word is a path from the top. Insert "cat", "car" and "dog".', v());
    for (const w of ['cat', 'car', 'dog']) { let k = 0; for (const c of w) { const had = t.next[k][c] !== undefined; k = t.step(k, c); f(had ? 'go' : 'new', had ? `"${w}": the letter ${c} is already there. <b>Share it.</b>` : `"${w}": no ${c} here yet. Create the node.`, v(k)); } t.end[k] = 1; f('end', `Mark this node as the <b>end of a word</b>: "${w}" (green).`, v()); }
    const res = []; for (const [w, pre] of [['car', 0], ['ca', 0], ['ca', 1]]) { let k = 0; for (const c of w) k = t.next[k][c]; const ok = pre || !!t.end[k]; res.push(!!ok); f(0, pre ? `startsWith("ca"): the path exists, and for a prefix that is enough. <b>True.</b>` : ok ? `search("car"): follow c, a, r. The last node is marked as an end. <b>True.</b>` : `search("ca"): the path exists, but the last node is <b>not</b> marked as an end. False.`, v(k, ok ? 'a' : 'b')); } return res.join();
  } });

def('trie-wildcard', { title: 'Searching with a wildcard: try every child', key: { a: 'exploring', b: 'dead end', g: 'end of a word' }, want: true,
  code: `
def dfs(node, i):
    if i == len(word): return node.end     @end
    if word[i] == '.':
        return any(dfs(c, i+1) for c in children) @dot
    child = node.children.get(word[i])     @let
    return child and dfs(child, i + 1)     @let`,
  run(f) {
    const t = trie(); for (const w of ['bad', 'dad', 'mat']) { let k = 0; for (const c of w) k = t.step(k, c); t.end[k] = 1; } const word = '.at', bad = {}; const v = p => { const m = {}; Object.keys(t.end).forEach(i => m[i] = 'g'); Object.assign(m, bad); p.forEach(i => m[i] = 'a'); return t.view(m); };
    f(0, 'Stored words: bad, dad, mat. Search for <b>".at"</b>, where a dot matches any letter.', v([]), A(word, { i: false }));
    const go = (k, i, p) => { if (i === 3) { f('end', 'All letters are used, and this node ends a word. <b>Found "mat".</b>', v(p)); return true; } if (word[i] === '.') { f('dot', 'A dot: we cannot know which way to go, so try <b>each</b> child in turn.', v(p), A(word, { i: false, c: { [i]: 'a' } })); return Object.values(t.next[k]).some(c => go(c, i + 1, [...p, c])); } const c = t.next[k][word[i]]; if (c === undefined) { bad[k] = 'b'; f('let', `Need "${word[i]}" next, but there is no such child. Dead end: go back.`, v(p.slice(0, -1)), A(word, { i: false, c: { [i]: 'b' } })); return false; } f('let', `Need "${word[i]}": there is one. Follow it.`, v([...p, c]), A(word, { i: false, c: { [i]: 'a' } })); return go(c, i + 1, [...p, c]); }; return go(0, 0, [0]);
  } });

def('trie-grid', { title: 'Word Search II: the trie tells you when to stop', key: { a: 'current path', b: 'no word goes this way', g: 'word found' }, want: 'oat',
  run(f) {
    const g = ['oax', 'ktp', 'zze'].map(r => [...r]), t = trie(), found = []; for (const w of ['oat', 'oak', 'pea']) { let k = 0; for (const c of w) k = t.step(k, c); t.end[k] = w; } const v = (p, ks, bad) => [G(g, { c: (r, c) => bad && bad[0] === r && bad[1] === c ? 'b' : p.some(x => x[0] === r && x[1] === c) ? 'a' : 0 }), t.view({ ...Object.fromEntries(Object.keys(t.end).filter(i => found.includes(t.end[i])).map(i => [i, 'g'])), ...Object.fromEntries(ks.map(i => [i, 'a'])) }), L('found', found, { c: () => 'g' })];
    f(0, 'Find all words "oat", "oak", "pea" in the grid. Put them in a trie and walk the grid and the trie <b>together</b>.', ...v([], []));
    const go = (r, c, k, p, ks) => { const ch = g[r] && g[r][c]; if (!ch || p.some(x => x[0] === r && x[1] === c)) return; const n = t.next[k][ch]; if (n === undefined) { f(0, `Next to it is "${ch}", but the trie has no "${ch}" here. No word starts this way, so <b>stop at once</b>.`, ...v(p, ks, [r, c])); return; } p = [...p, [r, c]]; ks = [...ks, n]; const w = t.end[n]; if (w) found.push(w); f(0, w ? `Step to "${ch}". This node ends a word: <b>"${w}" found</b>.` : `Step to "${ch}". The trie has it, so continue.`, ...v(p, ks)); if (Object.keys(t.next[n]).length) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) go(r + a, c + b, n, p, ks); };
    go(0, 0, 0, [], [0]); if (!found.includes('oak')) f(0, '"k" touches "o" but not "a", so "oak" cannot be spelled.', ...v([], [])); return found.join();
  } });

// ===== Heap =====
const hv = (a, o = {}) => T(btree(a), { c: o.c, tag: o.tag }), up = i => (i - 1) >> 1;
def('heap-ops', { title: 'Inside a heap: push bubbles up, pop sinks down', key: { a: 'moving', w: 'compared with', g: 'the minimum' }, want: '1|2,4,3,9,7,8',
  run(f) {
    const a = [2, 4, 3, 9, 7, 8]; const v = c => [hv(a, { c }), A(a, { l: 'the same heap as an array: children of i are 2i+1 and 2i+2', c })];
    f(0, 'A min-heap: every parent is ≤ its children, so the smallest value is always on top. The rest is only partly sorted.', ...v({ 0: 'g' }));
    a.push(1); let i = 6; f(0, '<b>push(1)</b>: put it in the next free place at the bottom.', ...v({ 6: 'a' })); while (i && a[i] < a[up(i)]) { const p = up(i); f(0, `1 is smaller than its parent ${a[p]}. That breaks the rule, so swap.`, ...v({ [i]: 'a', [p]: 'w' })); [a[i], a[p]] = [a[p], a[i]]; i = p; f(0, i ? 'Swapped. Check the next parent.' : '1 reached the top. At most one swap per level: <b>O(log n)</b>.', ...v({ [i]: 'a' })); }
    const top = a[0]; f(0, '<b>pop()</b>: the smallest value is on top, so take it.', ...v({ 0: 'g' })); a[0] = a.pop(); i = 0; f(0, `Move the last value (${a[0]}) to the top to fill the hole.`, ...v({ 0: 'a' })); for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1] < a[c]) c++; if (a[c] >= a[i]) { f(0, `Its smaller child is ${a[c]}, not smaller than ${a[i]}. Done.`, ...v({ [i]: 'a', [c]: 'w' })); break; } f(0, `Its smaller child is ${a[c]}, smaller than ${a[i]}. Swap them.`, ...v({ [i]: 'a', [c]: 'w' })); [a[i], a[c]] = [a[c], a[i]]; i = c; f(0, 'Swapped. Look further down.', ...v({ [i]: 'a' })); }
    f(0, 'The rule holds again. Reading the minimum is O(1); push and pop are O(log n).', ...v({ 0: 'g' })); return top + '|' + a.join();
  } });

def('top-k-heap', { title: 'k largest with a min-heap of size k', key: { a: 'new value', b: 'thrown out', g: 'k-th largest' }, want: 5,
  code: `
for x in nums:
    heappush(heap, x)         @push
    if len(heap) > k:
        heappop(heap)         @pop
return heap[0]                @end`,
  run(f) {
    const a = [3, 2, 1, 5, 6, 4], k = 2, q = []; const v = (i, c = {}) => [A(a, { c: { [i]: 'a' }, i: false }), L('min-heap (smallest on the left)', q, { c })]; f(0, 'Find the 2nd largest. Keep only the <b>2 biggest</b> values seen so far. The smallest of those two is the answer.', ...v(-1));
    a.forEach((x, i) => { q.push(x); q.sort((p, r) => p - r); f('push', `Push ${x}.${q.length > k ? ' Now there are 3 values, one too many.' : ''}`, ...v(i, { [q.indexOf(x)]: 'a' })); if (q.length > k) { f('pop', `Throw out the smallest, ${q[0]}: two bigger values exist, so it cannot be in the top 2.`, ...v(i, { 0: 'b' })); q.shift(); } }); f('end', `The heap holds the top 2. Its smallest is the 2nd largest: <b>${q[0]}</b>. Cost O(n log k), and only k values in memory.`, ...v(-1, { 0: 'g' })); return q[0];
  } });

def('two-heaps', { title: 'Running median with two heaps', key: { a: 'just moved', g: 'used for the median' }, want: '5,3.5,5,4',
  code: `
def add(x):
    push x to low              # max-heap   @p
    move max of low to high    # min-heap   @m
    if len(high) > len(low):
        move min of high to low             @b`,
  run(f) {
    const lo = [], hi = [], out = []; const v = (c1 = {}, c2 = {}) => [L('low: the smaller half, biggest on top', lo, { c: c1, post: '← top' }), L('high: the bigger half, smallest on top', hi, { c: c2, pre: 'top →' })]; const srt = () => { lo.sort((a, b) => a - b); hi.sort((a, b) => a - b); }; f(0, 'The median is in the middle. Split the numbers into a smaller half and a bigger half, and the middle is always at the <b>two tops</b>.', ...v());
    for (const x of [5, 2, 9, 3]) { lo.push(x); srt(); f('p', `add(${x}): put it into low first.`, ...v({ [lo.indexOf(x)]: 'a' })); const m = lo.pop(); hi.push(m); srt(); f('m', `Move the biggest of low (${m}) to high. Now everything in low ≤ everything in high.`, ...v({}, { [hi.indexOf(m)]: 'a' })); if (hi.length > lo.length) { const y = hi.shift(); lo.push(y); srt(); f('b', `high is bigger than low, so move its smallest (${y}) back.`, ...v({ [lo.length - 1]: 'a' })); }
      const odd = lo.length > hi.length, med = odd ? lo[lo.length - 1] : (lo[lo.length - 1] + hi[0]) / 2; out.push(med); f(0, odd ? `Odd count: the median is the top of low, <b>${med}</b>.` : `Even count: the average of both tops, (${lo[lo.length - 1]} + ${hi[0]}) / 2 = <b>${med}</b>.`, ...v({ [lo.length - 1]: 'g' }, odd ? {} : { 0: 'g' })); }
    return out.join();
  } });

def('task-sched', { title: 'Task Scheduler: always run the most frequent task', key: { a: 'running now', w: 'cooling down', b: 'idle' }, want: 8,
  code: `
while heap or cooling:
    time += 1
    if heap: run the most frequent task  @run
        if copies left: cooling.append(…, time + n) @cool
    if cooling is ready: push it back    @back`,
  run(f) {
    const cnt = { A: 3, B: 3 }, n = 2, cool = {}, line = []; let t = 0; const avail = () => Object.keys(cnt).filter(k => cnt[k] && !(cool[k] > t)).sort((a, b) => cnt[b] - cnt[a] || (a < b ? -1 : 1)); const v = r => [L('timeline', line, { c: { [line.length - 1]: r === '–' ? 'b' : 'a' } }), M('copies left', cnt, { c: Object.fromEntries(Object.keys(cnt).map(k => [k, k === r ? 'a' : cool[k] > t ? 'w' : 0])) })];
    f(0, 'Tasks A A A B B B. After a task runs, the same task must wait 2 slots. The most frequent task needs the most gaps, so <b>start with it</b>.', L('timeline', []), M('copies left', cnt)); while (cnt.A || cnt.B) { const k = avail()[0]; t++; if (k) { cnt[k]--; cool[k] = t + n; line.push(k); f(['run', 'cool'], `Slot ${t}: run <b>${k}</b>. ${cnt[k] ? `It may run again from slot ${t + n + 1}.` : 'That was its last copy.'}`, ...v(k)); } else { line.push('–'); f('back', `Slot ${t}: everything left is cooling down. Stay <b>idle</b>.`, ...v('–')); } }
    f(0, `Total: <b>${t}</b> slots. Formula: (3 − 1) × (2 + 1) + 2 tasks tied for most = 8.`, L('timeline', line)); return t;
  } });

def('lazy-delete', { title: 'Lazy deletion: ignore stale entries when they reach the top', key: { a: 'marked as deleted', b: 'stale: throw away', g: 'real answer' }, want: 7,
  run(f) { const q = [2, 4, 7, 9], d = []; const v = c => [L('min-heap', q, { pre: 'top →', c: c || (i => d.includes(q[i]) ? 'a' : 0) }), L('deleted (set)', d)]; f(0, 'Removing a value from the <b>middle</b> of a heap means searching for it: O(n). There is an easier way.', ...v()); d.push(4); f(0, 'delete(4): do not touch the heap. Just <b>write down</b> that 4 is deleted.', ...v()); d.push(2); f(0, 'delete(2): write it down too.', ...v()); f(0, 'Now ask for the minimum. The top is 2, but 2 is on the deleted list. Throw it away.', ...v({ 0: 'b' })); q.shift(); d.pop(); f(0, 'The top is 4, also deleted. Throw it away.', ...v({ 0: 'b' })); q.shift(); d.pop(); f(0, 'The top is <b>7</b>, and it is real. Each entry is thrown away at most once, so the cost stays O(log n) per operation.', ...v({ 0: 'g' })); return q[0]; } });

def('quickselect', { title: 'Quickselect: sort only the side you need', key: { w: 'pivot', s: 'smaller or equal', b: 'bigger', d: 'ruled out', g: 'the answer' }, want: 5,
  code: `
pivot = a[hi]                       @piv
for i in range(lo, hi):
    if a[i] <= pivot: swap to front @part
put the pivot at index p            @place
if p == target: return a[p]         @eq
search only the side with target    @side`,
  run(f) {
    const a = [3, 2, 7, 5, 9, 4], t = 3; let lo = 0, hi = 5; f(0, 'What would be at index 3 if this array were sorted? We do not need to sort all of it.', A(a, { p: { target: 3 } }));
    for (;;) { const pv = a[hi]; f('piv', lo === hi ? `Only index ${lo} is left.` : `Choose the last value as the pivot: <b>${pv}</b>.`, A(a, { c: i => i < lo || i > hi ? 'd' : i === hi ? 'w' : 0, p: { target: t } })); let p = lo; for (let i = lo; i < hi; i++) if (a[i] <= pv) { [a[i], a[p]] = [a[p], a[i]]; p++; } [a[p], a[hi]] = [a[hi], a[p]]; const c = i => i < lo || i > hi ? 'd' : i === p ? 'w' : i < p ? 's' : 'b'; f(['part', 'place'], `Put values ≤ ${pv} on the left and bigger ones on the right. The pivot lands at index <b>${p}</b>, its final sorted place.`, A(a, { c, p: { target: t } }));
      if (p === t) { f('eq', `That is our target index. The answer is <b>${a[p]}</b>. On average O(n), because each round looks at only one side.`, A(a, { c: { [p]: 'g' }, p: { target: t } })); return a[p]; } if (p < t) { f('side', `Index 3 is to the right of ${p}. <b>Ignore the left side.</b>`, A(a, { c: i => i <= p || i > hi ? 'd' : 0, p: { target: t } })); lo = p + 1; } else { f('side', `Index 3 is to the left of ${p}. <b>Ignore the right side.</b>`, A(a, { c: i => i >= p || i < lo ? 'd' : 0, p: { target: t } })); hi = p - 1; } }
  } });

def('tree-same', { title: 'Same Tree: walk both trees together', key: { a: 'comparing', g: 'equal', b: 'different' }, want: false,
  code: `
def same(p, q):
    if not p and not q: return True    @none
    if not p or not q or p.val != q.val:
        return False                   @no
    return same(p.left, q.left) and same(p.right, q.right) @both`,
  run(f) { const P = btree([1, 2, 3, 4, 5]), Q = btree([1, 2, 3, 4, null, null, 5]), c1 = {}, c2 = {}; const v = (a, b, c = 'a') => [T(P, { l: 'p', c: { ...c1, ...(a !== undefined ? { [a]: c } : {}) } }), T(Q, { l: 'q', c: { ...c2, ...(b !== undefined ? { [b]: c } : {}) } })]; f(0, 'Two trees are the same if the roots are equal, the left subtrees are the same, <b>and</b> the right subtrees are the same.', ...v()); const go = (a, b, w) => { if (a === undefined && b === undefined) return true; if (a === undefined || b === undefined) { f('no', `${w}: one tree has a node here and the other has <b>nothing</b>. Return False, and nothing else needs checking.`, ...v(a, b, 'b')); return false; } if (P.val(a) !== Q.val(b)) { f('no', `${w}: different values.`, ...v(a, b, 'b')); return false; } f('both', `${w}: ${P.val(a)} = ${Q.val(b)}. Equal, so go on to the children.${P.L[a] === undefined && P.R[a] === undefined && Q.L[b] === undefined && Q.R[b] === undefined ? ' Both have none: True.' : ''}`, ...v(a, b)); c1[a] = c2[b] = 'g'; return go(P.L[a], Q.L[b], 'Left child') && go(P.R[a], Q.R[b], 'Right child'); }; return go(0, 0, 'Roots'); } });

def('tree-subtree', { title: 'Subtree: ask "same tree?" at every node', key: { a: 'trying this node', b: 'not the same', g: 'match' }, want: true,
  code: `
def is_subtree(root, sub):
    if not root: return False
    return (same(root, sub)                 @try
            or is_subtree(root.left, sub)   @go
            or is_subtree(root.right, sub)) @go`,
  run(f) { const P = btree([3, 4, 5, 1, 2]), S = btree([4, 1, 2]), c = {}; const v = (x = {}) => [T(P, { l: 'root', c: { ...c, ...x } }), T(S, { l: 'subRoot', c: x.m ? () => 'g' : {} })]; const eq = (a, b) => a === undefined || b === undefined ? a === b : P.val(a) === S.val(b) && eq(P.L[a], S.L[b]) && eq(P.R[a], S.R[b]); f(0, 'Does the small tree appear inside the big one? You already have a tool: <b>Same Tree</b>. Use it at every node.', ...v()); const go = k => { if (k === undefined) return false; f('try', `Start at ${P.val(k)}: is the tree from here down the same as subRoot?`, ...v({ [k]: 'a' })); if (eq(k, 0)) { f('try', 'Yes: 4, 1 and 2 all match, and so do the empty places below. <b>Found.</b>', ...v({ [k]: 'g', [P.L[k]]: 'g', [P.R[k]]: 'g', m: 1 })); return true; } c[k] = 'b'; f('go', `No: ${P.val(k)} ≠ ${S.val(0)}. Try its left child, then its right child.`, ...v()); return go(P.L[k]) || go(P.R[k]); }; const r = go(0); f(0, 'The worst case compares subRoot at every node: O(n × m).', T(P, { l: 'root', c: { 1: 'g', 3: 'g', 4: 'g', 0: 'b' } })); return r; } });

def('tree-codec', { title: 'Serialize: pre-order with # for "nothing here"', key: { a: 'now', g: 'done', s: 'already read' }, want: '1,2,#,#,3,4,#,#,#',
  code: `
def dfs(node):
    if not node: out.append('#'); return  @hash
    out.append(node.val)                  @val
    dfs(node.left); dfs(node.right)
def build():
    t = next(tokens)
    if t == '#': return None              @rhash
    node = TreeNode(t)                    @rval
    node.left = build(); node.right = build()
    return node`,
  run(f) { const P = btree([1, 2, 3, null, null, 4]), o = [], c = {}; const tk = (k, n) => A(Array.from({ length: 9 }, (_, i) => o[i] ?? ''), { i: false, l: 'text', cw: 34, c: i => i === k ? 'a' : i < n ? 's' : 0 }); f(0, 'Turn a tree into text and back. Plain pre-order is not enough: many trees share it. So also write down where a branch <b>ends</b>.', T(P), tk()); const go = (k, w) => { if (k === undefined) { o.push('#'); f('hash', `${w}: nothing here. Write <b>#</b>.`, T(P, { c }), tk(o.length - 1)); return; } o.push(P.val(k)); f('val', `Write ${P.val(k)}, then its left side, then its right side.`, T(P, { c: { ...c, [k]: 'a' } }), tk(o.length - 1)); c[k] = 'g'; go(P.L[k], `Left of ${P.val(k)}`); go(P.R[k], `Right of ${P.val(k)}`); }; go(0); let i = 0; const t = { nodes: [], edges: [], w: P.w, h: P.h }, has = new Set(); const show = k => T({ ...t, nodes: P.nodes.filter(n => has.has(n[0])), edges: P.edges.filter(e => has.has(e[1])) }, { c: k !== undefined ? { [k]: 'a' } : {} });
    f(0, 'Now backwards: read the text from left to right, using each piece <b>once</b>.', show(), tk(-1)); const bd = (k, w) => { const x = o[i++]; if (x === '#') { f('rhash', `${w}: read #. This side is empty, so go back up.`, show(), tk(i - 1, i - 1)); return; } has.add(k); f('rval', `${w}: read ${x}. Create the node, then build its left side.`, show(k), tk(i - 1, i - 1)); bd(P.L[k], `Left of ${x}`); bd(P.R[k], `Right of ${x}`); }; bd(0, 'Root'); f(0, 'All pieces are used and the tree is back. The # marks told us exactly when to stop.', show(), tk(-1, 9)); return o.join(); } });
})();
