/* 1-D and 2-D Dynamic Programming, Greedy */
(function () {
const { def, V: { A, B, G, L, M, X, N, H, I, grow } } = NCA;
const inf = x => x === Infinity || x === -Infinity ? '∞' : x;

def('fib-tree', { title: 'Plain recursion repeats itself; a memo stops that', key: { a: 'computing', g: 'computed', s: 'taken from the memo', b: 'computed again (waste)' }, want: '15,9',
  run(f) {
    const cnt = {}, t = grow(38, 50), col = {}; let n = 0; const r0 = t.add('5', null); const go = (k, id) => { n++; cnt[k] = (cnt[k] || 0) + 1; col[id] = cnt[k] > 1 && k > 0 ? 'b' : 'g'; const rep = cnt[k] > 1 && k > 1; if (k > 1 ) f(0, rep ? `ways(${k}) <b>again</b>! It was already worked out, but nobody wrote it down.` : `ways(${k}) needs ways(${k - 1}) and ways(${k - 2}).`, t.view({ ...col, [id]: rep ? 'b' : 'a' }), X({ calls: n })); if (k > 1) { go(k - 1, t.add(k - 1, id)); go(k - 2, t.add(k - 2, id)); } }; go(5, r0); const plain = n; f(0, `<b>${n} calls</b> for n = 5. Red is repeated work. For n = 50 it would be about 40 billion calls.`, t.view(col), X({ calls: n }, 'calls'));
    const u = grow(52, 50), memo = {}, c2 = {}; n = 0; const go2 = (k, id) => { n++; if (k in memo) { c2[id] = 's'; f(0, `ways(${k}) is in the memo: return ${memo[k]} at once. The whole branch below it disappears.`, u.view(c2), M('memo', memo, { c: { [k]: 's' } }), X({ calls: n })); return memo[k]; } if (k < 2) { c2[id] = 'g'; return 1; } f(0, `With a memo: ways(${k}) is not stored yet, so work it out.`, u.view({ ...c2, [id]: 'a' }), M('memo', memo), X({ calls: n })); const v = go2(k - 1, u.add(k - 1, id)) + go2(k - 2, u.add(k - 2, id)); memo[k] = v; c2[id] = 'g'; f(0, `ways(${k}) = <b>${v}</b>. Write it in the memo.`, u.view(c2), M('memo', memo, { c: { [k]: 'g' } }), X({ calls: n })); return v; }; go2(5, u.add('5', null));
    f(0, `<b>${n} calls</b> instead of ${plain}. Each value is computed once: O(n) instead of O(2ⁿ).`, u.view(c2), M('memo', memo), X({ calls: n }, 'calls')); return plain + ',' + n;
  } });

def('dp-table', { title: 'Bottom-up: fill the table, then keep only two values', key: { a: 'being filled', s: 'what it needs', d: 'no longer needed' }, want: 13,
  code: `
dp = [0] * (n + 1)
dp[0] = dp[1] = 1                  @base
for i in range(2, n + 1):
    dp[i] = dp[i - 1] + dp[i - 2]  @rec

a, b = 1, 1                        @roll
for _ in range(n - 1):
    a, b = b, a + b                @roll`,
  run(f) { const n = 6, d = Array(7).fill(''); f(0, 'Climbing stairs, the other way round: start with the small answers and build up. No recursion.', A(d, { l: 'dp[i] = ways to reach stair i' })); d[0] = d[1] = 1; f('base', 'The smallest cases are known: 1 way each.', A(d, { l: 'dp[i] = ways to reach stair i', c: { 0: 'a', 1: 'a' } })); for (let i = 2; i <= n; i++) { d[i] = d[i - 1] + d[i - 2]; f('rec', `The last step to stair ${i} came from ${i - 1} or ${i - 2}: ${d[i - 1]} + ${d[i - 2]} = <b>${d[i]}</b>.`, A(d, { l: 'dp[i] = ways to reach stair i', c: { [i]: 'a', [i - 1]: 's', [i - 2]: 's' } })); } f('roll', 'Notice: each step used only the <b>last two</b> cells. All older ones could be forgotten.', A(d, { l: 'dp[i] = ways to reach stair i', c: i => i < 5 ? 'd' : 's', p: { a: 5, b: 6 } })); f('roll', 'So two variables are enough: O(1) memory instead of O(n).', X({ a: 8, b: 13 }, 'b')); return d[n]; } });

def('robber', { title: 'House Robber: take or skip', key: { a: 'this house', g: 'better choice', s: 'other choice' }, want: 12,
  code: `
for x in nums:
    take = prev2 + x             @t
    skip = prev1                 @t
    prev2, prev1 = prev1, max(take, skip) @m`,
  run(f) { const a = [2, 7, 9, 3, 1], d = []; const v = (i, c = {}) => [A(a, { l: 'money in each house', c: { [i]: 'a' } }), A(a.map((_, k) => d[k] ?? ''), { l: 'best total up to this house', c })]; f(0, 'You cannot rob two neighbours. At each house there are only two choices.', ...v(-1)); a.forEach((x, i) => { const p2 = d[i - 2] || 0, p1 = d[i - 1] || 0, t = p2 + x; const w = t > p1; f('t', `House ${i} has ${x}. <b>Take</b> it: ${x} + best up to two houses back (${p2}) = ${t}. <b>Skip</b> it: keep the previous best, ${p1}.`, ...v(i, { [i - 1]: i ? (w ? 's' : 'g') : 0, ...(i > 1 ? { [i - 2]: w ? 'g' : 's' } : {}) }), X({ take: t, skip: p1 })); d[i] = Math.max(t, p1); f('m', `The better one is ${w ? 'take' : 'skip'}: <b>${d[i]}</b>.`, ...v(i, { [i]: 'g' }), X({ take: t, skip: p1 }, w ? 'take' : 'skip')); }); return d[4]; } });

def('robber-circle', { title: 'Houses in a circle: solve two straight lines', key: { a: 'included', d: 'left out' }, want: 4,
  run(f) { const a = [1, 2, 3, 1], rob = l => l.reduce(([p, q], x) => [q, Math.max(q, p + x)], [0, 0])[1]; f(0, 'The first and last house are now neighbours. That ruins the simple left-to-right rule.', A(a, { p: { first: 0, last: 3 } })); f(0, 'But we can never take <b>both</b> of them. So at least one of them is left out.', A(a, { c: { 0: 'a', 3: 'a' } })); const x = rob(a.slice(0, 3)), y = rob(a.slice(1)); f(0, `Case 1: leave out the last house. A normal line, with best <b>${x}</b>.`, A(a, { c: i => i < 3 ? 'a' : 'd' }), X({ 'without last': x })); f(0, `Case 2: leave out the first house. Best <b>${y}</b>.`, A(a, { c: i => i ? 'a' : 'd' }), X({ 'without last': x, 'without first': y })); f(0, `The answer is the bigger one: <b>${Math.max(x, y)}</b>.`, A(a), X({ answer: Math.max(x, y) }, 'answer')); return Math.max(x, y); } });

def('pal-expand', { title: 'Palindromes: grow outwards from every centre', key: { a: 'centre', g: 'palindrome', b: 'does not match' }, want: 'anana',
  code: `
for i in range(len(s)):
    for l, r in ((i, i), (i, i + 1)):        @c
        while inside and s[l] == s[r]:       @g
            l -= 1; r += 1                   @g
        best = longer(best, s[l+1:r])        @b`,
  run(f) { const s = 'banana'; let best = ''; f(0, 'A palindrome mirrors around its centre. So try every centre: each letter, and each <b>gap</b> between two letters (for even lengths).', A(s), X({ best: '–' })); for (let i = 0; i < 6; i++) for (const [a, b] of [[i, i], [i, i + 1]]) { let l = a, r = b; if (r > 5) continue; const c0 = a === b ? `Centre on "${s[i]}" (index ${i})` : `Centre between ${i} and ${i + 1}`; if (s[l] !== s[r]) { f('c', `${c0}: "${s[l]}" and "${s[r]}" differ. No even palindrome here.`, A(s, { c: { [l]: 'b', [r]: 'b' } }), X({ best: best || '–' })); continue; } while (l >= 0 && r < 6 && s[l] === s[r]) { l--; r++; } const w = s.slice(l + 1, r), nb = w.length > best.length; if (nb) best = w; const stop = l < 0 || r > 5 ? 'the edge of the text' : `"${s[l]}" ≠ "${s[r]}"`; f(['g', 'b'], `${c0}: grow until ${stop}. That gives "<b>${w}</b>"${nb ? ', the longest so far' : ''}.`, A(s, { c: k => a === b && k === i ? 'a' : k > l && k < r ? 'g' : (k === l || k === r) && !(l < 0 || r > 5) ? 'b' : 0 }), X({ best }, nb ? 'best' : [])); } return best; } });

def('decode', { title: 'Decode Ways: one digit or two', key: { a: 'being filled', s: 'adds to it', b: 'not allowed' }, want: 3,
  code: `
for i in range(1, n + 1):
    if s[i-1] != '0':
        dp[i] += dp[i-1]          @one
    if 10 <= int(s[i-2:i]) <= 26:
        dp[i] += dp[i-2]          @two`,
  run(f) { const s = '226', n = 3, d = [1]; const v = (i, c, w) => [A(s, { l: 'text', w }), A(Array.from({ length: n + 1 }, (_, k) => d[k] ?? ''), { l: 'dp[i] = ways to decode the first i digits', c })]; f(0, 'How many ways to read "226" as letters (1 = A … 26 = Z)? The empty text has 1 way.', ...v(0, { 0: 'a' })); for (let i = 1; i <= n; i++) { d[i] = 0; if (s[i - 1] !== '0') { d[i] += d[i - 1]; f('one', `Read "${s[i - 1]}" <b>alone</b>: add the ways for the first ${i - 1} digits (${d[i - 1]}).`, ...v(i, { [i]: 'a', [i - 1]: 's' }, [i - 1, i - 1])); } if (i > 1) { const x = +s.slice(i - 2, i); if (x >= 10 && x <= 26) { d[i] += d[i - 2]; f('two', `Read "${x}" as <b>a pair</b>: it is between 10 and 26, so add dp[${i - 2}] = ${d[i - 2]}. Now dp[${i}] = <b>${d[i]}</b>.`, ...v(i, { [i]: 'a', [i - 2]: 's' }, [i - 2, i - 1])); } } } f(0, `<b>${d[n]}</b> ways: BBF, BZ, VF. (A 0 is never a letter by itself, which is why zeros need care.)`, ...v()); return d[n]; } });

def('coin-change', { title: 'Coin Change: which coin was the last one?', key: { a: 'being filled', s: 'candidates', g: 'best candidate' }, want: 2,
  code: `
for a in range(1, amount + 1):
    for c in coins:                    @try
        if c <= a:
            dp[a] = min(dp[a], dp[a - c] + 1) @try`,
  run(f) { const cs = [1, 3, 4], n = 6, d = [0]; const v = c => A(Array.from({ length: n + 1 }, (_, k) => d[k] ?? ''), { l: 'dp[a] = fewest coins to make a', c, cw: 50 }); f(0, 'Coins 1, 3, 4, amount 6. Taking the biggest coin first gives 4 + 1 + 1: three coins. Is that the best? Amount 0 needs 0 coins.', v({ 0: 'a' })); for (let a = 1; a <= n; a++) { const o = cs.filter(c => c <= a).map(c => [c, d[a - c] + 1]), b = o.reduce((x, y) => y[1] < x[1] ? y : x); d[a] = b[1]; f('try', `Amount ${a}: ${o.map(([c, x]) => `last coin ${c} → dp[${a - c}] + 1 = ${x}`).join('; ')}. The best is <b>${b[1]}</b>.`, v({ ...Object.fromEntries(o.map(([c]) => [a - c, c === b[0] ? 'g' : 's'])), [a]: 'a' })); } f(0, `Amount 6 needs only <b>${d[6]}</b> coins: 3 + 3. Greedy was wrong, DP tried every last coin.`, v({ 6: 'g' })); return d[6]; } });

def('max-product', { title: 'Maximum Product: keep the minimum too', key: { a: 'current' }, want: 24,
  code: `
for x in nums:
    a, b, c = x, x * hi, x * lo    @c
    hi = max(a, b, c)              @m
    lo = min(a, b, c)              @m
    best = max(best, hi)           @m`,
  run(f) { const a = [-2, 3, -4]; let hi = -2, lo = -2, best = -2; f(0, 'A negative number turns the <b>smallest</b> product into the biggest. So track both: hi and lo of products ending here.', A(a, { c: { 0: 'a' } }), X({ hi, lo, best })); for (let i = 1; i < 3; i++) { const x = a[i], c = [x, x * hi, x * lo]; f('c', `x = ${x}. Three options: start fresh (${c[0]}), extend hi (${x} × ${hi} = ${c[1]}), extend lo (${x} × ${lo} = ${c[2]}).`, A(a, { c: { [i]: 'a' } }), X({ hi, lo, best }), L('options', c)); hi = Math.max(...c); lo = Math.min(...c); best = Math.max(best, hi); f('m', `hi = <b>${hi}</b>, lo = <b>${lo}</b>.${i === 2 ? ' The very negative lo became the winner.' : ''}`, A(a, { c: { [i]: 'a' } }), X({ hi, lo, best }, ['hi', 'lo'])); } return best; } });

def('word-break', { title: 'Word Break: can this prefix be split?', key: { a: 'word that fits', g: 'True', d: 'False' }, want: true,
  code: `
dp[0] = True                                  @base
for i in range(1, n + 1):
    for w in words:
        if dp[i - len(w)] and s[:i] ends with w:
            dp[i] = True                      @hit`,
  run(f) { const s = 'catsand', ws = ['cat', 'cats', 'and', 'sand'], n = 7, d = [true]; const v = (i, w) => [A(s, { w, i: false, l: 'text' }), A(Array.from({ length: n + 1 }, (_, k) => k < d.length ? (d[k] ? 'T' : 'F') : ''), { l: 'dp[i] = can the first i letters be split?', c: k => k === i ? 'a' : d[k] === true ? 'g' : k < d.length ? 'd' : 0 })]; f('base', 'Words: cat, cats, and, sand. The empty prefix can always be split.', ...v()); for (let i = 1; i <= n; i++) { d[i] = false; const w = ws.find(w => w.length <= i && d[i - w.length] && s.slice(i - w.length, i) === w); d[i] = !!w; f(w ? 'hit' : 0, w ? `The first ${i} letters end with "<b>${w}</b>", and the part before it (${i - w.length} letters) can be split. True.` : `First ${i} letters, "${s.slice(0, i)}": no word ends here with a splittable part before it. False.`, ...v(i, w ? [i - w.length, i - 1] : null)); } f(0, 'dp[7] is True: "cat sand" and "cats and" both work.', ...v()); return d[n]; } });

def('lis', { title: 'Longest Increasing Subsequence: keep the smallest tails', key: { a: 'current', g: 'placed here' }, want: 4,
  code: `
for x in nums:
    i = bisect_left(tails, x)        @find
    if i == len(tails): tails.append(x) @app
    else: tails[i] = x               @rep`,
  run(f) { const a = [10, 9, 2, 5, 3, 7, 101, 18], t = []; const v = (i, j) => [A(a, { i: false, c: { [i]: 'a' } }), A(Array.from({ length: 4 }, (_, k) => t[k] ?? ''), { l: 'tails: smallest last value of a run of length 1, 2, 3, 4', i: [1, 2, 3, 4], c: j === undefined ? {} : { [j]: 'g' } })]; f(0, 'For each length, remember the <b>smallest value</b> a rising sequence of that length can end with. A smaller ending is easier to continue.', ...v(-1)); a.forEach((x, i) => { let j = t.findIndex(y => y >= x); if (j < 0) { t.push(x); j = t.length - 1; f(['find', 'app'], j ? `${x} is bigger than every tail: it extends the longest run. Length is now <b>${t.length}</b>.` : `${x} starts a run of length 1.`, ...v(i, j)); } else { const o = t[j]; t[j] = x; f(['find', 'rep'], `${x} replaces ${o}: a run of length ${j + 1} can now end with the smaller ${x}. The length does not change.`, ...v(i, j)); } }); f(0, `The answer is the number of tails: <b>${t.length}</b>. The tails stay sorted, so each lookup is a binary search: O(n log n).`, ...v(-1)); return t.length; } });

def('knapsack', { title: '0/1 knapsack: why the loop runs backwards', key: { g: 'reachable sum', a: 'newly reachable', s: 'reached from here', b: 'mistake' }, want: true,
  code: `
dp = [True] + [False] * target
for x in nums:
    for s in range(target, x - 1, -1):  # down! @loop
        if dp[s - x]: dp[s] = True             @loop`,
  run(f) { const nums = [1, 5, 5, 11], T = 11, d = Array(12).fill(false); d[0] = true; const v = (nw = [], fr = [], c = 'a') => A(d.map(x => x ? '✓' : ''), { l: 'which sums can be reached?', cw: 36, c: i => nw.includes(i) ? c : fr.includes(i) ? 's' : d[i] ? 'g' : 0 }); f(0, 'Split 1, 5, 11, 5 into two equal halves: the total is 22, so can some of them make <b>11</b>? At the start only 0 is reachable.', v(), A(nums, { i: false, l: 'numbers' })); nums.forEach((x, k) => { const nw = [], fr = []; for (let s = T; s >= x; s--) if (d[s - x] && !d[s]) { d[s] = true; nw.push(s); fr.push(s - x); } f('loop', nw.length ? `Use ${x}: every reachable sum plus ${x} becomes reachable. New: <b>${nw.slice().reverse().join(', ')}</b>.` : `Use ${x}: nothing new.`, v(nw, fr), A(nums, { i: false, l: 'numbers', c: { [k]: 'a' } })); });
    f(0, 'Sum 11 is reachable (1 + 5 + 5, or 11 alone). So the split works.', v([11]), A(nums, { i: false, l: 'numbers' })); const e = Array(12).fill(false); e[0] = e[5] = e[10] = true; f(0, 'Why downwards? Going <b>upwards</b> with a single 5: 0 → 5, and then the new 5 → 10. The same 5 was used twice! Going down, we only read cells that are not updated yet.', A(e.map(x => x ? '✓' : ''), { l: 'wrong: upward loop with one 5', cw: 36, c: { 0: 'g', 5: 'a', 10: 'b' } })); return d[T]; } });

// ===== 2-D DP =====
const table = (s, t, d, c, o = {}) => G(d, { rl: ['""', ...s], cl: ['""', ...t], c, cw: 40, ...o });
def('grid-paths', { title: 'Unique Paths: each cell = above + left', key: { a: 'being filled', s: 'above and left' }, want: 10,
  code: `
for r in range(1, m):
    for c in range(1, n):
        dp[r][c] = dp[r-1][c] + dp[r][c-1] @f`,
  run(f) { const R = 3, C = 4, d = Array.from({ length: R }, () => Array(C).fill('')); f(0, 'Moves go only right or down. How many ways lead to each cell?', G(d, { cw: 50 })); for (let c = 0; c < C; c++) d[0][c] = 1; for (let r = 0; r < R; r++) d[r][0] = 1; f(0, 'Along the top row and the left column there is just 1 way: straight.', G(d, { cw: 50, c: (r, c) => !r || !c ? 'a' : 0 })); for (let r = 1; r < R; r++) for (let c = 1; c < C; c++) { d[r][c] = d[r - 1][c] + d[r][c - 1]; f('f', `You arrive from above or from the left. Add their ways: ${d[r - 1][c]} + ${d[r][c - 1]} = <b>${d[r][c]}</b>.`, G(d, { cw: 50, c: { [r + ',' + c]: 'a', [r - 1 + ',' + c]: 's', [r + ',' + (c - 1)]: 's' } })); } return d[2][3]; } });

def('lcs', { title: 'Longest Common Subsequence: match or drop a letter', key: { a: 'being filled', g: 'letters match: diagonal + 1', s: 'no match: best of above and left' }, want: 3,
  code: `
if a[i-1] == b[j-1]:
    dp[i][j] = dp[i-1][j-1] + 1            @m
else:
    dp[i][j] = max(dp[i-1][j], dp[i][j-1]) @n`,
  run(f) { const s = 'abcde', t = 'ace', d = Array.from({ length: 6 }, (_, i) => Array.from({ length: 4 }, (_, j) => i && j ? '' : 0)); f(0, 'Each cell answers a smaller question: the LCS of the <b>first i letters</b> of "abcde" and the <b>first j letters</b> of "ace". With an empty text it is 0.', table(s, t, d)); for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { const m = s[i - 1] === t[j - 1]; d[i][j] = m ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); f(m ? 'm' : 'n', m ? `"${s[i - 1]}" = "${t[j - 1]}": use this pair. Diagonal ${d[i - 1][j - 1]} + 1 = <b>${d[i][j]}</b>.` : `"${s[i - 1]}" ≠ "${t[j - 1]}": drop one of them. max(${d[i - 1][j]}, ${d[i][j - 1]}) = ${d[i][j]}.`, table(s, t, d, m ? { [i + ',' + j]: 'a', [(i - 1) + ',' + (j - 1)]: 'g' } : { [i + ',' + j]: 'a', [(i - 1) + ',' + j]: 's', [i + ',' + (j - 1)]: 's' })); } f(0, `The bottom-right cell is the answer for the full texts: <b>${d[5][3]}</b> ("ace"). The green cells are where letters matched.`, table(s, t, d, (i, j) => i && j && s[i - 1] === t[j - 1] ? 'g' : 0)); return d[5][3]; } });

def('edit-distance', { title: 'Edit Distance: three neighbours, three operations', key: { a: 'being filled', g: 'chosen neighbour', s: 'other neighbours' }, want: 2,
  code: `
if a[i-1] == b[j-1]:
    dp[i][j] = dp[i-1][j-1]          @m
else:
    dp[i][j] = 1 + min(
        dp[i-1][j-1],   # replace    @n
        dp[i-1][j],     # delete     @n
        dp[i][j-1])     # insert     @n`,
  run(f) { const s = 'hor', t = 'ros', d = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => i && j ? '' : i || j)); f(0, 'Turn "hor" into "ros". First column: delete everything. First row: insert everything.', table(s, t, d, (i, j) => i && j ? 0 : 'a')); for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) { const m = s[i - 1] === t[j - 1], o = [[d[i - 1][j - 1], 'replace', i - 1, j - 1], [d[i - 1][j], 'delete', i - 1, j], [d[i][j - 1], 'insert', i, j - 1]], b = m ? o[0] : o.reduce((x, y) => y[0] < x[0] ? y : x); d[i][j] = m ? b[0] : b[0] + 1; const c = { [i + ',' + j]: 'a' }; if (!m) o.forEach(x => c[x[2] + ',' + x[3]] = 's'); c[b[2] + ',' + b[3]] = 'g'; f(m ? 'm' : 'n', m ? `"${s[i - 1]}" = "${t[j - 1]}": nothing to do. Copy the diagonal: ${d[i][j]}.` : `"${s[i - 1]}" ≠ "${t[j - 1]}": replace ${o[0][0]}, delete ${o[1][0]}, insert ${o[2][0]}. The cheapest is <b>${b[1]}</b>: 1 + ${b[0]} = ${d[i][j]}.`, table(s, t, d, c)); } f(0, `"hor" → "ros" needs <b>${d[3][3]}</b> edits.`, table(s, t, d, { '3,3': 'a' })); return d[3][3]; } });

