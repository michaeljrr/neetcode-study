/* Arrays & Hashing, Two Pointers, Sliding Window */
(function () {
const { def, V: { A, B, G, L, M, X, H } } = NCA;

// ===== Arrays & Hashing =====
def('hash-table', { title: 'How a hash table stores and finds keys', key: { a: 'slot being looked at', b: 'collision', g: 'stored / found' }, want: 'cat→5',
  run(f) {
    const hash = { cat: 21, dog: 14, owl: 29 }, n = 8, slots = Array(n).fill(''), idx = {};
    f(0, 'A hash table is an array of <b>buckets</b>. Here there are 8. To store a key, turn it into a number, then into an index.', A(slots, { l: 'buckets', cw: 60 }));
    for (const k of ['cat', 'dog', 'owl']) {
      let i = hash[k] % n;
      f(0, `Store "${k}": <code>hash("${k}") = ${hash[k]}</code>, and ${hash[k]} % 8 = <b>${i}</b>. Jump straight to bucket ${i}. No searching.`, A(slots, { c: { [i]: 'a' }, p: { [k]: i }, l: 'buckets', cw: 60 }), X({ [`hash("${k}")`]: hash[k], 'index': `${hash[k]} % 8 = ${i}` }, 'index'));
      while (slots[i]) { f(0, `Bucket ${i} is already taken by "${slots[i]}". This is a <b>collision</b>. Try another slot.`, A(slots, { c: { [i]: 'b' }, p: { [k]: i }, l: 'buckets', cw: 60 }), X({ [`hash("${k}")`]: hash[k], index: i })); i = (i + 1) % n; }
      slots[i] = k; idx[k] = i;
      f(0, `Bucket ${i} is free, so "${k}" goes there.`, A(slots, { c: { [i]: 'g' }, l: 'buckets', cw: 60 }), X({ [`hash("${k}")`]: hash[k], index: i }));
    }
    f(0, 'Now <b>look up</b> "cat": do the same sum. hash = 21, and 21 % 8 = 5.', A(slots, { c: { 5: 'a' }, p: { cat: 5 }, l: 'buckets', cw: 60 }), X({ 'hash("cat")': 21, index: 5 }));
    f(0, 'Bucket 5 holds "cat": found in <b>one step</b>. It would take one step with a million keys too. That is why lookups are O(1) on average.', A(slots, { c: { 5: 'g' }, l: 'buckets', cw: 60 }), X({ 'hash("cat")': 21, index: 5 }));
    return 'cat→' + idx.cat;
  } });

def('array-insert', { title: 'Why inserting into the middle of an array is slow', key: { w: 'has to move', g: 'new value' }, want: '5,9,1,7,3,8',
  run(f) {
    const a = [5, 1, 7, 3, 8, null];
    f(0, 'An array is one solid block of memory. We want to insert <b>9 at index 1</b>, but index 1 is occupied.', A(a, { p: { insert: 1 } }));
    for (let i = 4; i >= 1; i--) { f(0, `Make room: move ${a[i]} from index ${i} to index ${i + 1}.`, A(a, { c: { [i]: 'w' }, p: { insert: 1 } }), X({ moves: 4 - i })); a[i + 1] = a[i]; a[i] = null; }
    a[1] = 9; f(0, 'Finally the slot is free. One insert cost <b>4 moves</b>. Everything after the gap had to shift, so inserting is O(n).', A(a, { c: { 1: 'g' } }), X({ moves: 4 }));
    f(0, 'Appending at the <b>end</b> moves nothing, so it is O(1). Reading <code>a[i]</code> is also O(1): the address is computed directly.', A(a, { p: { new: 6 } }), X({ moves: 0 }));
    return a.join();
  } });

def('seen-set', { title: 'Finding a duplicate with a set', key: { a: 'current', b: 'duplicate' }, want: true,
  code: `
seen = set()
for x in nums:            @for
    if x in seen:         @if
        return True       @ret
    seen.add(x)           @add
return False`,
  run(f) {
    const a = [4, 1, 7, 1, 9], seen = [];
    f(0, 'Is any value repeated? Walk once and remember everything seen so far.', A(a), L('seen (set)', seen));
    for (let i = 0; i < a.length; i++) {
      if (seen.includes(a[i])) { f(['if', 'ret'], `Is ${a[i]} in the set? <b>Yes!</b> We saw it before, so there is a duplicate. Stop.`, A(a, { c: { [i]: 'b' }, p: { x: i } }), L('seen (set)', seen, { c: { [seen.indexOf(a[i])]: 'b' } })); return true; }
      f('if', `Is ${a[i]} in the set? No.`, A(a, { c: { [i]: 'a' }, p: { x: i } }), L('seen (set)', seen));
      seen.push(a[i]); f('add', `Add ${a[i]}. Each check is O(1), so the whole walk is O(n).`, A(a, { c: { [i]: 'a' }, p: { x: i } }), L('seen (set)', seen, { c: { [seen.length - 1]: 'a' } }));
    }
    return false;
  } });

def('count-freq', { title: 'Counting how often each letter appears', key: { a: 'current letter' }, want: 'b1,a3,n2',
  code: `
count = {}
for c in s:                           @for
    count[c] = count.get(c, 0) + 1    @add`,
  run(f) {
    const s = 'banana', m = {}; f(0, 'Count the letters of "banana". The map starts empty.', A(s), M('count', m));
    [...s].forEach((c, i) => { const was = m[c] || 0; m[c] = was + 1; f(['for', 'add'], was ? `Another <b>${c}</b>: its count goes from ${was} to ${was + 1}.` : `<b>${c}</b> is new: its count starts at 1.`, A(s, { c: { [i]: 'a' }, p: { c: i } }), M('count', m, { c: { [c]: 'a' } })); });
    f(0, 'One pass and every count is known. Two words are anagrams exactly when these maps are equal.', A(s), M('count', m));
    return Object.entries(m).map(x => x.join('')).join();
  } });

def('two-sum', { title: 'Two Sum: ask for the partner, then store yourself', key: { a: 'current', g: 'the pair' }, want: '1,3',
  code: `
seen = {}                      # value -> index
for i, x in enumerate(nums):   @for
    need = target - x          @need
    if need in seen:           @if
        return [seen[need], i] @ret
    seen[x] = i                @add`,
  run(f) {
    const a = [11, 2, 15, 7, 4], t = 9, m = new Map();
    f(0, 'Find two numbers that add up to <b>9</b>.', A(a), M('seen (value → index)', m));
    for (let i = 0; i < a.length; i++) {
      const need = t - a[i];
      f(['for', 'need'], `x = ${a[i]}. Its partner must be 9 − ${a[i]} = <b>${need}</b>. Have we already seen ${need}?`, A(a, { c: { [i]: 'a' }, p: { i } }), X({ x: a[i], need }, 'need'), M('seen (value → index)', m));
      if (m.has(need)) { f(['if', 'ret'], `Yes, ${need} is stored at index ${m.get(need)}. The answer is [${m.get(need)}, ${i}].`, A(a, { c: { [i]: 'g', [m.get(need)]: 'g' }, p: { i } }), X({ x: a[i], need }), M('seen (value → index)', m, { c: { [need]: 'g' } })); return [m.get(need), i].join(); }
      m.set(a[i], i); f('add', `No. Store ${a[i]} so that a later number can find it.`, A(a, { c: { [i]: 'a' }, p: { i } }), X({ x: a[i], need }), M('seen (value → index)', m, { c: { [a[i]]: 'a' } }));
    }
  } });

def('group-anagrams', { title: 'Grouping words by a canonical key', key: { a: 'current word and its group' }, want: 3,
  code: `
groups = defaultdict(list)
for w in words:              @for
    key = ''.join(sorted(w)) @key
    groups[key].append(w)    @add`,
  run(f) {
    const ws = ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], m = new Map();
    f(0, 'Anagrams look different, but if you <b>sort their letters</b> they become identical. That sorted form is the key.', A(ws, { cw: 60 }), M('groups', m));
    ws.forEach((w, i) => { const k = [...w].sort().join('');
      f(['for', 'key'], `"${w}" → sort the letters → key <b>"${k}"</b>.`, A(ws, { c: { [i]: 'a' }, cw: 60 }), M('groups', m));
      const had = m.has(k); m.set(k, [...(m.get(k) || []), w]); f('add', had ? `The group "${k}" exists already, so "${w}" joins it.` : `No group "${k}" yet, so start one.`, A(ws, { c: { [i]: 'a' }, cw: 60 }), M('groups', m, { c: { [k]: 'a' } })); });
    f(0, `Done: ${m.size} groups, and no word was ever compared with another word.`, A(ws, { cw: 60 }), M('groups', m)); return m.size;
  } });

def('bucket-sort', { title: 'Top k frequent with buckets', key: { a: 'moving now', g: 'in the answer' }, want: '1,2',
  code: `
count = Counter(nums)                 @count
bucket = [[] for _ in range(n + 1)]
for x, f in count.items():            @fill
    bucket[f].append(x)               @fill
for f in range(n, 0, -1):             @walk
    res += bucket[f]                  @take`,
  run(f) {
    const a = [1, 1, 1, 2, 2, 3], k = 2, m = new Map(); a.forEach(x => m.set(x, (m.get(x) || 0) + 1));
    const b = Array.from({ length: a.length + 1 }, () => []), sh = () => b.map(x => x.join(' '));
    f('count', 'Find the 2 most frequent values. First count them.', A(a), M('count', m));
    f('count', 'A count can only be between 1 and n. So make one bucket per possible count, and use the <b>count as the index</b>.', M('count', m), A(sh(), { l: 'bucket[f] = values that occur f times' }));
    for (const [x, c] of m) { b[c].push(x); f('fill', `${x} occurs ${c} time${c > 1 ? 's' : ''}, so it goes into bucket ${c}.`, M('count', m, { c: { [x]: 'a' } }), A(sh(), { l: 'bucket[f] = values that occur f times', c: { [c]: 'a' } })); }
    const res = [];
    for (let c = a.length; c > 0 && res.length < k; c--) { res.push(...b[c]); f(['walk', ...(b[c].length ? ['take'] : [])], b[c].length ? `Bucket ${c} holds ${b[c].join(', ')}: take it.` : `Bucket ${c} is empty. Keep walking down.`, A(sh(), { l: 'bucket[f] = values that occur f times', c: { [c]: b[c].length ? 'g' : 'a' }, p: { f: c } }), L('answer', res, { c: () => 'g' })); }
    f(0, 'We have 2 values. The buckets were already in order, so no sorting was needed: O(n).', A(sh(), { l: 'bucket[f] = values that occur f times' }), L('answer', res, { c: () => 'g' })); return res.join();
  } });

def('prefix-sum', { title: 'Prefix sums: any range sum with one subtraction', key: { a: 'being computed', s: 'the range', g: 'P[r+1]', b: 'P[l]' }, want: 11,
  code: `
P = [0] * (n + 1)
for i, x in enumerate(a):    @build
    P[i + 1] = P[i] + x      @build

total = P[r + 1] - P[l]      @query`,
  run(f) {
    const a = [3, 1, 4, 6, 1, 2], P = [0];
    const show = (co, cp, o = {}) => [A(a, { l: 'a', c: co, ...o }), A([...P, ...Array(7 - P.length).fill('')], { l: 'P  (P[i] = sum of the first i values)', c: cp })];
    f('build', 'P[0] = 0, the sum of nothing. Each next entry adds one more value.', ...show({}, { 0: 'a' }));
    a.forEach((x, i) => { P.push(P[i] + x); f('build', `P[${i + 1}] = P[${i}] + a[${i}] = ${P[i]} + ${x} = <b>${P[i + 1]}</b>`, ...show({ [i]: 'a' }, { [i + 1]: 'a' })); });
    f('query', 'Question: what is the sum of a[2..4]? Adding them one by one would be O(n) every time you ask.', ...show(i => i >= 2 && i <= 4 && 's', {}));
    f('query', 'P[5] = 15 is the sum of everything up to index 4. It includes 3 + 1 at the front, which we do not want.', ...show(i => i <= 4 && 's', { 5: 'g' }));
    f('query', 'P[2] = 4 is exactly that unwanted front part.', ...show(i => i < 2 ? 'b' : i <= 4 && 's', { 5: 'g', 2: 'b' }));
    f('query', `So the answer is P[5] − P[2] = 15 − 4 = <b>${P[5] - P[2]}</b>. Check: 4 + 6 + 1 = 11. Any range now costs O(1).`, ...show(i => i >= 2 && i <= 4 && 's', { 5: 'g', 2: 'b' }));
    return P[5] - P[2];
  } });

def('subarray-sum-k', { title: 'Subarray Sum Equals K: Two Sum on prefix sums', key: { a: 'current', g: 'matching earlier prefix' }, want: 4,
  code: `
seen = {0: 1}          # prefix sum -> times seen
for x in nums:         @for
    P += x             @for
    ans += seen[P - k] @ask
    seen[P] += 1       @add`,
  run(f) {
    const a = [2, 3, -3, 5, -2], k = 5, seen = new Map([[0, 1]]); let P = 0, ans = 0;
    f(0, 'Count the subarrays that sum to <b>5</b>. A subarray sum is (prefix now) − (some earlier prefix).', A(a), X({ P, ans }), M('seen (prefix sum → count)', seen));
    const pre = [0];
    a.forEach((x, i) => { P += x; pre.push(P); f('for', `Add ${x}: the prefix sum is now <b>${P}</b>.`, A(a, { c: { [i]: 'a' } }), X({ P, ans }, 'P'), M('seen (prefix sum → count)', seen));
      const c = seen.get(P - k) || 0; ans += c; const l = pre.indexOf(P - k);
      f('ask', c ? `Did an earlier prefix equal ${P} − 5 = ${P - k}? <b>Yes, ${c} time${c > 1 ? 's' : ''}</b>. Each one gives a subarray ending here that sums to 5${c === 1 ? ' (outlined)' : ''}.` : `Did an earlier prefix equal ${P} − 5 = ${P - k}? No, so no subarray ending here works.`, A(a, { c: { [i]: 'a' }, w: c === 1 ? [l, i] : null }), X({ P, ans }, 'ans'), M('seen (prefix sum → count)', seen, { c: c ? { [P - k]: 'g' } : {} }));
      seen.set(P, (seen.get(P) || 0) + 1); f('add', `Record the prefix sum ${P}.`, A(a, { c: { [i]: 'a' } }), X({ P, ans }), M('seen (prefix sum → count)', seen, { c: { [P]: 'a' } })); });
    f(0, `Total: <b>${ans}</b> subarrays. The −3 and −2 caused no trouble, which is why this beats a sliding window here.`, A(a), X({ P, ans }, 'ans')); return ans;
  } });

def('product-except-self', { title: 'Everything except me = left part × right part', key: { a: 'being filled', s: 'left of i', w: 'right of i' }, want: '24,12,8,6',
  code: `
left = 1
for i in range(n):              @l
    res[i] = left               @l
    left *= nums[i]             @l
right = 1
for i in range(n - 1, -1, -1):  @r
    res[i] *= right             @r
    right *= nums[i]            @r`,
  run(f) {
    const a = [1, 2, 3, 4], r = Array(4).fill(''); let acc = 1;
    f(0, 'For each position we want the product of all the <b>other</b> values, without dividing.', A(a, { l: 'nums' }), A(r, { l: 'res' }));
    for (let i = 0; i < 4; i++) { r[i] = acc; f('l', `Left pass, i = ${i}: the product of everything to the left is <b>${acc}</b>.`, A(a, { l: 'nums', c: j => j < i ? 's' : j === i ? 'a' : 0 }), A(r, { l: 'res', c: { [i]: 'a' } }), X({ left: acc })); acc *= a[i]; }
    acc = 1;
    for (let i = 3; i >= 0; i--) { const was = r[i]; r[i] *= acc; f('r', `Right pass, i = ${i}: everything to the right multiplies to ${acc}. So res[${i}] = ${was} × ${acc} = <b>${r[i]}</b>.`, A(a, { l: 'nums', c: j => j > i ? 'w' : j === i ? 'a' : 's' }), A(r, { l: 'res', c: { [i]: 'a' } }), X({ right: acc })); acc *= a[i]; }
    return r.join();
  } });

def('longest-consecutive', { title: 'Only count from where a run starts', key: { a: 'checking', b: 'not a start: skip', g: 'the run' }, want: 4,
  code: `
for x in s:                @for
    if x - 1 not in s:     @start
        y = x
        while y + 1 in s:  @grow
            y += 1         @grow
        best = max(best, y - x + 1) @best`,
  run(f) {
    const a = [100, 4, 200, 1, 3, 2]; let best = 0;
    f(0, 'Find the longest run of consecutive numbers. Put them all in a set first so "is y in there?" is O(1).', L('set', a), X({ best }));
    a.forEach((x, i) => {
      if (a.includes(x - 1)) { f('start', `${x}: is ${x - 1} in the set? Yes. So ${x} is in the <b>middle</b> of a run. Skip it; the start will count it.`, L('set', a, { c: { [i]: 'b' } }), X({ x, best })); return; }
      f('start', `${x}: is ${x - 1} in the set? No. So a run <b>starts</b> at ${x}.`, L('set', a, { c: { [i]: 'a' } }), X({ x, best })); let y = x;
      while (a.includes(y + 1)) { y++; f('grow', `${y} is in the set, so the run grows: ${x} to ${y}.`, L('set', a, { c: j => a[j] >= x && a[j] <= y ? 'g' : 0 }), X({ x, y, length: y - x + 1, best }, 'length')); }
      best = Math.max(best, y - x + 1); f('best', `${y + 1} is missing, so this run has length ${y - x + 1}. best = ${best}.`, L('set', a, { c: j => a[j] >= x && a[j] <= y ? 'g' : 0 }), X({ x, y, best }, 'best'));
    });
    f(0, 'Every number was counted in only one run, so the nested loops are still O(n) in total.', L('set', a), X({ best }, 'best')); return best;
  } });

def('sudoku-box', { title: 'Which 3×3 box is a cell in?', key: { a: 'the cell', s: 'its row and column', g: 'its box' }, want: 0,
  run(f) {
    const g = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => ''));
    const box = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
    f(0, 'Every cell belongs to one row, one column and one box. A digit may appear only once in each.', G(g, { cw: 30, rl: [0, 1, 2, 3, 4, 5, 6, 7, 8], cl: [0, 1, 2, 3, 4, 5, 6, 7, 8] }));
    for (const [r, c] of [[1, 4], [4, 7], [8, 2]]) { const g2 = g.map(x => [...x]); g2[r][c] = 5;
      f(0, `The 5 at row ${r}, column ${c} joins <code>rows[${r}]</code> and <code>cols[${c}]</code>.`, G(g2, { cw: 30, rl: [0, 1, 2, 3, 4, 5, 6, 7, 8], cl: [0, 1, 2, 3, 4, 5, 6, 7, 8], c: (i, j) => i === r && j === c ? 'a' : i === r || j === c ? 's' : 0 }));
      f(0, `Its box is (${r} // 3, ${c} // 3) = <b>(${Math.floor(r / 3)}, ${Math.floor(c / 3)})</b>. Dividing by 3 gives the same pair for all nine cells of a box.`, G(g2, { cw: 30, rl: [0, 1, 2, 3, 4, 5, 6, 7, 8], cl: [0, 1, 2, 3, 4, 5, 6, 7, 8], c: (i, j) => i === r && j === c ? 'a' : box(i, j) === box(r, c) ? 'g' : 0 })); }
    return box(0, 0);
  } });

