/* Intervals, Math & Geometry, Bit Manipulation, Foundations, Python, Patterns */
(function () {
const { def, V: { A, B, G, L, M, X, N, H, I, grow } } = NCA;
const iv = (a, c = {}) => a.map((x, i) => ({ s: x[0], e: x[1], c: typeof c === 'function' ? c(i) : c[i] }));

// ===== Intervals =====
def('iv-overlap', { title: 'When do two intervals overlap?', key: { s: 'first interval', g: 'overlaps', b: 'no overlap' }, want: 'n,y,y,y,n',
  run(f) { const a = [5, 10], o = []; f(0, 'Compare a fixed interval 5–10 with others. They overlap when <b>each one starts before the other ends</b>.', I(iv([a], { 0: 's' }), { max: 16 })); for (const b of [[1, 4], [3, 7], [6, 9], [8, 13], [11, 15]]) { const y = a[0] <= b[1] && b[0] <= a[1]; o.push(y ? 'y' : 'n'); f(0, `${b[0]}–${b[1]}: 5 ≤ ${b[1]}? ${a[0] <= b[1] ? 'yes' : '<b>no</b>'}. ${b[0]} ≤ 10? ${b[0] <= a[1] ? 'yes' : '<b>no</b>'}. ${y ? '<b>Overlap.</b>' : 'No overlap.'}`, I(iv([a, b], { 0: 's', 1: y ? 'g' : 'b' }), { max: 16 })); } return o.join(); } });

def('iv-merge', { title: 'Merge Intervals: sort by start, then sweep', key: { a: 'current', g: 'merged result' }, want: '1-6,8-10,12-15',
  code: `
intervals.sort()                       @sort
for s, e in intervals:
    if res and s <= res[-1][1]:
        res[-1][1] = max(res[-1][1], e) @ext
    else:
        res.append([s, e])             @new`,
  run(f) { let a = [[8, 10], [1, 4], [12, 15], [2, 6], [3, 5]]; const r = []; const v = k => [I(iv(a, i => i === k ? 'a' : 0), { max: 16 }), r.length ? I(iv(r, () => 'g'), { max: 16, l: 'result' }) : null]; f(0, 'In this order, any interval might overlap any other.', ...v()); a.sort((x, y) => x[0] - y[0]); f('sort', '<b>Sort by start.</b> Now each interval only has to be compared with the last one in the result.', ...v()); a.forEach(([s, e], i) => { const p = r[r.length - 1]; if (p && s <= p[1]) { const o = p[1]; p[1] = Math.max(o, e); f('ext', `${s}–${e} starts before the last one ends (${o}). Merge: the end becomes max(${o}, ${e}) = <b>${p[1]}</b>.${e < o ? ' It was completely inside, so nothing grows.' : ''}`, ...v(i)); } else { r.push([s, e]); f('new', p ? `${s}–${e} starts after ${p[1]}. There is a gap, so begin a <b>new</b> interval.` : `Start the result with ${s}–${e}.`, ...v(i)); } }); return r.map(x => x.join('-')).join(); } });

def('iv-insert', { title: 'Insert Interval: before, overlapping, after', key: { a: 'the new interval', g: 'result', w: 'being absorbed' }, want: '1-2,3-10,12-16',
  code: `
while iv ends before new starts: copy it   @bef
while iv starts before new ends:
    new = [min(starts), max(ends)]         @mid
add new                                    @add
copy the rest                              @aft`,
  run(f) { const a = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]; let n = [4, 8], r = []; const v = (k, c) => [I([...iv(a, i => i === k ? c : 0), { s: n[0], e: n[1], c: 'a' }], { max: 17 }), r.length ? I(iv(r, () => 'g'), { max: 17, l: 'result' }) : null]; f(0, 'Insert 4–8 into a list that is already sorted and has no overlaps.', ...v()); a.forEach((x, i) => { if (x[1] < n[0]) { r.push(x); f('bef', `${x.join('–')} ends before 4: copy it unchanged.`, ...v(i, 'g')); } else if (x[0] <= n[1]) { n = [Math.min(n[0], x[0]), Math.max(n[1], x[1])]; f('mid', `${x.join('–')} overlaps. The new interval <b>swallows</b> it and becomes ${n.join('–')}.`, ...v(i, 'w')); } else { r.push(n); f('add', `${x.join('–')} starts after ${n[1]}. No more overlaps: add ${n.join('–')} now.`, ...v(i, 0)); r.push(x); f('aft', 'Copy the rest unchanged.', ...v(i, 'g')); } }); return r.map(x => x.join('-')).join(); } });

def('iv-remove', { title: 'Fewest removals: keep whatever ends first', key: { a: 'current', g: 'kept', b: 'removed' }, want: 2,
  code: `
intervals.sort(key=lambda x: x[1])   @sort
for s, e in intervals:
    if s >= prev_end: prev_end = e   @keep
    else: removed += 1               @rem`,
  run(f) { const a = [[1, 11], [2, 4], [3, 6], [5, 8], [8, 10]]; const c = {}; let p = -1, r = 0; const v = k => [I(iv(a, i => c[i] || (i === k ? 'a' : 0)), { max: 12, mark: p > 0 ? p : null }), X({ removed: r })]; f(0, 'Remove as few intervals as possible so that none overlap. In other words: <b>keep as many as possible</b>.', ...v()); a.sort((x, y) => x[1] - y[1]); f('sort', '<b>Sort by end.</b> The one that finishes first leaves the most room for the others, so keeping it is always safe.', ...v()); a.forEach(([s, e], i) => { if (s >= p) { p = e; c[i] = 'g'; f('keep', `${s}–${e} starts after everything kept so far. <b>Keep</b> it. The dashed line is the new limit.`, ...v(i)); } else { r++; c[i] = 'b'; f('rem', `${s}–${e} starts before the line at ${p}. It overlaps a kept interval. <b>Remove</b> it.`, ...v(i)); } }); f(0, `Kept ${5 - r}, removed <b>${r}</b>.`, ...v()); return r; } });

def('iv-sweep', { title: 'Meeting Rooms II: sweep a line over time', key: { a: 'running now', d: 'finished' }, want: 3,
  code: `
for s in sorted(starts):
    while ends[e] <= s:       @free
        rooms -= 1; e += 1    @free
    rooms += 1                @in
    best = max(best, rooms)   @in`,
  run(f) { const a = [[0, 9], [1, 4], [3, 7], [5, 8], [10, 14]]; let best = 0; const v = (t, now) => [I(iv(a, i => a[i][0] <= t && a[i][1] > t ? 'a' : a[i][1] <= t ? 'd' : 0), { max: 15, mark: t }), X({ time: t < 0 ? 0 : t, 'rooms in use': now, best }, 'rooms in use')]; f(0, 'How many rooms are needed? Exactly as many as there are meetings <b>at the same moment</b>. Move a line through time and count.', I(iv(a), { max: 15 })); const ends = a.map(x => x[1]).sort((x, y) => x - y); let e = 0, r = 0; a.forEach(([s]) => { let fr = 0; while (ends[e] <= s) { e++; r--; fr++; } r++; const nb = r > best; best = Math.max(best, r); f([...(fr ? ['free'] : []), 'in'], `Time ${s}: ${fr ? `${fr} meeting${fr > 1 ? 's have' : ' has'} ended, so ${fr > 1 ? 'those rooms are' : 'that room is'} free. ` : ''}A meeting starts. Rooms in use: <b>${r}</b>${nb && s ? ', the most so far' : ''}.`, ...v(s, r)); }); f(0, `The peak was <b>${best}</b>, so ${best} rooms are enough.`, I(iv(a), { max: 15 }), X({ best }, 'best')); return best; } });

def('iv-queries', { title: 'Smallest interval per query: sort the queries too', key: { a: 'in the heap', g: 'smallest one containing q', d: 'ended: thrown away' }, want: '3,1,4',
  run(f) { const a = [[1, 5], [2, 4], [4, 4], [3, 6]].sort((x, y) => x[0] - y[0]), res = []; const heap = [], gone = {}; let i = 0; const draw = (q, top) => I(a.map(([s, e], k) => ({ s, e: e + 1, l: `${s}–${e}`, c: k === top ? 'g' : gone[k] ? 'd' : heap.includes(k) ? 'a' : 0 })), { max: 9, mark: q + .5, l: 'each interval covers whole numbers' }); f(0, 'For each query number: how long is the shortest interval that contains it? Answer the queries <b>from small to large</b>, so intervals only enter once and leave once.', draw(-1)); for (const q of [2, 4, 6]) { const n = []; while (i < 4 && a[i][0] <= q) { heap.push(i); n.push(a[i].join('–')); i++; } f(0, `Query ${q}. ${n.length ? `Add every interval that has started: ${n.join(', ')}.` : 'No new interval has started.'}`, draw(q), L('heap (size)', heap.map(k => a[k][1] - a[k][0] + 1).sort((x, y) => x - y))); heap.sort((x, y) => (a[x][1] - a[x][0]) - (a[y][1] - a[y][0])); const out = []; while (heap.length && a[heap[0]][1] < q) { const k = heap.shift(); gone[k] = 1; out.push(a[k].join('–')); } const sz = a[heap[0]][1] - a[heap[0]][0] + 1; res.push(sz); f(0, `${out.length ? `Throw away ${out.join(', ')}: already ended. ` : ''}The smallest interval still valid is ${a[heap[0]].join('–')}, size <b>${sz}</b>.`, draw(q, heap[0]), L('heap (size)', heap.map(k => a[k][1] - a[k][0] + 1), { c: { 0: 'g' } })); } return res.join(); } });

// ===== Math & Geometry =====
const g3 = () => [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
def('rotate', { title: 'Rotate an image: transpose, then mirror each row', key: { a: 'swapping', g: 'done', s: 'diagonal' }, want: '741|852|963',
  code: `
for r in range(n):
    for c in range(r + 1, n):
        swap m[r][c] and m[c][r]   @t
for row in m:
    row.reverse()                  @m`,
  run(f) { const g = g3(); const v = c => G(g, { cw: 56, c }); f(0, 'Turn the matrix 90° clockwise without a second matrix. Two easy steps do it.', v()); f(0, 'Step 1: <b>transpose</b>, which means mirror along the diagonal.', v((r, c) => r === c ? 's' : 0)); for (let r = 0; r < 3; r++) for (let c = r + 1; c < 3; c++) { const k = { [r + ',' + c]: 'a', [c + ',' + r]: 'a' }; [g[r][c], g[c][r]] = [g[c][r], g[r][c]]; f('t', `Swap ${g[c][r]} and ${g[r][c]}. Only the part above the diagonal is looped over, or each pair would be swapped back.`, v(k)); } for (let r = 0; r < 3; r++) { g[r].reverse(); f('m', `Step 2: reverse row ${r}.`, v((i) => i === r ? 'a' : i < r ? 'g' : 0)); } f(0, 'Rotated. The old left column 1, 4, 7 is now the top row 7, 4, 1.', v((r) => r ? 0 : 'g')); return g.map(r => r.join('')).join('|'); } });

def('spiral', { title: 'Spiral: walk a side, then move that wall in', key: { a: 'this side', d: 'already taken' }, want: '1,2,3,4,8,12,11,10,9,5,6,7',
  code: `
while top <= bottom and left <= right:
    walk the top row;       top += 1     @t
    walk the right column;  right -= 1   @r
    if top <= bottom:
        walk the bottom row; bottom -= 1 @b
    if left <= right:
        walk the left column; left += 1  @l`,
  run(f) { const g = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], o = [], done = {}; let t = 0, b = 2, l = 0, r = 3; const go = (tag, m, cells) => { const h = {}; cells.forEach(([i, j]) => { o.push(g[i][j]); h[i + ',' + j] = 'a'; }); f(tag, m, G(g, { cw: 48, c: { ...done, ...h } }), L('output', o)); Object.keys(h).forEach(k => done[k] = 'd'); }; f(0, 'Keep four walls: top, right, bottom, left.', G(g, { cw: 48 }), L('output', o)); const R = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i); while (t <= b && l <= r) { go('t', 'Top row, left to right. Then the top wall moves down.', R(l, r).map(c => [t, c])); t++; if (t <= b) go('r', 'Right column, downwards. Then the right wall moves in.', R(t, b).map(i => [i, r])); r--; if (t <= b) { go('b', 'Bottom row, right to left. Then the bottom wall moves up.', R(l, r).reverse().map(c => [b, c])); b--; } if (l <= r && t <= b) { go('l', 'Left column, upwards. Then the left wall moves in.', R(t, b).reverse().map(i => [i, l])); } l++; } f(0, 'The walls crossed: finished. The two <code>if</code> checks stop a single remaining row or column from being walked twice.', G(g, { cw: 48, c: done }), L('output', o)); return o.join(); } });