def('stock-states', { title: 'Stock with cooldown: a machine with three states', key: { a: 'changed today', g: 'answer' }, want: 3,
  code: `
hold, sold, rest = -inf, 0, 0
for p in prices:
    hold, sold, rest = (
        max(hold, rest - p),   # keep, or buy  @u
        hold + p,              # sell          @u
        max(rest, sold))       # wait          @u`,
  run(f) { const a = [1, 2, 3, 0, 2]; let h = -Infinity, s = 0, r = 0; const v = (i, c = {}) => [A(a, { l: 'prices', c: { [i]: 'a' } }), N([['rest', 60, 60, 'rest', c.r, r], ['hold', 190, 60, 'hold', c.h, h === -Infinity ? '−∞' : h], ['sold', 125, 150, 'sold', c.s, s]], [['rest', 'hold', { dir: 1, w: 'buy' }], ['hold', 'sold', { dir: 1, w: 'sell' }], ['sold', 'rest', { dir: 1, w: 'cool down' }], ['rest', 'rest', { dir: 1 }], ['hold', 'hold', { dir: 1 }]], { w: 260, h: 196, l: 'best money in each state' })]; f(0, 'Each day you are in one of three states. You can buy only from <b>rest</b>, and after selling you must pass through rest again.', ...v(-1)); a.forEach((p, i) => { const o = [h, s, r]; [h, s, r] = [Math.max(h, r - p), h + p, Math.max(r, s)]; const S = x => x === -Infinity ? '−∞' : x; f('u', `Price ${p}. hold = max(${S(o[0])}, ${o[2]} − ${p}) = <b>${h}</b>. sold = ${S(o[0])} + ${p} = <b>${S(s)}</b>. rest = max(${o[2]}, ${S(o[1])}) = <b>${r}</b>.`, ...v(i, { h: h !== o[0] && 'a', s: s !== o[1] && 'a', r: r !== o[2] && 'a' }).map(x => x.t === 'graph' ? { ...x, n: x.n.map(n => n[0] === 'sold' ? [...n.slice(0, 5), S(s)] : n) } : x)); }); f(0, `At the end you should not hold a share: max(sold, rest) = <b>${Math.max(s, r)}</b>.`, ...v(-1, { s: s >= r && 'g', r: r > s && 'g' })); return Math.max(s, r); } });

