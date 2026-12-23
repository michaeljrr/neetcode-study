/* Stack, Binary Search */
(function () {
const { def, V: { A, B, G, L, M, X, H, grow } } = NCA;
const S = (a, o = {}) => L(o.l || 'stack', a, { pre: 'bottom', post: '← top', ...o });

def('parens', { title: 'Matching brackets with a stack', key: { a: 'current', g: 'matched', w: 'waiting to be closed' }, want: true,
  code: `
for c in s:
    if c in '([{':
        stack.append(c)          @push
    else:
        if not stack or stack.pop() != match[c]: @pop
            return False
return not stack                 @end`,
  run(f) {
    const s = '{[()]()}', m = { ')': '(', ']': '[', '}': '{' }, st = [], done = {};
    f(0, 'A closing bracket must match the <b>most recent</b> bracket still open. "Most recent first" is exactly what a stack gives.', A(s), S([]));
    [...s].forEach((c, i) => { if (!m[c]) { st.push(i); f('push', `${c} opens. Push it and wait for its partner.`, A(s, { c: j => j === i ? 'a' : done[j] ? 'g' : st.includes(j) ? 'w' : 0 }), S(st.map(j => s[j]), { c: { [st.length - 1]: 'a' } })); }
      else { const j = st.pop(); done[i] = done[j] = 1; f('pop', `${c} closes. The top of the stack is ${s[j]}: they match, so pop it.`, A(s, { c: k => k === i || k === j ? 'a' : done[k] ? 'g' : st.includes(k) ? 'w' : 0 }), S(st.map(j => s[j]))); } });
    f('end', 'The stack is empty: everything opened was closed. <b>Valid.</b>', A(s, { c: () => 'g' }), S([])); return !st.length;
  } });

def('next-greater', { title: 'Monotonic stack: who is still waiting?', key: { a: 'today', w: 'waiting for something warmer', g: 'answered' }, want: '1,1,4,2,1,1,0,0',
  code: `
for i, t in enumerate(temps):
    while stack and temps[stack[-1]] < t: @pop
        j = stack.pop()                   @pop
        res[j] = i - j                    @pop
    stack.append(i)                       @push`,
  run(f) {
    const a = [73, 74, 75, 71, 69, 72, 76, 73], st = [], r = Array(8).fill(0), done = {};
    const v = (i, j) => [B(a.map(x => x), { max: 78, c: k => k === i ? 'a' : k === j ? 'g' : st.includes(k) ? 'w' : 0, p: { i }, cw: 40 }), S(st.map(k => a[k])), A(r.map((x, k) => done[k] ? x : ''), { l: 'res (days to wait)', c: k => k === j ? 'g' : 0, i: false })];
    f(0, 'For each day, how long until a warmer day? Keep a stack of days that are <b>still waiting</b>.', ...v(-1));
    a.forEach((t, i) => { while (st.length && a[st[st.length - 1]] < t) { const j = st.pop(); r[j] = i - j; done[j] = 1; f('pop', `${t} is warmer than ${a[j]} on top of the stack. Day ${j} has its answer: ${i} − ${j} = <b>${i - j}</b>. Pop it.`, ...v(i, j)); }
      st.push(i); f('push', st.length > 1 ? `The top (${a[st[st.length - 2]]}) is not cooler, so stop popping. Push ${t}. The stack stays <b>decreasing</b>.` : `Nothing left to compare. Push ${t}: this day now waits.`, ...v(i)); });
    st.forEach(k => done[k] = 1); f(0, 'Days still on the stack never get a warmer day: 0. Every day was pushed once and popped at most once, so O(n).', ...v(-1)); return r.join();
  } });

def('rpn', { title: 'Evaluating Reverse Polish Notation', key: { a: 'current token', g: 'result' }, want: 9,
  code: `
for t in tokens:
    if t in ops:
        b = stack.pop()            @op
        a = stack.pop()            @op
        stack.append(a op b)       @op
    else:
        stack.append(int(t))       @num`,
  run(f) {
    const t = ['2', '1', '+', '3', '*'], st = []; f(0, 'This means (2 + 1) × 3. Numbers wait on the stack; an operator uses the <b>last two</b>.', A(t), S(st));
    t.forEach((x, i) => { if (/\d/.test(x)) { st.push(+x); f('num', `${x} is a number: push it.`, A(t, { c: { [i]: 'a' } }), S(st, { c: { [st.length - 1]: 'a' } })); }
      else { f('op', `${x} is an operator: pop ${st[st.length - 1]} (that is b, the right side) and ${st[st.length - 2]} (a, the left side).`, A(t, { c: { [i]: 'a' } }), S(st, { c: { [st.length - 1]: 'a', [st.length - 2]: 'a' } })); const b = st.pop(), a = st.pop(), v = x === '+' ? a + b : a * b; st.push(v); f('op', `${a} ${x} ${b} = <b>${v}</b>. Push the result back.`, A(t, { c: { [i]: 'a' } }), S(st, { c: { [st.length - 1]: 'g' } })); } });
    return st[0];
  } });

def('min-stack', { title: 'Min Stack: remember the minimum at every level', key: { a: 'just changed', g: 'current minimum' }, want: 3,
  run(f) {
    const a = [], m = []; const v = c => [S(a, { l: 'stack', c: { [a.length - 1]: c } }), S(m, { l: 'mins (smallest value at or below this level)', c: { [m.length - 1]: 'g' } })];
    f(0, 'We want push, pop and "what is the minimum?" all in O(1). Keep a second stack beside the first.', ...v());
    for (const x of [5, 3, 7, 2]) { a.push(x); const o = m.length ? m[m.length - 1] : Infinity; m.push(Math.min(x, o)); f(0, `push(${x}): the new minimum is ${o === Infinity ? x : `min(${x}, ${o}) = <b>${Math.min(x, o)}</b>`}. Push that on mins.`, ...v('a')); }
    a.pop(); m.pop(); f(0, 'pop(): remove the top of <b>both</b> stacks. The 2 is gone, and the minimum is automatically 3 again. No searching.', ...v()); return m[m.length - 1];
  } });

def('gen-parens', { title: 'Generate Parentheses: only build valid prefixes', key: { a: 'current', g: 'complete' }, want: '(())|()()',
  code: `
def go(cur, open, close):
    if len(cur) == 2 * n: save    @done
    if open < n: go(cur + '(')    @o
    if close < open: go(cur + ')') @c`,
  run(f) {
    const n = 2, t = grow(56), res = [], col = {};
    const go = (s, o, c, par) => { const k = t.add(s || '""', par, null); const cc = { ...col, [k]: s.length === 2 * n ? 'g' : 'a' };
      if (s.length === 2 * n) { res.push(s); col[k] = 'g'; f('done', `"${s}" is complete. Save it.`, t.view(cc), L('results', res)); return; }
      const canO = o < n, canC = c < o; f([canO && 'o', canC && 'c'].filter(Boolean), s ? `"${s}": ${o} open, ${c} closed. ${canO && canC ? 'We may add ( or ).' : canO ? 'Only ( is allowed: nothing is open to close.' : 'Only ) is allowed: every ( is used.'}` : 'n = 2 pairs. Start empty. The first character must be (.', t.view(cc), L('results', res));
      if (canO) go(s + '(', o + 1, c, k); if (canC) go(s + ')', o, c + 1, k); };
    go('', 0, 0, null); f(0, 'Invalid strings were never built, because both rules stopped them early.', t.view(col), L('results', res)); return res.join('|');
  } });

def('car-fleet', { title: 'Car Fleet: process from the car nearest the target', key: { a: 'current car', g: 'fleet leaders', w: 'catches up, joins a fleet' }, want: 3,
  code: `
for pos, speed in sorted(cars, reverse=True): @for
    time = (target - pos) / speed             @t
    if not stack or time > stack[-1]:
        stack.append(time)                    @new
    # else: it joins the fleet ahead          @join`,
  run(f) {
    const cars = [[10, 2], [8, 4], [5, 1], [3, 3], [0, 1]], st = [], T = cars.map(() => ''), c = {};
    const v = () => [A(cars.map(x => x[0]), { l: 'position (nearest the target 12 first)', i: false, c }), A(cars.map(x => x[1]), { l: 'speed', i: false }), A(T, { l: 'hours to reach the target alone', i: false, c }), S(st, { l: 'fleets (arrival times)' })];
    f(0, 'Cars cannot overtake. A faster car behind joins the one ahead and becomes one fleet. How many fleets arrive?', ...v());
    cars.forEach(([p, s], i) => { const t = (12 - p) / s; T[i] = t; const nw = !st.length || t > st[st.length - 1]; if (nw) st.push(t); c[i] = nw ? 'g' : 'w'; f(['t', nw ? 'new' : 'join'], nw ? (i ? `This car needs ${t} h, <b>longer</b> than the fleet ahead (${st[st.length - 2]} h). It never catches up, so it leads a new fleet.` : `The car nearest the target needs ${t} h. It leads the first fleet.`) : `This car alone would need ${t} h, but the fleet ahead needs ${st[st.length - 1]} h. It <b>catches up</b> and joins.`, ...v()); });
    f(0, `Answer: <b>${st.length}</b> fleets.`, ...v()); return st.length;
  } });

def('histogram', { title: 'Largest Rectangle: a bar is settled when a shorter one arrives', key: { a: 'new bar', w: 'on the stack (can still extend)', s: 'rectangle measured' }, want: 10,
  code: `
for i, h in enumerate(heights + [0]):
    while stack and heights[stack[-1]] >= h: @pop
        height = heights[stack.pop()]        @pop
        left = stack[-1] + 1 if stack else 0 @pop
        best = max(best, height * (i - left)) @pop
    stack.append(i)                          @push`,
  run(f) {
    const h = [2, 1, 5, 6, 2, 3, 0], st = []; let best = 0; const v = (i, j, w) => [B(h, { c: k => k === j ? 's' : k === i ? 'a' : st.includes(k) ? 'w' : 0, w, cw: 44, p: { i } }), S(st.map(k => h[k]), { l: 'stack (heights, increasing)' }), X({ best }, w && w[3] ? 'best' : [])];
    f(0, 'For each bar: how wide can a rectangle of <b>its</b> height be? It stretches until a shorter bar on each side. (A 0 is added at the end.)', ...v(-1));
    h.forEach((x, i) => { while (st.length && h[st[st.length - 1]] >= x) { const j = st.pop(), left = st.length ? st[st.length - 1] + 1 : 0, ar = h[j] * (i - left), nb = ar > best; best = Math.max(best, ar);
        f('pop', `Height ${x} is not taller than ${h[j]}, so the ${h[j]} bar stops here. It spans index ${left} to ${i - 1}: ${h[j]} × ${i - left} = <b>${ar}</b>${nb ? ', a new best' : ''}.`, ...v(i, j, [left, i - 1, h[j], nb])); }
      if (i < 6) { st.push(i); f('push', `Push ${x}. It can still extend to the right.`, ...v(i)); } });
    f(0, `Every bar was settled once. The largest rectangle is <b>${best}</b>.`, ...v(-1, -1, [2, 3, 5])); return best;
  } });

// ===== Binary search =====
def('first-true', { title: 'Binary search for the first True', key: { a: 'mid', d: 'ruled out', g: 'known True', s: 'the boundary' }, want: 5,
  code: `
while lo < hi:
    mid = (lo + hi) // 2    @mid
    if ok(mid): hi = mid    @t
    else: lo = mid + 1      @f
return lo                   @end`,
  run(f) {
    const a = ['F', 'F', 'F', 'F', 'F', 'T', 'T', 'T', 'T', 'T'], known = {}; let lo = 0, hi = 10; const sh = m => a.map((x, i) => i in known ? known[i] : '?'), c = m => i => i === m ? 'a' : i < lo ? 'd' : i >= hi ? 'g' : 0;
    f(0, 'Every search here has this shape: a run of False, then a run of True. The answers are hidden (?), and each test reveals one. Find the <b>first True</b>.', A(sh(), { p: { lo, hi } }));
    while (lo < hi) { const m = (lo + hi) >> 1; known[m] = a[m]; if (a[m] === 'T') { f(['mid', 't'], `Test the middle, index ${m}: <b>True</b>. The first True is here or to the left, so keep it: hi = ${m}.`, A(sh(), { c: c(m), p: { lo, hi, mid: m } })); hi = m; } else { f(['mid', 'f'], `Test the middle, index ${m}: <b>False</b>. The answer must be to the right: lo = ${m + 1}.`, A(sh(), { c: c(m), p: { lo, hi, mid: m } })); lo = m + 1; } }
    f('end', `lo and hi meet at <b>${lo}</b>: the boundary. Only 4 tests for 10 positions. A billion positions would take about 30.`, A(a, { c: i => i === lo ? 's' : i < lo ? 'd' : 'g', p: { 'lo = hi': lo } })); return lo;
  } });

def('exact-search', { title: 'Classic binary search', key: { a: 'mid', d: 'ruled out', g: 'found' }, want: 4,
  code: `
while lo <= hi:
    mid = (lo + hi) // 2                @mid
    if nums[mid] == target: return mid  @eq
    if nums[mid] < target: lo = mid + 1 @lt
    else: hi = mid - 1                  @gt`,
  run(f) {
    const a = [-1, 0, 3, 5, 9, 12, 17, 21], t = 9; let lo = 0, hi = 7; f(0, 'Find 9 in a sorted array. Look in the middle and throw away the half that cannot contain it.', A(a, { p: { lo, hi } }));
    while (lo <= hi) { const m = (lo + hi) >> 1, c = i => i === m ? (a[m] === t ? 'g' : 'a') : i < lo || i > hi ? 'd' : 0, o = A(a, { c, p: { lo, hi, mid: m } });
      if (a[m] === t) { f(['mid', 'eq'], `The middle is 9. <b>Found at index ${m}.</b>`, o); return m; } if (a[m] < t) { f(['mid', 'lt'], `The middle is ${a[m]}, less than 9. Everything from ${a[m]} leftwards is too small. Drop it.`, o); lo = m + 1; } else { f(['mid', 'gt'], `The middle is ${a[m]}, more than 9. Everything from ${a[m]} rightwards is too big. Drop it.`, o); hi = m - 1; } }
  } });

def('koko', { title: 'Koko: binary search on the answer', key: { a: 'speed being tested', d: 'too slow', g: 'fast enough' }, want: 4,
  code: `
lo, hi = 1, max(piles)
while lo < hi:
    k = (lo + hi) // 2
    hours = sum(ceil(p / k) for p in piles) @test
    if hours <= h: hi = k                   @ok
    else: lo = k + 1                        @no`,
  run(f) {
    const p = [3, 6, 7, 11], H0 = 8, sp = Array.from({ length: 11 }, (_, i) => i + 1); let lo = 1, hi = 11; const v = k => A(sp, { l: 'possible speeds', i: false, c: i => i + 1 === k ? 'a' : i + 1 < lo ? 'd' : i + 1 >= hi ? 'g' : 0, p: { lo: lo - 1, hi: hi - 1, ...(k ? { k: k - 1 } : {}) } });
    f(0, 'Piles 3, 6, 7, 11 and 8 hours. We search the <b>speeds</b>, not the piles. If a speed works, every faster speed works too.', v(), X({ h: 8 }));
    while (lo < hi) { const k = (lo + hi) >> 1, hs = p.map(x => Math.ceil(x / k)), t = hs.reduce((a, b) => a + b); f(['test', t <= H0 ? 'ok' : 'no'], `Speed ${k}: the piles take ${hs.join(' + ')} = <b>${t}</b> hours. ${t <= H0 ? `That fits in 8. Try slower: hi = ${k}.` : `Too slow. Go faster: lo = ${k + 1}.`}`, v(k), A(p, { l: 'piles', i: false }), A(hs, { l: `hours at speed ${k}`, i: false }), X({ hours: t, h: 8 }, 'hours')); if (t <= H0) hi = k; else lo = k + 1; }
    f(0, `The slowest speed that works is <b>${lo}</b>.`, v(lo), A(p, { l: 'piles', i: false }), X({ h: 8 })); return lo;
  } });

def('rotated-min', { title: 'Minimum of a rotated array', key: { a: 'mid', s: 'last element (the reference)', d: 'ruled out', g: 'minimum' }, want: 1,
  code: `
while lo < hi:
    mid = (lo + hi) // 2
    if nums[mid] <= nums[-1]: hi = mid  @t
    else: lo = mid + 1                  @f`,
  run(f) {
    const a = [5, 6, 7, 8, 1, 2, 3], n = 7; let lo = 0, hi = 6; f(0, 'A sorted array was cut and swapped: two rising parts. The minimum is where the second part begins. Compare with the <b>last</b> element.', B(a, { c: { 6: 's' }, cw: 44, p: { lo, hi } }));
    while (lo < hi) { const m = (lo + hi) >> 1, t = a[m] <= a[6]; f(t ? 't' : 'f', t ? `${a[m]} ≤ 3, so mid is in the <b>right</b> part. The minimum is here or to the left: hi = ${m}.` : `${a[m]} &gt; 3, so mid is in the <b>left</b> part. The minimum is further right: lo = ${m + 1}.`, B(a, { c: i => i === m ? 'a' : i < lo || i > hi ? 'd' : i === 6 ? 's' : 0, cw: 44, p: { lo, hi, mid: m } })); if (t) hi = m; else lo = m + 1; }
    f(0, `lo and hi meet at the minimum, <b>${a[lo]}</b>.`, B(a, { c: { [lo]: 'g' }, cw: 44, p: { 'lo = hi': lo } })); return a[lo];
  } });

def('rotated-search', { title: 'Search in a rotated array: one half is always sorted', key: { a: 'mid', s: 'the sorted half', d: 'ruled out', g: 'found' }, want: 4,
  code: `
if nums[lo] <= nums[mid]:             # left half sorted
    if nums[lo] <= target < nums[mid]: hi = mid - 1 @l
    else: lo = mid + 1                @l
else:                                 # right half sorted
    if nums[mid] < target <= nums[hi]: lo = mid + 1 @r
    else: hi = mid - 1                @r`,
  run(f) {
    const a = [4, 5, 6, 7, 0, 1, 2], t = 0; let lo = 0, hi = 6; f(0, 'Find 0. Cut anywhere, and at least <b>one half is normally sorted</b>. In a sorted half you can tell at once whether the target fits.', A(a, { p: { lo, hi } }));
    while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m] === t) { f(0, `mid holds 0. <b>Found at index ${m}.</b>`, A(a, { c: i => i === m ? 'g' : i < lo || i > hi ? 'd' : 0, p: { lo, hi, mid: m } })); return m; }
      const L0 = a[lo] <= a[m], s = L0 ? [lo, m] : [m, hi], inn = L0 ? a[lo] <= t && t < a[m] : a[m] < t && t <= a[hi]; f(L0 ? 'l' : 'r', `The ${L0 ? 'left' : 'right'} half, ${a[s[0]]} to ${a[s[1]]}, is sorted. Is 0 between them? ${inn ? 'Yes: search there.' : '<b>No</b>: so it must be in the other half.'}`, A(a, { c: i => i === m ? 'a' : i >= s[0] && i <= s[1] ? 's' : i < lo || i > hi ? 'd' : 0, p: { lo, hi, mid: m } })); if (L0 === inn) hi = m - 1; else lo = m + 1; }
  } });