def('encode-decode', { title: 'Length prefix: decode without guessing', key: { a: 'reading the length', g: 'the word' }, want: 'we|a#b|',
  code: `
while i < len(s):
    j = s.index('#', i)         @len
    n = int(s[i:j])             @len
    res.append(s[j+1 : j+1+n])  @word
    i = j + 1 + n               @word`,
  run(f) {
    const words = ['we', 'a#b', ''], s = words.map(w => w.length + '#' + w).join(''), res = []; let i = 0;
    f(0, 'Encode ["we", "a#b", ""] as <b>length # word</b>, one after another. Note that a word may itself contain #.', A(s));
    while (i < s.length) { const j = s.indexOf('#', i), n = +s.slice(i, j); f('len', `Read up to the first #: the next word has length <b>${n}</b>.`, A(s, { c: k => k >= i && k <= j ? 'a' : 0, p: { i, j } }), L('decoded', res.map(x => `"${x}"`)));
      res.push(s.slice(j + 1, j + 1 + n)); f('word', n ? `Take exactly ${n} characters: "${res[res.length - 1]}". Any # inside is just text, because we count instead of searching.` : 'Length 0: an empty word. Nothing to take.', A(s, { c: k => k > j && k <= j + n ? 'g' : 0, p: { i: j + 1 + n } }), L('decoded', res.map(x => `"${x}"`))); i = j + 1 + n; }
    return res.join('|');
  } });