def('coin-ways', { title: 'Coin Change II: coins outside, so order does not count', key: { a: 'being filled', w: 'a − coin' }, want: 4,
  code: `
dp = [1] + [0] * amount            @init
for coin in coins:                 @coin
    for a in range(coin, amount + 1):
        dp[a] += dp[a - coin]      @add`,
  run(f) { const cs = [1, 2, 5], n = 5, d = [1, 0, 0, 0, 0, 0]; const v = c => A(d, { l: 'dp[a] = ways to make a with the coins used so far', c, cw: 50 }); f('init', 'How many combinations make 5 from coins 1, 2, 5? There is one way to make 0: take nothing.', v({ 0: 'a' })); for (const c of cs) { f('coin', `Now also allow coin <b>${c}</b>.`, v(), L('coins', cs, { c: { [cs.indexOf(c)]: 'a' } })); for (let a = c; a <= n; a++) { const o = d[a]; d[a] += d[a - c]; f('add', `dp[${a}]: ${o} without coin ${c}, plus dp[${a - c}] = ${d[a - c]} with it. Total <b>${d[a]}</b>.`, v({ [a - c]: 'w', [a]: 'a' }), L('coins', cs, { c: { [cs.indexOf(c)]: 'a' } })); } } f(0, `<b>${d[5]}</b> combinations. Coin 1 is finished before coin 2 starts, so 1+2+2 is counted once and 2+1+2 never appears.`, v({ 5: 'a' })); return d[5]; } });

