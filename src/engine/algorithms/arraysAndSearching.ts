import { TraceBuilder } from '../emitter';
import { AlgorithmDefinition, Language } from '../types';

function makeCode(
  python: string[],
  cpp: string[],
  java: string[],
  rust: string[],
  javascript: string[]
): Record<Language, string[]> {
  return { python, cpp, java, rust, javascript };
}

export const ARRAYS_AND_SEARCHING_ALGORITHMS: AlgorithmDefinition[] = [
  // Category 1: Arrays — Two Pointer
  {
    id: 'two-pointer',
    name: 'Two Pointer (Pair Sum)',
    category: 'arrays',
    shortDesc: 'Converges left and right pointers on a sorted array to find a target sum in O(n).',
    intuition: 'Because the array is sorted, moving left increases the sum and moving right decreases it—eliminating an entire row/column per step.',
    visualKind: 'array',
    complexity: {
      best: 'O(1)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Replaces O(n²) nested loops with a single linear inward sweep.',
    },
    inputConfig: {
      type: 'arrayWithTarget',
      defaultDisplay: '4, 9, 13, 18, 22, 27, 31, 36, 42, 49, 55, 62, 71, 84 | 73',
      helperText: 'Format: "sorted numbers | target sum"',
    },
    code: makeCode(
      [
        'def two_sum_sorted(arr, target):',
        '  l, r = 0, len(arr) - 1',
        '  while l < r:',
        '    s = arr[l] + arr[r]',
        '    if s == target: return (l, r)',
        '    elif s < target: l += 1',
        '    else: r -= 1',
        '  return None',
      ],
      [
        'pair<int,int> twoSum(vector<int>& a, int target) {',
        '  int l = 0, r = a.size() - 1;',
        '  while (l < r) {',
        '    int s = a[l] + a[r];',
        '    if (s == target) return {l, r};',
        '    else if (s < target) l++;',
        '    else r--; }',
        '  return {-1, -1}; }',
      ],
      [
        'int[] twoSum(int[] a, int target) {',
        '  int l = 0, r = a.length - 1;',
        '  while (l < r) {',
        '    int s = a[l] + a[r];',
        '    if (s == target) return new int[]{l, r};',
        '    else if (s < target) l++;',
        '    else r--; }',
        '  return new int[]{-1, -1}; }',
      ],
      [
        'fn two_sum(a: &[i32], target: i32) -> Option<(usize, usize)> {',
        '  let (mut l, mut r) = (0, a.len() - 1);',
        '  while l < r {',
        '    let s = a[l] + a[r];',
        '    if s == target { return Some((l, r)); }',
        '    else if s < target { l += 1; }',
        '    else { r -= 1; } }',
        '  None }',
      ],
      [
        'function twoSum(a, target) {',
        '  let l = 0, r = a.length - 1;',
        '  while (l < r) {',
        '    const s = a[l] + a[r];',
        '    if (s === target) return [l, r];',
        '    else if (s < target) l++;',
        '    else r--; }',
        '  return null; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [4, 9, 13, 18, 22, 27, 31, 36, 42, 49, 55, 62, 71, 84])].sort((a, b) => a - b);
      const target = input.target ?? arr[Math.min(3, arr.length - 2)] + arr[Math.max(arr.length - 4, 1)];
      const tb = new TraceBuilder(240);
      let l = 0;
      let r = arr.length - 1;

      tb.init({
        line: 2,
        what: `Place pointers at ends: l = 0 (${arr[0]}), r = ${r} (${arr[r]}), target = ${target}`,
        why: 'Sorted order lets us steer the sum deterministically up or down.',
        next: `Evaluate sum ${arr[l]} + ${arr[r]} = ${arr[l] + arr[r]}.`,
        variables: { l, r, target, sum: arr[l] + arr[r] },
        state: { kind: 'array', values: [...arr], barMode: false, target, pointers: { l, r } },
      });

      while (l < r) {
        const s = arr[l] + arr[r];
        tb.compare({
          line: 4,
          what: `Check arr[${l}] (${arr[l]}) + arr[${r}] (${arr[r]}) = ${s} vs target ${target}`,
          why: s === target ? 'Exact match found!' : s < target ? 'Sum is too small, so we need a larger left value.' : 'Sum is too large, so we need a smaller right value.',
          next: s === target ? 'Return matching pair.' : s < target ? `Advance l to ${l + 1}.` : `Decrement r to ${r - 1}.`,
          variables: { l, r, sum: s, target },
          state: { kind: 'array', values: [...arr], barMode: false, target, comparing: [l, r], pointers: { l, r } },
        });
        if (s === target) {
          tb.complete({
            line: 5,
            what: `Found pair (${arr[l]}, ${arr[r]}) at indices (${l}, ${r})`,
            why: `${arr[l]} + ${arr[r]} = ${target}.`,
            next: 'Notice how each step eliminated all pairs involving the discarded endpoint.',
            variables: { l, r, sum: s, found: true },
            state: { kind: 'array', values: [...arr], barMode: false, target, sorted: [l, r], pointers: { l, r } },
          });
          return tb.build();
        } else if (s < target) {
          l++;
        } else {
          r--;
        }
      }

      tb.complete({
        line: 8,
        what: `Pointers crossed — no pair sums to ${target}`,
        why: 'All viable pairs were ruled out in linear time.',
        next: 'Try a different target with Custom Input.',
        variables: { l, r, target, found: false },
        state: { kind: 'array', values: [...arr], barMode: false, target },
      });
      return tb.build();
    },
  },

  // Category 1: Sliding Window
  {
    id: 'sliding-window',
    name: 'Sliding Window (Max Sum k=3)',
    category: 'arrays',
    shortDesc: 'Slides a fixed-size window across an array, updating the sum in O(1) per shift.',
    intuition: 'Instead of re-summing k elements every step, subtract the outgoing left element and add the incoming right element.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Eliminates redundant overlapping work across consecutive subarrays.',
    },
    inputConfig: { type: 'array', defaultDisplay: '12, 5, 29, 18, 34, 7, 25, 31, 14, 28, 9, 37, 22, 16' },
    code: makeCode(
      [
        'def max_window_sum(arr, k=3):',
        '  win = sum(arr[:k]); best = win',
        '  for r in range(k, len(arr)):',
        '    win += arr[r] - arr[r - k]',
        '    if win > best: best = win',
        '  return best',
      ],
      [
        'int maxWindow(vector<int>& a, int k) {',
        '  int win = accumulate(a.begin(), a.begin()+k, 0), best = win;',
        '  for (int r = k; r < a.size(); ++r) {',
        '    win += a[r] - a[r - k];',
        '    best = max(best, win); }',
        '  return best; }',
      ],
      [
        'int maxWindow(int[] a, int k) {',
        '  int win = sumFirst(a, k), best = win;',
        '  for (int r = k; r < a.length; r++) {',
        '    win += a[r] - a[r - k];',
        '    best = Math.max(best, win); }',
        '  return best; }',
      ],
      [
        'fn max_window(a: &[i32], k: usize) -> i32 {',
        '  let mut win: i32 = a[..k].iter().sum();',
        '  let mut best = win;',
        '  for r in k..a.len() {',
        '    win += a[r] - a[r - k];',
        '    best = best.max(win); } best }',
      ],
      [
        'function maxWindow(a, k = 3) {',
        '  let win = a.slice(0, k).reduce((u, v) => u + v, 0), best = win;',
        '  for (let r = k; r < a.length; r++) {',
        '    win += a[r] - a[r - k];',
        '    if (win > best) best = win; }',
        '  return best; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [12, 5, 29, 18, 34, 7, 25, 31, 14, 28, 9, 37, 22, 16])];
      const k = Math.min(3, arr.length);
      const tb = new TraceBuilder(240);
      let win = arr.slice(0, k).reduce((a, b) => a + b, 0);
      let best = win;
      let bestRange: [number, number] = [0, k - 1];

      tb.init({
        line: 2,
        what: `Compute initial window [0..${k - 1}] sum = ${win}`,
        why: 'This establishes our baseline window before sliding.',
        next: `Slide window right by adding arr[${k}] and removing arr[0].`,
        variables: { k, l: 0, r: k - 1, windowSum: win, best },
        state: { kind: 'array', values: [...arr], barMode: true, windowRange: [0, k - 1], pointers: { l: 0, r: k - 1 } },
      });

      for (let r = k; r < arr.length; r++) {
        const out = arr[r - k];
        const inc = arr[r];
        win = win + inc - out;
        const improved = win > best;
        if (improved) {
          best = win;
          bestRange = [r - k + 1, r];
        }
        tb.visit({
          line: improved ? 5 : 4,
          what: `Slide to [${r - k + 1}..${r}]: +${inc} − ${out} -> sum = ${win}${improved ? ' (NEW BEST!)' : ''}`,
          why: 'O(1) incremental update avoids summing the interior elements again.',
          next: r + 1 < arr.length ? `Slide to [${r - k + 2}..${r + 1}].` : 'Finish scan.',
          variables: { l: r - k + 1, r, incoming: inc, outgoing: out, windowSum: win, best },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            windowRange: [r - k + 1, r],
            active: [r],
            comparing: [r - k, r],
            pointers: { l: r - k + 1, r },
          },
        });
      }

      tb.complete({
        line: 6,
        what: `Best window sum is ${best} over [${bestRange[0]}..${bestRange[1]}]`,
        why: 'Every contiguous window of size k was evaluated in O(n) total time.',
        next: 'Try Prefix Sum next for arbitrary-range O(1) queries.',
        variables: { best, bestStart: bestRange[0], bestEnd: bestRange[1] },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: true,
          windowRange: bestRange,
          sorted: Array.from({ length: k }, (_, i) => bestRange[0] + i),
        },
      });
      return tb.build();
    },
  },

  // Category 1: Prefix Sum
  {
    id: 'prefix-sum',
    name: 'Prefix Sum',
    category: 'arrays',
    shortDesc: 'Precomputes cumulative sums so any subarray range sum [L..R] answers in O(1).',
    intuition: 'sum(L..R) is simply prefix[R + 1] − prefix[L], turning repeated linear scans into a single subtraction.',
    visualKind: 'array',
    complexity: {
      best: 'O(n) build / O(1) query',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      curveClass: 'O(n)',
      note: 'Foundation for 2D range sums, difference arrays, and subarray hash techniques.',
    },
    inputConfig: { type: 'array', defaultDisplay: '6, 14, 9, 21, 5, 18, 11, 24, 8, 15, 19, 12' },
    code: makeCode(
      [
        'def build_prefix(arr):',
        '  pref = [0] * (len(arr) + 1)',
        '  for i, x in enumerate(arr):',
        '    pref[i + 1] = pref[i] + x',
        '  # Range sum [l..r] = pref[r+1] - pref[l]',
        '  return pref',
      ],
      [
        'vector<int> buildPrefix(vector<int>& a) {',
        '  vector<int> pref(a.size() + 1, 0);',
        '  for (int i = 0; i < a.size(); ++i)',
        '    pref[i + 1] = pref[i] + a[i];',
        '  // sum(l..r) = pref[r+1] - pref[l]',
        '  return pref; }',
      ],
      [
        'int[] buildPrefix(int[] a) {',
        '  int[] pref = new int[a.length + 1];',
        '  for (int i = 0; i < a.length; i++)',
        '    pref[i + 1] = pref[i] + a[i];',
        '  // sum(l..r) = pref[r+1] - pref[l]',
        '  return pref; }',
      ],
      [
        'fn build_prefix(a: &[i32]) -> Vec<i32> {',
        '  let mut pref = vec![0; a.len() + 1];',
        '  for (i, &x) in a.iter().enumerate() {',
        '    pref[i + 1] = pref[i] + x; }',
        '  // sum(l..r) = pref[r+1] - pref[l]',
        '  pref }',
      ],
      [
        'function buildPrefix(a) {',
        '  const pref = Array(a.length + 1).fill(0);',
        '  for (let i = 0; i < a.length; i++)',
        '    pref[i + 1] = pref[i] + a[i];',
        '  // sum(l..r) = pref[r+1] - pref[l]',
        '  return pref; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [6, 14, 9, 21, 5, 18, 11, 24, 8, 15, 19, 12])];
      const pref = Array(arr.length + 1).fill(0);
      const tb = new TraceBuilder(200);

      tb.init({
        line: 2,
        what: 'Initialize prefix array with leading 0 sentinel',
        why: 'pref[0] = 0 avoids boundary conditionals when querying from index 0.',
        next: `Add arr[0] (${arr[0]}) into pref[1].`,
        variables: { i: 0, runningSum: 0 },
        state: { kind: 'array', values: [...arr], barMode: false, auxArray: { label: 'Prefix Sums', values: [...pref], activeIndex: 0 } },
      });

      for (let i = 0; i < arr.length; i++) {
        pref[i + 1] = pref[i] + arr[i];
        tb.write({
          line: 4,
          what: `pref[${i + 1}] = pref[${i}] (${pref[i]}) + arr[${i}] (${arr[i]}) = ${pref[i + 1]}`,
          why: 'Accumulates the running total up to index i.',
          next: i + 1 < arr.length ? `Process arr[${i + 1}].` : 'Demonstrate O(1) range sum query.',
          variables: { i, 'arr[i]': arr[i], 'pref[i+1]': pref[i + 1] },
          auxSize: pref.length,
          state: {
            kind: 'array',
            values: [...arr],
            barMode: false,
            active: [i],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            auxArray: { label: 'Prefix Sums', values: [...pref], activeIndex: i + 1 },
          },
        });
      }

      const ql = 1;
      const qr = Math.min(arr.length - 1, 4);
      const rangeAns = pref[qr + 1] - pref[ql];
      tb.complete({
        line: 5,
        what: `O(1) Query sum[${ql}..${qr}] = pref[${qr + 1}] (${pref[qr + 1]}) − pref[${ql}] (${pref[ql]}) = ${rangeAns}`,
        why: 'One subtraction yields the exact sum of the highlighted window.',
        next: 'Try Kadane’s Algorithm next for maximum subarray tracking.',
        variables: { queryL: ql, queryR: qr, rangeSum: rangeAns },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: false,
          windowRange: [ql, qr],
          auxArray: { label: 'Prefix Sums', values: [...pref], activeIndex: qr + 1 },
        },
      });
      return tb.build();
    },
  },

  // Category 1: Kadane's Algorithm
  {
    id: 'kadane',
    name: "Kadane's Algorithm",
    category: 'arrays',
    shortDesc: 'Finds the maximum-sum contiguous subarray in a single O(n) pass.',
    intuition: 'At each element, either extend the running subarray or restart fresh if the previous running sum became a drag (< 0).',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Optimal O(n) time, O(1) space dynamic programming over arrays.',
    },
    inputConfig: { type: 'array', defaultDisplay: '-14, 22, -7, 19, -28, 31, 12, -9, 15, -24, 18, 11, -6, 13' },
    code: makeCode(
      [
        'def kadane(arr):',
        '  cur = best = arr[0]',
        '  for i in range(1, len(arr)):',
        '    cur = max(arr[i], cur + arr[i])',
        '    best = max(best, cur)',
        '  return best',
      ],
      [
        'int kadane(vector<int>& a) {',
        '  int cur = a[0], best = a[0];',
        '  for (int i = 1; i < a.size(); ++i) {',
        '    cur = max(a[i], cur + a[i]);',
        '    best = max(best, cur); }',
        '  return best; }',
      ],
      [
        'int kadane(int[] a) {',
        '  int cur = a[0], best = a[0];',
        '  for (int i = 1; i < a.length; i++) {',
        '    cur = Math.max(a[i], cur + a[i]);',
        '    best = Math.max(best, cur); }',
        '  return best; }',
      ],
      [
        'fn kadane(a: &[i32]) -> i32 {',
        '  let (mut cur, mut best) = (a[0], a[0]);',
        '  for &x in &a[1..] {',
        '    cur = x.max(cur + x);',
        '    best = best.max(cur); }',
        '  best }',
      ],
      [
        'function kadane(a) {',
        '  let cur = a[0], best = a[0];',
        '  for (let i = 1; i < a.length; i++) {',
        '    cur = Math.max(a[i], cur + a[i]);',
        '    best = Math.max(best, cur); }',
        '  return best; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [-14, 22, -7, 19, -28, 31, 12, -9, 15, -24, 18, 11, -6, 13])];
      const tb = new TraceBuilder(240);
      let cur = arr[0];
      let best = arr[0];
      let start = 0;
      let bestStart = 0;
      let bestEnd = 0;

      tb.init({
        line: 2,
        what: `Initialize cur = best = arr[0] (${arr[0]})`,
        why: 'Start our active subarray at index 0.',
        next: `Inspect arr[1] = ${arr[1]}.`,
        variables: { i: 0, cur, best },
        state: { kind: 'array', values: [...arr], barMode: false, windowRange: [0, 0] },
      });

      for (let i = 1; i < arr.length; i++) {
        const restart = arr[i] > cur + arr[i];
        if (restart) {
          cur = arr[i];
          start = i;
        } else {
          cur = cur + arr[i];
        }
        const improved = cur > best;
        if (improved) {
          best = cur;
          bestStart = start;
          bestEnd = i;
        }
        tb.visit({
          line: improved ? 5 : 4,
          what: restart
            ? `Restart fresh at index ${i} (${arr[i]}) because prior sum dragged us down`
            : `Extend subarray to index ${i}: cur = ${cur}${improved ? ' (NEW BEST!)' : ''}`,
          why: restart ? 'A negative prefix only hurts any future subarray.' : 'Keeping the positive prefix boosts the total.',
          next: i + 1 < arr.length ? `Evaluate arr[${i + 1}].` : 'Scan complete.',
          variables: { i, 'arr[i]': arr[i], cur, best, decision: restart ? 'restart' : 'extend' },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: false,
            active: [i],
            windowRange: [start, i],
            pointers: { start, i },
          },
        });
      }

      tb.complete({
        line: 6,
        what: `Maximum subarray sum is ${best} over [${bestStart}..${bestEnd}]`,
        why: 'Single O(n) pass found the optimal contiguous sum.',
        next: 'Compare with Divide & Conquer Max Subarray (O(n log n)).',
        variables: { best, bestStart, bestEnd },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: false,
          windowRange: [bestStart, bestEnd],
          sorted: Array.from({ length: bestEnd - bestStart + 1 }, (_, k) => bestStart + k),
        },
      });
      return tb.build();
    },
  },

  // Category 1: Dutch National Flag
  {
    id: 'dutch-flag',
    name: 'Dutch National Flag (3-Way Partition)',
    category: 'arrays',
    shortDesc: 'Partitions 0s, 1s, and 2s in a single pass using low, mid, and high pointers.',
    intuition: 'Maintains four invariants: [0..low-1]=0s, [low..mid-1]=1s, [mid..high]=unknown, [high+1..end]=2s.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Dijkstra’s classic 3-way partition; powers duplicate-resistant QuickSort.',
    },
    inputConfig: { type: 'array', defaultDisplay: '2, 0, 1, 2, 1, 0, 2, 0, 1, 2, 1, 0, 1, 2' },
    code: makeCode(
      [
        'def dutch_flag(arr):',
        '  lo, mid, hi = 0, 0, len(arr) - 1',
        '  while mid <= hi:',
        '    if arr[mid] == 0: swap(lo, mid); lo += 1; mid += 1',
        '    elif arr[mid] == 1: mid += 1',
        '    else: swap(mid, hi); hi -= 1',
      ],
      [
        'void dutchFlag(vector<int>& a) {',
        '  int lo = 0, mid = 0, hi = a.size() - 1;',
        '  while (mid <= hi) {',
        '    if (a[mid] == 0) swap(a[lo++], a[mid++]);',
        '    else if (a[mid] == 1) mid++;',
        '    else swap(a[mid], a[hi--]); } }',
      ],
      [
        'void dutchFlag(int[] a) {',
        '  int lo = 0, mid = 0, hi = a.length - 1;',
        '  while (mid <= hi) {',
        '    if (a[mid] == 0) swap(a, lo++, mid++);',
        '    else if (a[mid] == 1) mid++;',
        '    else swap(a, mid, hi--); } }',
      ],
      [
        'fn dutch_flag(a: &mut [i32]) {',
        '  let (mut lo, mut mid, mut hi) = (0, 0, a.len() as isize - 1);',
        '  while mid <= hi {',
        '    if a[mid as usize] == 0 { a.swap(lo, mid as usize); lo += 1; mid += 1; }',
        '    else if a[mid as usize] == 1 { mid += 1; }',
        '    else { a.swap(mid as usize, hi as usize); hi -= 1; } } }',
      ],
      [
        'function dutchFlag(a) {',
        '  let lo = 0, mid = 0, hi = a.length - 1;',
        '  while (mid <= hi) {',
        '    if (a[mid] === 0) { swap(a, lo++, mid++); }',
        '    else if (a[mid] === 1) mid++;',
        '    else { swap(a, mid, hi--); } } }',
      ]
    ),
    run(input) {
      const arr = (input.array ?? [2, 0, 1, 2, 1, 0, 2, 0, 1, 2, 1, 0, 1, 2]).map((v) => Math.abs(v) % 3);
      const tb = new TraceBuilder(240);
      let lo = 0;
      let mid = 0;
      let hi = arr.length - 1;

      tb.init({
        line: 2,
        what: 'Initialize lo = 0, mid = 0, hi = n − 1',
        why: 'We shrink the unknown window [mid..hi] one element per step.',
        next: `Inspect arr[0] = ${arr[0]}.`,
        variables: { lo, mid, hi },
        state: { kind: 'array', values: [...arr], barMode: false, pointers: { lo, mid, hi } },
      });

      while (mid <= hi) {
        if (arr[mid] === 0) {
          [arr[lo], arr[mid]] = [arr[mid], arr[lo]];
          tb.swap({
            line: 4,
            what: `Found 0 at mid=${mid}: swap with lo=${lo} and advance both`,
            why: 'Expands the 0-region on the left.',
            next: `lo -> ${lo + 1}, mid -> ${mid + 1}.`,
            variables: { lo: lo + 1, mid: mid + 1, hi, val: 0 },
            state: { kind: 'array', values: [...arr], barMode: false, swapping: [lo, mid], pointers: { lo, mid, hi } },
          });
          lo++;
          mid++;
        } else if (arr[mid] === 1) {
          tb.visit({
            line: 5,
            what: `Found 1 at mid=${mid}: already in middle band`,
            why: 'No swap needed; simply advance mid.',
            next: `mid -> ${mid + 1}.`,
            variables: { lo, mid: mid + 1, hi, val: 1 },
            state: { kind: 'array', values: [...arr], barMode: false, active: [mid], pointers: { lo, mid, hi } },
          });
          mid++;
        } else {
          [arr[mid], arr[hi]] = [arr[hi], arr[mid]];
          tb.swap({
            line: 6,
            what: `Found 2 at mid=${mid}: swap with hi=${hi}, keep mid steady`,
            why: 'The value swapped in from hi has not been inspected yet!',
            next: `hi -> ${hi - 1}; re-examine arr[${mid}].`,
            variables: { lo, mid, hi: hi - 1, val: 2 },
            state: { kind: 'array', values: [...arr], barMode: false, swapping: [mid, hi], pointers: { lo, mid, hi } },
          });
          hi--;
        }
      }

      tb.complete({
        line: 3,
        what: '3-way partition complete — all 0s, 1s, and 2s grouped in one pass',
        why: 'Unknown region [mid..hi] became empty.',
        next: 'Notice why mid did not advance after swapping with hi.',
        variables: { lo, mid, hi, status: 'partitioned' },
        state: { kind: 'array', values: [...arr], barMode: false, sorted: arr.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // Category 1: Merge Intervals
  {
    id: 'merge-intervals',
    name: 'Merge Intervals',
    category: 'arrays',
    shortDesc: 'Sorts intervals by start time and fuses overlapping spans in a single linear sweep.',
    intuition: 'Once sorted by start, a new interval only needs to compare against the last merged interval’s end.',
    visualKind: 'intervals',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      curveClass: 'O(n log n)',
      note: 'Dominated by the initial sort; merging sweep itself is O(n).',
    },
    inputConfig: {
      type: 'intervals',
      minLen: 2,
      maxLen: 14,
      defaultDisplay: '1-4, 2-6, 5-8, 10-13, 11-15, 17-20, 18-22, 24-27, 25-29',
      helperText: 'Intervals as "start-end" or "[s,e]" (2 to 14 spans)',
    },
    code: makeCode(
      [
        'def merge_intervals(iv):',
        '  iv.sort(key=lambda x: x[0])',
        '  res = [iv[0]]',
        '  for s, e in iv[1:]:',
        '    if s <= res[-1][1]:',
        '      res[-1][1] = max(res[-1][1], e)',
        '    else: res.append([s, e])',
        '  return res',
      ],
      [
        'vector<Interval> merge(vector<Interval>& iv) {',
        '  sort(iv.begin(), iv.end());',
        '  vector<Interval> res = {iv[0]};',
        '  for (int i = 1; i < iv.size(); ++i) {',
        '    if (iv[i].s <= res.back().e)',
        '      res.back().e = max(res.back().e, iv[i].e);',
        '    else res.push_back(iv[i]); }',
        '  return res; }',
      ],
      [
        'List<int[]> merge(int[][] iv) {',
        '  Arrays.sort(iv, Comparator.comparingInt(a -> a[0]));',
        '  List<int[]> res = new ArrayList<>(); res.add(iv[0]);',
        '  for (int i = 1; i < iv.length; i++) {',
        '    if (iv[i][0] <= res.getLast()[1])',
        '      res.getLast()[1] = Math.max(res.getLast()[1], iv[i][1]);',
        '    else res.add(iv[i]); }',
        '  return res; }',
      ],
      [
        'fn merge(mut iv: Vec<[i32; 2]>) -> Vec<[i32; 2]> {',
        '  iv.sort_by_key(|x| x[0]);',
        '  let mut res = vec![iv[0]];',
        '  for cur in iv.into_iter().skip(1) {',
        '    if cur[0] <= res.last().unwrap()[1] {',
        '      res.last_mut().unwrap()[1] = res.last().unwrap()[1].max(cur[1]); }',
        '    else { res.push(cur); } }',
        '  res }',
      ],
      [
        'function mergeIntervals(iv) {',
        '  iv.sort((a, b) => a[0] - b[0]);',
        '  const res = [[...iv[0]]];',
        '  for (const [s, e] of iv.slice(1)) {',
        '    if (s <= res[res.length - 1][1])',
        '      res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);',
        '    else res.push([s, e]); }',
        '  return res; }',
      ]
    ),
    run(input) {
      const raw: [number, number][] = (
        input.intervals ?? [
          [1, 4],
          [2, 6],
          [5, 8],
          [10, 13],
          [11, 15],
          [17, 20],
          [18, 22],
          [24, 27],
          [25, 29],
        ]
      )
        .map(([s, e]) => (s <= e ? ([s, e] as [number, number]) : ([e, s] as [number, number])))
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const domainMax = Math.max(10, ...raw.map(([, e]) => e)) + 1;
      const tb = new TraceBuilder(160);
      const items = raw.map(([start, end], i) => ({
        id: `iv-${i}`,
        label: `[${start}, ${end}]`,
        start,
        end,
        state: 'idle' as const,
      }));
      const merged: { id: string; label: string; start: number; end: number; state: 'merged' }[] = [
        { id: 'm-0', label: `[${raw[0][0]}, ${raw[0][1]}]`, start: raw[0][0], end: raw[0][1], state: 'merged' },
      ];

      tb.init({
        line: 3,
        what: `Sort ${raw.length} intervals by start time and seed result with [${raw[0][0]}, ${raw[0][1]}]`,
        why: 'Sorting guarantees any overlapping interval appears immediately adjacent.',
        next: raw.length > 1 ? `Compare [${raw[1][0]}, ${raw[1][1]}] against last merged [${raw[0][0]}, ${raw[0][1]}].` : 'Done.',
        variables: { totalIntervals: raw.length, mergedCount: 1, lastEnd: raw[0][1] },
        state: {
          kind: 'intervals',
          items: items.map((x, i) => ({ ...x, state: i === 0 ? 'selected' : 'idle' })),
          merged: [...merged],
          domainMax,
        },
      });

      for (let i = 1; i < raw.length; i++) {
        const [s, e] = raw[i];
        const last = merged[merged.length - 1];
        const overlaps = s <= last.end;

        tb.compare({
          line: 5,
          what: `Check [${s}, ${e}]: start ${s} ${overlaps ? '<=' : '>'} last end ${last.end}`,
          why: overlaps ? 'Intervals overlap, so they fuse into one span.' : 'Disjoint gap detected; start a fresh interval.',
          next: overlaps ? `Extend last interval to [${last.start}, ${Math.max(last.end, e)}].` : `Append [${s}, ${e}] to result.`,
          variables: { current: `[${s},${e}]`, lastEnd: last.end, overlaps },
          state: {
            kind: 'intervals',
            items: items.map((x, idx) => ({ ...x, state: idx < i ? 'selected' : idx === i ? 'active' : 'idle' })),
            merged: [...merged],
            sweepTime: s,
            domainMax,
          },
        });

        if (overlaps) {
          last.end = Math.max(last.end, e);
          last.label = `[${last.start}, ${last.end}]`;
          tb.merge({
            line: 6,
            what: `Merged into ${last.label}`,
            why: 'Expanded right boundary to cover both intervals.',
            next: i + 1 < raw.length ? `Inspect ${items[i + 1].label}.` : 'All intervals processed.',
            variables: { mergedSpan: last.label, mergedCount: merged.length },
            state: {
              kind: 'intervals',
              items: items.map((x, idx) => ({ ...x, state: idx <= i ? 'selected' : 'idle' })),
              merged: [...merged],
              sweepTime: last.end,
              domainMax,
            },
          });
        } else {
          merged.push({ id: `m-${merged.length}`, label: `[${s}, ${e}]`, start: s, end: e, state: 'merged' });
          tb.write({
            line: 7,
            what: `Append non-overlapping interval [${s}, ${e}]`,
            why: 'No overlap with the previous merged span.',
            next: i + 1 < raw.length ? `Inspect ${items[i + 1].label}.` : 'Done.',
            variables: { mergedCount: merged.length, lastEnd: e },
            state: {
              kind: 'intervals',
              items: items.map((x, idx) => ({ ...x, state: idx <= i ? 'selected' : 'idle' })),
              merged: [...merged],
              sweepTime: e,
              domainMax,
            },
          });
        }
      }

      tb.complete({
        line: 8,
        what: `Reduced ${raw.length} intervals down to ${merged.length} disjoint spans`,
        why: 'Every overlapping pair was unified in a single pass.',
        next: 'See Activity Selection under Greedy for interval scheduling.',
        variables: { finalCount: merged.length, spans: merged.map((m) => m.label).join(', ') },
        state: {
          kind: 'intervals',
          items: items.map((x) => ({ ...x, state: 'selected' })),
          merged: [...merged],
          domainMax,
        },
      });
      return tb.build();
    },
  },

  // Category 3: Searching — Binary Search
  {
    id: 'binary-search',
    name: 'Binary Search',
    category: 'searching',
    shortDesc: 'Halves a sorted search space on every comparison to find targets in O(log n).',
    intuition: 'Checking the midpoint immediately discards half the remaining elements—searching 1,000,000 items takes at most 20 steps.',
    visualKind: 'array',
    complexity: {
      best: 'O(1)',
      average: 'O(log n)',
      worst: 'O(log n)',
      space: 'O(1)',
      curveClass: 'O(log n)',
      note: 'Requires monotonic / sorted order.',
    },
    inputConfig: {
      type: 'arrayWithTarget',
      defaultDisplay: '6, 12, 18, 25, 31, 38, 44, 52, 59, 67, 74, 81, 88, 96 | 67',
      helperText: 'Format: "sorted numbers | target"',
    },
    code: makeCode(
      [
        'def binary_search(arr, target):',
        '  lo, hi = 0, len(arr) - 1',
        '  while lo <= hi:',
        '    mid = (lo + hi) // 2',
        '    if arr[mid] == target: return mid',
        '    elif arr[mid] < target: lo = mid + 1',
        '    else: hi = mid - 1',
        '  return -1',
      ],
      [
        'int binarySearch(vector<int>& a, int target) {',
        '  int lo = 0, hi = a.size() - 1;',
        '  while (lo <= hi) {',
        '    int mid = lo + (hi - lo) / 2;',
        '    if (a[mid] == target) return mid;',
        '    else if (a[mid] < target) lo = mid + 1;',
        '    else hi = mid - 1; }',
        '  return -1; }',
      ],
      [
        'int binarySearch(int[] a, int target) {',
        '  int lo = 0, hi = a.length - 1;',
        '  while (lo <= hi) {',
        '    int mid = (lo + hi) >>> 1;',
        '    if (a[mid] == target) return mid;',
        '    else if (a[mid] < target) lo = mid + 1;',
        '    else hi = mid - 1; }',
        '  return -1; }',
      ],
      [
        'fn binary_search(a: &[i32], target: i32) -> isize {',
        '  let (mut lo, mut hi) = (0isize, a.len() as isize - 1);',
        '  while lo <= hi {',
        '    let mid = lo + (hi - lo) / 2;',
        '    if a[mid as usize] == target { return mid; }',
        '    else if a[mid as usize] < target { lo = mid + 1; }',
        '    else { hi = mid - 1; } }',
        '  -1 }',
      ],
      [
        'function binarySearch(a, target) {',
        '  let lo = 0, hi = a.length - 1;',
        '  while (lo <= hi) {',
        '    const mid = (lo + hi) >> 1;',
        '    if (a[mid] === target) return mid;',
        '    else if (a[mid] < target) lo = mid + 1;',
        '    else hi = mid - 1; }',
        '  return -1; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [6, 12, 18, 25, 31, 38, 44, 52, 59, 67, 74, 81, 88, 96])].sort((a, b) => a - b);
      const target = input.target ?? arr[Math.min(9, arr.length - 1)];
      const tb = new TraceBuilder(140);
      let lo = 0;
      let hi = arr.length - 1;

      tb.init({
        line: 2,
        what: `Search for target ${target} across sorted range [0..${hi}]`,
        why: 'Sortedness lets us discard half of the search window each step.',
        next: `Compute midpoint (${Math.floor((lo + hi) / 2)}).`,
        variables: { lo, hi, target },
        state: { kind: 'array', values: [...arr], barMode: false, target, partitionRange: [lo, hi], pointers: { lo, hi } },
      });

      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        tb.compare({
          line: 5,
          what: `Check midpoint arr[${mid}] = ${arr[mid]} against target ${target}`,
          why: arr[mid] === target ? 'Target located at mid!' : arr[mid] < target ? 'Target must be strictly right of mid.' : 'Target must be strictly left of mid.',
          next: arr[mid] === target ? `Return index ${mid}.` : arr[mid] < target ? `Discard left half -> lo = ${mid + 1}.` : `Discard right half -> hi = ${mid - 1}.`,
          variables: { lo, mid, hi, 'arr[mid]': arr[mid], target },
          stepComplexity: 'O(1) — halves search space',
          state: {
            kind: 'array',
            values: [...arr],
            barMode: false,
            target,
            comparing: [mid],
            partitionRange: [lo, hi],
            pointers: { lo, mid, hi },
          },
        });
        if (arr[mid] === target) {
          tb.complete({
            line: 5,
            what: `Found target ${target} at index ${mid}`,
            why: 'Binary Search zeroed in logarithmically.',
            next: 'Compare with Linear Search in Compare Mode.',
            variables: { index: mid, found: true },
            state: { kind: 'array', values: [...arr], barMode: false, target, sorted: [mid], pointers: { found: mid } },
          });
          return tb.build();
        } else if (arr[mid] < target) {
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }

      tb.complete({
        line: 8,
        what: `Target ${target} not found (lo > hi)`,
        why: 'Search window became empty.',
        next: 'Try a value present in the array.',
        variables: { index: -1, found: false },
        state: { kind: 'array', values: [...arr], barMode: false, target },
      });
      return tb.build();
    },
  },

  // Category 3: Linear Search
  {
    id: 'linear-search',
    name: 'Linear Search',
    category: 'searching',
    shortDesc: 'Inspects elements sequentially from index 0 until the target matches or the array ends.',
    intuition: 'Works on any unsorted data with zero preprocessing, at the cost of checking every element in the worst case.',
    visualKind: 'array',
    complexity: {
      best: 'O(1)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Optimal when input is unsorted and queried only once.',
    },
    inputConfig: { type: 'arrayWithTarget', defaultDisplay: '14, 29, 7, 42, 18, 63, 25, 51, 34, 78, 12, 67, 88, 95 | 67' },
    code: makeCode(
      [
        'def linear_search(arr, target):',
        '  for i, x in enumerate(arr):',
        '    if x == target:',
        '      return i',
        '  return -1',
      ],
      [
        'int linearSearch(vector<int>& a, int target) {',
        '  for (int i = 0; i < a.size(); ++i)',
        '    if (a[i] == target)',
        '      return i;',
        '  return -1; }',
      ],
      [
        'int linearSearch(int[] a, int target) {',
        '  for (int i = 0; i < a.length; i++)',
        '    if (a[i] == target)',
        '      return i;',
        '  return -1; }',
      ],
      [
        'fn linear_search(a: &[i32], target: i32) -> isize {',
        '  for (i, &x) in a.iter().enumerate() {',
        '    if x == target {',
        '      return i as isize; } }',
        '  -1 }',
      ],
      [
        'function linearSearch(a, target) {',
        '  for (let i = 0; i < a.length; i++)',
        '    if (a[i] === target)',
        '      return i;',
        '  return -1; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [14, 29, 7, 42, 18, 63, 25, 51, 34, 78, 12, 67, 88, 95])];
      const target = input.target ?? arr[Math.min(11, arr.length - 1)];
      const tb = new TraceBuilder(140);

      tb.init({
        line: 1,
        what: `Start Linear Search for ${target}`,
        why: 'Without assuming order, we inspect elements one by one.',
        next: 'Check index 0.',
        variables: { i: 0, target },
        state: { kind: 'array', values: [...arr], barMode: false, target },
      });

      for (let i = 0; i < arr.length; i++) {
        const hit = arr[i] === target;
        tb.compare({
          line: 3,
          what: `Check arr[${i}] = ${arr[i]} == ${target}`,
          why: hit ? 'Exact match found!' : 'Not a match; continue scanning right.',
          next: hit ? `Return index ${i}.` : `Advance i to ${i + 1}.`,
          variables: { i, 'arr[i]': arr[i], target },
          state: { kind: 'array', values: [...arr], barMode: false, target, comparing: [i], pointers: { i } },
        });
        if (hit) {
          tb.complete({
            line: 4,
            what: `Found ${target} at index ${i}`,
            why: `Took ${i + 1} comparisons.`,
            next: 'Compare with Binary Search to see the logarithmic speedup.',
            variables: { index: i, found: true },
            state: { kind: 'array', values: [...arr], barMode: false, target, sorted: [i] },
          });
          return tb.build();
        }
      }
      tb.complete({
        line: 5,
        what: `Target ${target} not found`,
        why: 'Scanned all elements.',
        next: 'Try searching for a value present in the array.',
        variables: { index: -1, found: false },
        state: { kind: 'array', values: [...arr], barMode: false, target },
      });
      return tb.build();
    },
  },

  // Category 3: Jump Search & Interpolation Search
  {
    id: 'jump-search',
    name: 'Jump Search',
    category: 'searching',
    shortDesc: 'Leaps ahead in √n blocks on a sorted array, then linearly scans the single matching block.',
    intuition: 'Balances coarse forward jumps with a short local scan—useful when backward pointer jumps are expensive.',
    visualKind: 'array',
    complexity: {
      best: 'O(1)',
      average: 'O(√n)',
      worst: 'O(√n)',
      space: 'O(1)',
      curveClass: 'O(sqrt(n))',
      note: 'Optimal block size is √n, yielding at most 2√n checks.',
    },
    inputConfig: { type: 'arrayWithTarget', defaultDisplay: '4, 9, 15, 21, 27, 33, 39, 45, 52, 58, 64, 71, 77, 84, 90, 97 | 71' },
    code: makeCode(
      [
        'def jump_search(arr, target):',
        '  step = int(len(arr) ** 0.5); prev = 0',
        '  while arr[min(step, len(arr)) - 1] < target:',
        '    prev = step; step += int(len(arr) ** 0.5)',
        '    if prev >= len(arr): return -1',
        '  for i in range(prev, min(step, len(arr))):',
        '    if arr[i] == target: return i',
        '  return -1',
      ],
      [
        'int jumpSearch(vector<int>& a, int target) {',
        '  int n = a.size(), jump = sqrt(n), prev = 0, step = jump;',
        '  while (a[min(step, n) - 1] < target) {',
        '    prev = step; step += jump;',
        '    if (prev >= n) return -1; }',
        '  for (int i = prev; i < min(step, n); ++i)',
        '    if (a[i] == target) return i;',
        '  return -1; }',
      ],
      [
        'int jumpSearch(int[] a, int target) {',
        '  int n = a.length, jump = (int)Math.sqrt(n), prev = 0, step = jump;',
        '  while (a[Math.min(step, n) - 1] < target) {',
        '    prev = step; step += jump;',
        '    if (prev >= n) return -1; }',
        '  for (int i = prev; i < Math.min(step, n); i++)',
        '    if (a[i] == target) return i;',
        '  return -1; }',
      ],
      [
        'fn jump_search(a: &[i32], target: i32) -> isize {',
        '  let (n, jump) = (a.len(), (a.len() as f64).sqrt() as usize);',
        '  let (mut prev, mut step) = (0, jump);',
        '  while a[step.min(n) - 1] < target {',
        '    prev = step; step += jump; if prev >= n { return -1; } }',
        '  for i in prev..step.min(n) {',
        '    if a[i] == target { return i as isize; } }',
        '  -1 }',
      ],
      [
        'function jumpSearch(a, target) {',
        '  const n = a.length, jump = Math.floor(Math.sqrt(n));',
        '  let prev = 0, step = jump;',
        '  while (a[Math.min(step, n) - 1] < target) {',
        '    prev = step; step += jump; if (prev >= n) return -1; }',
        '  for (let i = prev; i < Math.min(step, n); i++)',
        '    if (a[i] === target) return i;',
        '  return -1; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [4, 9, 15, 21, 27, 33, 39, 45, 52, 58, 64, 71, 77, 84, 90, 97])].sort((a, b) => a - b);
      const target = input.target ?? arr[Math.min(11, arr.length - 1)];
      const n = arr.length;
      const jump = Math.max(1, Math.floor(Math.sqrt(n)));
      const tb = new TraceBuilder(140);
      let prev = 0;
      let step = jump;

      tb.init({
        line: 2,
        what: `Set jump block size = √${n} = ${jump}, target = ${target}`,
        why: 'Each jump skips an entire block of elements at once.',
        next: `Probe block end index ${Math.min(step, n) - 1}.`,
        variables: { n, jump, prev, step, target },
        state: { kind: 'array', values: [...arr], barMode: false, target, windowRange: [0, Math.min(step, n) - 1] },
      });

      while (prev < n && arr[Math.min(step, n) - 1] < target) {
        const probe = Math.min(step, n) - 1;
        tb.compare({
          line: 3,
          what: `Block end arr[${probe}] (${arr[probe]}) < ${target} — jump ahead`,
          why: 'Since the array is sorted, target cannot lie inside [prev..probe].',
          next: `Jump to next block starting at ${step}.`,
          variables: { prev, probe, 'arr[probe]': arr[probe], target },
          state: { kind: 'array', values: [...arr], barMode: false, target, comparing: [probe], windowRange: [prev, probe], pointers: { probe } },
        });
        prev = step;
        step += jump;
      }

      const end = Math.min(step, n);
      for (let i = prev; i < end; i++) {
        tb.compare({
          line: 7,
          what: `Linear scan within block: arr[${i}] (${arr[i]}) == ${target}`,
          why: 'Target must lie inside this bracketed block if it exists.',
          next: arr[i] === target ? `Found at ${i}!` : `Check index ${i + 1}.`,
          variables: { i, 'arr[i]': arr[i], target },
          state: { kind: 'array', values: [...arr], barMode: false, target, comparing: [i], windowRange: [prev, end - 1], pointers: { i } },
        });
        if (arr[i] === target) {
          tb.complete({
            line: 7,
            what: `Found ${target} at index ${i}`,
            why: 'Jump phase narrowed to 1 block, linear scan located exact match.',
            next: 'Compare with Interpolation Search for uniform data.',
            variables: { index: i, found: true },
            state: { kind: 'array', values: [...arr], barMode: false, target, sorted: [i] },
          });
          return tb.build();
        }
      }

      tb.complete({
        line: 8,
        what: `Target ${target} not found`,
        why: 'Exhausted matching block.',
        next: 'Try another target.',
        variables: { index: -1, found: false },
        state: { kind: 'array', values: [...arr], barMode: false, target },
      });
      return tb.build();
    },
  },

  {
    id: 'interpolation-search',
    name: 'Interpolation Search',
    category: 'searching',
    shortDesc: 'Estimates probe position proportionally to target value—like opening a phonebook near "S".',
    intuition: 'Instead of always probing the exact middle, linearly interpolates where target should sit between arr[lo] and arr[hi].',
    visualKind: 'array',
    complexity: {
      best: 'O(1)',
      average: 'O(log log n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(log n)',
      note: 'Blazing O(log log n) on uniformly distributed sorted data.',
    },
    inputConfig: { type: 'arrayWithTarget', defaultDisplay: '8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 104, 112 | 88' },
    code: makeCode(
      [
        'def interpolation_search(arr, target):',
        '  lo, hi = 0, len(arr) - 1',
        '  while lo <= hi and arr[lo] <= target <= arr[hi]:',
        '    pos = lo + (target - arr[lo]) * (hi - lo) // (arr[hi] - arr[lo])',
        '    if arr[pos] == target: return pos',
        '    elif arr[pos] < target: lo = pos + 1',
        '    else: hi = pos - 1',
        '  return -1',
      ],
      [
        'int interpSearch(vector<int>& a, int t) {',
        '  int lo = 0, hi = a.size() - 1;',
        '  while (lo <= hi && t >= a[lo] && t <= a[hi]) {',
        '    int pos = lo + (t - a[lo]) * (hi - lo) / (a[hi] - a[lo]);',
        '    if (a[pos] == t) return pos;',
        '    else if (a[pos] < t) lo = pos + 1;',
        '    else hi = pos - 1; }',
        '  return -1; }',
      ],
      [
        'int interpSearch(int[] a, int t) {',
        '  int lo = 0, hi = a.length - 1;',
        '  while (lo <= hi && t >= a[lo] && t <= a[hi]) {',
        '    int pos = lo + (t - a[lo]) * (hi - lo) / (a[hi] - a[lo]);',
        '    if (a[pos] == t) return pos;',
        '    else if (a[pos] < t) lo = pos + 1;',
        '    else hi = pos - 1; }',
        '  return -1; }',
      ],
      [
        'fn interp_search(a: &[i32], t: i32) -> isize {',
        '  let (mut lo, mut hi) = (0usize, a.len() - 1);',
        '  while lo <= hi && t >= a[lo] && t <= a[hi] {',
        '    let pos = lo + ((t - a[lo]) as usize * (hi - lo)) / (a[hi] - a[lo]) as usize;',
        '    if a[pos] == t { return pos as isize; }',
        '    else if a[pos] < t { lo = pos + 1; }',
        '    else { hi = pos - 1; } }',
        '  -1 }',
      ],
      [
        'function interpSearch(a, t) {',
        '  let lo = 0, hi = a.length - 1;',
        '  while (lo <= hi && t >= a[lo] && t <= a[hi]) {',
        '    const pos = lo + Math.floor(((t - a[lo]) * (hi - lo)) / (a[hi] - a[lo]));',
        '    if (a[pos] === t) return pos;',
        '    else if (a[pos] < t) lo = pos + 1;',
        '    else hi = pos - 1; }',
        '  return -1; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 104, 112])].sort((a, b) => a - b);
      const target = input.target ?? arr[Math.min(10, arr.length - 1)];
      const tb = new TraceBuilder(140);
      let lo = 0;
      let hi = arr.length - 1;

      tb.init({
        line: 2,
        what: `Interpolation Search for ${target} in [${arr[lo]}..${arr[hi]}]`,
        why: 'We predict the target’s index proportionally rather than blindly halving.',
        next: 'Compute interpolated probe position.',
        variables: { lo, hi, target },
        state: { kind: 'array', values: [...arr], barMode: false, target, partitionRange: [lo, hi] },
      });

      while (lo <= hi && target >= arr[lo] && target <= arr[hi]) {
        const denom = arr[hi] - arr[lo];
        const pos = denom === 0 ? lo : lo + Math.floor(((target - arr[lo]) * (hi - lo)) / denom);
        tb.compare({
          line: 4,
          what: `Interpolated probe pos = ${pos} -> arr[${pos}] = ${arr[pos]}`,
          why: `Estimated fraction ${(denom ? (target - arr[lo]) / denom : 0).toFixed(2)} across [${lo}..${hi}].`,
          next: arr[pos] === target ? 'Direct hit!' : arr[pos] < target ? `Move lo to ${pos + 1}.` : `Move hi to ${pos - 1}.`,
          variables: { lo, hi, pos, 'arr[pos]': arr[pos], target },
          state: { kind: 'array', values: [...arr], barMode: false, target, comparing: [pos], partitionRange: [lo, hi], pointers: { lo, pos, hi } },
        });
        if (arr[pos] === target) {
          tb.complete({
            line: 5,
            what: `Found ${target} at index ${pos}`,
            why: 'Linear interpolation hit the target in minimal probes.',
            next: 'Try skewed non-uniform values to observe O(n) worst-case behavior.',
            variables: { index: pos, found: true },
            state: { kind: 'array', values: [...arr], barMode: false, target, sorted: [pos] },
          });
          return tb.build();
        }
        if (arr[pos] < target) lo = pos + 1;
        else hi = pos - 1;
      }

      tb.complete({
        line: 8,
        what: `Target ${target} not in array`,
        why: 'Value fell outside remaining bounds.',
        next: 'Try a value within range.',
        variables: { index: -1, found: false },
        state: { kind: 'array', values: [...arr], barMode: false, target },
      });
      return tb.build();
    },
  },
];