def('set-zeroes', { title: 'Set Matrix Zeroes: use the edges as notes', key: { b: 'original zero', w: 'marker', a: 'set to zero' }, want: '1,0,3|0,0,0|7,0,9',
  run(f) { const g = [[1, 2, 3], [4, 0, 6], [7, 8, 9]]; const v = c => G(g, { cw: 50, c }); f(0, 'A zero must clear its whole row and column. If we clear at once, the new zeros look like original ones. So <b>first take notes, then clear</b>.', v({ '1,1': 'b' })); g[1][0] = 0; g[0][1] = 0; f(0, 'Notes need space. Use the first cell of the row and the first cell of the column: write a 0 there.', v({ '1,1': 'b', '1,0': 'w', '0,1': 'w' })); g[1][2] = 0; g[2][1] = 0; f(0, 'Now go over the inner cells. If the note at the start of the row <b>or</b> at the top of the column is 0, clear the cell.', v({ '1,0': 'w', '0,1': 'w', '1,2': 'a', '2,1': 'a', '1,1': 'b' })); f(0, 'The first row and column are handled last, using a flag saved at the start that says whether they had a zero themselves. No extra matrix needed.', v()); return g.map(r => r.join()).join('|'); } });

def('digits', { title: 'Taking a number apart with % 10 and // 10', key: { a: 'last digit' }, want: 4273,
  code: `
while n:
    digit = n % 10         @d
    n //= 10               @d
    out = out * 10 + digit @b`,
  run(f) { let n = 3724, o = 0; f(0, '<code>n % 10</code> is the last digit. <code>n // 10</code> removes it. Together they walk through a number from right to left.', A(String(n), { i: false }), X({ n, out: o })); while (n) { const d = n % 10, m = n; n = Math.floor(n / 10); o = o * 10 + d; f(['d', 'b'], `${m} % 10 = <b>${d}</b>, and ${m} // 10 = ${n}. Append it: out = ${(o - d) / 10} × 10 + ${d} = ${o}.`, A(String(m), { i: false, c: { [String(m).length - 1]: 'a' } }), X({ digit: d, n, out: o }, 'out')); } f(0, `The digits came out in reverse: <b>${o}</b>. The same trick powers Reverse Integer and Happy Number.`, X({ n, out: o }, 'out')); return o; } });

