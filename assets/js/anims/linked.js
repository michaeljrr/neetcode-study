/* Linked List */
(function () {
const { def, V: { A, L, M, X, N, LL } } = NCA;

def('ll-reverse', { title: 'Reversing a list: turn one arrow at a time', key: { a: 'cur', g: 'already reversed', w: 'nxt (saved)' }, want: '4,3,2,1',
  code: `
prev, cur = None, head
while cur:
    nxt = cur.next      @save
    cur.next = prev     @flip
    prev = cur          @move
    cur = nxt           @move
return prev             @end`,
  run(f) {
    const v = [1, 2, 3, 4], nx = [1, 2, 3, null]; let p = null, c = 0;
    const s = (n, ec) => LL(v, nx, { p: { prev: p, cur: c, nxt: n }, gap: 84, c: i => i === c ? 'a' : p !== null && i <= p ? 'g' : i === n ? 'w' : 0, ec });
    f(0, 'Each node points to the next one. To reverse, every arrow must point back.', s());
    while (c !== null) { const n = nx[c];
      f('save', n === null ? `Save cur.next: it is None, so node ${v[c]} is the last one.` : `Save the next node (${v[n]}) in <b>nxt</b>. Without this, the rest of the list would be lost after the next step.`, s(n));
      nx[c] = p; f('flip', p === null ? 'Turn the arrow: node 1 now points to None. It will be the new tail.' : `Turn the arrow: ${v[c]} now points <b>back</b> to ${v[p]}.`, s(n, { [c]: 'a' })); p = c; c = n;
      f('move', c === null ? 'Move both pointers on. cur is None, so we are done.' : `Move both pointers one step: prev = ${v[p]}, cur = ${v[c]}.`, s()); }
    f('end', 'prev is the <b>new head</b>. One pass, three variables.', s()); const o = []; for (let i = p; i !== null; i = nx[i]) o.push(v[i]); return o.join();
  } });

def('ll-dummy', { title: 'Why a dummy head removes the special case', key: { s: 'dummy node', b: 'being removed', a: 'prev', d: 'removed' }, want: '2,3',
  code: `
dummy = ListNode(0, head)       @d
prev = dummy                    @d
while prev.next:
    if prev.next.val == target:
        prev.next = prev.next.next @cut
    else:
        prev = prev.next        @mv
return dummy.next               @end`,
  run(f) {
    const v = ['D', 7, 2, 7, 3], nx = [1, 2, 3, 4, null], gone = {}; let p = 0; const s = b => LL(v, nx, { gap: 74, p: { prev: p }, c: i => i === b ? 'b' : gone[i] ? 'd' : i === p ? (i ? 'a' : 's') : i ? 0 : 's' });
    f('d', 'Remove every 7. The head itself is a 7, and a head has <b>no node before it</b>. So put a dummy node D in front: now every real node has one.', s());
    while (nx[p] !== null) { const n = nx[p]; if (v[n] === 7) { f('cut', `The next node is a 7. Make prev point past it.`, s(n)); nx[p] = nx[n]; nx[n] = null; gone[n] = 1; f('cut', n === 1 ? 'Skipped. Removing the head took <b>the same code</b> as removing any other node.' : 'Skipped.', s()); } else { p = n; f('mv', `The next node is ${v[n]}: keep it and move prev onto it.`, s()); } }
    f('end', 'Return <code>dummy.next</code>: the real head, whichever node that turned out to be.', s()); const o = []; for (let i = nx[0]; i !== null; i = nx[i]) o.push(v[i]); return o.join();
  } });

const ring = () => { const pos = { 0: [28, 90], 1: [92, 90], 2: [156, 90] }; const cx = 262, cy = 90, r = 64, k = 5; for (let i = 0; i < k; i++) { const t = Math.PI + i * 2 * Math.PI / k; pos[3 + i] = [cx + r * Math.cos(t) + 14, cy + r * Math.sin(t)]; } return pos; };
def('ll-cycle', { title: 'Fast and slow pointers meet inside a loop', key: { a: 'slow (1 step)', w: 'fast (2 steps)', g: 'they meet' }, want: 5,
  code: `
slow = fast = head
while fast and fast.next:
    slow = slow.next          @mv
    fast = fast.next.next     @mv
    if slow is fast:          @eq
        return True           @eq
return False`,
  run(f) {
    const v = [1, 2, 3, 4, 5, 6, 7, 8], nx = [1, 2, 3, 4, 5, 6, 7, 3], pos = ring(); let s = 0, q = 0; const d = () => LL(v, nx, { pos, w: 366, h: 184, p: { slow: s, fast: q }, c: i => i === s && i === q ? 'g' : i === s ? 'a' : i === q ? 'w' : 0 });
    f(0, 'Does this list loop? Send two runners: <b>slow</b> takes 1 step at a time, <b>fast</b> takes 2.', d());
    for (;;) { s = nx[s]; q = nx[nx[q]]; if (s === q) { f(['mv', 'eq'], `They stand on the same node (${v[s]}). That is only possible if there is a <b>loop</b>.`, d()); return s; }
      f('mv', s < 3 ? `slow is on ${v[s]}, fast is on ${v[q]}${q >= 3 ? ', already inside the loop' : ''}.` : `slow is on ${v[s]}, fast is on ${v[q]}. Inside the loop, fast gains one node per step, so it must catch slow.`, d()); }
  } });

def('ll-middle', { title: 'Finding the middle: when fast finishes, slow is halfway', key: { a: 'slow', w: 'fast', g: 'middle' }, want: 3,
  run(f) { const v = [1, 2, 3, 4, 5], nx = [1, 2, 3, 4, null]; let s = 0, q = 0; const d = e => LL(v, nx, { gap: 74, p: { slow: s, fast: q }, c: i => i === s ? (e ? 'g' : 'a') : i === q ? 'w' : 0 });
    f(0, 'Both start at the head. fast moves twice as quickly.', d()); while (nx[q] !== null && nx[nx[q]] !== null) { s = nx[s]; q = nx[nx[q]]; f(0, `slow has taken ${s} step${s > 1 ? 's' : ''}, fast has taken ${q}.`, d()); } f(0, `fast is at the end, so slow is at the <b>middle</b>: ${v[s]}. No need to know the length first.`, d(1)); return v[s]; } });

def('ll-gap', { title: 'A gap of n finds the n-th node from the end', key: { a: 'slow', w: 'fast', b: 'being removed', s: 'dummy' }, want: '1,2,3,5',
  code: `
for _ in range(n + 1):
    fast = fast.next         @lead
while fast:
    slow = slow.next         @both
    fast = fast.next         @both
slow.next = slow.next.next   @cut`,
  run(f) {
    const v = ['D', 1, 2, 3, 4, 5], nx = [1, 2, 3, 4, 5, null], n = 2; let s = 0, q = 0; const d = b => LL(v, nx, { gap: 64, p: { slow: s, fast: q }, c: i => i === b ? 'b' : i === s ? 'a' : i === q ? 'w' : i ? 0 : 's' });
    f(0, 'Remove the <b>2nd node from the end</b> in one pass. Both pointers start on the dummy.', d());
    for (let i = 0; i < n + 1; i++) { q = nx[q]; f('lead', `Move only fast: it is ${i + 1} ahead${i === n ? '. That is n + 1 = 3, the gap we want.' : '.'}`, d()); }
    while (q !== null) { s = nx[s]; q = nx[q]; f('both', q === null ? 'fast fell off the end. The gap never changed, so slow is <b>just before</b> the node to remove.' : 'Move both together. The gap stays 3.', d()); }
    const b = nx[s]; f('cut', `Node ${v[b]} is the 2nd from the end. Point slow past it.`, d(b)); nx[s] = nx[b]; nx[b] = null; f('cut', 'Removed.', d(b)); const o = []; for (let i = nx[0]; i !== null; i = nx[i]) o.push(v[i]); return o.join();
  } });

def('ll-copy', { title: 'Copying random pointers with an old → new map', key: { a: 'current original', g: 'copy', w: 'random pointer' }, want: 6,
  code: `
for node in list:
    copy[node] = Node(node.val)      @p1
for node in list:
    copy[node].next = copy[node.next]     @p2
    copy[node].random = copy[node.random] @p2`,
  run(f) {
    const v = ['A', 'B', 'C'], rnd = [2, 0, 1], made = [], links = []; const d = a => N([...v.map((x, i) => [x, 60 + i * 120, 50, x, i === a ? 'a' : 0]), ...made.map(i => [v[i] + "'", 60 + i * 120, 170, v[i] + "'", 'g'])], [[v[0], v[1], { dir: 1 }], [v[1], v[2], { dir: 1 }], ['A', 'C', { dir: 1, curve: -34, c: 'w' }], ['B', 'A', { dir: 1, curve: 20, c: 'w' }], ['C', 'B', { dir: 1, curve: 20, c: 'w' }], ...links], { w: 360, h: 216 }); const m = () => M('copy (old → new)', made.map(i => [v[i], v[i] + "'"])); let c = 0;
    f(0, 'Each node also has a <b>random</b> pointer (yellow). Problem: when copying A, its random target C has no copy yet.', d(), m());
    v.forEach((x, i) => { made.push(i); f('p1', `Pass 1: create an empty copy ${x}' and remember ${x} → ${x}' in the map.`, d(i), m()); });
    v.forEach((x, i) => { if (i < 2) { links.push([x + "'", v[i + 1] + "'", { dir: 1 }]); c++; } links.push([x + "'", v[rnd[i]] + "'", { dir: 1, c: 'w', curve: i === 0 ? 34 : -20 }]); c++; f('p2', `Pass 2: ${x}.random is ${v[rnd[i]]}. Look it up in the map: ${x}'.random = ${v[rnd[i]]}'.${i < 2 ? ' Same for next.' : ' Its next is None.'}`, d(i), m()); });
    f(0, 'Every copy existed before we connected them, so every lookup worked.', d(), m()); return c + 1;
  } });

def('ll-merge', { title: 'Merging two sorted lists', key: { a: 'the two heads', g: 'merged', d: 'used' }, want: '1,2,3,4,6,9',
  code: `
tail = dummy = ListNode()
while a and b:
    if a.val <= b.val: tail.next = a; a = a.next @a
    else: tail.next = b; b = b.next              @b
    tail = tail.next
tail.next = a or b                               @rest`,
  run(f) {
    const a = [1, 3, 6], b = [2, 4, 9], o = []; let i = 0, j = 0; const v = () => [A(a, { l: 'list a', i: false, c: k => k < i ? 'd' : k === i ? 'a' : 0, p: { a: i } }), A(b, { l: 'list b', i: false, c: k => k < j ? 'd' : k === j ? 'a' : 0, p: { b: j } }), L('merged', o, { c: () => 'g', post: '← tail' })];
    f(0, 'Both lists are sorted, so the smallest remaining value is always one of the <b>two heads</b>.', ...v());
    while (i < 3 && j < 3) { const t = a[i] <= b[j]; const m = t ? `${a[i]} ≤ ${b[j]}: attach ${a[i]} from a, and move a forward.` : `${b[j]} &lt; ${a[i]}: attach ${b[j]} from b, and move b forward.`; o.push(t ? a[i++] : b[j++]); f(t ? 'a' : 'b', m, ...v()); }
    o.push(...a.slice(i), ...b.slice(j)); i = j = 3; f('rest', 'List a is empty. The rest of b is already sorted, so attach it whole.', ...v()); return o.join();
  } });

def('ll-reorder', { title: 'Reorder List: middle, reverse, weave', key: { s: 'first half', w: 'second half', g: 'result' }, want: '1,6,2,5,3,4',
  run(f) {
    const v = [1, 2, 3, 4, 5, 6]; const c = i => i < 3 ? 's' : 'w', a = [1, 2, 3], b = [6, 5, 4], o = [];
    f(0, 'Goal: first, last, second, second-last… But a list cannot be walked backwards. Combine three moves you already know.', LL(v, [1, 2, 3, 4, 5, null], { gap: 62 }));
    f(0, '<b>1. Find the middle</b> with fast and slow, and cut there.', LL(v, [1, 2, null, 4, 5, null], { gap: 62, c })); f(0, '<b>2. Reverse</b> the second half. Now it starts with the last node.', LL(v, [1, 2, null, null, 3, 4], { gap: 62, c, p: { 'head 1': 0, 'head 2': 5 } }));
    f(0, '<b>3. Weave</b>: take one node from each half in turn.', L('first half', a, { c: () => 's' }), L('second half, reversed', b, { c: () => 'w' }), L('result', o)); while (a.length || b.length) { const p = []; if (a.length) p.push(a.shift()); if (b.length) p.push(b.shift()); o.push(...p); f(0, `Take ${p.join(', then ')}.`, L('first half', a, { c: () => 's' }), L('second half, reversed', b, { c: () => 'w' }), L('result', o, { c: () => 'g' })); } return o.join();
  } });

def('ll-add', { title: 'Adding two numbers digit by digit', key: { a: 'current digits', g: 'result' }, want: '7,0,8',
  code: `
while a or b or carry:
    total = a.val + b.val + carry       @sum
    carry, digit = divmod(total, 10)    @sum
    append digit; move a and b          @sum`,
  run(f) { const a = [2, 4, 3], b = [5, 6, 4], o = []; let c = 0; const v = i => [A(a, { l: '342, stored backwards', i: false, c: { [i]: 'a' } }), A(b, { l: '465, stored backwards', i: false, c: { [i]: 'a' } }), L('result', o, { c: () => 'g' })];
    f(0, 'The lists store the <b>ones digit first</b>. That is lucky: addition starts from the ones too.', ...v(-1), X({ carry: 0 })); for (let i = 0; i < 3; i++) { const t = a[i] + b[i] + c, was = c; c = t > 9 ? 1 : 0; o.push(t % 10); f('sum', `${a[i]} + ${b[i]} + carry ${was} = ${t}. Write <b>${t % 10}</b>, carry <b>${c}</b>.`, ...v(i), X({ carry: c }, c ? 'carry' : [])); } f(0, 'Read backwards: 807 = 342 + 465. (If a carry were left at the end, it would become one more node.)', ...v(-1), X({ carry: c })); return o.join(); } });

def('find-dup-cycle', { title: 'Find the Duplicate: the array is secretly a linked list', key: { a: 'slow', w: 'fast', g: 'meeting point' }, want: 2,
  code: `
while True:                       # phase 1
    slow = nums[slow]             @p1
    fast = nums[nums[fast]]       @p1
    if slow == fast: break        @m1
slow = 0                          # phase 2
while slow != fast:
    slow = nums[slow]             @p2
    fast = nums[fast]             @p2
return slow                       @end`,
  run(f) {
    const a = [1, 3, 4, 2, 2], pos = { 0: [30, 80], 1: [100, 80], 3: [170, 80], 2: [240, 80], 4: [330, 80] }; let s = 0, q = 0;
    const g = () => N([0, 1, 2, 3, 4].map(i => [i, ...pos[i], i, s === q && s ? 'g' : i === s ? 'a' : i === q ? 'w' : 0, [i === s && 'slow', i === q && 'fast'].filter(Boolean).join(', ')]), a.map((b, i) => [i, b, { dir: 1, curve: i === 2 ? -26 : i === 4 ? -26 : 0 }]), { w: 362, h: 130, l: 'index i → index nums[i]' }), v = () => [A(a, { l: 'nums' }), g()];
    f(0, 'Treat each index as a node that points to index nums[i]. The value 2 appears twice, so <b>two arrows point at node 2</b>. That makes node 2 the entrance of a loop.', ...v());
    do { s = a[s]; q = a[a[q]]; f(['p1', ...(s === q ? ['m1'] : [])], s === q ? `Phase 1: they meet at node ${s}, somewhere inside the loop.` : `Phase 1: slow moves 1 to node ${s}, fast moves 2 to node ${q}.`, ...v()); } while (s !== q);
    s = 0; f(0, 'Phase 2: put slow back at the start. From now on <b>both</b> move 1 step. The maths guarantees they meet at the entrance.', ...v());
    while (s !== q) { s = a[s]; q = a[q]; f('p2', `slow → ${s}, fast → ${q}.`, ...v()); } f('end', `They meet at the loop entrance: <b>${s}</b> is the duplicate. No extra memory used.`, ...v()); return s;
  } });

def('lru', { title: 'LRU Cache: hash map + doubly linked list', key: { a: 'just used', b: 'evicted' }, want: '-1,3',
  run(f) {
    const cap = 2, o = [], m = {}, out = []; const v = (hot, dead) => [N([['H', 26, 40, 'old'], ...o.map((k, i) => [k, 110 + 84 * i, 40, k + '=' + m[k], k === dead ? 'b' : k === hot ? 'a' : 0]), ['T', 110 + 84 * Math.max(o.length, 1), 40, 'new']], ['H', ...o, 'T'].slice(1).map((k, i) => [['H', ...o, 'T'][i], k, {}]), { w: 390, h: 74, l: 'linked list: least recently used → most recently used' }), M('hash map (key → its node)', o.slice().sort().map(k => [k, 'node ' + k]), { c: { [hot]: 'a', [dead]: 'b' } })];
    const get = k => { if (!o.includes(k)) { out.push(-1); f(0, `get(${k}): not in the map. Return −1.`, ...v()); return; } f(0, `get(${k}): the <b>map</b> jumps straight to the node. O(1).`, ...v(k)); o.splice(o.indexOf(k), 1); o.push(k); out.push(m[k]); f(0, `It was just used, so unlink it and move it to the "new" end. The list keeps the order, O(1).`, ...v(k)); };
    const put = (k, x) => { m[k] = x; o.push(k); if (o.length > cap) { f(0, `put(${k}, ${x}): add it at the "new" end. Now there are 3 items, over the capacity of 2.`, ...v(k, o[0])); const d = o.shift(); f(0, `Evict the node at the "old" end: key ${d} was unused the longest. Remove it from the map too.`, ...v(k)); } else f(0, `put(${k}, ${x}): add it at the "new" end and in the map.`, ...v(k)); };
    f(0, 'Capacity 2. We need fast lookup <b>and</b> a usage order. A map alone has no order; a list alone has slow lookup. Use both.', ...v());
    put(1, 1); put(2, 2); get(1); put(3, 3); out.length = 0; get(2); get(3); return out.join();
  } });

def('merge-k', { title: 'Merging k lists with a heap of heads', key: { a: 'smallest head', g: 'output', d: 'used' }, want: '1,1,2,3,4,4,5,6',
  code: `
heap = the first node of every list   @init
while heap:
    val, i, node = heappop(heap)      @pop
    append node to the result         @pop
    if node.next: heappush(node.next) @push`,
  run(f) {
    const ls = [[1, 4, 5], [1, 3, 4], [2, 6]], p = [0, 0, 0], out = []; const heads = () => p.map((x, i) => [ls[i][x], i]).filter(x => x[0] !== undefined).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const v = (i = -1) => [...ls.map((l, k) => A(l, { l: 'list ' + k, i: false, c: j => j < p[k] ? 'd' : k === i && j === p[k] ? 'a' : 0, p: p[k] < l.length ? { head: p[k] } : {} })), L('heap (value from list)', heads().map(([x, k]) => `${x} from ${k}`), { c: i >= 0 ? { 0: 'a' } : {} }), L('output', out, { c: () => 'g' })];
    f('init', 'The next smallest value must be one of the <b>k heads</b>. A min-heap holds just those k values.', ...v());
    while (heads().length) { const [x, i] = heads()[0]; f('pop', `The smallest head is <b>${x}</b>, from list ${i}.`, ...v(i)); out.push(x); p[i]++; f('push', ls[i][p[i]] !== undefined ? `Output it, and push the next value of list ${i} (${ls[i][p[i]]}).` : `Output it. List ${i} is finished, so nothing to push.`, ...v()); }
    return out.join();
  } });

def('reverse-k', { title: 'Reverse nodes in groups of k', key: { a: 'current group', g: 'finished', d: 'too short: left alone' }, want: '3,2,1,6,5,4,7',
  run(f) {
    const v = [1, 2, 3, 4, 5, 6, 7], nx = [1, 2, 3, 4, 5, 6, null], g = (a, b, c0) => LL(v, nx, { gap: 52, y: 56, c: i => i >= a && i <= b ? c0 : i < a ? 'g' : 0 });
    f(0, 'k = 3. Handle the list one group at a time.', LL(v, nx, { gap: 52, y: 56 }));
    f(0, 'First <b>count ahead</b>: are there 3 nodes? Yes: 1, 2, 3.', g(0, 2, 'a')); nx[2] = 1; nx[1] = 0; nx[0] = 3; f(0, 'Reverse inside the group with the usual three-pointer method. Node 1 was first and is now last, so it links to what follows.', g(0, 2, 'a'));
    f(0, 'Next group: 4, 5, 6. Three nodes, so continue.', g(3, 5, 'a')); nx[5] = 4; nx[4] = 3; nx[3] = 6; nx[0] = 5; f(0, 'Reverse it, and <b>connect the previous group\'s tail</b> (1) to the new front (6).', g(3, 5, 'a'));
    f(0, 'Only 7 is left: fewer than 3, so leave it as it is.', g(6, 6, 'd')); const o = []; for (let i = 2; i !== null; i = nx[i]) o.push(v[i]); return o.join();
  } });
})();