def('target-sum', { title: 'Target Sum: merge the paths that reach the same total', key: { a: 'more than one path met here', g: 'the target' }, want: 5,
  code: `
ways = {0: 1}
for x in nums:
    nxt = defaultdict(int)
    for total, n in ways.items():  @s
        nxt[total + x] += n        @s
        nxt[total - x] += n        @s
    ways = nxt`,
  run(f) { let w = new Map([[0, 1]]), paths = 1; const so = m => [...m].sort((a, b) => a[0] - b[0]); f(0, 'Give each of five 1s a + or a −. How many ways make 3? Trying every choice means 2⁵ = 32 paths. But many of them reach the <b>same total</b>.', M('total → number of ways', so(w)), X({ paths })); for (let i = 1; i <= 5; i++) { const n = new Map(); for (const [t, c] of w) for (const y of [t + 1, t - 1]) n.set(y, (n.get(y) || 0) + c); w = n; paths *= 2; f('s', `Number ${i}: every total moves up by 1 or down by 1. Where two paths meet, <b>add their ways</b>. ${paths} paths, but only ${w.size} different totals.`, M('total → number of ways', so(w), { c: Object.fromEntries(so(w).filter(x => x[1] > 1).map(x => [x[0], 'a'])) }), X({ paths, 'different totals': w.size }, 'different totals')); } f(0, `Total 3 can be reached in <b>${w.get(3)}</b> ways.`, M('total → number of ways', so(w), { c: { 3: 'g' } }), X({ answer: w.get(3) }, 'answer')); return w.get(3); } });