def('plus-one', { title: 'Plus One: carry through the nines', key: { a: 'current', g: 'finished here' }, want: '1,3,0,0', run(f) { const a = [1, 2, 9, 9]; f(0, 'Add 1 to 1299. Start at the last digit.', A(a, { i: false })); for (let i = 3; i >= 0; i--) { if (a[i] < 9) { a[i]++; f(0, `This digit is not a 9: add 1 and <b>stop</b>. Nothing further left can change.`, A(a, { i: false, c: { [i]: 'g' } })); return a.join(); } a[i] = 0; f(0, '9 + 1 = 10: write 0 and carry the 1 to the left.', A(a, { i: false, c: { [i]: 'a' } })); } } });

def('fast-power', { title: 'Fast power: square instead of multiplying n times', key: { a: 'current bit', s: 'bit is 1: used' }, want: 1594323,
  code: `
while n:
    if n & 1: result *= x     @u
    x *= x                    @s
    n >>= 1                   @s`,
  run(f) { const bits = '1101'; let n = 13, x = 3, r = 1, i = 3; f(0, '3¹³ the slow way is 12 multiplications. But 13 = 8 + 4 + 1 (binary 1101), so 3¹³ = 3⁸ × 3⁴ × 3¹.', A(bits, { l: '13 in binary', i: ['8', '4', '2', '1'] }), X({ x, result: r })); const used = {}; while (n) { const one = n & 1, ox = x; if (one) { r *= x; used[i] = 's'; } f(one ? ['u', 's'] : 's', one ? `This bit is 1: multiply it in. result = <b>${r}</b>. Then square x: ${ox}² = ${ox * ox}.` : `This bit is 0: skip it. Only square x: ${ox}² = ${ox * ox}.`, A(bits, { l: '13 in binary', i: ['8', '4', '2', '1'], c: { ...used, [i]: 'a' } }), X({ x: ox, result: r }, one ? 'result' : 'x')); x *= x; n >>= 1; i--; } f(0, 'Only 4 rounds. For n = 1,000,000,000 it is about 30 rounds: O(log n).', A(bits, { l: '13 in binary', i: ['8', '4', '2', '1'], c: used }), X({ result: r }, 'result')); return r; } });