// ===== Two Pointers =====
def('converge', { title: 'Two pointers closing in on a target', key: { a: 'the two pointers', d: 'ruled out', g: 'found' }, want: '2,3',
  code: `
l, r = 0, len(a) - 1
while l < r:             @w
    s = a[l] + a[r]      @w
    if s == target: return l, r  @eq
    if s < target: l += 1        @lt
    else: r -= 1                 @gt`,
  run(f) {
    const a = [1, 3, 4, 6, 8, 11], t = 10; let l = 0, r = 5; const c = () => i => i < l || i > r ? 'd' : i === l || i === r ? 'a' : 0;
    f(0, 'The array is sorted. Find two values that add up to <b>10</b>. Start with the smallest and the largest.', A(a, { c: c(), p: { l, r } }));
    while (l < r) { const s = a[l] + a[r];
      if (s === t) { f(['w', 'eq'], `${a[l]} + ${a[r]} = 10. <b>Found it.</b> Each step removed one value, so at most n steps: O(n).`, A(a, { c: i => i === l || i === r ? 'g' : 'd', p: { l, r } }), X({ sum: s })); return [l, r].join(); }
      if (s < t) { f(['w', 'lt'], `${a[l]} + ${a[r]} = ${s}, too small. Even with the biggest value left, ${a[l]} cannot reach 10. So ${a[l]} is <b>useless</b>: move l right.`, A(a, { c: c(), p: { l, r } }), X({ sum: s }, 'sum')); l++; }
      else { f(['w', 'gt'], `${a[l]} + ${a[r]} = ${s}, too big. Even with the smallest value left, ${a[r]} overshoots. So ${a[r]} is <b>useless</b>: move r left.`, A(a, { c: c(), p: { l, r } }), X({ sum: s }, 'sum')); r--; } }
  } });

