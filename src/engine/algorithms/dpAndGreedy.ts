import { TraceBuilder } from '../emitter';
import { AlgorithmDefinition, Language, TreeNodeVisual } from '../types';

function makeCode(
  python: string[],
  cpp: string[],
  java: string[],
  rust: string[],
  javascript: string[]
): Record<Language, string[]> {
  return { python, cpp, java, rust, javascript };
}

const DEFAULT_KNAPSACK_ITEMS = [
  { weight: 1, value: 6 },
  { weight: 2, value: 10 },
  { weight: 3, value: 12 },
  { weight: 4, value: 17 },
  { weight: 3, value: 14 },
  { weight: 5, value: 22 },
];
const DEFAULT_KNAPSACK_CAP = 9;

const DEFAULT_ACTIVITIES: [number, number][] = [
  [1, 4],
  [2, 5],
  [3, 7],
  [1, 8],
  [5, 9],
  [6, 10],
  [8, 11],
  [9, 13],
  [12, 15],
  [13, 17],
];

const DEFAULT_HUFFMAN_FREQS = [
  { symbol: 'A', freq: 45 },
  { symbol: 'B', freq: 13 },
  { symbol: 'C', freq: 12 },
  { symbol: 'D', freq: 16 },
  { symbol: 'E', freq: 9 },
  { symbol: 'F', freq: 5 },
];