def('interleave', { title: 'Interleaving String: a walk through a grid', key: { a: 'just reached', g: 'reachable', b: 'letter does not fit' }, want: true,
  run(f) { const s = 'ab', t = 'ac', u = 'aabc', d = Array.from({ length: 3 }, () => Array(3).fill('')); d[0][0] = '✓'; f(0, 'Is "aabc" a mix of "ab" and "ac"? Going <b>down</b> takes a letter from "ab", going <b>right</b> takes one from "ac". Each step must match the next letter of "aabc".', table(s, t, d, { '0,0': 'a' }, { cw: 48 }), A(u, { i: false })); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (!i && !j) continue; const k = i + j - 1, up = i && d[i - 1][j] === '✓' && s[i - 1] === u[k], le = j && d[i][j - 1] === '✓' && t[j - 1] === u[k]; d[i][j] = up || le ? '✓' : '✗'; f(0, up || le ? `Letter ${k + 1} of the mix is "${u[k]}". ${up && le ? 'It can come from <b>either</b> text.' : `It can come from "${up ? s : t}".`} Reachable.` : `Letter ${k + 1} of the mix is "${u[k]}", but it cannot be reached from above or from the left.`, table(s, t, d, (r, c) => r === i && c === j ? (up || le ? 'a' : 'b') : d[r][c] === '✓' ? 'g' : 0, { cw: 48 }), A(u, { i: false, c: { [k]: 'a' } })); } f(0, 'The corner is reachable, so it <b>is</b> an interleaving.', table(s, t, d, (r, c) => d[r][c] === '✓' ? 'g' : 0, { cw: 48 })); return d[2][2] === '✓'; } });

def('distinct-subseq', { title: 'Distinct Subsequences: use the letter or skip it', key: { a: 'being filled', s: 'skip this letter', g: 'use this letter' }, want: 2,
  code: `
dp[i][j] = dp[i-1][j]            # skip s[i-1] @s
if s[i-1] == t[j-1]:
    dp[i][j] += dp[i-1][j-1]     # use it      @u`,
  run(f) { const src = 'bagg', t = 'bag'; const d = Array.from({ length: 5 }, (_, i) => Array.from({ length: 4 }, (_, j) => j ? (i ? '' : 0) : 1)); f(0, `In how many ways can we pick "bag" out of "${src}"? Each cell: ways to pick the first j letters of "bag" from the first i letters. An empty word can always be picked, 1 way.`, table(src, t, d, (i, j) => j ? 0 : 'a')); for (let i = 1; i <= 4; i++) for (let j = 1; j <= 3; j++) { const m = src[i - 1] === t[j - 1]; d[i][j] = d[i - 1][j] + (m ? d[i - 1][j - 1] : 0); if (m || d[i][j]) f(m ? ['s', 'u'] : 's', m ? `"${src[i - 1]}" matches: ways that skip it (${d[i - 1][j]}) + ways that use it (${d[i - 1][j - 1]}) = <b>${d[i][j]}</b>.` : `"${src[i - 1]}" ≠ "${t[j - 1]}": it can only be skipped: ${d[i][j]}.`, table(src, t, d, { [i + ',' + j]: 'a', [(i - 1) + ',' + j]: 's', ...(m ? { [(i - 1) + ',' + (j - 1)]: 'g' } : {}) })); } f(0, `<b>${d[4][3]}</b> ways: either of the two g's can finish the word.`, table(src, t, d, { '4,3': 'a' })); return d[4][3]; } });