def('read-write', { title: 'Read pointer and write pointer: filter in place', key: { a: 'reading', g: 'kept', d: 'leftovers' }, want: '1,3,2,5',
  code: `
write = 0
for read in range(len(a)):   @for
    if a[read] != 0:         @if
        a[write] = a[read]   @keep
        write += 1           @keep`,
  run(f) {
    const a = [0, 1, 0, 3, 2, 0, 5]; let w = 0;
    f(0, 'Keep only the non-zero values, using no extra array. <b>read</b> looks at everything. <b>write</b> marks where the next kept value goes.', A(a, { p: { write: 0, read: 0 } }));
    for (let r = 0; r < a.length; r++) {
      if (!a[r]) { f(['for', 'if'], `a[${r}] is 0. Skip it: read moves on, write stays.`, A(a, { c: i => i < w ? 'g' : i === r ? 'a' : 0, p: { write: w, read: r } })); continue; }
      const x = a[r]; a[w] = x; f(['if', 'keep'], `a[${r}] is ${x}. Copy it to index ${w}, then move write forward.`, A(a, { c: i => i <= w ? 'g' : i === r ? 'a' : 0, p: { write: w, read: r } })); w++; }
    f(0, `The first ${w} slots are the answer. What lies after them no longer matters.`, A(a, { c: i => i < w ? 'g' : 'd', p: { write: w } })); return a.slice(0, w).join();
  } });