export const DP_AND_GREEDY_ALGORITHMS: AlgorithmDefinition[] = [
  // Category 10: Dynamic Programming — 0/1 Knapsack
  {
    id: 'knapsack-01',
    name: '0/1 Knapsack (2D DP Table)',
    category: 'dp',
    shortDesc: 'Maximizes total value within weight capacity W by choosing whether to take or skip each item.',
    intuition: 'Each cell dp[i][w] illuminates its two exact dependencies: skip item i (cell directly above) vs take item i (cell above-left + value[i]).',
    visualKind: 'dpGrid',
    complexity: {
      best: 'O(n · W)',
      average: 'O(n · W)',
      worst: 'O(n · W)',
      space: 'O(n · W)',
      curveClass: 'O(n^2)',
      note: 'Pseudo-polynomial time; eliminates exponential 2^n recomputation via memoized table.',
    },
    inputConfig: {
      type: 'knapsack',
      defaultDisplay: `${DEFAULT_KNAPSACK_ITEMS.map((it) => `${it.weight}:${it.value}`).join(', ')} | ${DEFAULT_KNAPSACK_CAP}`,
      placeholder: '1:6, 2:10, 3:12, 4:17, 3:14, 5:22 | 9',
      helperText: 'Format: "weight:value, weight:value, ... | capacity" (2–8 items, capacity 1–14)',
    },
    code: makeCode(
      [
        'def knapsack(wt, val, W):',
        '  dp = [[0]*(W+1) for _ in range(len(wt)+1)]',
        '  for i in range(1, len(wt)+1):',
        '    for w in range(W+1):',
        '      dp[i][w] = dp[i-1][w]  # skip item',
        '      if wt[i-1] <= w:',
        '        dp[i][w] = max(dp[i][w], val[i-1] + dp[i-1][w-wt[i-1]])',
        '  return dp[len(wt)][W]',
      ],
      [
        'int knapsack(vector<int>& wt, vector<int>& val, int W) {',
        '  vector<vector<int>> dp(wt.size()+1, vector<int>(W+1, 0));',
        '  for (int i = 1; i <= wt.size(); ++i)',
        '    for (int w = 0; w <= W; ++w) {',
        '      dp[i][w] = dp[i-1][w];',
        '      if (wt[i-1] <= w)',
        '        dp[i][w] = max(dp[i][w], val[i-1] + dp[i-1][w-wt[i-1]]); }',
        '  return dp[wt.size()][W]; }',
      ],
      [
        'int knapsack(int[] wt, int[] val, int W) {',
        '  int[][] dp = new int[wt.length+1][W+1];',
        '  for (int i = 1; i <= wt.length; i++)',
        '    for (int w = 0; w <= W; w++) {',
        '      dp[i][w] = dp[i-1][w];',
        '      if (wt[i-1] <= w)',
        '        dp[i][w] = Math.max(dp[i][w], val[i-1] + dp[i-1][w-wt[i-1]]); }',
        '  return dp[wt.length][W]; }',
      ],
      [
        'fn knapsack(wt: &[usize], val: &[i32], cap: usize) -> i32 {',
        '  let mut dp = vec![vec![0; cap + 1]; wt.len() + 1];',
        '  for i in 1..=wt.len() {',
        '    for w in 0..=cap {',
        '      dp[i][w] = dp[i - 1][w];',
        '      if wt[i - 1] <= w {',
        '        dp[i][w] = dp[i][w].max(val[i - 1] + dp[i - 1][w - wt[i - 1]]); } } }',
        '  dp[wt.len()][cap] }',
      ],
      [
        'function knapsack(wt, val, W) {',
        '  const dp = Array.from({length: wt.length+1}, () => Array(W+1).fill(0));',
        '  for (let i = 1; i <= wt.length; i++)',
        '    for (let w = 0; w <= W; w++) {',
        '      dp[i][w] = dp[i-1][w];',
        '      if (wt[i-1] <= w)',
        '        dp[i][w] = Math.max(dp[i][w], val[i-1] + dp[i-1][w-wt[i-1]]); }',
        '  return dp[wt.length][W]; }',
      ]
    ),
    run(input) {
      const rawItems = input.knapsack?.items ?? DEFAULT_KNAPSACK_ITEMS;
      const W = Math.max(1, Math.min(14, input.knapsack?.capacity ?? DEFAULT_KNAPSACK_CAP));
      const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const items = rawItems.map((it, idx) => ({
        name: `Item ${names[idx] ?? idx + 1} (${it.weight}kg,$${it.value})`,
        short: `${names[idx] ?? idx + 1}`,
        w: it.weight,
        v: it.value,
      }));
      const dp: number[][] = Array.from({ length: items.length + 1 }, () => Array(W + 1).fill(0));
      const rowLabels = ['0 items', ...items.map((it) => it.name)];
      const colLabels = Array.from({ length: W + 1 }, (_, w) => `w=${w}`);
      const tb = new TraceBuilder(240);

      tb.init({
        line: 2,
        what: `Initialize DP table (${items.length + 1} × ${W + 1}) for ${items.length} items and capacity W = ${W}`,
        why: 'With 0 items available, maximum value for any capacity is 0.',
        next: `Fill row 1 (${items[0].name}).`,
        variables: { capacity: W, items: items.length },
        memory: (items.length + 1) * (W + 1),
        state: {
          kind: 'dpGrid',
          rowLabels,
          colLabels,
          cells: dp.map((r) => [...r]),
          formula: 'dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])',
        },
      });

      for (let i = 1; i <= items.length; i++) {
        const it = items[i - 1];
        for (let w = 1; w <= W; w++) {
          const skip = dp[i - 1][w];
          const canTake = it.w <= w;
          const take = canTake ? it.v + dp[i - 1][w - it.w] : -1;
          dp[i][w] = Math.max(skip, take);
          const deps: [number, number][] = canTake ? [[i - 1, w], [i - 1, w - it.w]] : [[i - 1, w]];

          tb.write({
            line: canTake ? 7 : 5,
            what: canTake
              ? `dp[${i}][${w}] = max(skip=${skip}, take=${it.v}+${dp[i - 1][w - it.w]}=${take}) -> ${dp[i][w]}`
              : `dp[${i}][${w}] = ${skip} (weight ${it.w} exceeds capacity ${w})`,
            why: canTake && take > skip ? `Taking ${it.name} beats skipping by +${take - skip}.` : 'Skipping preserves the stronger previous optimal value.',
            next: w < W ? `Compute capacity w=${w + 1}.` : i < items.length ? `Advance to item ${i + 1}.` : 'Trace optimal items.',
            variables: { i, w, skip, take: canTake ? take : 'n/a', 'dp[i][w]': dp[i][w] },
            state: {
              kind: 'dpGrid',
              rowLabels,
              colLabels,
              cells: dp.map((r) => [...r]),
              activeCell: [i, w],
              dependencies: deps,
              formula: `dp[${i}][${w}] = max(${skip}, ${canTake ? `${it.v} + dp[${i - 1}][${w - it.w}]` : '—'}) = ${dp[i][w]}`,
            },
          });
        }
      }

      const pathCells: [number, number][] = [];
      const chosenNames: string[] = [];
      let cw = W;
      for (let i = items.length; i >= 1; i--) {
        pathCells.push([i, cw]);
        if (dp[i][cw] !== dp[i - 1][cw]) {
          chosenNames.push(items[i - 1].short);
          cw -= items[i - 1].w;
        }
      }
      chosenNames.reverse();

      tb.complete({
        line: 8,
        what: `Optimal 0/1 Knapsack value = ${dp[items.length][W]} for W = ${W} (picked: ${chosenNames.join(', ') || 'none'})`,
        why: 'Backtracking along changed rows reveals exact selected items.',
        next: 'Edit weights, values, or capacity in Custom Input to test any instance.',
        variables: { maxValue: dp[items.length][W], capacity: W, pickedItems: chosenNames.join(', ') || 'none' },
        state: {
          kind: 'dpGrid',
          rowLabels,
          colLabels,
          cells: dp.map((r) => [...r]),
          pathCells,
          formula: `Optimal = dp[${items.length}][${W}] = ${dp[items.length][W]}  (Items: ${chosenNames.join(' + ') || 'none'})`,
        },
      });
      return tb.build();
    },
  },

  // Category 10: Edit Distance (Levenshtein)
  {
    id: 'edit-distance',
    name: 'Edit Distance (Levenshtein DP)',
    category: 'dp',
    shortDesc: 'Computes minimum Insert, Delete, or Replace operations to transform one string into another.',
    intuition: 'Each cell looks at three neighbors: top (delete), left (insert), and top-left diagonal (match or replace).',
    visualKind: 'dpGrid',
    complexity: {
      best: 'O(m · n)',
      average: 'O(m · n)',
      worst: 'O(m · n)',
      space: 'O(m · n)',
      curveClass: 'O(n^2)',
      note: 'Powers spell checkers, DNA alignment, and git diff engines.',
    },
    inputConfig: {
      type: 'stringPair',
      maxLen: 12,
      patternMustFit: false,
      defaultDisplay: 'ALGORITHM | LOGARITHM',
      placeholder: 'ALGORITHM | LOGARITHM',
      helperText: 'Format: "WORD1 | WORD2" (up to 12 characters each)',
    },
    code: makeCode(
      [
        'def edit_distance(a, b):',
        '  dp = init_base_grid(len(a)+1, len(b)+1)',
        '  for i in range(1, len(a)+1):',
        '    for j in range(1, len(b)+1):',
        '      if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1]',
        '      else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
        '  return dp[len(a)][len(b)]',
      ],
      [
        'int editDist(string a, string b) {',
        '  auto dp = initBase(a.size()+1, b.size()+1);',
        '  for (int i = 1; i <= a.size(); ++i)',
        '    for (int j = 1; j <= b.size(); ++j)',
        '      if (a[i-1] == b[j-1]) dp[i][j] = dp[i-1][j-1];',
        '      else dp[i][j] = 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]});',
        '  return dp[a.size()][b.size()]; }',
      ],
      [
        'int editDist(String a, String b) {',
        '  int[][] dp = initBase(a.length()+1, b.length()+1);',
        '  for (int i = 1; i <= a.length(); i++)',
        '    for (int j = 1; j <= b.length(); j++)',
        '      if (a.charAt(i-1) == b.charAt(j-1)) dp[i][j] = dp[i-1][j-1];',
        '      else dp[i][j] = 1 + min3(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);',
        '  return dp[a.length()][b.length()]; }',
      ],
      [
        'fn edit_dist(a: &[u8], b: &[u8]) -> usize {',
        '  let mut dp = init_base(a.len() + 1, b.len() + 1);',
        '  for i in 1..=a.len() {',
        '    for j in 1..=b.len() {',
        '      dp[i][j] = if a[i-1] == b[j-1] { dp[i-1][j-1] }',
        '        else { 1 + dp[i-1][j].min(dp[i][j-1]).min(dp[i-1][j-1]) }; } }',
        '  dp[a.len()][b.len()] }',
      ],
      [
        'function editDistance(a, b) {',
        '  const dp = initBase(a.length + 1, b.length + 1);',
        '  for (let i = 1; i <= a.length; i++)',
        '    for (let j = 1; j <= b.length; j++)',
        '      dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1]',
        '        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);',
        '  return dp[a.length][b.length]; }',
      ]
    ),
    run(input) {
      const a = (input.text ?? 'ALGORITHM').toUpperCase().slice(0, 12);
      const b = (input.pattern ?? 'LOGARITHM').toUpperCase().slice(0, 12);
      const m = a.length;
      const n = b.length;
      const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
        Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
      );
      const rowLabels = ['""', ...a.split('')];
      const colLabels = ['""', ...b.split('')];
      const tb = new TraceBuilder(240);

      tb.init({
        line: 2,
        what: `Transform "${a}" -> "${b}" with base edit costs along row 0 and col 0`,
        why: 'Converting to/from empty string takes k insertions or deletions.',
        next: `Compare '${a[0]}' and '${b[0]}'.`,
        variables: { source: a, target: b },
        state: {
          kind: 'dpGrid',
          rowLabels,
          colLabels,
          cells: dp.map((r) => [...r]),
          formula: 'Match -> diagonal; Mismatch -> 1 + min(del, ins, rep)',
        },
      });

      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const match = a[i - 1] === b[j - 1];
          dp[i][j] = match ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
          tb.write({
            line: match ? 5 : 6,
            what: match
              ? `Match '${a[i - 1]}' == '${b[j - 1]}': carry diagonal dp[${i - 1}][${j - 1}] = ${dp[i][j]}`
              : `Mismatch '${a[i - 1]}' != '${b[j - 1]}': 1 + min(del=${dp[i - 1][j]}, ins=${dp[i][j - 1]}, rep=${dp[i - 1][j - 1]}) = ${dp[i][j]}`,
            why: match ? 'Zero edit cost when characters already align.' : 'Pick the cheapest single edit from the 3 solved subproblems.',
            next: 'Advance to next table cell.',
            variables: { i, j, charA: a[i - 1], charB: b[j - 1], cost: dp[i][j] },
            state: {
              kind: 'dpGrid',
              rowLabels,
              colLabels,
              cells: dp.map((r) => [...r]),
              activeCell: [i, j],
              dependencies: match ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1], [i - 1, j - 1]],
              formula: match
                ? `dp[${i}][${j}] = dp[${i - 1}][${j - 1}] = ${dp[i][j]}`
                : `dp[${i}][${j}] = 1 + min(${dp[i - 1][j]}, ${dp[i][j - 1]}, ${dp[i - 1][j - 1]}) = ${dp[i][j]}`,
            },
          });
        }
      }

      // Backtrack optimal edit alignment path
      const pathCells: [number, number][] = [];
      let ci = m;
      let cj = n;
      while (ci > 0 || cj > 0) {
        pathCells.push([ci, cj]);
        if (ci > 0 && cj > 0 && a[ci - 1] === b[cj - 1]) {
          ci--;
          cj--;
        } else if (ci > 0 && cj > 0 && dp[ci][cj] === dp[ci - 1][cj - 1] + 1) {
          ci--;
          cj--;
        } else if (ci > 0 && dp[ci][cj] === dp[ci - 1][cj] + 1) {
          ci--;
        } else {
          cj--;
        }
      }
      pathCells.push([0, 0]);

      tb.complete({
        line: 7,
        what: `Minimum Edit Distance("${a}", "${b}") = ${dp[m][n]}`,
        why: 'Bottom-right cell accumulates the globally optimal edit sequence.',
        next: 'Enter any two words in Custom Input to align them.',
        variables: { editDistance: dp[m][n] },
        state: {
          kind: 'dpGrid',
          rowLabels,
          colLabels,
          cells: dp.map((r) => [...r]),
          pathCells,
          formula: `Edit Distance("${a}", "${b}") = ${dp[m][n]} operations`,
        },
      });
      return tb.build();
    },
  },

  // Category 10: Coin Change (Minimum Coins)
  {
    id: 'coin-change',
    name: 'Coin Change (Min Coins DP)',
    category: 'dp',
    shortDesc: 'Builds minimum coin counts bottom-up from amount 0 up to target amount.',
    intuition: 'To make amount a cleanly, try every coin c <= a and take 1 + dp[a − c].',
    visualKind: 'array',
    complexity: {
      best: 'O(amount · k)',
      average: 'O(amount · k)',
      worst: 'O(amount · k)',
      space: 'O(amount)',
      curveClass: 'O(n)',
      note: 'Shows why Greedy fails on coins [1, 3, 4] for amount 6 (Greedy picks 4+1+1=3, DP finds 3+3=2!).',
    },
    inputConfig: {
      type: 'arrayWithTarget',
      minLen: 2,
      maxLen: 8,
      minVal: 1,
      maxVal: 50,
      defaultDisplay: '1, 3, 4, 6 | 14',
      placeholder: '1, 3, 4, 6 | 14',
      helperText: 'Format: "coin denominations | target amount" (target 1–24)',
    },
    code: makeCode(
      [
        'def coin_change(coins, amount):',
        '  dp = [inf] * (amount + 1); dp[0] = 0',
        '  for a in range(1, amount + 1):',
        '    for c in coins:',
        '      if c <= a:',
        '        dp[a] = min(dp[a], 1 + dp[a - c])',
        '  return dp[amount]',
      ],
      [
        'int coinChange(vector<int>& coins, int amt) {',
        '  vector<int> dp(amt + 1, INF); dp[0] = 0;',
        '  for (int a = 1; a <= amt; ++a)',
        '    for (int c : coins)',
        '      if (c <= a)',
        '        dp[a] = min(dp[a], 1 + dp[a - c]);',
        '  return dp[amt]; }',
      ],
      [
        'int coinChange(int[] coins, int amt) {',
        '  int[] dp = fill(INF); dp[0] = 0;',
        '  for (int a = 1; a <= amt; a++)',
        '    for (int c : coins)',
        '      if (c <= a)',
        '        dp[a] = Math.min(dp[a], 1 + dp[a - c]);',
        '  return dp[amt]; }',
      ],
      [
        'fn coin_change(coins: &[usize], amt: usize) -> i32 {',
        '  let mut dp = vec![INF; amt + 1]; dp[0] = 0;',
        '  for a in 1..=amt {',
        '    for &c in coins {',
        '      if c <= a {',
        '        dp[a] = dp[a].min(1 + dp[a - c]); } } }',
        '  dp[amt] }',
      ],
      [
        'function coinChange(coins, amt) {',
        '  const dp = Array(amt + 1).fill(Infinity); dp[0] = 0;',
        '  for (let a = 1; a <= amt; a++)',
        '    for (const c of coins)',
        '      if (c <= a)',
        '        dp[a] = Math.min(dp[a], 1 + dp[a - c]);',
        '  return dp[amt]; }',
      ]
    ),
    run(input) {
      const coins = [...new Set((input.array ?? [1, 3, 4, 6]).filter((c) => c > 0))].sort((a, b) => a - b);
      const effectiveCoins = coins.length > 0 ? coins : [1, 3, 4, 6];
      const amount = Math.max(1, Math.min(24, input.target ?? 14));
      const INF = 9999;
      const dp: number[] = Array(amount + 1).fill(INF);
      const lastCoin: number[] = Array(amount + 1).fill(-1);
      dp[0] = 0;
      const tb = new TraceBuilder(160);

      tb.init({
        line: 2,
        what: `Base case dp[0] = 0 using coins [${effectiveCoins.join(', ')}] toward target ${amount}`,
        why: '0 coins are needed to make amount 0; we build optimal answers for every sub-amount bottom-up.',
        next: `Solve dp[1] through dp[${amount}].`,
        variables: { coins: effectiveCoins.join(', '), target: amount },
        state: {
          kind: 'array',
          values: dp.map((v) => (v === INF ? 0 : v)),
          barMode: false,
          target: amount,
          sorted: [0],
          auxArray: { label: 'dp[amount]', values: dp.map((v) => (v === INF ? '∞' : v)) },
        },
      });

      for (let a = 1; a <= amount; a++) {
        let bestCoin = -1;
        for (const c of effectiveCoins) {
          if (c <= a && dp[a - c] !== INF && 1 + dp[a - c] < dp[a]) {
            dp[a] = 1 + dp[a - c];
            bestCoin = c;
          }
        }
        lastCoin[a] = bestCoin;
        const solved = dp[a] !== INF;
        tb.write({
          line: 6,
          what: solved
            ? `dp[${a}] = ${dp[a]} coin${dp[a] === 1 ? '' : 's'} (use coin ${bestCoin} + dp[${a - bestCoin}] = ${dp[a - bestCoin]})`
            : `dp[${a}] = ∞ — no combination of [${effectiveCoins.join(', ')}] sums to ${a}`,
          why: solved
            ? `Checked all coins <= ${a} and picked the minimum count.`
            : 'All smaller sub-amounts a − c are unreachable.',
          next: a < amount ? `Solve amount ${a + 1}.` : 'Reconstruct optimal coin breakdown.',
          variables: { amount: a, bestCoin: solved ? bestCoin : 'none', minCoins: solved ? dp[a] : '∞' },
          state: {
            kind: 'array',
            values: dp.map((v) => (v === INF ? 0 : v)),
            barMode: false,
            target: amount,
            active: [a],
            comparing: solved ? [a - bestCoin, a] : [a],
            sorted: Array.from({ length: a + 1 }, (_, i) => i).filter((i) => dp[i] !== INF),
            auxArray: { label: 'dp[amount]', values: dp.map((v) => (v === INF ? '∞' : v)), activeIndex: a },
          },
        });
      }

      const reachable = dp[amount] !== INF;
      const usedCoins: number[] = [];
      if (reachable) {
        let rem = amount;
        while (rem > 0 && lastCoin[rem] > 0) {
          usedCoins.push(lastCoin[rem]);
          rem -= lastCoin[rem];
        }
      }

      tb.complete({
        line: 7,
        what: reachable
          ? `Minimum coins for ${amount} is ${dp[amount]} (${usedCoins.join(' + ')})`
          : `Target ${amount} is unreachable with coins [${effectiveCoins.join(', ')}]`,
        why: 'Bottom-up DP evaluated every sub-amount once in O(amount · k).',
        next: 'Try non-canonical coin sets like "2, 5, 7 | 13" in Custom Input.',
        variables: {
          answer: reachable ? dp[amount] : -1,
          breakdown: reachable ? usedCoins.join(' + ') : 'unreachable',
        },
        state: {
          kind: 'array',
          values: dp.map((v) => (v === INF ? 0 : v)),
          barMode: false,
          target: amount,
          sorted: reachable ? [amount] : [],
          auxArray: { label: 'Final dp[amount]', values: dp.map((v) => (v === INF ? '∞' : v)), activeIndex: amount },
        },
      });
      return tb.build();
    },
  },

  // Category 11: Greedy — Activity Selection
  {
    id: 'activity-selection',
    name: 'Activity Selection (Greedy)',
    category: 'greedy',
    shortDesc: 'Sorts activities by earliest finish time to pack the maximum number of non-overlapping tasks.',
    intuition: 'Finishing as early as possible leaves the maximum remaining timeline for future activities—provably optimal by exchange argument.',
    visualKind: 'intervals',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(1)',
      curveClass: 'O(n log n)',
      note: 'Optimal greedy choice property: earliest finish always dominates.',
    },
    inputConfig: {
      type: 'intervals',
      defaultDisplay: DEFAULT_ACTIVITIES.map(([s, e]) => `${s}-${e}`).join(', '),
      placeholder: '1-4, 2-5, 3-7, 5-9, 8-11, 12-15',
      helperText: 'Format: "start-end, start-end, ..." (2–14 tasks; automatically sorted by finish time)',
    },
    code: makeCode(
      [
        'def activity_selection(acts):',
        '  acts.sort(key=lambda x: x[1])  # earliest finish',
        '  chosen = [acts[0]]; last_end = acts[0][1]',
        '  for s, e in acts[1:]:',
        '    if s >= last_end:',
        '      chosen.append((s, e)); last_end = e',
        '  return chosen',
      ],
      [
        'vector<Act> selectActivities(vector<Act>& a) {',
        '  sort(a.begin(), a.end(), byEnd);',
        '  vector<Act> res = {a[0]}; int lastEnd = a[0].end;',
        '  for (int i = 1; i < a.size(); ++i)',
        '    if (a[i].start >= lastEnd) {',
        '      res.push_back(a[i]); lastEnd = a[i].end; }',
        '  return res; }',
      ],
      [
        'List<Act> selectActivities(Act[] a) {',
        '  Arrays.sort(a, Comparator.comparingInt(x -> x.end));',
        '  List<Act> res = new ArrayList<>(); res.add(a[0]); int lastEnd = a[0].end;',
        '  for (int i = 1; i < a.length; i++)',
        '    if (a[i].start >= lastEnd) {',
        '      res.add(a[i]); lastEnd = a[i].end; }',
        '  return res; }',
      ],
      [
        'fn select_activities(mut a: Vec<(i32, i32)>) -> Vec<(i32, i32)> {',
        '  a.sort_by_key(|x| x.1);',
        '  let mut res = vec![a[0]]; let mut last_end = a[0].1;',
        '  for &(s, e) in &a[1..] {',
        '    if s >= last_end {',
        '      res.push((s, e)); last_end = e; } }',
        '  res }',
      ],
      [
        'function selectActivities(acts) {',
        '  acts.sort((a, b) => a[1] - b[1]);',
        '  const chosen = [acts[0]]; let lastEnd = acts[0][1];',
        '  for (const [s, e] of acts.slice(1))',
        '    if (s >= lastEnd) {',
        '      chosen.push([s, e]); lastEnd = e; }',
        '  return chosen; }',
      ]
    ),
    run(input) {
      const raw = (input.intervals ?? DEFAULT_ACTIVITIES)
        .map(([s, e]) => [s, e] as [number, number])
        .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      const domainMax = Math.max(...raw.map(([, e]) => e), 10) + 1;
      const acts = raw.map(([start, end], i) => ({
        id: `t${i + 1}`,
        label: `A${i + 1} [${start}, ${end}]`,
        start,
        end,
      }));
      const states: Record<string, 'idle' | 'active' | 'selected' | 'rejected'> = {};
      acts.forEach((a) => (states[a.id] = 'idle'));
      const tb = new TraceBuilder(80);

      states[acts[0].id] = 'selected';
      let lastEnd = acts[0].end;
      let count = 1;

      tb.init({
        line: 3,
        what: `Sort ${acts.length} tasks by earliest finish and pick ${acts[0].label} (ends t=${lastEnd})`,
        why: 'Earliest finish frees the schedule earliest for subsequent tasks.',
        next: acts.length > 1 ? `Inspect ${acts[1].label}.` : 'Done.',
        variables: { lastEnd, chosenCount: 1, totalTasks: acts.length },
        state: {
          kind: 'intervals',
          items: acts.map((a) => ({ ...a, state: states[a.id] })),
          sweepTime: lastEnd,
          domainMax,
        },
      });

      for (let i = 1; i < acts.length; i++) {
        const cur = acts[i];
        const fits = cur.start >= lastEnd;
        states[cur.id] = fits ? 'selected' : 'rejected';
        if (fits) {
          lastEnd = cur.end;
          count++;
        }
        tb.compare({
          line: fits ? 6 : 5,
          what: fits
            ? `Select ${cur.label}: start ${cur.start} >= lastEnd -> new cutoff t=${lastEnd}`
            : `Reject ${cur.label}: start ${cur.start} overlaps current busy window (ends ${lastEnd})`,
          why: fits ? 'Compatible with previous pick and finishes earliest among remaining options.' : 'Cannot overlap an already committed activity.',
          next: i + 1 < acts.length ? `Inspect ${acts[i + 1].label}.` : 'All activities evaluated.',
          variables: { activity: cur.label, fits, lastEnd, chosenCount: count },
          state: {
            kind: 'intervals',
            items: acts.map((a) => ({ ...a, state: states[a.id] })),
            sweepTime: lastEnd,
            domainMax,
          },
        });
      }

      tb.complete({
        line: 7,
        what: `Maximum ${count} of ${acts.length} non-overlapping activities scheduled greedily`,
        why: 'No other subset can pack more compatible intervals.',
        next: 'Enter your own schedule intervals in Custom Input.',
        variables: { maxActivities: count, totalActivities: acts.length },
        state: {
          kind: 'intervals',
          items: acts.map((a) => ({ ...a, state: states[a.id] })),
          sweepTime: lastEnd,
          domainMax,
        },
      });
      return tb.build();
    },
  },

  // Category 11: Huffman Coding (Real Dynamic Min-Heap Engine!)
  {
    id: 'huffman-coding',
    name: 'Huffman Coding (Compression Tree)',
    category: 'greedy',
    shortDesc: 'Repeatedly merges the two lowest-frequency symbols to build an optimal prefix-free binary code.',
    intuition: 'Frequent characters stay near the root (short bit codes) while rare characters sink deeper (longer bit codes).',
    visualKind: 'tree',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      curveClass: 'O(n log n)',
      note: 'Produces provably minimum expected bits per symbol for prefix-free codes.',
    },
    inputConfig: {
      type: 'freqMap',
      defaultDisplay: DEFAULT_HUFFMAN_FREQS.map((e) => `${e.symbol}:${e.freq}`).join(', '),
      placeholder: 'A:45, B:13, C:12, D:16, E:9, F:5',
      helperText: 'Format: "Symbol:Freq, ..." (2–9 symbols, e.g., A:45, B:13, C:12, D:16, E:9, F:5)',
    },
    code: makeCode(
      [
        'def huffman(freqs):',
        '  heap = [Node(ch, f) for ch, f in freqs]',
        '  while len(heap) > 1:',
        '    a = heappop(heap); b = heappop(heap)',
        '    heappush(heap, Node("*", a.f + b.f, a, b))',
        '  return heap[0]',
      ],
      [
        'Node* huffman(vector<pair<char,int>>& freqs) {',
        '  MinHeap pq = buildHeap(freqs);',
        '  while (pq.size() > 1) {',
        '    Node* a = pq.pop(); Node* b = pq.pop();',
        '    pq.push(new Node("*", a->f + b->f, a, b)); }',
        '  return pq.top(); }',
      ],
      [
        'Node huffman(Map<Character,Integer> freqs) {',
        '  PriorityQueue<Node> pq = buildHeap(freqs);',
        '  while (pq.size() > 1) {',
        '    Node a = pq.poll(), b = pq.poll();',
        '    pq.add(new Node("*", a.f + b.f, a, b)); }',
        '  return pq.peek(); }',
      ],
      [
        'fn huffman(freqs: &[(char, usize)]) -> Node {',
        '  let mut pq = build_heap(freqs);',
        '  while pq.len() > 1 {',
        '    let (a, b) = (pq.pop().unwrap(), pq.pop().unwrap());',
        '    pq.push(Node::merge(a, b)); }',
        '  pq.pop().unwrap() }',
      ],
      [
        'function huffman(freqs) {',
        '  const pq = buildMinHeap(freqs);',
        '  while (pq.length > 1) {',
        '    const a = popMin(pq), b = popMin(pq);',
        '    pq.push({ f: a.f + b.f, left: a, right: b }); }',
        '  return pq[0]; }',
      ]
    ),
    run(input) {
      const rawFreqs = input.freqMap ?? DEFAULT_HUFFMAN_FREQS;
      const tb = new TraceBuilder(80);

      interface HNode {
        id: string;
        symbol: string | null;
        freq: number;
        left: HNode | null;
        right: HNode | null;
      }

      let mergeUid = 0;
      const heap: HNode[] = rawFreqs
        .map((e) => ({
          id: `h-${e.symbol}`,
          symbol: e.symbol,
          freq: e.freq,
          left: null,
          right: null,
        }))
        .sort((a, b) => a.freq - b.freq || a.id.localeCompare(b.id));

      const leafCount = (n: HNode): number => {
        if (!n.left && !n.right) return 1;
        return (n.left ? leafCount(n.left) : 0) + (n.right ? leafCount(n.right) : 0);
      };
      const treeHeight = (n: HNode): number => {
        if (!n.left && !n.right) return 0;
        return 1 + Math.max(n.left ? treeHeight(n.left) : 0, n.right ? treeHeight(n.right) : 0);
      };

      const layoutForest = (
        roots: HNode[],
        activeId?: string,
        compareIds: Set<string> = new Set(),
        codes?: Record<string, string>,
        allDone = false
      ): TreeNodeVisual[] => {
        const sortedRoots = [...roots].sort((a, b) => b.freq - a.freq || a.id.localeCompare(b.id));
        const totalLeaves = sortedRoots.reduce((s, r) => s + leafCount(r), 0);
        const maxH = Math.max(...sortedRoots.map(treeHeight), 1);
        const out: TreeNodeVisual[] = [];
        let cursor = 0;

        const walk = (n: HNode, parentId: string | null, depth: number, edgeLabel?: string): number => {
          const y = roots.length === 1 && maxH > 0
            ? 12 + (depth / maxH) * 74
            : 22 + (depth / Math.max(maxH, 1)) * 62;

          let x: number;
          if (!n.left && !n.right) {
            x = totalLeaves === 1 ? 50 : 8 + (cursor / (totalLeaves - 1)) * 84;
            cursor++;
          } else {
            const lx = n.left ? walk(n.left, n.id, depth + 1, '0') : 50;
            const rx = n.right ? walk(n.right, n.id, depth + 1, '1') : lx;
            x = (lx + rx) / 2;
          }

          const state: TreeNodeVisual['state'] = allDone
            ? 'done'
            : n.id === activeId
            ? 'active'
            : compareIds.has(n.id)
            ? 'comparing'
            : n.left || n.right
            ? 'visited'
            : 'idle';

          out.push({
            id: n.id,
            value: n.symbol ? `${n.symbol}:${n.freq}` : String(n.freq),
            x,
            y,
            parentId,
            edgeLabel,
            badge: n.symbol && codes?.[n.symbol] ? codes[n.symbol] : undefined,
            state,
          });
          return x;
        };

        for (const r of sortedRoots) {
          walk(r, null, 0);
        }
        return out;
      };

      const labelOf = (n: HNode) => (n.symbol ? `${n.symbol}(${n.freq})` : `Node(${n.freq})`);

      tb.init({
        line: 2,
        what: `Load ${heap.length} symbols into min-heap: ${heap.map(labelOf).join(', ')}`,
        why: 'We always pop and merge the two smallest-frequency subtrees first.',
        next: `Merge smallest pair ${labelOf(heap[0])} and ${labelOf(heap[1])}.`,
        variables: { heapSize: heap.length, smallest: `${labelOf(heap[0])}, ${labelOf(heap[1])}` },
        state: {
          kind: 'tree',
          nodes: layoutForest(heap, undefined, new Set([heap[0].id, heap[1].id])),
        },
      });

      while (heap.length > 1) {
        heap.sort((a, b) => a.freq - b.freq || a.id.localeCompare(b.id));
        const a = heap.shift()!;
        const b = heap.shift()!;
        const merged: HNode = {
          id: `hm-${mergeUid++}`,
          symbol: null,
          freq: a.freq + b.freq,
          left: a,
          right: b,
        };
        heap.push(merged);
        heap.sort((u, v) => u.freq - v.freq || u.id.localeCompare(v.id));

        const nextCompare = heap.length > 1 ? new Set([heap[0].id, heap[1].id]) : new Set<string>();
        tb.merge({
          line: 5,
          what: `Merge ${labelOf(a)} + ${labelOf(b)} -> internal node ${merged.freq}`,
          why: 'Pushing the two rarest subtrees deeper minimizes weighted average bit length.',
          next:
            heap.length > 1
              ? `Next smallest pair: ${labelOf(heap[0])} and ${labelOf(heap[1])}.`
              : 'Single root remains — assign 0/1 prefix codes!',
          variables: { merged: `${a.freq} + ${b.freq} = ${merged.freq}`, heapSize: heap.length },
          auxSize: heap.length,
          state: {
            kind: 'tree',
            nodes: layoutForest(heap, merged.id, nextCompare),
          },
        });
      }

      const root = heap[0];
      const codes: Record<string, string> = {};
      let weightedBits = 0;
      let totalFreq = 0;
      const collectCodes = (n: HNode, prefix: string) => {
        if (n.symbol) {
          const code = prefix || '0';
          codes[n.symbol] = code;
          weightedBits += code.length * n.freq;
          totalFreq += n.freq;
          return;
        }
        if (n.left) collectCodes(n.left, prefix + '0');
        if (n.right) collectCodes(n.right, prefix + '1');
      };
      collectCodes(root, '');

      const codeSummary = Object.entries(codes)
        .sort((a, b) => a[1].length - b[1].length || a[0].localeCompare(b[0]))
        .map(([sym, code]) => `${sym}=${code}`);

      tb.complete({
        line: 6,
        what: `Huffman Tree complete (avg ${(weightedBits / Math.max(totalFreq, 1)).toFixed(2)} bits/symbol): ${codeSummary.join(', ')}`,
        why: 'Every code is prefix-free and frequent symbols sit closest to the root.',
        next: 'Enter custom symbol frequencies (e.g., E:30, T:22, A:18, O:14, Z:3) to rebuild.',
        variables: {
          totalWeight: root.freq,
          avgBits: Number((weightedBits / Math.max(totalFreq, 1)).toFixed(2)),
          codes: codeSummary.join(', '),
        },
        state: {
          kind: 'tree',
          nodes: layoutForest([root], undefined, new Set(), codes, true),
          traversalOrder: codeSummary,
        },
      });
      return tb.build();
    },
  },
];