def('matrix-search', { title: 'A sorted matrix is one long sorted array', key: { a: 'mid', d: 'ruled out', g: 'found' }, want: '1,2',
  code: `
lo, hi = 0, R * C - 1
while lo <= hi:
    mid = (lo + hi) // 2
    r, c = divmod(mid, C)   @m
    compare matrix[r][c] with target @m`,
  run(f) {
    const g = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], t = 16; let lo = 0, hi = 11; f(0, 'Each row continues where the last one ended. Number the cells 0 to 11 and it is a normal sorted array. Find 16.', G(g, { cw: 52 }));
    while (lo <= hi) { const m = (lo + hi) >> 1, r = m >> 2, c = m % 4, x = g[r][c]; f('m', `mid = ${m} → row ${m} // 4 = ${r}, column ${m} % 4 = ${c}. The value is ${x}: ${x === t ? '<b>found</b>.' : x < t ? 'too small, drop everything up to it.' : 'too big, drop everything from it on.'}`, G(g, { cw: 52, c: (i, j) => { const k = i * 4 + j; return k === m ? (x === t ? 'g' : 'a') : k < lo || k > hi ? 'd' : 0; } }), X({ lo, hi, mid: m })); if (x === t) return r + ',' + c; if (x < t) lo = m + 1; else hi = m - 1; }
  } });