def('happy', { title: 'Happy Number: a chain that ends at 1 or loops', key: { a: 'current', g: 'reached 1', b: 'seen before: a loop' }, want: 'true,false',
  run(f) { const nx = n => [...String(n)].reduce((a, d) => a + d * d, 0), out = []; for (const s of [19, 4]) { const c = [s]; f(0, `Start with ${s}. Replace the number by the sum of its squared digits, again and again.`, L('chain', c, { c: { 0: 'a' } })); for (;;) { const n = c[c.length - 1], m = nx(n), e = [...String(n)].map(d => d + '²').join(' + '); if (m === 1) { c.push(1); f(0, `${e} = <b>1</b>. ${s} is happy.`, L('chain', c, { c: { [c.length - 1]: 'g' } })); out.push(true); break; } if (c.includes(m)) { f(0, `${e} = ${m}. We <b>had ${m} before</b>, so it goes round forever. ${s} is not happy. (Fast and slow pointers find such a loop without storing the chain.)`, L('chain', [...c, m], { c: { [c.indexOf(m)]: 'b', [c.length]: 'b' } })); out.push(false); break; } c.push(m); f(0, `${e} = <b>${m}</b>`, L('chain', c, { c: { [c.length - 1]: 'a' } })); } } return out.join(); } });

def('multiply', { title: 'Multiply Strings: where does each product go?', key: { a: 'the two digits', g: 'where the product lands' }, want: '1035',
  code: `
for i from the right:
    for j from the right:
        p = a[i] * b[j] + res[i+j+1]  @p
        res[i+j+1] = p % 10           @p
        res[i+j] += p // 10           @p`,
  run(f) { const a = '23', b = '45', r = [0, 0, 0, 0]; const v = (i, j) => [A(a, { l: 'a', c: { [i]: 'a' } }), A(b, { l: 'b', c: { [j]: 'a' } }), A(r, { l: 'res', c: i === undefined ? {} : { [i + j]: 'g', [i + j + 1]: 'g' } })]; f(0, 'School multiplication of 23 × 45. The result has at most 2 + 2 digits.', ...v()); for (let i = 1; i >= 0; i--) for (let j = 1; j >= 0; j--) { const o = r[i + j + 1], p = a[i] * b[j] + o; r[i + j + 1] = p % 10; r[i + j] += Math.floor(p / 10); f('p', `${a[i]} × ${b[j]}${o ? ` + ${o} already there` : ''} = ${p}. It lands at positions <b>i+j = ${i + j}</b> and <b>i+j+1 = ${i + j + 1}</b>: write ${p % 10}, add ${Math.floor(p / 10)} to the left.`, ...v(i, j)); } f(0, `Result: <b>${r.join('')}</b>. Remove leading zeros if there are any.`, ...v()); return r.join(''); } });

def('detect-squares', { title: 'Detect Squares: the diagonal corner fixes everything', key: { a: 'query point', s: 'possible diagonal', g: 'needed corners', b: 'not a diagonal' }, want: 1,
  run(f) { const pts = [[1, 3], [4, 0], [1, 0], [3, 3]], q = [4, 3]; const v = (d, ok) => { const g = Array.from({ length: 5 }, () => Array(6).fill('')); const c = {}; pts.forEach(([x, y]) => g[4 - y][x] = '●'); g[4 - q[1]][q[0]] = 'Q'; c[(4 - q[1]) + ',' + q[0]] = 'a'; if (d) { c[(4 - d[1]) + ',' + d[0]] = ok ? 's' : 'b'; if (ok) { c[(4 - d[1]) + ',' + q[0]] = 'g'; c[(4 - q[1]) + ',' + d[0]] = 'g'; } } return G(g, { cw: 38, rl: [4, 3, 2, 1, 0], cl: [0, 1, 2, 3, 4, 5], c }); }; let n = 0; f(0, 'How many squares have Q as a corner and stored points as the other three? Trying all triples is slow.', v()); for (const p of pts) { const dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]), ok = dx === dy && dx > 0; if (ok) n++; f(0, ok ? `(${p}): ${dx} across and ${dy} down, the <b>same distance</b>. It can be the opposite corner. Then the other two corners are fixed (green), and both are stored: <b>one square</b>.` : `(${p}): ${dx} across and ${dy} down. Not a diagonal of a square.`, v(p, ok)); } f(0, 'One loop over the points, with two O(1) lookups each.', v([1, 0], true)); return n; } });

// ===== Bits =====
const B8 = (n, w = 8) => (n >>> 0).toString(2).padStart(w, '0').slice(-w);
def('bit-ops', { title: 'AND, OR, XOR, shift: bit by bit', key: { g: '1 in the result' }, want: '8,14,6,24,6',
  run(f) { const a = 12, b = 10, o = []; const row = (l, n, c) => A(B8(n, 5), { l: `${l} = ${n}`, i: ['16', '8', '4', '2', '1'], c, cw: 38 }); f(0, 'Computers store numbers as bits. 12 = 8 + 4, and 10 = 8 + 2.', row('a', a), row('b', b)); const one = n => i => B8(n, 5)[i] === '1' ? 'g' : 0; for (const [n, r, m] of [['a & b', a & b, '<b>AND</b>: 1 only where <b>both</b> are 1. Used to test or clear bits.'], ['a | b', a | b, '<b>OR</b>: 1 where <b>at least one</b> is 1. Used to set bits.'], ['a ^ b', a ^ b, '<b>XOR</b>: 1 where they are <b>different</b>. Equal bits cancel to 0.']]) { o.push(r); f(0, m, row('a', a), row('b', b), row(n, r, one(r))); } for (const [n, r, m] of [['a << 1', a << 1, '<b>Shift left</b>: every bit moves one place to the left. That doubles the number.'], ['a >> 1', a >> 1, '<b>Shift right</b>: every bit moves to the right. That halves it, rounding down.']]) { o.push(r); f(0, m, row('a', a), row(n, r, one(r))); } return o.join(); } });