def('three-sum', { title: '3Sum: fix one, close in with two', key: { s: 'fixed value', a: 'two pointers', g: 'triplet', b: 'repeat: skipped', d: 'done' }, want: '-4,1,3|-1,-1,2|-1,0,1',
  code: `
a.sort()
for i in range(n):                 @i
    if i and a[i] == a[i-1]: continue  @dup
    l, r = i + 1, n - 1
    while l < r:
        s = a[i] + a[l] + a[r]     @s
        if s < 0: l += 1           @lt
        elif s > 0: r -= 1         @gt
        else: save it; l += 1; r -= 1 @eq`,
  run(f) {
    const a = [-4, -1, -1, 0, 1, 2, 3], n = a.length, res = [];
    f(0, 'Find triplets that sum to 0. Sort first. Then fix one value and look for a <b>pair</b> in the rest that sums to its opposite.', A(a), L('found', []));
    for (let i = 0; i < n - 2; i++) { if (a[i] > 0) break; if (i && a[i] === a[i - 1]) { f('dup', `a[${i}] = ${a[i]} is the same as the value just fixed. Skip it, or we would get the same triplets again.`, A(a, { c: { [i]: 'b' }, p: { i } }), L('found', res)); continue; }
      let l = i + 1, r = n - 1; while (l < r) { const s = a[i] + a[l] + a[r], c = k => k === i ? 's' : k === l || k === r ? (s ? 'a' : 'g') : k < i || k < l || k > r ? 'd' : 0;
        if (!s) res.push(`${a[i]},${a[l]},${a[r]}`);
        f(['s', s < 0 ? 'lt' : s > 0 ? 'gt' : 'eq'], `${a[i]} + ${a[l]} + ${a[r]} = <b>${s}</b>. ${s < 0 ? 'Too small, so l moves right.' : s > 0 ? 'Too big, so r moves left.' : 'A triplet! Save it and move both pointers.'}`, A(a, { c, p: { i, l, r } }), L('found', res));
        if (s < 0) l++; else if (s > 0) r--; else { l++; r--; while (l < r && a[l] === a[l - 1]) l++; } } }
    f(0, 'Once the fixed value is positive, no sum can be 0, so stop. One loop × one two-pointer pass = O(n²) instead of O(n³).', A(a), L('found', res)); return res.join('|');
  } });