def('time-map', { title: 'Time map: last timestamp that is not too late', key: { a: 'mid', d: 'ruled out', g: 'the answer' }, want: 'b',
  run(f) {
    const ts = [1, 4, 7, 9, 12], vs = ['a', 'b', 'c', 'd', 'e'], q = 6; let lo = 0, hi = 5; f(0, 'Values were stored at times 1, 4, 7, 9, 12. What was the value at time <b>6</b>? The latest one stored at or before 6.', A(ts, { l: 'timestamps', i: false }), A(vs, { l: 'values', i: false }));
    while (lo < hi) { const m = (lo + hi) >> 1, t = ts[m] > q; f(0, `Look for the first time <b>after</b> 6. Is ${ts[m]} &gt; 6? ${t ? 'Yes: hi moves here.' : 'No: go right.'}`, A(ts, { l: 'timestamps', i: false, c: i => i === m ? 'a' : i < lo || i >= hi ? 'd' : 0, p: { lo, hi, mid: m } }), A(vs, { l: 'values', i: false })); if (t) hi = m; else lo = m + 1; }
    f(0, `The first time after 6 is at index ${lo}. The one <b>just before it</b> is index ${lo - 1}: time ${ts[lo - 1]}, value "${vs[lo - 1]}".`, A(ts, { l: 'timestamps', i: false, c: { [lo - 1]: 'g' }, p: { lo } }), A(vs, { l: 'values', i: false, c: { [lo - 1]: 'g' } })); return vs[lo - 1];
  } });