def('xor-single', { title: 'Single Number: pairs cancel out', key: { a: 'current', g: 'the single one' }, want: 4,
  code: `
res = 0
for x in nums:
    res ^= x      @x`,
  run(f) { const a = [4, 1, 2, 1, 2]; let r = 0; const row = (l, n, c) => A(B8(n, 3), { l, i: ['4', '2', '1'], cw: 40, c }); f(0, 'Every number appears twice, except one. Remember: x ^ x = 0, and x ^ 0 = x.', A(a, { i: false }), row('res = 0', 0)); a.forEach((x, i) => { const o = r; r ^= x; f('x', `${o} ^ ${x} = <b>${r}</b>.${i === 3 ? ' The second 1 removed the first 1.' : i === 4 ? ' The second 2 removed the first 2.' : ''}`, A(a, { i: false, c: { [i]: 'a' } }), row(`x = ${x}`, x), row(`res = ${r}`, r, k => B8(o, 3)[k] !== B8(r, 3)[k] ? 'a' : 0)); }); f(0, `Only the single number is left: <b>${r}</b>. The order does not matter, and no memory is needed.`, A(a, { i: false, c: { 0: 'g' } }), row(`res = ${r}`, r)); return r; } });

def('kernighan', { title: 'n & (n − 1) removes the lowest 1', key: { a: 'lowest 1', b: 'flipped by − 1' }, want: 3,
  code: `
count = 0
while n:
    n &= n - 1     @a
    count += 1     @a`,
  run(f) { let n = 44, c = 0; const idx = ['32', '16', '8', '4', '2', '1'], row = (l, x, col) => A(B8(x, 6), { l: `${l} = ${x}`, i: idx, cw: 38, c: col }); f(0, 'Count the 1 bits of 44.', row('n', n), X({ count: c })); while (n) { const lo = B8(n, 6).lastIndexOf('1'), m = n - 1; f('a', `Subtracting 1 turns the <b>lowest 1</b> into 0 and every 0 after it into 1. Everything to the left stays the same.`, row('n', n, { [lo]: 'a' }), row('n − 1', m, i => i >= lo ? 'b' : 0), X({ count: c })); n &= m; c++; f('a', `AND keeps only what both share: the lowest 1 is <b>gone</b>. count = ${c}.`, row('n & (n − 1)', n), X({ count: c }, 'count')); } f(0, `n is 0, so there were <b>${c}</b> ones: one round per 1 bit. (If n & (n − 1) is 0 right away, n is a power of two.)`, row('n', n), X({ count: c }, 'count')); return c; } });

def('counting-bits', { title: 'Counting Bits: reuse the answer of i >> 1', key: { a: 'being filled', s: 'i >> 1' }, want: '0,1,1,2,1,2,2,3,1',
  code: `
for i in range(1, n + 1):
    bits[i] = bits[i >> 1] + (i & 1)   @b`,
  run(f) { const d = [0]; const v = c => A(Array.from({ length: 9 }, (_, i) => d[i] ?? ''), { l: 'bits[i]', c, cw: 38 }); f(0, 'How many 1 bits do 0, 1, 2 … 8 have? Drop the last bit of i and you get a smaller number that is <b>already solved</b>.', v({ 0: 'a' })); for (let i = 1; i <= 8; i++) { const h = i >> 1; d[i] = d[h] + (i & 1); f('b', `${i} is <b>${i.toString(2)}</b>. Without its last bit it is ${h.toString(2)} (${h}), which has ${d[h]}. The last bit is ${i & 1}. Total: <b>${d[i]}</b>.`, v({ [i]: 'a', [h]: 's' }), A(B8(i, 4), { l: `i = ${i}`, i: ['8', '4', '2', '1'], c: { 3: 'a' }, cw: 38 })); } return d.join(); } });

def('bit-add', { title: 'Adding without +: XOR is the sum, AND is the carry', key: { a: 'carry', g: 'sum without carry' }, want: 9,
  code: `
while b:
    carry = (a & b) << 1   @c
    a = a ^ b              @x
    b = carry              @x`,
  run(f) { let a = 6, b = 3; const row = (l, n, k) => A(B8(n, 4), { l: `${l} = ${n}`, i: ['8', '4', '2', '1'], cw: 38, c: i => k && B8(n, 4)[i] === '1' ? k : 0 }); f(0, '6 + 3. Split the addition into two parts: the digits <b>ignoring carries</b>, and the carries on their own.', row('a', a), row('b', b)); while (b) { const x = a ^ b, c = (a & b) << 1; f(['c', 'x'], `XOR adds without carrying: <b>${x}</b>. AND finds where both have a 1, and those carry one place to the left: <b>${c}</b>.`, row('a', a), row('b', b), row('a ^ b', x, 'g'), row('(a & b) << 1', c, 'a')); a = x; b = c; if (b) f('x', 'There are still carries, so add them in the same way.', row('a', a), row('b', b)); } f(0, `No carry is left. The sum is <b>${a}</b>.`, row('a', a, 'g'), row('b', b)); return a; } });