def('increasing-path', { title: 'Longest Increasing Path: remember each cell\'s answer', key: { a: 'answered now', g: 'known (length shown)', s: 'neighbour it uses' }, want: 4,
  run(f) { const g = [[9, 9, 4], [6, 6, 8], [2, 1, 1]], d = {}, D = [[0, 1], [1, 0], [0, -1], [-1, 0]]; const v = (k, u) => [G(g, { cw: 46, l: 'heights' }), G(g.map((r, i) => r.map((_, j) => d[i + ',' + j] || '')), { cw: 46, l: 'longest path starting here', c: (r, c) => { const s = r + ',' + c; return s === k ? 'a' : s === u ? 's' : d[s] ? 'g' : 0; } })]; f(0, 'From a cell you may only move to a <b>bigger</b> neighbour. So you can never go in a circle, and every cell has one fixed answer.', ...v()); const cells = g.flatMap((r, i) => r.map((x, j) => [x, i, j])).sort((a, b) => b[0] - a[0]); for (const [x, i, j] of cells) { let b = 0, u = null; D.forEach(([p, q]) => { const y = (g[i + p] || [])[j + q], k = (i + p) + ',' + (j + q); if (y > x && d[k] > b) { b = d[k]; u = k; } }); d[i + ',' + j] = b + 1; f(0, u ? `Height ${x}: the best bigger neighbour has length ${b}. So 1 + ${b} = <b>${b + 1}</b>.` : `Height ${x}: no bigger neighbour. Length <b>1</b>.`, ...v(i + ',' + j, u)); } f(0, 'The answer is the largest number: <b>4</b> (1 → 2 → 6 → 9). The recursive version with a memo fills in the same table.', ...v()); return Math.max(...Object.values(d)); } });

def('burst', { title: 'Burst Balloons: which one bursts last?', key: { w: 'borders (still there)', a: 'bursts last', s: 'burst earlier' }, want: 167,
  code: `
for length in range(2, n):                  @len
    for l in range(n - length):
        r = l + length
        for k in range(l + 1, r):   # last one
            dp[l][r] = max(dp[l][r],         @try
              dp[l][k] + a[l]*a[k]*a[r] + dp[k][r]) @try`,
  run(f) { const a = [1, 3, 1, 5, 8, 1], n = 6, d = Array.from({ length: n }, () => Array(n).fill(0)); const v = (l, r, k) => [A(a, { l: 'balloons, with a 1 added at both ends', i: [0, 1, 2, 3, 4, 5], c: i => i === l || i === r ? 'w' : i === k ? 'a' : i > l && i < r ? 's' : 0 })]; f(0, 'Bursting a balloon earns left × itself × right. If we think about the <b>first</b> one to burst, everything after it changes. Think about the <b>last</b> one instead.', ...v()); for (let len = 2; len < n; len++) { for (let l = 0; l + len < n; l++) { const r = l + len; let bk = -1; for (let k = l + 1; k < r; k++) { const x = d[l][k] + a[l] * a[k] * a[r] + d[k][r]; if (x > d[l][r]) { d[l][r] = x; bk = k; } } if (len === 2 && l > 1) continue; if (len === 3 && l) continue; if (len === 4 && l) continue; f(len === 2 ? 'len' : 'try', len === 2 ? `Smallest case, one balloon between the borders: ${a[l]} × ${a[bk]} × ${a[r]} = <b>${d[l][r]}</b>.` : `Between index ${l} and ${r}: try each balloon as the last. Best is ${a[bk]}: when it bursts, only the borders are left. ${d[l][bk]} + ${a[l]}×${a[bk]}×${a[r]} + ${d[bk][r]} = <b>${d[l][r]}</b>.`, ...v(l, r, bk), X({ [`dp[${l}][${r}]`]: d[l][r] })); } if (len < 5) f('len', `All gaps of size ${len} are solved. Now use them for the next bigger size.`, G(d.map((r, i) => r.map((x, j) => j > i + 1 && x ? x : '')), { l: 'dp[l][r]', rl: [0, 1, 2, 3, 4, 5], cl: [0, 1, 2, 3, 4, 5], cw: 44 })); } f(0, `The whole range gives <b>${d[0][5]}</b>. Because the last balloon separates the left part from the right part, both could be solved independently.`, ...v(0, 5, 4)); return d[0][5]; } });

def('regex', { title: 'Regular expressions: what can "x*" do?', key: { a: 'current position', g: 'matched', d: 'used up' }, want: true,
  code: `
def dp(i, j):
    if j == len(p): return i == len(s)         @end
    first = i < len(s) and p[j] in (s[i], '.')
    if j + 1 < len(p) and p[j+1] == '*':
        return dp(i, j+2)                      @skip
            or (first and dp(i+1, j))          @use
    return first and dp(i+1, j+1)              @one`,
  run(f) { const s = 'aab', p = 'c*a*b'; const v = (i, j) => [A(s, { l: 'text', i: false, p: { i }, c: k => k < i ? 'g' : k === i ? 'a' : 0 }), A(p, { l: 'pattern', i: false, p: { j }, c: k => k < j ? 'd' : k === j || (k === j + 1 && p[k] === '*') ? 'a' : 0 })]; f(0, 'Does "c*a*b" match "aab"? A star means: the letter before it, <b>zero or more</b> times.', ...v(0, 0)); f('skip', '"c*" but the text has "a". Use c <b>zero times</b>: jump over both characters of the pattern.', ...v(0, 2)); f('use', '"a*" and the text has "a". <b>Use it once and stay</b>: the text moves on, the pattern does not.', ...v(1, 2)); f('use', 'The text has another "a". Use the star again and stay.', ...v(2, 2)); f('skip', 'The text now has "b", so "a*" is finished. Jump over it.', ...v(2, 4)); f('one', '"b" matches "b". Normal letter: both move on.', ...v(3, 5)); f('end', 'Pattern and text are both finished: <b>match</b>. In general we do not know when to stop using a star, so dp tries both choices and remembers the results.', ...v(3, 5)); return new RegExp('^' + p + '$').test(s); } });

