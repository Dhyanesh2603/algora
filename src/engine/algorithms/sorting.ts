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

const DEFAULT_ARR = [58, 24, 76, 15, 63, 39, 82, 29, 47, 91, 18, 70, 34, 52];

export const SORTING_AND_RANDOMIZED_ALGORITHMS: AlgorithmDefinition[] = [
  // 1. Quick Sort (flagship default algorithm!)
  {
    id: 'quick-sort',
    name: 'Quick Sort',
    category: 'sorting',
    shortDesc: 'Partitions around a pivot so smaller elements sit left and larger sit right.',
    intuition: 'Every partition places one pivot in its permanent sorted slot, shrinking the problem recursively.',
    visualKind: 'array',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      space: 'O(log n)',
      curveClass: 'O(n log n)',
      note: 'In-place divide-and-conquer; degrades only on repeated worst-case pivots.',
    },
    inputConfig: {
      type: 'array',
      placeholder: '58, 24, 76, 15, 63, 39, 82, 29, 47, 91, 18, 70',
      defaultDisplay: DEFAULT_ARR.join(', '),
      helperText: 'Comma-separated integers (3 to 32 values).',
    },
    code: makeCode(
      [
        'def quick_sort(arr, lo, hi):',
        '  if lo >= hi: return',
        '  pivot, i = arr[hi], lo',
        '  for j in range(lo, hi):',
        '    if arr[j] <= pivot:',
        '      arr[i], arr[j] = arr[j], arr[i]; i += 1',
        '  arr[i], arr[hi] = arr[hi], arr[i]',
        '  quick_sort(arr, lo, i - 1)',
        '  quick_sort(arr, i + 1, hi)',
      ],
      [
        'void quickSort(vector<int>& a, int lo, int hi) {',
        '  if (lo >= hi) return;',
        '  int pivot = a[hi], i = lo;',
        '  for (int j = lo; j < hi; ++j) {',
        '    if (a[j] <= pivot) {',
        '      swap(a[i++], a[j]); }',
        '  swap(a[i], a[hi]);',
        '  quickSort(a, lo, i - 1);',
        '  quickSort(a, i + 1, hi); }',
      ],
      [
        'void quickSort(int[] a, int lo, int hi) {',
        '  if (lo >= hi) return;',
        '  int pivot = a[hi], i = lo;',
        '  for (int j = lo; j < hi; j++) {',
        '    if (a[j] <= pivot) {',
        '      swap(a, i++, j); }',
        '  swap(a, i, hi);',
        '  quickSort(a, lo, i - 1);',
        '  quickSort(a, i + 1, hi); }',
      ],
      [
        'fn quick_sort(a: &mut [i32], lo: isize, hi: isize) {',
        '  if lo >= hi { return; }',
        '  let (pivot, mut i) = (a[hi as usize], lo);',
        '  for j in lo..hi {',
        '    if a[j as usize] <= pivot {',
        '      a.swap(i as usize, j as usize); i += 1; }',
        '  a.swap(i as usize, hi as usize);',
        '  quick_sort(a, lo, i - 1);',
        '  quick_sort(a, i + 1, hi); }',
      ],
      [
        'function quickSort(a, lo, hi) {',
        '  if (lo >= hi) return;',
        '  let pivot = a[hi], i = lo;',
        '  for (let j = lo; j < hi; j++) {',
        '    if (a[j] <= pivot) {',
        '      [a[i], a[j]] = [a[j], a[i]]; i++; }',
        '  [a[i], a[hi]] = [a[hi], a[i]];',
        '  quickSort(a, lo, i - 1);',
        '  quickSort(a, i + 1, hi); }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const tb = new TraceBuilder(480);
      const sortedSet = new Set<number>();
      const frames: { id: string; label: string; args: string; active: boolean }[] = [];

      tb.init({
        line: 1,
        what: `Initialize Quick Sort on ${arr.length} elements`,
        why: 'Quick Sort recursively partitions the array around a chosen pivot.',
        next: `Select pivot ${arr[arr.length - 1]} at index ${arr.length - 1}.`,
        variables: { n: arr.length, lo: 0, hi: arr.length - 1 },
        memory: arr.length,
        state: { kind: 'array', values: [...arr], barMode: true, sorted: [] },
      });

      const qs = (lo: number, hi: number, depth: number) => {
        if (lo > hi) return;
        if (lo === hi) {
          sortedSet.add(lo);
          tb.mark({
            line: 2,
            what: `Base case reached at index ${lo} (value ${arr[lo]})`,
            why: 'A single-element subarray is trivially sorted.',
            next: 'Return to parent partition call.',
            variables: { lo, hi, value: arr[lo] },
            depth,
            callStack: frames,
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              sorted: [...sortedSet],
              active: [lo],
            },
          });
          return;
        }

        const frameId = `qs-${lo}-${hi}`;
        frames.forEach((f) => (f.active = false));
        frames.push({ id: frameId, label: 'quickSort', args: `lo=${lo}, hi=${hi}`, active: true });

        const pivotVal = arr[hi];
        let i = lo;
        tb.recurse({
          line: 3,
          what: `Choose pivot ${pivotVal} at index ${hi} for range [${lo}..${hi}]`,
          why: 'Lomuto partitioning scans left-to-right and keeps values <= pivot before boundary i.',
          next: `Compare arr[${lo}] = ${arr[lo]} against pivot ${pivotVal}.`,
          variables: { lo, hi, pivot: pivotVal, i, j: lo },
          depth: frames.length,
          callStack: frames,
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            pivot: hi,
            partitionRange: [lo, hi],
            sorted: [...sortedSet],
            pointers: { i, pivot: hi },
          },
        });

        for (let j = lo; j < hi; j++) {
          tb.compare({
            line: 5,
            what: `Compare arr[${j}] (${arr[j]}) <= pivot (${pivotVal})`,
            why: 'Determine whether this element belongs in the left (smaller) partition.',
            next:
              arr[j] <= pivotVal
                ? i === j
                  ? `arr[${j}] is already at boundary i = ${i}; advance i.`
                  : `Swap index ${i} and ${j}, then advance i.`
                : `Leave ${arr[j]} on the right and advance j.`,
            variables: { lo, hi, pivot: pivotVal, i, j, 'arr[j]': arr[j] },
            depth: frames.length,
            callStack: frames,
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              comparing: [j, hi],
              pivot: hi,
              partitionRange: [lo, hi],
              sorted: [...sortedSet],
              pointers: { i, j, pivot: hi },
            },
          });

          if (arr[j] <= pivotVal) {
            if (i !== j) {
              [arr[i], arr[j]] = [arr[j], arr[i]];
              tb.swap({
                line: 6,
                what: `Swap arr[${i}] (${arr[i]}) with arr[${j}] (${arr[j]})`,
                why: `${arr[i]} <= ${pivotVal}, so we move it inside the <= pivot region and increment i.`,
                next: `Advance partition boundary i to ${i + 1}.`,
                variables: { lo, hi, pivot: pivotVal, i: i + 1, j },
                depth: frames.length,
                callStack: frames,
                state: {
                  kind: 'array',
                  values: [...arr],
                  barMode: true,
                  swapping: [i, j],
                  pivot: hi,
                  partitionRange: [lo, hi],
                  sorted: [...sortedSet],
                  pointers: { i, j, pivot: hi },
                },
              });
            }
            i++;
          }
        }

        if (i !== hi) {
          [arr[i], arr[hi]] = [arr[hi], arr[i]];
        }
        sortedSet.add(i);
        tb.swap({
          line: 7,
          what: `Place pivot ${pivotVal} into its final sorted index ${i}`,
          why: 'Every element before i is <= pivot and every element after i is > pivot.',
          next: `Recurse on left subarray [${lo}..${i - 1}] and right [${i + 1}..${hi}].`,
          variables: { lo, hi, pivotIndex: i, pivot: pivotVal },
          depth: frames.length,
          callStack: frames,
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            swapping: i !== hi ? [i, hi] : null,
            sorted: [...sortedSet],
            partitionRange: [lo, hi],
            pointers: { pivot: i },
          },
        });

        qs(lo, i - 1, depth + 1);
        qs(i + 1, hi, depth + 1);

        frames.pop();
        if (frames.length > 0) frames[frames.length - 1].active = true;
      };

      qs(0, arr.length - 1, 1);

      tb.complete({
        line: 9,
        what: 'Quick Sort complete — entire array is sorted',
        why: 'Every pivot and single-element subarray has settled into its final position.',
        next: 'Try Reverse Sorted input to see worst-case O(n²) partitioning behavior.',
        variables: { n: arr.length, status: 'sorted' },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: true,
          sorted: arr.map((_, idx) => idx),
        },
      });
      return tb.build();
    },
  },

  // 2. Merge Sort
  {
    id: 'merge-sort',
    name: 'Merge Sort',
    category: 'sorting',
    shortDesc: 'Divides the array in half recursively, then merges sorted halves in linear time.',
    intuition: 'Splitting is effortless; the real work happens while zipping two already-sorted runs together.',
    visualKind: 'array',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      curveClass: 'O(n log n)',
      note: 'Guaranteed O(n log n) across all inputs; stable sorting using an auxiliary buffer.',
    },
    inputConfig: {
      type: 'array',
      placeholder: '58, 24, 76, 15, 63, 39, 82',
      defaultDisplay: DEFAULT_ARR.join(', '),
    },
    code: makeCode(
      [
        'def merge_sort(arr, l, r):',
        '  if l >= r: return',
        '  mid = (l + r) // 2',
        '  merge_sort(arr, l, mid)',
        '  merge_sort(arr, mid + 1, r)',
        '  # merge sorted halves [l..mid] and [mid+1..r]',
        '  while i <= mid and j <= r:',
        '    buf.append(arr[i] if arr[i] <= arr[j] else arr[j])',
        '  arr[l:r+1] = buf',
      ],
      [
        'void mergeSort(vector<int>& a, int l, int r) {',
        '  if (l >= r) return;',
        '  int mid = l + (r - l) / 2;',
        '  mergeSort(a, l, mid);',
        '  mergeSort(a, mid + 1, r);',
        '  vector<int> buf;',
        '  while (i <= mid && j <= r)',
        '    buf.push_back(a[i] <= a[j] ? a[i++] : a[j++]);',
        '  copy(buf.begin(), buf.end(), a.begin() + l); }',
      ],
      [
        'void mergeSort(int[] a, int l, int r) {',
        '  if (l >= r) return;',
        '  int mid = (l + r) >>> 1;',
        '  mergeSort(a, l, mid);',
        '  mergeSort(a, mid + 1, r);',
        '  int[] buf = new int[r - l + 1];',
        '  while (i <= mid && j <= r)',
        '    buf[k++] = a[i] <= a[j] ? a[i++] : a[j++];',
        '  System.arraycopy(buf, 0, a, l, buf.length); }',
      ],
      [
        'fn merge_sort(a: &mut [i32], l: usize, r: usize) {',
        '  if l >= r { return; }',
        '  let mid = l + (r - l) / 2;',
        '  merge_sort(a, l, mid);',
        '  merge_sort(a, mid + 1, r);',
        '  let mut buf = Vec::with_capacity(r - l + 1);',
        '  while i <= mid && j <= r {',
        '    buf.push(if a[i] <= a[j] { a[i] } else { a[j] }); }',
        '  a[l..=r].copy_from_slice(&buf); }',
      ],
      [
        'function mergeSort(a, l, r) {',
        '  if (l >= r) return;',
        '  const mid = (l + r) >> 1;',
        '  mergeSort(a, l, mid);',
        '  mergeSort(a, mid + 1, r);',
        '  const buf = [];',
        '  while (i <= mid && j <= r)',
        '    buf.push(a[i] <= a[j] ? a[i++] : a[j++]);',
        '  for (let k = 0; k < buf.length; k++) a[l + k] = buf[k]; }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const tb = new TraceBuilder(480);
      const frames: { id: string; label: string; args: string; active: boolean }[] = [];

      tb.init({
        line: 1,
        what: `Begin Merge Sort on ${arr.length} items`,
        why: 'We recursively halve the array until each subarray has size 1, then merge sorted pairs.',
        next: `Split [0..${arr.length - 1}] at midpoint ${Math.floor((arr.length - 1) / 2)}.`,
        variables: { n: arr.length, l: 0, r: arr.length - 1 },
        memory: arr.length,
        state: { kind: 'array', values: [...arr], barMode: true },
      });

      const ms = (l: number, r: number, depth: number) => {
        if (l >= r) return;
        const mid = Math.floor((l + r) / 2);
        frames.forEach((f) => (f.active = false));
        frames.push({ id: `ms-${l}-${r}`, label: 'mergeSort', args: `[${l}..${r}]`, active: true });

        tb.split({
          line: 3,
          what: `Split range [${l}..${r}] into [${l}..${mid}] and [${mid + 1}..${r}]`,
          why: 'Halving ensures recursion tree height stays O(log n).',
          next: `Recursively sort left half [${l}..${mid}].`,
          variables: { l, mid, r },
          depth: frames.length,
          callStack: frames,
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            partitionRange: [l, r],
            pointers: { l, mid, r },
          },
        });

        ms(l, mid, depth + 1);
        ms(mid + 1, r, depth + 1);

        const buf: number[] = [];
        let i = l;
        let j = mid + 1;
        while (i <= mid && j <= r) {
          tb.compare({
            line: 8,
            what: `Compare left arr[${i}] (${arr[i]}) with right arr[${j}] (${arr[j]})`,
            why: 'Pick the smaller front element from the two sorted halves to maintain ascending order.',
            next: `Append ${Math.min(arr[i], arr[j])} to the merge buffer.`,
            variables: { l, mid, r, i, j, bufferLen: buf.length },
            depth: frames.length,
            auxSize: buf.length + 1,
            memory: arr.length + buf.length + 1,
            callStack: frames,
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              comparing: [i, j],
              partitionRange: [l, r],
              pointers: { i, j },
              auxArray: { label: 'Merge Buffer', values: [...buf] },
            },
          });
          if (arr[i] <= arr[j]) {
            buf.push(arr[i++]);
          } else {
            buf.push(arr[j++]);
          }
        }
        while (i <= mid) buf.push(arr[i++]);
        while (j <= r) buf.push(arr[j++]);

        for (let k = 0; k < buf.length; k++) {
          arr[l + k] = buf[k];
        }

        const isFull = l === 0 && r === arr.length - 1;
        tb.merge({
          line: 9,
          what: `Write merged sorted run [${buf.join(', ')}] back into [${l}..${r}]`,
          why: 'Both halves are now combined in sorted order.',
          next: isFull ? 'All elements are merged and sorted.' : 'Return merged run to parent call.',
          variables: { l, r, mergedSize: buf.length },
          depth: frames.length,
          auxSize: buf.length,
          stepComplexity: `O(${buf.length})`,
          callStack: frames,
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            partitionRange: [l, r],
            sorted: isFull ? arr.map((_, idx) => idx) : Array.from({ length: buf.length }, (_, k) => l + k),
            auxArray: { label: 'Merged Run', values: [...buf] },
          },
        });

        frames.pop();
        if (frames.length > 0) frames[frames.length - 1].active = true;
      };

      ms(0, arr.length - 1, 1);

      tb.complete({
        line: 9,
        what: 'Merge Sort complete — array is fully sorted',
        why: 'Every recursive split has been merged in O(n log n) guaranteed time.',
        next: 'Compare Merge Sort against Quick Sort in Compare Mode to see stability vs in-place tradeoffs.',
        variables: { n: arr.length, status: 'sorted' },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: true,
          sorted: arr.map((_, idx) => idx),
        },
      });
      return tb.build();
    },
  },

  // 3. Bubble Sort
  {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    category: 'sorting',
    shortDesc: 'Repeatedly swaps adjacent out-of-order pairs until the largest values bubble to the end.',
    intuition: 'Each full pass locks the next largest unsorted element into its final rightmost position.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      curveClass: 'O(n^2)',
      note: 'With an early-exit flag, already-sorted arrays finish in a single linear pass.',
    },
    inputConfig: { type: 'array', defaultDisplay: DEFAULT_ARR.join(', ') },
    code: makeCode(
      [
        'def bubble_sort(arr):',
        '  for i in range(len(arr) - 1):',
        '    swapped = False',
        '    for j in range(len(arr) - 1 - i):',
        '      if arr[j] > arr[j + 1]:',
        '        arr[j], arr[j+1] = arr[j+1], arr[j]',
        '        swapped = True',
        '    if not swapped: break',
      ],
      [
        'void bubbleSort(vector<int>& a) {',
        '  for (int i = 0; i < a.size() - 1; ++i) {',
        '    bool swapped = false;',
        '    for (int j = 0; j < a.size() - 1 - i; ++j) {',
        '      if (a[j] > a[j + 1]) {',
        '        swap(a[j], a[j + 1]);',
        '        swapped = true; } }',
        '    if (!swapped) break; } }',
      ],
      [
        'void bubbleSort(int[] a) {',
        '  for (int i = 0; i < a.length - 1; i++) {',
        '    boolean swapped = false;',
        '    for (int j = 0; j < a.length - 1 - i; j++) {',
        '      if (a[j] > a[j + 1]) {',
        '        swap(a, j, j + 1);',
        '        swapped = true; } }',
        '    if (!swapped) break; } }',
      ],
      [
        'fn bubble_sort(a: &mut [i32]) {',
        '  for i in 0..a.len().saturating_sub(1) {',
        '    let mut swapped = false;',
        '    for j in 0..a.len() - 1 - i {',
        '      if a[j] > a[j + 1] {',
        '        a.swap(j, j + 1);',
        '        swapped = true; } }',
        '    if !swapped { break; } } }',
      ],
      [
        'function bubbleSort(a) {',
        '  for (let i = 0; i < a.length - 1; i++) {',
        '    let swapped = false;',
        '    for (let j = 0; j < a.length - 1 - i; j++) {',
        '      if (a[j] > a[j + 1]) {',
        '        [a[j], a[j + 1]] = [a[j + 1], a[j]];',
        '        swapped = true; } }',
        '    if (!swapped) break; } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const n = arr.length;
      const tb = new TraceBuilder(480);
      const sorted: number[] = [];

      tb.init({
        line: 1,
        what: `Start Bubble Sort on ${n} elements`,
        why: 'We compare adjacent pairs left-to-right so large values bubble up to the end.',
        next: 'Begin pass 0 at indices 0 and 1.',
        variables: { n, i: 0, j: 0, swapped: false },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: [] },
      });

      for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        for (let j = 0; j < n - 1 - i; j++) {
          tb.compare({
            line: 5,
            what: `Compare adjacent pair arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]})`,
            why: 'If the left value is greater, they are inverted and must be swapped.',
            next: arr[j] > arr[j + 1] ? `Swap ${arr[j]} and ${arr[j + 1]}.` : 'Already ordered; move to next pair.',
            variables: { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1], swapped },
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              comparing: [j, j + 1],
              sorted: [...sorted],
              pointers: { j },
            },
          });

          if (arr[j] > arr[j + 1]) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            swapped = true;
            tb.swap({
              line: 6,
              what: `Swap arr[${j}] and arr[${j + 1}] -> (${arr[j]}, ${arr[j + 1]})`,
              why: 'Moves the larger value one step closer to the sorted tail.',
              next: `Advance j to ${j + 1}.`,
              variables: { i, j, swapped: true },
              state: {
                kind: 'array',
                values: [...arr],
                barMode: true,
                swapping: [j, j + 1],
                sorted: [...sorted],
                pointers: { j },
              },
            });
          }
        }
        sorted.push(n - 1 - i);
        if (!swapped) {
          tb.mark({
            line: 8,
            what: `No swaps in pass ${i} — early exit triggered!`,
            why: 'Zero swaps proves no adjacent inversions remain anywhere in the array.',
            next: 'Mark all remaining elements sorted.',
            variables: { i, swapped: false },
            state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, idx) => idx) },
          });
          break;
        }
      }

      tb.complete({
        line: 8,
        what: 'Bubble Sort complete',
        why: 'Every element is now in ascending order.',
        next: 'Switch to Sorted input preset to witness O(n) best-case early exit.',
        variables: { n, status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, idx) => idx) },
      });
      return tb.build();
    },
  },

  // 4. Selection Sort
  {
    id: 'selection-sort',
    name: 'Selection Sort',
    category: 'sorting',
    shortDesc: 'Scans the unsorted suffix to find the minimum element and swaps it into position.',
    intuition: 'Always performs at most n−1 swaps, minimizing writes even though comparisons stay quadratic.',
    visualKind: 'array',
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      curveClass: 'O(n^2)',
      note: 'Deterministic O(n²) comparisons regardless of initial order, but minimal O(n) swaps.',
    },
    inputConfig: { type: 'array', defaultDisplay: DEFAULT_ARR.join(', ') },
    code: makeCode(
      [
        'def selection_sort(arr):',
        '  for i in range(len(arr) - 1):',
        '    min_idx = i',
        '    for j in range(i + 1, len(arr)):',
        '      if arr[j] < arr[min_idx]:',
        '        min_idx = j',
        '    arr[i], arr[min_idx] = arr[min_idx], arr[i]',
      ],
      [
        'void selectionSort(vector<int>& a) {',
        '  for (int i = 0; i < a.size() - 1; ++i) {',
        '    int minIdx = i;',
        '    for (int j = i + 1; j < a.size(); ++j)',
        '      if (a[j] < a[minIdx])',
        '        minIdx = j;',
        '    swap(a[i], a[minIdx]); } }',
      ],
      [
        'void selectionSort(int[] a) {',
        '  for (int i = 0; i < a.length - 1; i++) {',
        '    int minIdx = i;',
        '    for (int j = i + 1; j < a.length; j++)',
        '      if (a[j] < a[minIdx])',
        '        minIdx = j;',
        '    swap(a, i, minIdx); } }',
      ],
      [
        'fn selection_sort(a: &mut [i32]) {',
        '  for i in 0..a.len().saturating_sub(1) {',
        '    let mut min_idx = i;',
        '    for j in (i + 1)..a.len() {',
        '      if a[j] < a[min_idx] {',
        '        min_idx = j; } }',
        '    a.swap(i, min_idx); } }',
      ],
      [
        'function selectionSort(a) {',
        '  for (let i = 0; i < a.length - 1; i++) {',
        '    let minIdx = i;',
        '    for (let j = i + 1; j < a.length; j++) {',
        '      if (a[j] < a[minIdx])',
        '        minIdx = j; }',
        '    [a[i], a[minIdx]] = [a[minIdx], a[i]]; } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const n = arr.length;
      const tb = new TraceBuilder(480);
      const sorted: number[] = [];

      tb.init({
        line: 1,
        what: `Initialize Selection Sort on ${n} items`,
        why: 'We build the sorted prefix left-to-right by selecting the smallest remaining item each pass.',
        next: 'Scan from index 0 to locate the global minimum.',
        variables: { n, i: 0, minIdx: 0 },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: [] },
      });

      for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
          tb.compare({
            line: 5,
            what: `Compare candidate arr[${j}] (${arr[j]}) with current min arr[${minIdx}] (${arr[minIdx]})`,
            why: 'Seeking the smallest element in the unsorted region.',
            next: arr[j] < arr[minIdx] ? `Update minIdx to ${j}.` : 'Keep current minIdx.',
            variables: { i, j, minIdx, minVal: arr[minIdx] },
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              comparing: [j, minIdx],
              sorted: [...sorted],
              pointers: { i, min: minIdx, j },
            },
          });
          if (arr[j] < arr[minIdx]) {
            minIdx = j;
          }
        }
        if (minIdx !== i) {
          [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        }
        sorted.push(i);
        tb.swap({
          line: 7,
          what: `Place minimum ${arr[i]} into index ${i}`,
          why: `Confirmed ${arr[i]} is the smallest remaining unsorted value.`,
          next: `Grow sorted prefix to length ${i + 1}.`,
          variables: { i, minIdx, placed: arr[i] },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            swapping: minIdx !== i ? [i, minIdx] : null,
            sorted: [...sorted],
          },
        });
      }
      tb.complete({
        line: 7,
        what: 'Selection Sort complete',
        why: 'All n−1 minimums have been locked in place.',
        next: 'Notice how swap count stayed tiny compared to Bubble Sort.',
        variables: { n, status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, idx) => idx) },
      });
      return tb.build();
    },
  },

  // 5. Insertion Sort
  {
    id: 'insertion-sort',
    name: 'Insertion Sort',
    category: 'sorting',
    shortDesc: 'Builds a sorted prefix one card at a time by shifting larger elements right.',
    intuition: 'Works just like sorting playing cards in your hand—blazing fast on nearly-sorted data.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      curveClass: 'O(n^2)',
      note: 'Adaptive & stable; used inside TimSort and Introsort for small subarrays.',
    },
    inputConfig: { type: 'array', defaultDisplay: DEFAULT_ARR.join(', ') },
    code: makeCode(
      [
        'def insertion_sort(arr):',
        '  for i in range(1, len(arr)):',
        '    key = arr[i]; j = i - 1',
        '    while j >= 0 and arr[j] > key:',
        '      arr[j + 1] = arr[j]; j -= 1',
        '    arr[j + 1] = key',
      ],
      [
        'void insertionSort(vector<int>& a) {',
        '  for (int i = 1; i < a.size(); ++i) {',
        '    int key = a[i], j = i - 1;',
        '    while (j >= 0 && a[j] > key) {',
        '      a[j + 1] = a[j]; --j; }',
        '    a[j + 1] = key; } }',
      ],
      [
        'void insertionSort(int[] a) {',
        '  for (int i = 1; i < a.length; i++) {',
        '    int key = a[i], j = i - 1;',
        '    while (j >= 0 && a[j] > key) {',
        '      a[j + 1] = a[j]; j--; }',
        '    a[j + 1] = key; } }',
      ],
      [
        'fn insertion_sort(a: &mut [i32]) {',
        '  for i in 1..a.len() {',
        '    let (key, mut j) = (a[i], i as isize - 1);',
        '    while j >= 0 && a[j as usize] > key {',
        '      a[(j + 1) as usize] = a[j as usize]; j -= 1; }',
        '    a[(j + 1) as usize] = key; } }',
      ],
      [
        'function insertionSort(a) {',
        '  for (let i = 1; i < a.length; i++) {',
        '    let key = a[i], j = i - 1;',
        '    while (j >= 0 && a[j] > key) {',
        '      a[j + 1] = a[j]; j--; }',
        '    a[j + 1] = key; } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const n = arr.length;
      const tb = new TraceBuilder(480);

      tb.init({
        line: 1,
        what: `Begin Insertion Sort — element 0 (${arr[0]}) starts the sorted prefix`,
        why: 'A single-element prefix is already sorted.',
        next: `Insert arr[1] = ${arr[1]} into the sorted prefix.`,
        variables: { n, i: 1, key: arr[1] },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: [0] },
      });

      for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;
        tb.visit({
          line: 3,
          what: `Pick key = ${key} from index ${i}`,
          why: 'We will slide elements greater than key one slot right to open its insertion spot.',
          next: `Compare key (${key}) with arr[${j}] (${arr[j]}).`,
          variables: { i, key, j },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            active: [i],
            sorted: Array.from({ length: i }, (_, k) => k),
            pointers: { key: i, j },
          },
        });

        while (j >= 0 && arr[j] > key) {
          tb.compare({
            line: 4,
            what: `arr[${j}] (${arr[j]}) > key (${key}) — shift right`,
            why: `${arr[j]} must come after ${key} in sorted order.`,
            next: `Move ${arr[j]} into index ${j + 1}.`,
            variables: { i, key, j, 'arr[j]': arr[j] },
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              comparing: [j, j + 1],
              sorted: Array.from({ length: i }, (_, k) => k),
              pointers: { j },
            },
          });
          arr[j + 1] = arr[j];
          tb.write({
            line: 5,
            what: `Shift ${arr[j]} to index ${j + 1}`,
            why: 'Opening space to the left for key.',
            next: j - 1 >= 0 ? `Check next element at index ${j - 1}.` : `Insert key (${key}) at index 0.`,
            variables: { i, key, j: j - 1 },
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              swapping: [j, j + 1],
              pointers: { j },
            },
          });
          j--;
        }
        arr[j + 1] = key;
        tb.write({
          line: 6,
          what: `Insert key (${key}) at index ${j + 1}`,
          why: 'All elements to the left are now <= key.',
          next: i + 1 < n ? `Move on to index ${i + 1}.` : 'Prefix covers the whole array.',
          variables: { i, key, insertedAt: j + 1 },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            active: [j + 1],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
          },
        });
      }

      tb.complete({
        line: 6,
        what: 'Insertion Sort complete',
        why: 'Every element was inserted into its ordered position.',
        next: 'Try Nearly Sorted input to observe near-linear performance.',
        variables: { n, status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, idx) => idx) },
      });
      return tb.build();
    },
  },

  // 6. Heap Sort
  {
    id: 'heap-sort',
    name: 'Heap Sort',
    category: 'sorting',
    shortDesc: 'Builds a Max-Heap in place, then repeatedly extracts the root maximum to the end.',
    intuition: 'Uses array index arithmetic (2i+1, 2i+2) to run a binary heap with zero extra memory.',
    visualKind: 'array',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(1)',
      curveClass: 'O(n log n)',
      note: 'In-place O(1) space with guaranteed O(n log n) worst-case runtime.',
    },
    inputConfig: { type: 'array', defaultDisplay: DEFAULT_ARR.join(', ') },
    code: makeCode(
      [
        'def heap_sort(arr):',
        '  for i in range(len(arr)//2 - 1, -1, -1):',
        '    sift_down(arr, len(arr), i)',
        '  for end in range(len(arr) - 1, 0, -1):',
        '    arr[0], arr[end] = arr[end], arr[0]',
        '    sift_down(arr, end, 0)',
      ],
      [
        'void heapSort(vector<int>& a) {',
        '  for (int i = a.size()/2 - 1; i >= 0; --i)',
        '    siftDown(a, a.size(), i);',
        '  for (int end = a.size() - 1; end > 0; --end) {',
        '    swap(a[0], a[end]);',
        '    siftDown(a, end, 0); } }',
      ],
      [
        'void heapSort(int[] a) {',
        '  for (int i = a.length/2 - 1; i >= 0; i--)',
        '    siftDown(a, a.length, i);',
        '  for (int end = a.length - 1; end > 0; end--) {',
        '    swap(a, 0, end);',
        '    siftDown(a, end, 0); } }',
      ],
      [
        'fn heap_sort(a: &mut [i32]) {',
        '  for i in (0..a.len()/2).rev() {',
        '    sift_down(a, a.len(), i); }',
        '  for end in (1..a.len()).rev() {',
        '    a.swap(0, end);',
        '    sift_down(a, end, 0); } }',
      ],
      [
        'function heapSort(a) {',
        '  for (let i = Math.floor(a.length/2) - 1; i >= 0; i--)',
        '    siftDown(a, a.length, i);',
        '  for (let end = a.length - 1; end > 0; end--) {',
        '    [a[0], a[end]] = [a[end], a[0]];',
        '    siftDown(a, end, 0); } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const n = arr.length;
      const tb = new TraceBuilder(480);
      const sorted: number[] = [];

      tb.init({
        line: 1,
        what: `Build Max-Heap from ${n} elements`,
        why: 'Heapify bottom-up in O(n) so index 0 always holds the largest remaining value.',
        next: `Sift down starting from last internal node ${Math.floor(n / 2) - 1}.`,
        variables: { n, heapSize: n },
        state: { kind: 'array', values: [...arr], barMode: true },
      });

      const siftDown = (size: number, root: number, phase: string) => {
        let i = root;
        while (true) {
          let largest = i;
          const l = 2 * i + 1;
          const r = 2 * i + 2;
          if (l < size) {
            tb.compare({
              line: phase === 'build' ? 3 : 6,
              what: `Compare parent arr[${i}] (${arr[i]}) with left child arr[${l}] (${arr[l]})`,
              why: 'Ensure parent satisfies the max-heap invariant (>= both children).',
              next: 'Identify largest of parent and children.',
              variables: { phase, heapSize: size, parent: i, left: l, right: r < size ? r : -1 },
              state: {
                kind: 'array',
                values: [...arr],
                barMode: true,
                comparing: [i, l],
                partitionRange: [0, size - 1],
                sorted: [...sorted],
                pointers: { root: i, child: l },
              },
            });
            if (arr[l] > arr[largest]) largest = l;
          }
          if (r < size && arr[r] > arr[largest]) {
            largest = r;
          }
          if (largest !== i) {
            [arr[i], arr[largest]] = [arr[largest], arr[i]];
            tb.swap({
              line: phase === 'build' ? 3 : 6,
              what: `Sift down: swap arr[${i}] (${arr[i]}) with arr[${largest}] (${arr[largest]})`,
              why: 'Promote the larger child to restore the max-heap property.',
              next: `Continue sifting from index ${largest}.`,
              variables: { phase, heapSize: size, i, largest },
              state: {
                kind: 'array',
                values: [...arr],
                barMode: true,
                swapping: [i, largest],
                partitionRange: [0, size - 1],
                sorted: [...sorted],
              },
            });
            i = largest;
          } else {
            break;
          }
        }
      };

      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        siftDown(n, i, 'build');
      }

      for (let end = n - 1; end > 0; end--) {
        [arr[0], arr[end]] = [arr[end], arr[0]];
        sorted.push(end);
        tb.swap({
          line: 5,
          what: `Extract heap max ${arr[end]} to sorted slot ${end}`,
          why: 'Index 0 is guaranteed to be the largest unsorted value.',
          next: `Restore max-heap invariant on prefix [0..${end - 1}].`,
          variables: { end, extractedMax: arr[end], heapSize: end },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            swapping: [0, end],
            sorted: [...sorted],
            partitionRange: [0, end - 1],
          },
        });
        siftDown(end, 0, 'extract');
      }

      tb.complete({
        line: 6,
        what: 'Heap Sort complete',
        why: 'All elements extracted from max-heap into ascending order in O(1) extra space.',
        next: 'Inspect how heapify shrinks the active heap boundary from right to left.',
        variables: { n, status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, idx) => idx) },
      });
      return tb.build();
    },
  },

  // 7. Counting Sort
  {
    id: 'counting-sort',
    name: 'Counting Sort',
    category: 'sorting',
    shortDesc: 'Non-comparison sort that tallies frequency of each key value into buckets.',
    intuition: 'Breaks the O(n log n) comparison barrier by indexing directly into a frequency table.',
    visualKind: 'array',
    complexity: {
      best: 'O(n + k)',
      average: 'O(n + k)',
      worst: 'O(n + k)',
      space: 'O(k)',
      curveClass: 'O(n)',
      note: 'Linear time when integer key range k is small.',
    },
    inputConfig: { type: 'array', defaultDisplay: '4, 2, 7, 2, 5, 1, 4, 3, 6, 8, 2, 5, 1, 7' },
    code: makeCode(
      [
        'def counting_sort(arr):',
        '  count = [0] * (max(arr) + 1)',
        '  for x in arr: count[x] += 1',
        '  idx = 0',
        '  for val, c in enumerate(count):',
        '    for _ in range(c):',
        '      arr[idx] = val; idx += 1',
      ],
      [
        'void countingSort(vector<int>& a) {',
        '  vector<int> count(*max_element(a.begin(), a.end()) + 1, 0);',
        '  for (int x : a) count[x]++;',
        '  int idx = 0;',
        '  for (int v = 0; v < count.size(); ++v)',
        '    while (count[v]-- > 0)',
        '      a[idx++] = v; }',
      ],
      [
        'void countingSort(int[] a) {',
        '  int[] count = new int[max(a) + 1];',
        '  for (int x : a) count[x]++;',
        '  int idx = 0;',
        '  for (int v = 0; v < count.length; v++)',
        '    while (count[v]-- > 0)',
        '      a[idx++] = v; }',
      ],
      [
        'fn counting_sort(a: &mut [usize]) {',
        '  let mut count = vec![0; *a.iter().max().unwrap() + 1];',
        '  for &x in a.iter() { count[x] += 1; }',
        '  let mut idx = 0;',
        '  for (v, &c) in count.iter().enumerate() {',
        '    for _ in 0..c {',
        '      a[idx] = v; idx += 1; } } }',
      ],
      [
        'function countingSort(a) {',
        '  const count = Array(Math.max(...a) + 1).fill(0);',
        '  for (const x of a) count[x]++;',
        '  let idx = 0;',
        '  for (let v = 0; v < count.length; v++)',
        '    while (count[v]-- > 0)',
        '      a[idx++] = v; }',
      ]
    ),
    run(input) {
      const raw = [...(input.array ?? [4, 2, 7, 2, 5, 1, 4, 3, 6, 8, 2, 5, 1, 7])];
      const minV = Math.min(...raw);
      const maxV = Math.max(...raw);
      const span = maxV - minV;
      const tb = new TraceBuilder(320);

      // Use dense 0..span table for compact ranges (<=12), or ordered distinct-key buckets for wider ranges
      const useDense = span <= 12;
      const keys: number[] = useDense
        ? Array.from({ length: span + 1 }, (_, i) => minV + i)
        : Array.from(new Set(raw)).sort((a, b) => a - b);
      const keyToBucket = new Map<number, number>(keys.map((k, idx) => [k, idx]));
      const count = Array(keys.length).fill(0);
      const bucketDisplay = (counts: number[]) =>
        useDense && minV === 0
          ? [...counts]
          : keys.map((k, i) => `${k}:${counts[i]}`);

      tb.init({
        line: 2,
        what: `Allocate frequency table for ${keys.length} ${useDense ? `key slots [${minV}..${maxV}]` : 'distinct keys'}`,
        why: 'Counting Sort avoids pairwise comparisons by counting occurrences of each key.',
        next: 'Scan input array and increment each key frequency.',
        variables: { n: raw.length, k: keys.length, min: minV, max: maxV },
        memory: raw.length + keys.length,
        state: {
          kind: 'array',
          values: [...raw],
          barMode: true,
          auxArray: { label: 'Frequency Count', values: bucketDisplay(count) },
        },
      });

      for (let i = 0; i < raw.length; i++) {
        const val = raw[i];
        const bIdx = keyToBucket.get(val)!;
        count[bIdx]++;
        tb.visit({
          line: 3,
          what: `Tally arr[${i}] = ${val} -> count[${val}] becomes ${count[bIdx]}`,
          why: 'Record how many copies of each value appear.',
          next: i + 1 < raw.length ? `Tally next element arr[${i + 1}].` : 'Reconstruct sorted output from counts.',
          variables: { i, val, 'count[val]': count[bIdx] },
          auxSize: count.length,
          state: {
            kind: 'array',
            values: [...raw],
            barMode: true,
            active: [i],
            auxArray: { label: 'Frequency Count', values: bucketDisplay(count), activeIndex: bIdx },
          },
        });
      }

      const out = [...raw];
      const sorted: number[] = [];
      let idx = 0;
      for (let b = 0; b < keys.length; b++) {
        const val = keys[b];
        while (count[b] > 0) {
          out[idx] = val;
          count[b]--;
          sorted.push(idx);
          tb.write({
            line: 7,
            what: `Write value ${val} into sorted output index ${idx}`,
            why: 'Iterating keys in ascending order guarantees sorted placement.',
            next: `Advance write cursor to ${idx + 1}.`,
            variables: { val, idx, remaining: count[b] },
            state: {
              kind: 'array',
              values: [...out],
              barMode: true,
              active: [idx],
              sorted: [...sorted],
              auxArray: { label: 'Remaining Counts', values: bucketDisplay(count), activeIndex: b },
            },
          });
          idx++;
        }
      }

      tb.complete({
        line: 7,
        what: 'Counting Sort complete with 0 pairwise comparisons',
        why: 'Total work scaled linearly with n + k.',
        next: 'Try Radix Sort to see how Counting Sort scales to multi-digit integers.',
        variables: { n: out.length, comparisons: 0 },
        state: { kind: 'array', values: [...out], barMode: true, sorted: out.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // 8. Radix Sort
  {
    id: 'radix-sort',
    name: 'Radix Sort',
    category: 'sorting',
    shortDesc: 'Sorts integers digit-by-digit from least significant digit to most significant digit.',
    intuition: 'Stable sorting on each base-10 digit aligns numbers without ever comparing two full values.',
    visualKind: 'array',
    complexity: {
      best: 'O(d·(n+b))',
      average: 'O(d·(n+b))',
      worst: 'O(d·(n+b))',
      space: 'O(n + b)',
      curveClass: 'O(n)',
      note: 'Linear for fixed-width integers (d digits, base b = 10).',
    },
    inputConfig: { type: 'array', defaultDisplay: '170, 45, 75, 90, 802, 24, 2, 66, 319, 512, 88, 405' },
    code: makeCode(
      [
        'def radix_sort(arr):',
        '  exp = 1',
        '  while max(arr) // exp > 0:',
        '    buckets = [[] for _ in range(10)]',
        '    for x in arr: buckets[(x // exp) % 10].append(x)',
        '    arr[:] = [x for b in buckets for x in b]',
        '    exp *= 10',
      ],
      [
        'void radixSort(vector<int>& a) {',
        '  int exp = 1;',
        '  while (maxVal / exp > 0) {',
        '    vector<vector<int>> b(10);',
        '    for (int x : a) b[(x / exp) % 10].push_back(x);',
        '    int k = 0; for (auto& v : b) for (int x : v) a[k++] = x;',
        '    exp *= 10; } }',
      ],
      [
        'void radixSort(int[] a) {',
        '  int exp = 1;',
        '  while (maxVal / exp > 0) {',
        '    List<Integer>[] b = initBuckets(10);',
        '    for (int x : a) b[(x / exp) % 10].add(x);',
        '    int k = 0; for (var v : b) for (int x : v) a[k++] = x;',
        '    exp *= 10; } }',
      ],
      [
        'fn radix_sort(a: &mut [usize]) {',
        '  let mut exp = 1;',
        '  while max_val / exp > 0 {',
        '    let mut b = vec![vec![]; 10];',
        '    for &x in a.iter() { b[(x / exp) % 10].push(x); }',
        '    let mut k = 0; for v in b { for x in v { a[k] = x; k += 1; } }',
        '    exp *= 10; } }',
      ],
      [
        'function radixSort(a) {',
        '  let exp = 1;',
        '  while (Math.floor(maxVal / exp) > 0) {',
        '    const b = Array.from({ length: 10 }, () => []);',
        '    for (const x of a) b[Math.floor(x / exp) % 10].push(x);',
        '    a.splice(0, a.length, ...b.flat());',
        '    exp *= 10; } }',
      ]
    ),
    run(input) {
      const raw = [...(input.array ?? [170, 45, 75, 90, 802, 24, 2, 66, 319, 512, 88, 405])];
      const minV = Math.min(...raw);
      const offset = minV < 0 ? -minV : 0;
      const arr = [...raw];
      const tb = new TraceBuilder(360);
      const maxVal = Math.max(...arr.map((v) => v + offset), 1);

      tb.init({
        line: 2,
        what: 'Start LSD Radix Sort (base 10)',
        why: 'Sorting stably from ones place up to the highest digit preserves earlier digit order.',
        next: 'Distribute numbers into digit buckets 0–9 for exp = 1 (ones place).',
        variables: { exp: 1, maxVal },
        state: { kind: 'array', values: [...arr], barMode: true },
      });

      for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
        const buckets: number[][] = Array.from({ length: 10 }, () => []);
        const bucketCounts = Array(10).fill(0);
        for (let i = 0; i < arr.length; i++) {
          const d = Math.floor((arr[i] + offset) / exp) % 10;
          buckets[d].push(arr[i]);
          bucketCounts[d]++;
          tb.visit({
            line: 5,
            what: `Place ${arr[i]} into digit bucket ${d} (exp = ${exp})`,
            why: `The ${exp}s digit of ${arr[i]} is ${d}.`,
            next: 'Continue bucketing remaining numbers for this digit.',
            variables: { exp, value: arr[i], digit: d },
            auxSize: 10,
            state: {
              kind: 'array',
              values: [...arr],
              barMode: true,
              active: [i],
              auxArray: { label: `Digit Buckets (exp=${exp})`, values: [...bucketCounts], activeIndex: d },
            },
          });
        }
        const flattened = buckets.flat();
        arr.splice(0, arr.length, ...flattened);
        tb.merge({
          line: 6,
          what: `Collect buckets 0..9 back into array for exp = ${exp}`,
          why: `Array is now completely sorted by its last ${String(exp).length} digit(s).`,
          next: `Advance exp to ${exp * 10}.`,
          variables: { exp, nextExp: exp * 10 },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            active: arr.map((_, idx) => idx),
            auxArray: { label: 'Bucket Sizes', values: [...bucketCounts] },
          },
        });
      }

      tb.complete({
        line: 7,
        what: 'Radix Sort complete',
        why: 'All digit passes finished stably.',
        next: 'Notice how zero direct element-to-element comparisons were needed.',
        variables: { status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // 9. Shell Sort
  {
    id: 'shell-sort',
    name: 'Shell Sort',
    category: 'sorting',
    shortDesc: 'Performs gapped insertion sort passes with shrinking gaps to quickly eliminate long-range inversions.',
    intuition: 'By the time gap reaches 1, the array is nearly sorted so final insertion finishes almost instantly.',
    visualKind: 'array',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n^1.3)',
      worst: 'O(n²)',
      space: 'O(1)',
      curveClass: 'O(n log n)',
      note: 'In-place generalization of Insertion Sort using shrinking gap increments.',
    },
    inputConfig: { type: 'array', defaultDisplay: DEFAULT_ARR.join(', ') },
    code: makeCode(
      [
        'def shell_sort(arr):',
        '  gap = len(arr) // 2',
        '  while gap > 0:',
        '    for i in range(gap, len(arr)):',
        '      temp, j = arr[i], i',
        '      while j >= gap and arr[j - gap] > temp:',
        '        arr[j] = arr[j - gap]; j -= gap',
        '      arr[j] = temp',
        '    gap //= 2',
      ],
      [
        'void shellSort(vector<int>& a) {',
        '  int gap = a.size() / 2;',
        '  while (gap > 0) {',
        '    for (int i = gap; i < a.size(); ++i) {',
        '      int temp = a[i], j = i;',
        '      while (j >= gap && a[j - gap] > temp) {',
        '        a[j] = a[j - gap]; j -= gap; }',
        '      a[j] = temp; }',
        '    gap /= 2; } }',
      ],
      [
        'void shellSort(int[] a) {',
        '  int gap = a.length / 2;',
        '  while (gap > 0) {',
        '    for (int i = gap; i < a.length; i++) {',
        '      int temp = a[i], j = i;',
        '      while (j >= gap && a[j - gap] > temp) {',
        '        a[j] = a[j - gap]; j -= gap; }',
        '      a[j] = temp; }',
        '    gap /= 2; } }',
      ],
      [
        'fn shell_sort(a: &mut [i32]) {',
        '  let mut gap = a.len() / 2;',
        '  while gap > 0 {',
        '    for i in gap..a.len() {',
        '      let (temp, mut j) = (a[i], i);',
        '      while j >= gap && a[j - gap] > temp {',
        '        a[j] = a[j - gap]; j -= gap; }',
        '      a[j] = temp; }',
        '    gap /= 2; } }',
      ],
      [
        'function shellSort(a) {',
        '  let gap = a.length >> 1;',
        '  while (gap > 0) {',
        '    for (let i = gap; i < a.length; i++) {',
        '      let temp = a[i], j = i;',
        '      while (j >= gap && a[j - gap] > temp) {',
        '        a[j] = a[j - gap]; j -= gap; }',
        '      a[j] = temp; }',
        '    gap >>= 1; } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? DEFAULT_ARR)];
      const n = arr.length;
      const tb = new TraceBuilder(480);
      tb.init({
        line: 2,
        what: `Initialize Shell Sort with gap = ${Math.floor(n / 2)}`,
        why: 'Large gaps let out-of-place items jump long distances in a single swap.',
        next: 'Run gapped insertion pass.',
        variables: { n, gap: Math.floor(n / 2) },
        state: { kind: 'array', values: [...arr], barMode: true },
      });

      for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
        for (let i = gap; i < n; i++) {
          const temp = arr[i];
          let j = i;
          while (j >= gap && arr[j - gap] > temp) {
            tb.compare({
              line: 6,
              what: `Compare gap-${gap} pair arr[${j - gap}] (${arr[j - gap]}) > temp (${temp})`,
              why: 'Elements separated by gap are out of order.',
              next: `Shift ${arr[j - gap]} forward by ${gap} slots.`,
              variables: { gap, i, j, temp },
              state: { kind: 'array', values: [...arr], barMode: true, comparing: [j - gap, j], pointers: { 'j-gap': j - gap, j } },
            });
            arr[j] = arr[j - gap];
            tb.swap({
              line: 7,
              what: `Shift ${arr[j]} from index ${j - gap} to ${j}`,
              why: `Reduces long-range inversion across gap ${gap}.`,
              next: `Step back j to ${j - gap}.`,
              variables: { gap, j: j - gap, temp },
              state: { kind: 'array', values: [...arr], barMode: true, swapping: [j - gap, j] },
            });
            j -= gap;
          }
          arr[j] = temp;
        }
      }

      tb.complete({
        line: 9,
        what: 'Shell Sort complete (gap reached 1)',
        why: 'Final gap=1 insertion sort confirmed every element is in exact order.',
        next: 'Compare total shifts against standard Insertion Sort.',
        variables: { n, status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // 10. Bucket Sort & TimSort (combined crisp entries)
  {
    id: 'bucket-sort',
    name: 'Bucket Sort',
    category: 'sorting',
    shortDesc: 'Scatters values into uniform range buckets, sorts each bucket, then concatenates.',
    intuition: 'When values are uniformly distributed, each bucket holds only a tiny constant number of elements.',
    visualKind: 'array',
    complexity: {
      best: 'O(n + k)',
      average: 'O(n + k)',
      worst: 'O(n²)',
      space: 'O(n + k)',
      curveClass: 'O(n)',
      note: 'Expected linear time under uniform distribution.',
    },
    inputConfig: { type: 'array', defaultDisplay: '42, 18, 73, 12, 85, 34, 61, 29, 55, 92, 8, 67, 48, 23' },
    code: makeCode(
      [
        'def bucket_sort(arr, k=4):',
        '  buckets = [[] for _ in range(k)]',
        '  for x in arr:',
        '    idx = min(k - 1, (x - lo) * k // span)',
        '    buckets[idx].append(x)',
        '  for b in buckets: b.sort()',
        '  arr[:] = [x for b in buckets for x in b]',
      ],
      [
        'void bucketSort(vector<int>& a, int k = 4) {',
        '  vector<vector<int>> buckets(k);',
        '  for (int x : a)',
        '    buckets[bucketIdx(x, k)].push_back(x);',
        '  int p = 0;',
        '  for (auto& b : buckets) { sort(b.begin(), b.end());',
        '    for (int x : b) a[p++] = x; } }',
      ],
      [
        'void bucketSort(int[] a, int k) {',
        '  List<Integer>[] b = initBuckets(k);',
        '  for (int x : a)',
        '    b[bucketIdx(x, k)].add(x);',
        '  int p = 0;',
        '  for (var list : b) { Collections.sort(list);',
        '    for (int x : list) a[p++] = x; } }',
      ],
      [
        'fn bucket_sort(a: &mut [i32], k: usize) {',
        '  let mut buckets = vec![vec![]; k];',
        '  for &x in a.iter() {',
        '    buckets[bucket_idx(x, k)].push(x); }',
        '  let mut p = 0;',
        '  for b in &mut buckets { b.sort();',
        '    for &x in b.iter() { a[p] = x; p += 1; } } }',
      ],
      [
        'function bucketSort(a, k = 4) {',
        '  const buckets = Array.from({ length: k }, () => []);',
        '  for (const x of a) {',
        '    const idx = bucketIdx(x, k);',
        '    buckets[idx].push(x); }',
        '  buckets.forEach(b => b.sort((u, v) => u - v));',
        '  a.splice(0, a.length, ...buckets.flat()); }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [42, 18, 73, 12, 85, 34, 61, 29, 55, 92, 8, 67, 48, 23])];
      const tb = new TraceBuilder(280);
      const k = 4;
      const lo = Math.min(...arr);
      const hi = Math.max(...arr);
      const span = Math.max(1, hi - lo + 1);
      const buckets: number[][] = Array.from({ length: k }, () => []);

      tb.init({
        line: 2,
        what: `Create ${k} range buckets spanning [${lo}..${hi}]`,
        why: 'Partitioning the numeric range lets each bucket be sorted independently.',
        next: 'Scatter each element into its corresponding range bucket.',
        variables: { n: arr.length, k, lo, hi },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: true,
          auxArray: { label: 'Bucket Counts (B0..B3)', values: [0, 0, 0, 0] },
        },
      });

      for (let i = 0; i < arr.length; i++) {
        const bIdx = Math.min(k - 1, Math.floor(((arr[i] - lo) * k) / span));
        buckets[bIdx].push(arr[i]);
        tb.visit({
          line: 5,
          what: `Scatter arr[${i}] = ${arr[i]} into Bucket ${bIdx}`,
          why: `${arr[i]} falls in sub-range ${bIdx} of ${k}.`,
          next: 'Continue scattering remaining items.',
          variables: { i, value: arr[i], bucket: bIdx },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            active: [i],
            auxArray: { label: 'Bucket Counts (B0..B3)', values: buckets.map((b) => b.length), activeIndex: bIdx },
          },
        });
      }

      buckets.forEach((b) => b.sort((a, b2) => a - b2));
      const merged = buckets.flat();
      tb.merge({
        line: 7,
        what: 'Sort each bucket locally and concatenate B0 -> B3',
        why: 'Because every value in B(i) <= B(i+1), concatenation produces a fully sorted array.',
        next: 'Verify sorted output.',
        variables: { bucketsSorted: k },
        state: {
          kind: 'array',
          values: [...merged],
          barMode: true,
          sorted: merged.map((_, i) => i),
          auxArray: { label: 'Sorted Bucket Sizes', values: buckets.map((b) => b.length) },
        },
      });

      tb.complete({
        line: 7,
        what: 'Bucket Sort complete',
        why: 'All buckets sorted and concatenated cleanly.',
        next: 'Try Duplicate Heavy input to observe uneven bucket skew.',
        variables: { status: 'sorted' },
        state: { kind: 'array', values: [...merged], barMode: true, sorted: merged.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // 11. TimSort
  {
    id: 'tim-sort',
    name: 'TimSort',
    category: 'sorting',
    shortDesc: 'Hybrid production sort (Python/Java): sorts small runs with Insertion Sort, then merges runs.',
    intuition: 'Exploits real-world pre-existing sorted runs while guaranteeing O(n log n) worst-case speed.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      curveClass: 'O(n log n)',
      note: 'Default sorting engine in Python, Java, and V8.',
    },
    inputConfig: { type: 'array', defaultDisplay: '35, 18, 49, 22, 74, 15, 62, 41, 28, 83, 11, 57, 39, 66' },
    code: makeCode(
      [
        'def tim_sort(arr, RUN=4):',
        '  for start in range(0, len(arr), RUN):',
        '    insertion_sort_run(arr, start, min(start+RUN-1, len(arr)-1))',
        '  size = RUN',
        '  while size < len(arr):',
        '    for left in range(0, len(arr), 2 * size):',
        '      merge(arr, left, left + size - 1, min(left+2*size-1, len(arr)-1))',
        '    size *= 2',
      ],
      [
        'void timSort(vector<int>& a, int RUN = 4) {',
        '  for (int s = 0; s < a.size(); s += RUN)',
        '    insertionSort(a, s, min(s + RUN - 1, (int)a.size() - 1));',
        '  int sz = RUN;',
        '  while (sz < a.size()) {',
        '    for (int l = 0; l < a.size(); l += 2 * sz)',
        '      merge(a, l, l + sz - 1, min(l + 2*sz - 1, (int)a.size() - 1));',
        '    sz *= 2; } }',
      ],
      [
        'void timSort(int[] a, int RUN) {',
        '  for (int s = 0; s < a.length; s += RUN)',
        '    insertionSort(a, s, Math.min(s + RUN - 1, a.length - 1));',
        '  int sz = RUN;',
        '  while (sz < a.length) {',
        '    for (int l = 0; l < a.length; l += 2 * sz)',
        '      merge(a, l, l + sz - 1, Math.min(l + 2*sz - 1, a.length - 1));',
        '    sz *= 2; } }',
      ],
      [
        'fn tim_sort(a: &mut [i32], run: usize) {',
        '  for s in (0..a.len()).step_by(run) {',
        '    insertion_sort(a, s, (s + run - 1).min(a.len() - 1)); }',
        '  let mut sz = run;',
        '  while sz < a.len() {',
        '    for l in (0..a.len()).step_by(2 * sz) {',
        '      merge(a, l, l + sz - 1, (l + 2*sz - 1).min(a.len() - 1)); }',
        '    sz *= 2; } }',
      ],
      [
        'function timSort(a, RUN = 4) {',
        '  for (let s = 0; s < a.length; s += RUN)',
        '    insertionSort(a, s, Math.min(s + RUN - 1, a.length - 1));',
        '  let sz = RUN;',
        '  while (sz < a.length) {',
        '    for (let l = 0; l < a.length; l += 2 * sz)',
        '      merge(a, l, l + sz - 1, Math.min(l + 2*sz - 1, a.length - 1));',
        '    sz *= 2; } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [35, 18, 49, 22, 74, 15, 62, 41, 28, 83, 11, 57, 39, 66])];
      const n = arr.length;
      const RUN = 4;
      const tb = new TraceBuilder(360);

      tb.init({
        line: 1,
        what: `Initialize TimSort with min-run size = ${RUN}`,
        why: 'Insertion Sort excels on tiny runs due to low overhead and cache locality.',
        next: `Sort runs of size ${RUN} using Insertion Sort.`,
        variables: { n, RUN },
        state: { kind: 'array', values: [...arr], barMode: true },
      });

      for (let start = 0; start < n; start += RUN) {
        const end = Math.min(start + RUN - 1, n - 1);
        for (let i = start + 1; i <= end; i++) {
          const key = arr[i];
          let j = i - 1;
          while (j >= start && arr[j] > key) {
            tb.compare({
              line: 3,
              what: `Run [${start}..${end}]: arr[${j}] (${arr[j]}) > ${key}`,
              why: 'Sorting individual min-run via Insertion Sort.',
              next: `Shift ${arr[j]} right.`,
              variables: { runStart: start, runEnd: end, key, j },
              state: { kind: 'array', values: [...arr], barMode: true, comparing: [j, j + 1], partitionRange: [start, end] },
            });
            arr[j + 1] = arr[j];
            j--;
          }
          arr[j + 1] = key;
        }
        tb.mark({
          line: 3,
          what: `Run [${start}..${end}] sorted: [${arr.slice(start, end + 1).join(', ')}]`,
          why: 'Ready to be merged with adjacent sorted runs.',
          next: end + 1 < n ? `Sort next run starting at ${end + 1}.` : 'Begin bottom-up merge phase.',
          variables: { runStart: start, runEnd: end },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            partitionRange: [start, end],
            sorted: Array.from({ length: end - start + 1 }, (_, k) => start + k),
          },
        });
      }

      for (let size = RUN; size < n; size *= 2) {
        for (let left = 0; left < n; left += 2 * size) {
          const mid = Math.min(left + size - 1, n - 1);
          const right = Math.min(left + 2 * size - 1, n - 1);
          if (mid < right) {
            const merged = [...arr.slice(left, mid + 1), ...arr.slice(mid + 1, right + 1)].sort((a, b) => a - b);
            for (let k = 0; k < merged.length; k++) arr[left + k] = merged[k];
            tb.merge({
              line: 7,
              what: `Merge adjacent runs [${left}..${mid}] and [${mid + 1}..${right}]`,
              why: 'Combines two sorted runs in linear time.',
              next: 'Double merge run size.',
              variables: { left, mid, right, runSize: size },
              state: {
                kind: 'array',
                values: [...arr],
                barMode: true,
                partitionRange: [left, right],
                sorted: Array.from({ length: right - left + 1 }, (_, k) => left + k),
              },
            });
          }
        }
      }

      tb.complete({
        line: 8,
        what: 'TimSort complete',
        why: 'All sorted runs have been stably merged.',
        next: 'Compare with pure Merge Sort to see how Insertion runs save early splits.',
        variables: { status: 'sorted' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // Category 12: Divide & Conquer — Strassen / Closest Pair / Merge D&C
  {
    id: 'dc-max-subarray',
    name: 'Divide & Conquer Max Subarray',
    category: 'divide-conquer',
    shortDesc: 'Splits the array at mid, solves left & right halves, and checks the best crossing sum.',
    intuition: 'Any maximum subarray lies purely left, purely right, or crosses the midpoint.',
    visualKind: 'array',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(log n)',
      curveClass: 'O(n log n)',
      note: 'Classic recurrence T(n) = 2T(n/2) + O(n) = O(n log n).',
    },
    inputConfig: { type: 'array', defaultDisplay: '-12, 18, -5, 24, -15, 22, 9, -14, 16, -21, 13, 19, -8, 11' },
    code: makeCode(
      [
        'def max_sub(arr, l, r):',
        '  if l == r: return arr[l]',
        '  mid = (l + r) // 2',
        '  left_best = max_sub(arr, l, mid)',
        '  right_best = max_sub(arr, mid + 1, r)',
        '  cross_best = best_crossing(arr, l, mid, r)',
        '  return max(left_best, right_best, cross_best)',
      ],
      [
        'int maxSub(vector<int>& a, int l, int r) {',
        '  if (l == r) return a[l];',
        '  int mid = (l + r) / 2;',
        '  int L = maxSub(a, l, mid);',
        '  int R = maxSub(a, mid + 1, r);',
        '  int C = bestCrossing(a, l, mid, r);',
        '  return max({L, R, C}); }',
      ],
      [
        'int maxSub(int[] a, int l, int r) {',
        '  if (l == r) return a[l];',
        '  int mid = (l + r) / 2;',
        '  int L = maxSub(a, l, mid);',
        '  int R = maxSub(a, mid + 1, r);',
        '  int C = bestCrossing(a, l, mid, r);',
        '  return Math.max(C, Math.max(L, R)); }',
      ],
      [
        'fn max_sub(a: &[i32], l: usize, r: usize) -> i32 {',
        '  if l == r { return a[l]; }',
        '  let mid = (l + r) / 2;',
        '  let left = max_sub(a, l, mid);',
        '  let right = max_sub(a, mid + 1, r);',
        '  let cross = best_crossing(a, l, mid, r);',
        '  left.max(right).max(cross) }',
      ],
      [
        'function maxSub(a, l, r) {',
        '  if (l === r) return a[l];',
        '  const mid = (l + r) >> 1;',
        '  const L = maxSub(a, l, mid);',
        '  const R = maxSub(a, mid + 1, r);',
        '  const C = bestCrossing(a, l, mid, r);',
        '  return Math.max(L, R, C); }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [-12, 18, -5, 24, -15, 22, 9, -14, 16, -21, 13, 19, -8, 11])];
      const tb = new TraceBuilder(300);
      let globalBestRange: [number, number] = [0, 0];
      let globalBest = -Infinity;

      tb.init({
        line: 1,
        what: 'Find maximum contiguous subarray via Divide & Conquer',
        why: 'We recursively halve the array and compare left, right, and crossing sums.',
        next: 'Split at the midpoint.',
        variables: { n: arr.length },
        state: { kind: 'array', values: [...arr], barMode: false },
      });

      const solve = (l: number, r: number, depth: number): { sum: number; lo: number; hi: number } => {
        if (l === r) {
          return { sum: arr[l], lo: l, hi: r };
        }
        const mid = Math.floor((l + r) / 2);
        tb.split({
          line: 3,
          what: `Divide [${l}..${r}] at midpoint ${mid}`,
          why: 'Solve left and right halves independently first.',
          next: `Evaluate left [${l}..${mid}] and right [${mid + 1}..${r}].`,
          variables: { l, mid, r },
          depth,
          state: { kind: 'array', values: [...arr], barMode: false, partitionRange: [l, r], pointers: { mid } },
        });

        const left = solve(l, mid, depth + 1);
        const right = solve(mid + 1, r, depth + 1);

        let sum = 0;
        let bestL = -Infinity;
        let bestLIdx = mid;
        for (let i = mid; i >= l; i--) {
          sum += arr[i];
          if (sum > bestL) {
            bestL = sum;
            bestLIdx = i;
          }
        }
        sum = 0;
        let bestR = -Infinity;
        let bestRIdx = mid + 1;
        for (let j = mid + 1; j <= r; j++) {
          sum += arr[j];
          if (sum > bestR) {
            bestR = sum;
            bestRIdx = j;
          }
        }
        const cross = { sum: bestL + bestR, lo: bestLIdx, hi: bestRIdx };
        const best = [left, right, cross].reduce((a, b) => (b.sum > a.sum ? b : a));
        if (best.sum > globalBest) {
          globalBest = best.sum;
          globalBestRange = [best.lo, best.hi];
        }

        tb.merge({
          line: 7,
          what: `Combine [${l}..${r}]: left=${left.sum}, right=${right.sum}, crossing=${cross.sum} -> winner ${best.sum}`,
          why: 'The optimal subarray in this range is the maximum of the three candidates.',
          next: 'Return best sum up the recursion tree.',
          variables: { l, r, left: left.sum, right: right.sum, cross: cross.sum, best: best.sum },
          depth,
          state: {
            kind: 'array',
            values: [...arr],
            barMode: false,
            partitionRange: [l, r],
            windowRange: [best.lo, best.hi],
          },
        });
        return best;
      };

      const ans = solve(0, arr.length - 1, 1);
      tb.complete({
        line: 7,
        what: `Maximum subarray sum is ${ans.sum} over [${globalBestRange[0]}..${globalBestRange[1]}]`,
        why: 'All divide-and-conquer candidates were evaluated.',
        next: 'Compare with Kadane’s O(n) linear scan in the Arrays category.',
        variables: { maxSum: ans.sum, start: globalBestRange[0], end: globalBestRange[1] },
        state: {
          kind: 'array',
          values: [...arr],
          barMode: false,
          windowRange: globalBestRange,
          sorted: Array.from({ length: globalBestRange[1] - globalBestRange[0] + 1 }, (_, k) => globalBestRange[0] + k),
        },
      });
      return tb.build();
    },
  },

  // Category 19: Randomized Algorithms — Fisher-Yates Shuffle
  {
    id: 'fisher-yates',
    name: 'Fisher-Yates Shuffle',
    category: 'randomized',
    shortDesc: 'Generates a uniformly random permutation in O(n) time and O(1) space.',
    intuition: 'Picking a uniform index j from [0..i] ensures all n! permutations occur with equal 1/n! probability.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Optimal unbiased in-place shuffle; avoids the modulo bias of naive random swaps.',
    },
    inputConfig: { type: 'array', defaultDisplay: '10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120' },
    code: makeCode(
      [
        'def fisher_yates(arr):',
        '  for i in range(len(arr) - 1, 0, -1):',
        '    j = random.randint(0, i)',
        '    arr[i], arr[j] = arr[j], arr[i]',
      ],
      [
        'void fisherYates(vector<int>& a) {',
        '  for (int i = a.size() - 1; i > 0; --i) {',
        '    int j = rand() % (i + 1);',
        '    swap(a[i], a[j]); } }',
      ],
      [
        'void fisherYates(int[] a, Random rng) {',
        '  for (int i = a.length - 1; i > 0; i--) {',
        '    int j = rng.nextInt(i + 1);',
        '    swap(a, i, j); } }',
      ],
      [
        'fn fisher_yates(a: &mut [i32], rng: &mut impl Rng) {',
        '  for i in (1..a.len()).rev() {',
        '    let j = rng.gen_range(0..=i);',
        '    a.swap(i, j); } }',
      ],
      [
        'function fisherYates(a) {',
        '  for (let i = a.length - 1; i > 0; i--) {',
        '    const j = Math.floor(Math.random() * (i + 1));',
        '    [a[i], a[j]] = [a[j], a[i]]; } }',
      ]
    ),
    run(input) {
      const arr = [...(input.array ?? [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120])];
      const tb = new TraceBuilder(240);
      const locked: number[] = [];
      let seed = 1337;
      const nextRand = (max: number) => {
        seed = (seed * 48271) % 2147483647;
        return seed % max;
      };

      tb.init({
        line: 1,
        what: `Initialize Fisher-Yates Shuffle on ${arr.length} elements`,
        why: 'We walk from the back index i down to 1, locking one uniformly chosen item per step.',
        next: `Choose random index j in [0..${arr.length - 1}].`,
        variables: { n: arr.length, i: arr.length - 1 },
        state: { kind: 'array', values: [...arr], barMode: true },
      });

      for (let i = arr.length - 1; i > 0; i--) {
        const j = nextRand(i + 1);
        tb.visit({
          line: 3,
          what: `Sample uniform index j = ${j} from active prefix [0..${i}]`,
          why: `Each of the ${i + 1} remaining items has an exact 1/${i + 1} chance of landing at slot ${i}.`,
          next: `Swap arr[${i}] (${arr[i]}) with arr[${j}] (${arr[j]}).`,
          variables: { i, j, activePool: i + 1 },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            comparing: [i, j],
            partitionRange: [0, i],
            sorted: [...locked],
            pointers: { j, i },
          },
        });
        [arr[i], arr[j]] = [arr[j], arr[i]];
        locked.push(i);
        tb.swap({
          line: 4,
          what: `Swap arr[${i}] and arr[${j}] — lock ${arr[i]} into final slot ${i}`,
          why: 'Locked suffix will never be disturbed again, preserving uniformity.',
          next: i - 1 > 0 ? `Shrink active range to [0..${i - 1}].` : 'Index 0 is automatically finalized.',
          variables: { i, j, lockedValue: arr[i] },
          state: {
            kind: 'array',
            values: [...arr],
            barMode: true,
            swapping: [i, j],
            sorted: [...locked],
          },
        });
      }

      tb.complete({
        line: 4,
        what: 'Unbiased permutation complete',
        why: 'Every permutation had exact probability 1/n!.',
        next: 'Explore Reservoir Sampling next for streaming random selection.',
        variables: { status: 'shuffled' },
        state: { kind: 'array', values: [...arr], barMode: true, sorted: arr.map((_, i) => i) },
      });
      return tb.build();
    },
  },

  // Category 19: Reservoir Sampling
  {
    id: 'reservoir-sampling',
    name: 'Reservoir Sampling (k = 3)',
    category: 'randomized',
    shortDesc: 'Samples k items uniformly from an unknown-length stream in a single O(n) pass.',
    intuition: 'Item i replaces a random slot in the reservoir with probability k / (i + 1), balancing survival odds exactly.',
    visualKind: 'array',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(k)',
      curveClass: 'O(n)',
      note: 'Works on infinite streams without knowing n ahead of time.',
    },
    inputConfig: { type: 'array', defaultDisplay: '14, 27, 39, 52, 64, 71, 85, 93, 19, 44, 68, 77, 88, 96' },
    code: makeCode(
      [
        'def reservoir_sample(stream, k=3):',
        '  res = stream[:k]',
        '  for i in range(k, len(stream)):',
        '    j = random.randint(0, i)',
        '    if j < k:',
        '      res[j] = stream[i]',
        '  return res',
      ],
      [
        'vector<int> reservoir(vector<int>& s, int k) {',
        '  vector<int> res(s.begin(), s.begin() + k);',
        '  for (int i = k; i < s.size(); ++i) {',
        '    int j = rand() % (i + 1);',
        '    if (j < k)',
        '      res[j] = s[i]; }',
        '  return res; }',
      ],
      [
        'int[] reservoir(int[] s, int k, Random rng) {',
        '  int[] res = Arrays.copyOf(s, k);',
        '  for (int i = k; i < s.length; i++) {',
        '    int j = rng.nextInt(i + 1);',
        '    if (j < k)',
        '      res[j] = s[i]; }',
        '  return res; }',
      ],
      [
        'fn reservoir(s: &[i32], k: usize, rng: &mut impl Rng) -> Vec<i32> {',
        '  let mut res = s[..k].to_vec();',
        '  for i in k..s.len() {',
        '    let j = rng.gen_range(0..=i);',
        '    if j < k {',
        '      res[j] = s[i]; } }',
        '  res }',
      ],
      [
        'function reservoir(stream, k = 3) {',
        '  const res = stream.slice(0, k);',
        '  for (let i = k; i < stream.length; i++) {',
        '    const j = Math.floor(Math.random() * (i + 1));',
        '    if (j < k)',
        '      res[j] = stream[i]; }',
        '  return res; }',
      ]
    ),
    run(input) {
      const stream = [...(input.array ?? [14, 27, 39, 52, 64, 71, 85, 93, 19, 44, 68, 77, 88, 96])];
      const k = Math.min(3, stream.length);
      const res = stream.slice(0, k);
      const tb = new TraceBuilder(200);
      let seed = 919;
      const nextRand = (m: number) => {
        seed = (seed * 16807) % 2147483647;
        return seed % m;
      };

      tb.init({
        line: 2,
        what: `Fill initial reservoir with first k = ${k} stream items: [${res.join(', ')}]`,
        why: 'If the stream ended now, all k items would be chosen with probability 1.',
        next: `Inspect stream element at index ${k}.`,
        variables: { k, i: k },
        auxSize: k,
        state: {
          kind: 'array',
          values: [...stream],
          barMode: false,
          sorted: Array.from({ length: k }, (_, idx) => idx),
          auxArray: { label: 'Reservoir (k=3)', values: [...res] },
        },
      });

      for (let i = k; i < stream.length; i++) {
        const j = nextRand(i + 1);
        const accepted = j < k;
        tb.compare({
          line: 5,
          what: `Stream[${i}] = ${stream[i]}: drew j = ${j} in [0..${i}] (${accepted ? 'j < k -> REPLACE' : 'j >= k -> SKIP'})`,
          why: `Accept probability is ${k}/${i + 1} (${Math.round((k / (i + 1)) * 100)}%).`,
          next: accepted ? `Overwrite reservoir slot ${j} with ${stream[i]}.` : `Keep current reservoir and advance stream.`,
          variables: { i, item: stream[i], j, probability: `${k}/${i + 1}` },
          auxSize: k,
          state: {
            kind: 'array',
            values: [...stream],
            barMode: false,
            active: [i],
            pointers: { stream: i },
            auxArray: { label: 'Reservoir (k=3)', values: [...res], activeIndex: accepted ? j : undefined },
          },
        });
        if (accepted) {
          res[j] = stream[i];
          tb.write({
            line: 6,
            what: `Replace reservoir[${j}] with ${stream[i]}`,
            why: 'Maintains exact uniform k/(i+1) inclusion probability across all seen items.',
            next: i + 1 < stream.length ? `Read stream[${i + 1}].` : 'Stream ended.',
            variables: { i, replacedSlot: j, value: stream[i] },
            auxSize: k,
            state: {
              kind: 'array',
              values: [...stream],
              barMode: false,
              active: [i],
              auxArray: { label: 'Reservoir (k=3)', values: [...res], activeIndex: j },
            },
          });
        }
      }

      tb.complete({
        line: 7,
        what: `Final uniform sample: [${res.join(', ')}]`,
        why: `Every element in the ${stream.length}-item stream had exact probability ${k}/${stream.length}.`,
        next: 'Try Fisher-Yates for full-array uniform shuffling.',
        variables: { sample: res.join(', ') },
        state: {
          kind: 'array',
          values: [...stream],
          barMode: false,
          auxArray: { label: 'Final Reservoir', values: [...res] },
        },
      });
      return tb.build();
    },
  },
];