def('palindrome', { title: 'Palindrome check from both ends', key: { a: 'comparing', w: 'skipped', g: 'matched' }, want: true,
  code: `
while l < r:
    if not s[l].isalnum(): l += 1    @skip
    elif not s[r].isalnum(): r -= 1  @skip
    elif s[l].lower() != s[r].lower():
        return False                 @cmp
    else: l += 1; r -= 1             @cmp`,
  run(f) {
    const s = 'Never, even', al = c => /[a-z0-9]/i.test(c); let l = 0, r = s.length - 1; const show = c => A(s.replace(/ /g, '␣'), { c: i => i === l || i === r ? c : i < l || i > r ? 'g' : 0, p: { l, r } });
    f(0, 'Is this a palindrome if we ignore spaces, punctuation and capitals?', show('a'));
    while (l < r) { if (!al(s[l])) { f('skip', `"${s[l]}" is not a letter. Skip it.`, show('w')); l++; } else if (!al(s[r])) { f('skip', `"${s[r] === ' ' ? 'space' : s[r]}" is not a letter. Skip it.`, show('w')); r--; } else { if (s[l].toLowerCase() !== s[r].toLowerCase()) return false; f('cmp', `${s[l]} and ${s[r]} match. Move both inward.`, show('a')); l++; r--; } }
    f(0, 'The pointers met and every pair matched, so it <b>is</b> a palindrome.', A(s.replace(/ /g, '␣'), { c: i => 'g' })); return true;
  } });

def('container', { title: 'Container With Most Water: move the shorter wall', key: { a: 'the two walls', d: 'ruled out' }, want: 49,
  code: `
while l < r:
    area = (r - l) * min(h[l], h[r])  @area
    best = max(best, area)            @area
    if h[l] < h[r]: l += 1            @l
    else: r -= 1                      @r`,
  run(f) {
    const h = [1, 8, 6, 2, 5, 4, 8, 3, 7]; let l = 0, r = 8, best = 0;
    f(0, 'Pick two walls to hold the most water. Water level = the <b>shorter</b> wall. Start as wide as possible.', B(h, { c: { 0: 'a', 8: 'a' }, p: { l, r } }), X({ best }));
    while (l < r) { const lo = Math.min(h[l], h[r]), ar = (r - l) * lo, nb = ar > best; best = Math.max(best, ar);
      const left = h[l] < h[r]; f(['area', left ? 'l' : 'r'], `Width ${r - l} × height ${lo} = <b>${ar}</b>${nb ? ', a new best' : ''}. The ${left ? 'left' : 'right'} wall (${left ? h[l] : h[r]}) ${h[l] === h[r] ? 'is no taller' : 'is shorter'}. Keeping it can only get worse, since the width shrinks. Drop it.`, B(h, { c: i => i === l || i === r ? 'a' : i < l || i > r ? 'd' : 0, p: { l, r }, w: [l, r, lo] }), X({ area: ar, best }, nb ? 'best' : 'area')); left ? l++ : r--; }
    f(0, `The pointers met. The best was <b>${best}</b>, found in one pass.`, B(h), X({ best }, 'best')); return best;
  } });

def('rain-water', { title: 'Trapping Rain Water with two pointers', key: { a: 'side being settled', s: 'other pointer' }, want: 6,
  code: `
while l < r:
    if h[l] < h[r]:              @l
        lmax = max(lmax, h[l])   @l
        water += lmax - h[l]     @l
        l += 1
    else:                        @r
        rmax = max(rmax, h[r])   @r
        water += rmax - h[r]     @r
        r -= 1`,
  run(f) {
    const h = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], w = Array(12).fill(0); let l = 0, r = 11, lm = 0, rm = 0, t = 0;
    f(0, 'Water above a bar reaches the <b>lower</b> of the tallest wall on its left and the tallest wall on its right.', B(h, { p: { l, r }, cw: 32 }), X({ lmax: 0, rmax: 0, water: 0 }));
    while (l < r) { const left = h[l] < h[r]; let i, add; if (left) { i = l; lm = Math.max(lm, h[l]); add = lm - h[l]; } else { i = r; rm = Math.max(rm, h[r]); add = rm - h[r]; } w[i] = add; t += add;
      f(left ? 'l' : 'r', `h[l] = ${h[l]} and h[r] = ${h[r]}. ${left ? 'The left bar is lower, so some wall on the right is taller. Only lmax' : 'The right bar is not taller, so the left side is safe. Only rmax'} matters: <b>${left ? lm : rm} − ${h[i]} = ${add}</b> water.`, B(h, { c: { [l]: left ? 'a' : 's', [r]: left ? 's' : 'a' }, p: { l, r }, water: w, cw: 32 }), X({ lmax: lm, rmax: rm, water: t }, add ? 'water' : [])); left ? l++ : r--; }
    f(0, `Total water: <b>${t}</b>. Each bar was settled once, with no extra arrays.`, B(h, { water: w, cw: 32 }), X({ water: t }, 'water')); return t;
  } });