def('reverse-bits', { title: 'Reverse Bits: take from the right, push from the left', key: { a: 'bit being moved', g: 'result so far' }, want: '01001011',
  code: `
for _ in range(32):
    res = (res << 1) | (n & 1)   @m
    n >>= 1                      @m`,
  run(f) { let n = 0b11010010, r = 0; f(0, 'Shown with 8 bits instead of 32. The last bit of n must become the first bit of the result.', A(B8(n), { l: 'n', i: false }), L('res', [])); for (let k = 0; k < 8; k++) { const b = n & 1; const on = n; r = (r << 1) | b; n >>= 1; f('m', `Take the last bit of n (<b>${b}</b>). Shift res to the left and put the bit in the free place.`, A(B8(on), { l: 'n', i: false, c: { 7: 'a' } }), A(B8(r, k + 1), { l: 'res', i: false, c: i => i === k ? 'a' : 'g' })); } return B8(r); } });

def('missing-xor', { title: 'Missing Number: XOR the indices with the values', key: { a: 'current', g: 'cancelled' }, want: 2,
  run(f) { const a = [3, 0, 1], all = [0, 1, 2, 3]; let r = 0; f(0, 'The numbers 0 to 3 with one missing. Put all <b>expected</b> numbers next to the <b>actual</b> ones: every number that is present appears twice.', L('expected', all), L('actual', a), X({ xor: 0 })); all.forEach(x => r ^= x); f(0, `XOR all the expected numbers: ${all.join(' ^ ')} = ${r}.`, L('expected', all, { c: () => 'a' }), L('actual', a), X({ xor: r }, 'xor')); const gone = []; a.forEach((x, i) => { r ^= x; gone.push(x); f(0, `XOR with ${x}: the two ${x}s cancel.`, L('expected', all, { c: k => gone.includes(k) ? 'g' : 0 }), L('actual', a, { c: { ...Object.fromEntries(a.slice(0, i).map((_, k) => [k, 'g'])), [i]: 'a' } }), X({ xor: r }, 'xor')); }); f(0, `Only <b>${r}</b> has no partner: it is the missing number.`, L('expected', all, { c: k => k === r ? 'a' : 'g' }), L('actual', a, { c: () => 'g' }), X({ xor: r }, 'xor')); return r; } });

def('bit-mask32', { title: 'Two\'s complement: how −3 looks in fixed width', key: { a: 'sign bit', s: 'changed' }, want: 253,
  run(f) { const row = (l, n, c) => A(B8(n), { l, i: ['−128', '64', '32', '16', '8', '4', '2', '1'], c }); f(0, 'Shown with 8 bits. The first bit counts as <b>−128</b> instead of +128. That is how negative numbers are stored.', row('3', 3)); f(0, 'To get −3: first flip every bit…', row('~3', ~3 & 255, () => 's')); f(0, '…then add 1. Check: −128 + 64 + 32 + 16 + 8 + 4 + 1 = <b>−3</b>.', row('−3', -3 & 255, { 0: 'a' })); f(0, 'Python has no fixed width: −3 has endless 1s on the left. <code>−3 &amp; 0xFF</code> keeps 8 bits and gives <b>253</b>, the same pattern read as a positive number.', row('−3 & 0xFF = 253', 253)); f(0, 'To go back: if the sign bit is set (value ≥ 128), subtract 256. 253 − 256 = −3. For 32 bits, use 0xFFFFFFFF, 2³¹ and 2³².', row('253 → 253 − 256 = −3', 253, { 0: 'a' })); return -3 & 255; } });

// ===== Foundations =====
def('growth', { title: 'How the work grows when the input doubles', key: { g: 'fast', w: 'fine for medium n', b: 'explodes' }, want: 4096,
  run(f) { const n0 = ['log n', 'n', 'n log n', 'n²']; let last; for (const n of [4, 8, 16, 32, 64]) { const l = Math.log2(n), v = [l, n, n * l, n * n]; last = v[3]; f(0, n === 4 ? 'With only 4 items, every approach is fast. Watch what happens each time n doubles.' : `n = ${n}: log n grew by <b>1</b>. n doubled. n² became <b>4 times</b> as big.${n === 64 ? ' At n = 100,000, n² is ten billion steps: far too slow.' : ''}`, X({ n }), B(v, { cw: 72, max: Math.max(...v), c: { 0: 'g', 1: 'g', 2: 'w', 3: 'b' } }), A(n0, { cw: 72, i: false, c: { 0: 'g', 1: 'g', 2: 'w', 3: 'b' } })); } f(0, 'The bars are rescaled at every step. Compared with n², the others almost <b>disappear</b>. That is what Big-O describes: the shape of the growth, not the exact time.', X({ n: 64 }), B([6, 64, 384, 4096], { cw: 72, c: { 0: 'g', 1: 'g', 2: 'w', 3: 'b' } }), A(n0, { cw: 72, i: false })); return last; } });

def('halving', { title: 'Why halving gives log n', key: { a: 'still possible', d: 'thrown away' }, want: 4,
  run(f) { let n = 16, k = 0; f(0, '16 candidates. Each step throws away half of them.', A(Array(16).fill(''), { c: () => 'a', i: false }), X({ left: 16, steps: 0 })); while (n > 1) { n /= 2; k++; f(0, `Step ${k}: <b>${n}</b> left.`, A(Array(16).fill(''), { c: i => i < n ? 'a' : 'd', i: false }), X({ left: n, steps: k }, 'steps')); } f(0, '4 steps, because 2 × 2 × 2 × 2 = 16. So log₂(16) = <b>4</b>. A million needs 20 steps, a billion only 30.', A(Array(16).fill(''), { c: i => i ? 'd' : 'a', i: false }), X({ left: 1, steps: k }, 'steps')); return k; } });