// ===== Greedy =====
def('kadane', { title: 'Kadane: drop a past that only hurts', key: { a: 'current', s: 'current run', g: 'best run' }, want: 6,
  code: `
cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)     @cur
    best = max(best, cur)     @best`,
  run(f) { const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4]; let cur = a[0], best = a[0], l = 0, bw = [0, 0]; f(0, 'Largest sum of neighbours. At each number ask: is the running sum so far a help or a burden?', A(a, { c: { 0: 'a' }, w: [0, 0] }), X({ cur, best })); for (let i = 1; i < 9; i++) { const o = cur, x = a[i]; if (o < 0) { cur = x; l = i; } else cur = o + x; const nb = cur > best; if (nb) { best = cur; bw = [l, i]; } f(['cur', 'best'], o < 0 ? `The sum so far is ${o}: negative, so it only drags ${x} down. <b>Start again</b> at ${x}.` : `The sum so far is ${o}: it helps. Continue: ${o} + (${x}) = <b>${cur}</b>${nb ? '. New best!' : '.'}`, A(a, { c: k => k === i ? 'a' : k >= l && k < i ? 's' : 0, w: [l, i] }), X({ cur, best }, nb ? 'best' : 'cur')); } f(0, `The best sum is <b>${best}</b>.`, A(a, { c: k => k >= bw[0] && k <= bw[1] ? 'g' : 0, w: bw }), X({ best }, 'best')); return best; } });

def('jump-reach', { title: 'Jump Game: how far can we reach?', key: { a: 'standing here', s: 'reachable', b: 'out of reach' }, want: false,
  code: `
reach = 0
for i, x in enumerate(nums):
    if i > reach: return False    @no
    reach = max(reach, i + x)     @up`,
  run(f) { const a = [3, 2, 1, 0, 4]; let r = 0; f(0, 'Each number is the <b>longest</b> jump from there. Can we get to the last position? Track only the furthest position we can reach.', A(a, { p: { reach: 0 } })); for (let i = 0; i < 5; i++) { if (i > r) { f('no', `Position ${i} is beyond reach = ${r}. All ways end at the 0. <b>Not possible.</b>`, A(a, { c: k => k === i ? 'b' : k <= r ? 's' : 0, p: { reach: r, i } })); return false; } r = Math.max(r, i + a[i]); f('up', `From position ${i} we can jump up to ${i} + ${a[i]} = ${i + a[i]}. reach = <b>${r}</b>.`, A(a, { c: k => k === i ? 'a' : k <= r ? 's' : 0, p: { reach: r, i } })); } return true; } });

def('jump-levels', { title: 'Jump Game II: each jump opens a new range', key: { s: 'reachable with this many jumps', a: 'scanning', d: 'earlier' }, want: 2,
  code: `
for i in range(len(nums) - 1):
    furthest = max(furthest, i + nums[i])  @scan
    if i == end:                           @jump
        jumps += 1                         @jump
        end = furthest                     @jump`,
  run(f) { const a = [2, 3, 1, 1, 4]; let j = 0, e = 0, far = 0, st = 0; f(0, 'Fewest jumps to the end. Group positions by how many jumps they need: 0 jumps, then 1, then 2…', A(a, { c: { 0: 's' }, w: [0, 0] }), X({ jumps: 0 })); for (let i = 0; i < 4; i++) { far = Math.max(far, i + a[i]); f('scan', `From ${i} we could reach ${i + a[i]}. The furthest so far is ${far}.`, A(a, { c: k => k === i ? 'a' : k < st ? 'd' : k <= e ? 's' : 0, w: [st, e], p: { i, furthest: Math.min(far, 4) } }), X({ jumps: j })); if (i === e) { j++; st = e + 1; e = far; f('jump', `The current range is finished, so we <b>must</b> jump. Jump ${j} reaches positions ${st} to ${Math.min(e, 4)}.`, A(a, { c: k => k < st ? 'd' : k <= e ? 's' : 0, w: [st, Math.min(e, 4)] }), X({ jumps: j }, 'jumps')); if (e >= 4) break; } } f(0, `The last position lies in this range: <b>${j}</b> jumps.`, A(a, { c: { 4: 's' } }), X({ jumps: j }, 'jumps')); return j; } });

def('gas', { title: 'Gas Station: one failure rules out many starts', key: { a: 'here now', b: 'cannot be the start', g: 'the start', s: 'driving' }, want: 3,
  code: `
if sum(gas) < sum(cost): return -1    @tot
for i in range(n):
    tank += gas[i] - cost[i]          @drive
    if tank < 0:
        start = i + 1; tank = 0       @fail
return start                          @end`,
  run(f) { const g = [1, 2, 3, 4, 5], c = [3, 4, 5, 1, 2], d = g.map((x, i) => x - c[i]); let st = 0, t = 0; const v = (i, b) => [A(d, { l: 'gas − cost at each station', c: k => k === i ? (b ? 'b' : 'a') : k < st ? 'b' : k >= st && k < i ? 's' : 0, p: { start: st } }), X({ tank: t }, 'tank')]; f('tot', 'Total gas is 15 and total cost is 15: enough, so a start exists. What matters at each station is gas − cost.', ...v(-1)); for (let i = 0; i < 5; i++) { t += d[i]; if (t < 0) { f('drive', `Start at ${st}: at station ${i} the tank drops to <b>${t}</b>. Stuck.`, ...v(i, 1)); st = i + 1; t = 0; f('fail', `Any start between the old one and ${i} fails too: we arrived there with a tank ≥ 0, and starting empty is no better. New start: <b>${st}</b>.`, ...v(-1)); } else f('drive', `Station ${i}: ${d[i] >= 0 ? '+' : ''}${d[i]}, the tank is ${t}. Keep going.`, ...v(i)); } f('end', `The end was reached from station <b>${st}</b>. The surplus here pays for the earlier stations, because the total is enough.`, A(d, { l: 'gas − cost at each station', c: { [st]: 'g' }, p: { start: st } }), X({ tank: t })); return st; } });

def('hand-straights', { title: 'Hand of Straights: the smallest card has no choice', key: { a: 'the group being made' }, want: true,
  run(f) { const m = new Map([[1, 1], [2, 2], [3, 2], [4, 1], [6, 1], [7, 1], [8, 1]]), gs = []; f(0, 'Split 1 2 3 6 2 3 4 7 8 into groups of 3 consecutive cards. Count the cards first.', M('cards left (value → count)', m), L('groups', gs)); while ([...m.values()].some(x => x)) { const s = [...m.keys()].find(k => m.get(k)); f(0, `The smallest card left is <b>${s}</b>. It cannot be in the middle of a group, so it <b>must start</b> one: ${s}, ${s + 1}, ${s + 2}.`, M('cards left (value → count)', m, { c: { [s]: 'a', [s + 1]: 'a', [s + 2]: 'a' } }), L('groups', gs)); for (let k = s; k < s + 3; k++) { if (!m.get(k)) return false; m.set(k, m.get(k) - 1); } gs.push(`${s} ${s + 1} ${s + 2}`); f(0, 'Remove those three cards.', M('cards left (value → count)', m), L('groups', gs)); } f(0, 'No cards are left over: <b>possible</b>.', M('cards left (value → count)', m), L('groups', gs)); return true; } });