// ===== Sliding Window =====
def('window-longest', { title: 'Longest valid window: grow right, shrink left', key: { s: 'in the window', b: 'the duplicate' }, want: 3,
  code: `
l = 0
for r in range(len(s)):
    while s[r] in window:      @shrink
        window.remove(s[l])    @shrink
        l += 1                 @shrink
    window.add(s[r])           @add
    best = max(best, r-l+1)    @best`,
  run(f) {
    const s = 'abcabcbb'; let l = 0, best = 0;
    f(0, 'Find the longest stretch with <b>no repeated letter</b>. The outlined window always stays valid.', A(s, { p: { l: 0, r: 0 } }), X({ best }));
    for (let r = 0; r < s.length; r++) {
      while (s.slice(l, r).includes(s[r])) { f('shrink', `"${s[r]}" is already in the window. Remove "${s[l]}" from the left${s[l] === s[r] ? ', which was the duplicate' : ' and check again'}.`, A(s, { c: { [r]: 'b', [s.indexOf(s[r], l)]: 'b' }, w: [l, r - 1], p: { l, r } }), X({ best })); l++; }
      const nb = r - l + 1 > best; best = Math.max(best, r - l + 1); f(['add', 'best'], `Add "${s[r]}". The window "${s.slice(l, r + 1)}" is valid, length ${r - l + 1}${nb ? '. <b>New best.</b>' : `, best stays ${best}.`}`, A(s, { c: i => i >= l && i <= r ? 's' : 0, w: [l, r], p: { l, r } }), X({ length: r - l + 1, best }, nb ? 'best' : [])); }
    f(0, 'l and r each only moved forward, at most n steps each. So the nested loop is O(n), not O(n²).', A(s), X({ best }, 'best')); return best;
  } });

def('window-shortest', { title: 'Shortest valid window: expand until valid, then squeeze', key: { s: 'in the window', g: 'valid window', a: 'count changed' }, want: 'BANC',
  code: `
for r in range(len(s)):
    add(s[r])                    @add
    while have == need:          @ok
        record the window        @ok
        remove(s[l]); l += 1     @rm`,
  run(f) {
    const s = 'ADOBECODEBANC', t = 'ABC', c = { A: 0, B: 0, C: 0 }; let l = 0, best = '', have = 0;
    f(0, 'Find the shortest part of the text that contains A, B and C.', A(s, { p: { l: 0, r: 0 } }), M('counts in window', c), X({ best: '–' }));
    for (let r = 0; r < s.length; r++) { if (s[r] in c && ++c[s[r]] === 1) have++;
      f('add', t.includes(s[r]) ? `Add ${s[r]}. We have ${have} of 3 needed letters.` : `Add ${s[r]}. It is not needed, but the window must stay in one piece.`, A(s, { c: i => i >= l && i <= r ? 's' : 0, w: [l, r], p: { l, r } }), M('counts in window', c, { c: { [s[r]]: 'a' } }), X({ best: best || '–' }));
      while (have === 3) { const cur = s.slice(l, r + 1), nb = !best || cur.length < best.length; if (nb) best = cur;
        f('ok', `<b>Valid</b>: "${cur}" has all three${nb ? ', the shortest so far' : ''}. Try to squeeze: drop ${s[l]} from the left.`, A(s, { c: i => i >= l && i <= r ? 'g' : 0, w: [l, r], p: { l, r } }), M('counts in window', c), X({ best }, nb ? 'best' : []));
        if (s[l] in c && --c[s[l]] === 0) have--; l++;
        if (have < 3) f('rm', 'That letter was needed, so the window is no longer valid. Go back to expanding.', A(s, { c: i => i >= l && i <= r ? 's' : 0, w: [l, r], p: { l, r } }), M('counts in window', c), X({ best })); } }
    f(0, `The answer is "<b>${best}</b>".`, A(s, { c: i => i >= 9 ? 'g' : 0 }), X({ best }, 'best')); return best;
  } });

def('window-fixed', { title: 'Fixed-size window: one in, one out', key: { g: 'enters', b: 'leaves', s: 'stays' }, want: 9,
  code: `
for r in range(len(a)):
    total += a[r]              @in
    if r >= k:
        total -= a[r - k]      @out
    if r >= k - 1:
        best = max(best, total) @best`,
  run(f) {
    const a = [2, 1, 5, 1, 3, 2], k = 3; let t = 0, best = 0;
    f(0, 'Largest sum of <b>3 neighbours</b>. Re-adding 3 numbers each time wastes work, because neighbouring windows share 2 of them.', A(a), X({ total: 0, best: 0 }));
    for (let r = 0; r < a.length; r++) { t += a[r]; const out = r >= k; if (out) t -= a[r - k]; const full = r >= k - 1, nb = full && t > best; if (nb) best = t;
      f(['in', ...(out ? ['out'] : []), ...(full ? ['best'] : [])], out ? `${a[r]} enters, ${a[r - k]} leaves: total = <b>${t}</b>${nb ? ', a new best' : ''}. Two operations, however big k is.` : `${a[r]} enters: total = ${t}. ${full ? 'The first full window.' : 'The window is still filling.'}`, A(a, { c: i => i === r ? 'g' : i === r - k ? 'b' : i > r - k && i < r ? 's' : 0, w: [Math.max(0, r - k + 1), r], p: { r } }), X({ total: t, best }, nb ? 'best' : 'total')); }
    return best;
  } });