def('loops', { title: 'Counting nested loops', key: { a: 'this round', g: 'done' }, want: '36,15',
  run(f) { const n = 6, g = () => Array.from({ length: n }, () => Array(n).fill('')); let t = 0; f(0, 'Two nested loops over n = 6. Each square is one run of the inner body.', G(g(), { cw: 34 }), X({ runs: 0 })); for (let i = 0; i < n; i++) { t += n; f(0, `i = ${i}: j runs through all 6. Total ${t}.`, G(g(), { cw: 34, c: r => r === i ? 'a' : r < i ? 'g' : 0 }), X({ runs: t }, 'runs')); } const full = t; f(0, 'n × n = <b>36</b>: O(n²).', G(g(), { cw: 34, c: () => 'g' }), X({ runs: t })); t = 0; for (let i = 0; i < n - 1; i++) { t += n - 1 - i; f(0, `Now j starts at i + 1. i = ${i}: only ${n - 1 - i} runs. Total ${t}.`, G(g(), { cw: 34, c: (r, c) => c > r && r <= i ? (r === i ? 'a' : 'g') : 0 }), X({ runs: t }, 'runs')); } f(0, `<b>${t}</b> runs, about half the square: n(n − 1)/2. Still O(n²), because Big-O ignores the factor ½.`, G(g(), { cw: 34, c: (r, c) => c > r ? 'g' : 0 }), X({ runs: t })); return full + ',' + t; } });

def('amortised', { title: 'Amortised O(1): rare expensive appends', key: { a: 'new item', w: 'copied', d: 'free space' }, want: 7,
  run(f) { let cap = 1, n = 0, copies = 0; const v = c => [A(Array.from({ length: cap }, (_, i) => i < n ? i + 1 : ''), { l: `memory: ${cap} place${cap > 1 ? 's' : ''}`, c: c || (i => i >= n ? 'd' : 0), cw: 36 }), X({ items: n, 'items copied in total': copies })]; f(0, 'A list has a block of memory. When it is full, it needs a bigger one and must copy everything. Is append still cheap?', ...v()); while (n < 8) { if (n === cap) { copies += n; cap *= 2; f(0, `Full! Get a block <b>twice as big</b> and copy ${n} item${n > 1 ? 's' : ''}. An expensive step.`, ...v(i => i < n ? 'w' : 'd')); } n++; f(0, `Append ${n}: there is room, so it takes 1 step.`, ...v(i => i === n - 1 ? 'a' : i >= n ? 'd' : 0)); } f(0, `8 appends caused only <b>${copies}</b> copies in total (1 + 2 + 4). Always fewer than 2 per append on average: that is O(1) <b>amortised</b>.`, ...v()); return copies; } });

def('merge-sort', { title: 'Merge sort: log n levels with n work each', key: { a: 'splitting', g: 'sorted' }, want: '1,2,3,4,5,6,7,8',
  run(f) { let g = [[5, 2, 8, 1, 7, 3, 6, 4]]; const v = (c, l) => g.map((x, i) => x).length && [L(l || 'parts', g.map(x => '[' + x.join(' ') + ']'), { c: () => c })]; const lv = [[...g]]; f(0, 'Split the list in half until each part has one item. One item is always sorted.', ...v(0)); while (g[0].length > 1) { g = g.flatMap(x => [x.slice(0, x.length / 2), x.slice(x.length / 2)]); lv.push(g); f(0, `Split: ${g.length} parts of ${g[0].length}.`, ...v('a')); } f(0, 'Now merge neighbours. Merging two sorted parts is easy: always take the smaller of the two first items.', ...v('g')); let k = 0; while (g.length > 1) { const h = []; for (let i = 0; i < g.length; i += 2) h.push([...g[i], ...g[i + 1]].sort((a, b) => a - b)); g = h; k++; f(0, `Merge level ${k}: every item is touched once, so <b>8 steps</b> of work.`, ...v('g'), X({ levels: k, 'work so far': 8 * k }, 'work so far')); } f(0, '3 levels × 8 items. In general log n levels × n work = <b>O(n log n)</b>.', ...v('g'), X({ levels: k, 'work so far': 8 * k })); return g[0].join(); } });

def('call-stack', { title: 'Recursion uses memory: the call stack', key: { a: 'running', w: 'waiting' }, want: 24,
  code: `
def fact(n):
    if n == 1: return 1       @base
    return n * fact(n - 1)    @rec`,
  run(f) { const s = []; const v = () => L('call stack', s, { c: i => i === s.length - 1 ? 'a' : 'w', post: '← top' }); f(0, 'What does fact(4) cost in memory?', v()); for (let n = 4; n >= 1; n--) { s.push(`fact(${n})`); f(n === 1 ? 'base' : 'rec', n === 1 ? 'fact(1) can answer directly. The stack is now <b>4 calls deep</b>: that is the extra memory, O(n).' : `fact(${n}) needs fact(${n - 1}) first, so it waits on the stack.`, v()); } let r = 1; for (let n = 1; n <= 4; n++) { r *= n; s.pop(); f(n === 1 ? 'base' : 'rec', `fact(${n}) returns <b>${r}</b>${n < 4 ? ` to fact(${n + 1}), and its memory is freed` : ''}.`, s.length ? v() : L('call stack', [], {})); } return r; } });

def('bud', { title: 'From brute force to optimal: spot the repeated work', key: { a: 'current', b: 'compared again and again', g: 'single lookup' }, want: '10,5',
  run(f) { const a = [3, 8, 5, 1, 9]; let c = 0; f(0, 'Example: is there a duplicate? The brute force compares every pair.', A(a), X({ comparisons: 0 })); for (let i = 0; i < 4; i++) { c += 4 - i; f(0, `${a[i]} is compared with everything after it. ${c} comparisons so far.`, A(a, { c: k => k === i ? 'a' : k > i ? 'b' : 0 }), X({ comparisons: c }, 'comparisons')); } f(0, 'What is <b>repeated</b>? For each number, the inner loop asks the same question: "is this value in the rest of the list?" That is a search.', A(a, { c: () => 'b' }), X({ comparisons: c })); f(0, 'Replace the search by a set: one lookup per number.', A(a, { c: () => 'g' }), L('seen', a), X({ lookups: 5 }, 'lookups')); f(0, 'O(n²) became O(n). Ask this every time: <b>what am I computing more than once, and what could remember it?</b>', A(a, { c: () => 'g' }), X({ 'brute force': c, 'with a set': 5 })); return c + ',5'; } });