def('partition-labels', { title: 'Partition Labels: stretch to the last copy of each letter', key: { a: 'current', s: 'current part', g: 'finished parts' }, want: '3,1,3,2',
  code: `
last = {c: i for i, c in enumerate(s)}  @last
for i, c in enumerate(s):
    end = max(end, last[c])             @ext
    if i == end:
        cut here; start = i + 1         @cut`,
  run(f) { const s = 'abacdedff', last = {}, o = []; [...s].forEach((c, i) => last[c] = i); let st = 0, e = 0; const v = i => [A(s, { c: k => k === i ? 'a' : k < st ? 'g' : k >= st && k <= e && i >= 0 ? 's' : 0, w: i >= 0 && e >= st ? [st, e] : null, p: { ...(i >= 0 ? { i, end: e } : {}) } }), M('last position of each letter', last, { c: i >= 0 ? { [s[i]]: 'a' } : {} }), L('part sizes', o, { c: () => 'g' })]; f('last', 'Cut into as many parts as possible, with each letter in only one part. First note where each letter appears for the <b>last</b> time.', ...v(-1)); [...s].forEach((c, i) => { const g = last[c] > e; e = Math.max(e, last[c]); if (i === e) { f(['ext', 'cut'], `We reached the end of the part: no letter in it appears later. <b>Cut.</b>`, ...v(i)); o.push(e - st + 1); st = i + 1; e = Math.max(e, st); } else f('ext', g ? `"${c}" appears again at ${last[c]}, so the part must stretch to index <b>${e}</b>.` : `"${c}" ends at ${last[c]}, already inside. Continue.`, ...v(i)); }); f(0, `Parts: <b>${o.join(', ')}</b>.`, A(s, { c: () => 'g' }), L('part sizes', o, { c: () => 'g' })); return o.join(); } });

def('paren-range', { title: 'Valid Parenthesis String: track a range, not every choice', key: { a: 'current' }, want: true,
  code: `
for c in s:
    if c == '(': lo += 1; hi += 1    @o
    elif c == ')': lo -= 1; hi -= 1  @c
    else: lo -= 1; hi += 1           @s
    if hi < 0: return False
    lo = max(lo, 0)
return lo == 0                       @end`,
  run(f) { const s = '(*))'; let lo = 0, hi = 0; f(0, 'A * can be (, ) or nothing. Trying all versions is exponential. Instead track how many brackets <b>could</b> be open: from lo to hi.', A(s), X({ lo, hi })); [...s].forEach((c, i) => { if (c === '(') { lo++; hi++; } else if (c === ')') { lo--; hi--; } else { lo--; hi++; } const cl = lo < 0; lo = Math.max(0, lo); f(c === '(' ? 'o' : c === ')' ? 'c' : 's', (c === '(' ? 'One more is open in every version.' : c === ')' ? 'One is closed in every version.' : 'The star may close one (lo goes down) or open one (hi goes up).') + ` Open brackets: between <b>${lo}</b> and <b>${hi}</b>.${cl ? ' (Fewer than 0 is impossible, so lo stays 0.)' : ''}`, A(s, { c: { [i]: 'a' } }), X({ lo, hi }, ['lo', 'hi'])); }); f('end', 'lo is 0: some version closes everything. <b>Valid.</b> Here the star acts as "(".', A(s), X({ lo, hi }, 'lo')); return lo === 0; } });

def('triplets', { title: 'Merge Triplets: throw out whatever overshoots', key: { b: 'too big: unusable', g: 'matches the target here' }, want: true,
  run(f) { const T = [2, 7, 5], ts = [[2, 5, 3], [1, 8, 4], [1, 7, 5]], ok = new Set(); const v = n => [G([T], { l: 'target', cw: 50, c: (r, c) => ok.has(c) ? 'g' : 0 }), G(ts, { l: 'triplets', cw: 50, c: (r, c) => { if (r >= n) return 0; const bad = ts[r].some((x, i) => x > T[i]); return bad ? 'b' : ts[r][c] === T[c] ? 'g' : 0; } })]; f(0, 'Merging takes the bigger number in each position. Can we get exactly the target? Numbers can never get smaller again.', ...v(0)); ts.forEach((t, i) => { const b = t.findIndex((x, k) => x > T[k]); if (b < 0) t.forEach((x, k) => x === T[k] && ok.add(k)); f(0, b >= 0 ? `[${t.join(', ')}]: ${t[b]} is more than ${T[b]}. Using it would spoil that position for good. <b>Never use it.</b>` : `[${t.join(', ')}]: never too big, so it is safe to merge. It matches position${t.filter((x, k) => x === T[k]).length > 1 ? 's' : ''} ${t.map((x, k) => x === T[k] ? k + 1 : 0).filter(Boolean).join(' and ')}.`, ...v(i + 1)); }); f(0, 'All three positions are covered by safe triplets: <b>possible</b>.', ...v(3)); return ok.size === 3; } });

def('greedy-fails', { title: 'Greedy vs DP: making 6 from coins 1, 3, 4', key: { b: 'greedy choice', g: 'best choice' }, want: '3,2',
  run(f) { const g = []; let r = 6; f(0, 'Greedy rule: always take the biggest coin that fits. It sounds sensible.', L('greedy', g), X({ left: r })); for (const c of [4, 3, 1]) while (r >= c) { g.push(c); r -= c; f(0, `The biggest coin that fits is ${c}. ${r} left.${c === 4 ? ' There is no going back.' : ''}`, L('greedy', g, { c: () => 'b' }), X({ left: r })); } f(0, `Greedy used <b>${g.length}</b> coins.`, L('greedy', g, { c: () => 'b' })); f(0, 'DP also considers <b>not</b> taking the 4: 3 + 3 is only <b>2</b> coins.', L('greedy', g, { c: () => 'b' }), L('best (DP)', [3, 3], { c: () => 'g' })); f(0, 'One counter-example is enough to reject a greedy rule. If a choice now can block a better choice later, use DP.', L('greedy', g, { c: () => 'b' }), L('best (DP)', [3, 3], { c: () => 'g' })); return g.length + ',2'; } });
})();