def('window-max-deque', { title: 'Window maximum with a decreasing deque', key: { a: 'new value', b: 'can never be the max again', g: 'the maximum' }, want: '3,3,5,5,6,7',
  code: `
for r, x in enumerate(nums):
    while dq and nums[dq[-1]] <= x: @pop
        dq.pop()                    @pop
    dq.append(r)                    @push
    if dq[0] <= r - k: dq.popleft() @old
    if r >= k - 1: res.append(nums[dq[0]]) @res`,
  run(f) {
    const a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3, dq = [], res = []; const D = c => L('deque (values, biggest first)', dq.map(i => a[i]), { c, pre: 'front', post: 'back' });
    f(0, 'Maximum of every window of 3. Keep only values that could still <b>become</b> a maximum.', A(a), D(), L('maxima', res));
    a.forEach((x, r) => { const w = [Math.max(0, r - 2), r];
      while (dq.length && a[dq[dq.length - 1]] <= x) { f('pop', `${x} arrives. ${a[dq[dq.length - 1]]} is not bigger <b>and</b> will leave the window sooner, so it can never be the maximum. Remove it.`, A(a, { c: { [r]: 'a' }, w, p: { r } }), D({ [dq.length - 1]: 'b' }), L('maxima', res)); dq.pop(); }
      dq.push(r); f('push', `Add ${x} at the back.`, A(a, { c: { [r]: 'a' }, w, p: { r } }), D({ [dq.length - 1]: 'a' }), L('maxima', res));
      if (dq[0] <= r - k) { f('old', `The front value ${a[dq[0]]} has slid out of the window. Remove it.`, A(a, { c: { [dq[0]]: 'b' }, w, p: { r } }), D({ 0: 'b' }), L('maxima', res)); dq.shift(); }
      if (r >= k - 1) { res.push(a[dq[0]]); f('res', `The front of the deque is the window's maximum: <b>${a[dq[0]]}</b>.`, A(a, { c: { [dq[0]]: 'g' }, w, p: { r } }), D({ 0: 'g' }), L('maxima', res)); } });
    return res.join();
  } });

def('char-replace', { title: 'Longest window with at most k replacements', key: { s: 'most common letter', w: 'would be replaced' }, want: 4,
  code: `
for r in range(len(s)):
    count[s[r]] += 1                  @add
    while (r-l+1) - max(count) > k:   @bad
        count[s[l]] -= 1; l += 1      @bad
    best = max(best, r - l + 1)       @best`,
  run(f) {
    const s = 'AABABBA', k = 1; let l = 0, best = 0; const st = (a, b) => { const c = {}; for (const x of s.slice(a, b + 1)) c[x] = (c[x] || 0) + 1; const m = Object.keys(c).sort((x, y) => c[y] - c[x])[0]; return [m, c[m]]; };
    f(0, 'Change at most <b>1</b> letter to get the longest run of one letter. Letters to change = window length − count of the most common letter.', A(s));
    for (let r = 0; r < s.length; r++) { for (;;) { const [m, c] = st(l, r), n = r - l + 1, bad = n - c > k; if (!bad) best = Math.max(best, n);
        f(['add', bad ? 'bad' : 'best'], `Window of ${n}, most common is ${m} (${c} times): <b>${n - c}</b> to replace. ${bad ? 'Too many. Shrink from the left.' : `Allowed. best = ${best}.`}`, A(s, { c: i => i < l || i > r ? 0 : s[i] === m ? 's' : 'w', w: [l, r], p: { l, r } }), X({ 'to replace': n - c, best }, bad ? 'to replace' : 'best')); if (!bad) break; l++; } }
    return best;
  } });

def('stock', { title: 'Best time to buy: remember the lowest price so far', key: { g: 'cheapest day so far', a: 'today' }, want: 5,
  code: `
for p in prices:
    low = min(low, p)           @low
    best = max(best, p - low)   @best`,
  run(f) {
    const a = [7, 1, 5, 3, 6, 4]; let li = 0, best = 0;
    f(0, 'Buy once, sell later. For each day ask: if I sell today, what was the <b>cheapest earlier day</b> to buy?', B(a, { cw: 44 }), X({ low: '–', best: 0 }));
    a.forEach((p, i) => { const nl = p < a[li]; if (nl) li = i; const pr = p - a[li], nb = pr > best; best = Math.max(best, pr); f(['low', 'best'], nl || !i ? `Price ${p} is the lowest so far. Better to buy here than on any earlier day.` : `Sell at ${p}, bought at ${a[li]}: profit <b>${pr}</b>${nb ? ', a new best' : ''}.`, B(a, { c: { [i]: 'a', [li]: 'g' }, p: { buy: li, today: i }, cw: 44 }), X({ low: a[li], profit: pr, best }, nb ? 'best' : [])); });
    return best;
  } });

def('permutation-window', { title: 'Permutation in String: compare counts, not orders', key: { s: 'window', g: 'match' }, want: true,
  code: `
for r in range(len(s2)):
    add(s2[r])                  @slide
    if r >= k: remove(s2[r-k])  @slide
    if window == need: return True @cmp`,
  run(f) {
    const p = 'ab', s = 'eidbaooo'; f(0, 'Does the text contain "ab" in <b>any order</b>? Any order means equal letter counts, so slide a window of length 2.', A(s), M('need', { a: 1, b: 1 }));
    for (let r = 1; r < s.length; r++) { const w = s.slice(r - 1, r + 1), m = {}; for (const c of [...w].sort()) m[c] = (m[c] || 0) + 1; const ok = [...w].sort().join('') === p;
      f(['slide', 'cmp'], ok ? `Window "${w}": the counts are <b>equal</b> to what we need. Found a permutation.` : `Window "${w}": the counts differ. Slide on.`, A(s, { c: { [r]: ok ? 'g' : 's', [r - 1]: ok ? 'g' : 's' }, w: [r - 1, r], p: { r } }), M('need', { a: 1, b: 1 }), M('window', m, { c: ok ? { a: 'g', b: 'g' } : {} })); if (ok) return true; }
    return false;
  } });
})();