// ===== Python =====
def('stack-queue', { title: 'Stack and queue: which one comes out first?', key: { a: 'just added', g: 'comes out next' }, want: 'C|A',
  run(f) { const s = [], q = []; const v = (c1, c2) => [L('stack (list): append and pop', s, { post: '← both at this end', c: c1 }), L('queue (deque): append and popleft', q, { pre: 'out ←', post: '← in', c: c2 })]; f(0, 'Put A, B and C into both.', ...v()); for (const x of 'ABC') { s.push(x); q.push(x); f(0, `Add ${x}.`, ...v({ [s.length - 1]: 'a' }, { [q.length - 1]: 'a' })); } f(0, 'Now take one out. The stack gives the <b>newest</b>, the queue gives the <b>oldest</b>.', ...v({ 2: 'g' }, { 0: 'g' })); const r = s.pop() + '|' + q.shift(); f(0, 'Stack → depth-first search, undo, brackets. Queue → breadth-first search, sliding windows. For queues use <code>deque</code>: <code>list.pop(0)</code> has to shift every item.', ...v()); return r; } });

def('bisect', { title: 'bisect_left and bisect_right', key: { g: 'equal values', a: 'insert position' }, want: '2,5',
  run(f) { const a = [1, 3, 5, 5, 5, 8], x = 5; const eq = i => a[i] === x ? 'g' : 0; f(0, 'A sorted list with three 5s. Where would a new 5 go so that the list stays sorted?', A(a, { c: eq })); f(0, '<code>bisect_left(a, 5)</code> = <b>2</b>: before the equal values. This is the first index with a value ≥ 5.', A(a, { c: eq, p: { bisect_left: 2 } })); f(0, '<code>bisect_right(a, 5)</code> = <b>5</b>: after the equal values. This is the first index with a value &gt; 5.', A(a, { c: eq, p: { bisect_left: 2, bisect_right: 5 } })); f(0, 'The difference, 5 − 2 = 3, is <b>how many 5s</b> there are. If both results are equal, the value is not in the list.', A(a, { c: eq, w: [2, 4], p: { bisect_left: 2, bisect_right: 5 } })); const l = a.findIndex(y => y >= x), r = a.findIndex(y => y > x); return l + ',' + r; } });

def('ref-bug', { title: 'The copy bug: saving path instead of path[:]', key: { b: 'wrong', g: 'right', a: 'changed' }, want: '[],[]|[1],[1,2]',
  run(f) { const p = []; f(0, 'You build a list called path and save it twice while it changes. A list variable is only a <b>reference</b>: a name for the same object.', L('path', p), L('res.append(path)', []), L('res.append(path[:])', [])); p.push(1); f(0, 'path = [1]. Save it both ways.', L('path', p, { c: { 0: 'a' } }), L('res.append(path)', ['→ path'], { c: { 0: 'b' } }), L('res.append(path[:])', ['[1]'], { c: { 0: 'g' } })); p.push(2); f(0, 'path = [1, 2]. Save again.', L('path', p, { c: { 1: 'a' } }), L('res.append(path)', ['→ path', '→ path'], { c: () => 'b' }), L('res.append(path[:])', ['[1]', '[1, 2]'], { c: () => 'g' })); p.length = 0; f(0, 'Backtracking then empties path. The first version now shows <b>[ ], [ ]</b>: both entries point to the same list. The copies are safe.', L('path', p), L('res.append(path)', ['[ ]', '[ ]'], { c: () => 'b' }), L('res.append(path[:])', ['[1]', '[1, 2]'], { c: () => 'g' })); return '[],[]|[1],[1,2]'; } });

// ===== Patterns =====
def('window-vs-prefix', { title: 'Why negative numbers break the sliding window', key: { s: 'window', b: 'negative number', g: 'subarray that was missed' }, want: 5,
  run(f) { const a = [2, 4, -1, 3], k = 5; f(0, 'Find a subarray with sum 5. The window rule "too big, so shrink; too small, so grow" relies on one thing: adding an item always makes the sum bigger.', A(a, { c: { 2: 'b' } })); f(0, 'Window [2, 4]: the sum is 6, too big. The rule says: drop the 2.', A(a, { c: { 0: 's', 1: 's' }, w: [0, 1] }), X({ sum: 6 })); f(0, 'Window [4]: 4. Grow: [4, −1] = 3. Grow: [4, −1, 3] = 6. Shrink… and the end is reached. <b>Nothing found.</b>', A(a, { c: { 1: 's', 2: 's', 3: 's' }, w: [1, 3] }), X({ sum: 6 })); f(0, 'But [2, 4, −1] = <b>5</b> existed! The −1 would have repaired the sum. Shrinking was a mistake.', A(a, { c: { 0: 'g', 1: 'g', 2: 'g' }, w: [0, 2] }), X({ sum: a[0] + a[1] + a[2] }, 'sum')); f(0, 'With negatives, use <b>prefix sums + a hash map</b>: prefixes 0, 2, 6, 5, 8. Since 5 − 0 = 5, it is found at once.', A([0, 2, 6, 5, 8], { l: 'prefix sums', c: { 0: 'g', 3: 'g' } })); return a[0] + a[1] + a[2]; } });
})();