def('median-two', { title: 'Median of two sorted arrays: find the right cut', key: { s: 'left side', w: 'right side', b: 'wrong order across the cut', g: 'the median' }, want: 5,
  run(f) {
    const a = [1, 5, 9], b = [2, 3, 6, 8], half = 4; let lo = 0, hi = 3; f(0, 'Merged, these 7 numbers are 1 2 3 5 6 8 9, with median 5. Find it without merging: cut both arrays so that <b>4 numbers are on the left</b> and all left values ≤ all right values.', A(a, { l: 'A', i: false }), A(b, { l: 'B', i: false }));
    for (;;) { const i = (lo + hi) >> 1, j = half - i, al = i ? a[i - 1] : -Infinity, ar = i < 3 ? a[i] : Infinity, bl = j ? b[j - 1] : -Infinity, br = j < 4 ? b[j] : Infinity, big = al > br, small = bl > ar;
      const v = [A(a, { l: 'A', i: false, c: k => (big && k === i - 1) || (small && k === i) ? 'b' : k < i ? 's' : 'w' }), A(b, { l: 'B', i: false, c: k => (big && k === j) || (small && k === j - 1) ? 'b' : k < j ? 's' : 'w' }), X({ 'from A': i, 'from B': j })];
      f(0, `Take ${i} from A, so ${j} from B. ${big ? `But ${al} on the left is bigger than ${br} on the right. Take <b>fewer</b> from A.` : small ? `But ${bl} on the left is bigger than ${ar} on the right. Take <b>more</b> from A.` : 'Everything on the left is ≤ everything on the right. <b>Correct cut.</b>'}`, ...v);
      if (big) hi = i - 1; else if (small) lo = i + 1; else { const m = Math.max(al, bl); f(0, `With an odd total, the median is the biggest value on the left: max(${al}, ${bl}) = <b>${m}</b>. Only the shorter array was searched: O(log min(m, n)).`, A(a, { l: 'A', i: false, c: k => a[k] === m ? 'g' : k < i ? 's' : 'w' }), A(b, { l: 'B', i: false, c: k => b[k] === m ? 'g' : k < j ? 's' : 'w' }), X({ median: m }, 'median')); return m; } }
  } });
})();
