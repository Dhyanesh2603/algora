import { TraceBuilder } from '../emitter';
import { AlgorithmDefinition, BoardVisualState, Language, TreeNodeVisual } from '../types';

function makeCode(
  python: string[],
  cpp: string[],
  java: string[],
  rust: string[],
  javascript: string[]
): Record<Language, string[]> {
  return { python, cpp, java, rust, javascript };
}

const DEFAULT_MAZE: number[][] = [
  [0, 0, 1, 0, 0, 0, 0],
  [1, 0, 0, 0, 1, 1, 0],
  [0, 0, 1, 0, 0, 0, 0],
  [0, 1, 1, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 1, 0],
  [1, 1, 0, 1, 0, 0, 0],
  [0, 0, 0, 0, 1, 0, 0],
];

const DEFAULT_MAZE_STR = DEFAULT_MAZE.map((r) => r.join('')).join('; ');

export const BACKTRACKING_AND_RECURSION_ALGORITHMS: AlgorithmDefinition[] = [
  // Category 13: Backtracking — N-Queens
  {
    id: 'n-queens',
    name: 'N-Queens Backtracking',
    category: 'backtracking',
    shortDesc: 'Places N queens row-by-row, pruning attacked columns/diagonals and backtracking on dead ends.',
    intuition: 'Instead of testing every board combination, backtracking abandons invalid partial boards the moment a column or diagonal conflict appears.',
    visualKind: 'board',
    complexity: {
      best: 'O(N!)',
      average: 'O(N!)',
      worst: 'O(N!)',
      space: 'O(N)',
      curveClass: 'O(2^n)',
      note: 'Constraint pruning dramatically shrinks the factorial search tree.',
    },
    inputConfig: {
      type: 'number',
      minVal: 4,
      maxVal: 8,
      defaultDisplay: '5',
      placeholder: '5',
      helperText: 'Board size N (4 to 8, e.g., 5, 6, or 8)',
    },
    code: makeCode(
      [
        'def solve(row, cols, diag1, diag2):',
        '  if row == N: return True',
        '  for col in range(N):',
        '    if safe(row, col):',
        '      place_queen(row, col)',
        '      if solve(row + 1): return True',
        '      remove_queen(row, col)  # backtrack',
        '  return False',
      ],
      [
        'bool solve(int row) {',
        '  if (row == N) return true;',
        '  for (int col = 0; col < N; ++col) {',
        '    if (isSafe(row, col)) {',
        '      board[row][col] = 1;',
        '      if (solve(row + 1)) return true;',
        '      board[row][col] = 0; } }',
        '  return false; }',
      ],
      [
        'boolean solve(int row) {',
        '  if (row == N) return true;',
        '  for (int col = 0; col < N; col++) {',
        '    if (isSafe(row, col)) {',
        '      board[row][col] = 1;',
        '      if (solve(row + 1)) return true;',
        '      board[row][col] = 0; } }',
        '  return false; }',
      ],
      [
        'fn solve(row: usize, n: usize, board: &mut Vec<Vec<bool>>) -> bool {',
        '  if row == n { return true; }',
        '  for col in 0..n {',
        '    if is_safe(board, row, col) {',
        '      board[row][col] = true;',
        '      if solve(row + 1, n, board) { return true; }',
        '      board[row][col] = false; } }',
        '  false }',
      ],
      [
        'function solve(row) {',
        '  if (row === N) return true;',
        '  for (let col = 0; col < N; col++) {',
        '    if (isSafe(row, col)) {',
        '      board[row][col] = 1;',
        '      if (solve(row + 1)) return true;',
        '      board[row][col] = 0; } }',
        '  return false; }',
      ]
    ),
    run(input) {
      const N = Math.max(4, Math.min(8, input.n ?? 5));
      const queens: number[] = Array(N).fill(-1);
      const tb = new TraceBuilder(380);
      let backtracks = 0;
      const emitPrunes = N <= 6;

      const renderBoard = (tryR?: number, tryC?: number, conflict?: boolean): BoardVisualState => ({
        kind: 'board',
        rows: N,
        cols: N,
        cells: Array.from({ length: N }, (_, r) =>
          Array.from({ length: N }, (_, c) => {
            if (r === tryR && c === tryC) {
              return { value: conflict ? '×' : 'Q', state: conflict ? 'conflict' : 'active' };
            }
            if (queens[r] === c) return { value: 'Q', state: 'placed' };
            return { value: '', state: 'idle' };
          })
        ),
        caption: `${N}×${N} Board · Queens placed: ${queens.filter((c) => c >= 0).length} / ${N} · Backtracks: ${backtracks}`,
      });

      const isSafe = (r: number, c: number) => {
        for (let pr = 0; pr < r; pr++) {
          const pc = queens[pr];
          if (pc === c || Math.abs(pr - r) === Math.abs(pc - c)) return false;
        }
        return true;
      };

      tb.init({
        line: 1,
        what: `Start ${N}-Queens backtracking on a ${N}×${N} chessboard`,
        why: 'Placing one queen per row automatically enforces row uniqueness.',
        next: 'Try placing a queen at (0, 0).',
        variables: { N, row: 0, placed: 0 },
        state: renderBoard(),
      });

      const solve = (row: number): boolean => {
        if (row === N) return true;
        for (let col = 0; col < N; col++) {
          if (isSafe(row, col)) {
            queens[row] = col;
            tb.push({
              line: 5,
              what: `Place Queen at (${row}, ${col}) — no column or diagonal attacks`,
              why: 'Square is safe from all queens above.',
              next: row + 1 < N ? `Recurse to row ${row + 1}.` : `All ${N} queens placed!`,
              variables: { N, row, col, placed: row + 1, backtracks },
              depth: row + 1,
              state: renderBoard(row, col, false),
            });
            if (solve(row + 1)) return true;
            queens[row] = -1;
            backtracks++;
            tb.pop({
              line: 7,
              what: `Backtrack: remove Queen from (${row}, ${col})`,
              why: `No valid placement existed in row ${row + 1} under this branch.`,
              next: col + 1 < N ? `Try next column (${row}, ${col + 1}).` : `Backtrack further to row ${row - 1}.`,
              variables: { N, row, removedCol: col, placed: row, backtracks },
              depth: row,
              state: renderBoard(row, col, true),
            });
          } else if (emitPrunes) {
            tb.compare({
              line: 4,
              what: `Prune (${row}, ${col}) — attacked by an earlier queen`,
              why: 'Skipping conflicts avoids exploring doomed subtrees.',
              next: col + 1 < N ? `Check (${row}, ${col + 1}).` : `Row ${row} exhausted — backtrack.`,
              variables: { N, row, col, safe: false, backtracks },
              depth: row + 1,
              state: renderBoard(row, col, true),
            });
          }
        }
        return false;
      };

      const solved = solve(0);
      tb.complete({
        line: 2,
        what: solved
          ? `${N}-Queens solution found! Columns: [${queens.join(', ')}]`
          : `No solution exists for N = ${N}`,
        why: solved
          ? `All ${N} queens are mutually non-attacking across rows, columns, and diagonals.`
          : 'Search space exhausted.',
        next: 'Try changing N (e.g., 6 or 8) in Custom Input to see backtracking scale.',
        variables: { N, solved, solution: queens.join(', '), backtracks },
        state: renderBoard(),
      });
      return tb.build();
    },
  },

  // Category 13: Rat in a Maze
  {
    id: 'rat-maze',
    name: 'Rat in a Maze (Path Backtracking)',
    category: 'backtracking',
    shortDesc: 'Explores open corridors right/down/left/up, undoing footprints whenever hitting a wall or dead end.',
    intuition: 'DFS with state restoration cleanly separates dead-end exploration from the final escape path.',
    visualKind: 'board',
    complexity: {
      best: 'O(R + C)',
      average: 'O(2^(R·C))',
      worst: 'O(4^(R·C))',
      space: 'O(R · C)',
      curveClass: 'O(2^n)',
      note: 'Visited marking prevents revisiting cells in cycles.',
    },
    inputConfig: {
      type: 'maze',
      defaultDisplay: DEFAULT_MAZE_STR,
      placeholder: '7  or  00100; 10001; 00110; 01000; 00010',
      helperText: 'Enter grid size (4–8) or rows of 0 (open) & 1 (wall) separated by ";"',
    },
    code: makeCode(
      [
        'def find_path(r, c):',
        '  if (r, c) == (R-1, C-1): return True',
        '  path.add((r, c))',
        '  for dr, dc in [(0,1), (1,0), (0,-1), (-1,0)]:',
        '    if open_cell(r+dr, c+dc) and find_path(r+dr, c+dc):',
        '      return True',
        '  path.remove((r, c))  # backtrack',
        '  return False',
      ],
      [
        'bool findPath(int r, int c) {',
        '  if (r == R-1 && c == C-1) return true;',
        '  visited[r][c] = true;',
        '  for (auto [dr, dc] : dirs)',
        '    if (isOpen(r+dr, c+dc) && findPath(r+dr, c+dc))',
        '      return true;',
        '  visited[r][c] = false;',
        '  return false; }',
      ],
      [
        'boolean findPath(int r, int c) {',
        '  if (r == R-1 && c == C-1) return true;',
        '  visited[r][c] = true;',
        '  for (int[] d : dirs)',
        '    if (isOpen(r+d[0], c+d[1]) && findPath(r+d[0], c+d[1]))',
        '      return true;',
        '  visited[r][c] = false;',
        '  return false; }',
      ],
      [
        'fn find_path(r: usize, c: usize, grid: &mut Grid) -> bool {',
        '  if (r, c) == (R - 1, C - 1) { return true; }',
        '  grid.mark(r, c);',
        '  for (dr, dc) in DIRS {',
        '    if grid.open(r + dr, c + dc) && find_path(r + dr, c + dc, grid) { return true; } }',
        '  grid.unmark(r, c);',
        '  false }',
      ],
      [
        'function findPath(r, c) {',
        '  if (r === R - 1 && c === C - 1) return true;',
        '  path.add(`${r},${c}`);',
        '  for (const [dr, dc] of DIRS)',
        '    if (isOpen(r+dr, c+dc) && findPath(r+dr, c+dc)) return true;',
        '  path.delete(`${r},${c}`);',
        '  return false; }',
      ]
    ),
    run(input) {
      const maze = (input.mazeGrid ?? DEFAULT_MAZE).map((row) => [...row]);
      const R = maze.length;
      const C = maze[0].length;
      maze[0][0] = 0;
      maze[R - 1][C - 1] = 0;

      const inPath = new Set<string>();
      const dead = new Set<string>();
      const tb = new TraceBuilder(280);

      const render = (ar?: number, ac?: number): BoardVisualState => ({
        kind: 'board',
        rows: R,
        cols: C,
        cells: Array.from({ length: R }, (_, r) =>
          Array.from({ length: C }, (_, c) => {
            const k = `${r},${c}`;
            if (maze[r][c] === 1) return { value: '#', state: 'wall' };
            if (r === ar && c === ac) return { value: 'R', state: 'active' };
            if (inPath.has(k)) return { value: r === R - 1 && c === C - 1 ? '★' : '•', state: 'path' };
            if (dead.has(k)) return { value: '×', state: 'conflict' };
            if (r === R - 1 && c === C - 1) return { value: '★', state: 'placed' };
            return { value: '', state: 'idle' };
          })
        ),
        caption: `${R}×${C} Maze · Path length: ${inPath.size} · Dead-ends pruned: ${dead.size}`,
      });

      tb.init({
        line: 1,
        what: `Start ${R}×${C} maze search at (0, 0) aiming for exit ★ at (${R - 1}, ${C - 1})`,
        why: 'Dark cells are walls; we explore right, down, left, up recursively.',
        next: 'Explore open neighbors from (0, 0).',
        variables: { r: 0, c: 0, goal: `(${R - 1},${C - 1})` },
        state: render(0, 0),
      });

      const dirs = [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ];
      const visited = new Set<string>();

      const dfs = (r: number, c: number): boolean => {
        const k = `${r},${c}`;
        inPath.add(k);
        visited.add(k);
        tb.visit({
          line: 3,
          what: `Step into cell (${r}, ${c})`,
          why: r === R - 1 && c === C - 1 ? 'Reached the goal exit!' : 'Extend current candidate path.',
          next: r === R - 1 && c === C - 1 ? 'Return True up the call stack.' : 'Probe neighboring open cells.',
          variables: { r, c, pathLen: inPath.size },
          depth: inPath.size,
          state: render(r, c),
        });

        if (r === R - 1 && c === C - 1) return true;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          const nk = `${nr},${nc}`;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && maze[nr][nc] === 0 && !visited.has(nk)) {
            if (dfs(nr, nc)) return true;
          }
        }
        inPath.delete(k);
        dead.add(k);
        tb.pop({
          line: 7,
          what: `Dead end at (${r}, ${c}) — backtrack`,
          why: 'All unvisited exits from this cell are blocked.',
          next: 'Return to parent cell and try another direction.',
          variables: { backtrackedFrom: k, pathLen: inPath.size },
          depth: inPath.size,
          state: render(),
        });
        return false;
      };

      const found = dfs(0, 0);
      tb.complete({
        line: found ? 2 : 8,
        what: found
          ? `Escape path found in ${inPath.size} steps (${dead.size} dead-end cells pruned)`
          : `No escape path exists in this ${R}×${C} maze (${dead.size} cells explored)`,
        why: found
          ? 'Backtracking kept only the exact valid corridor cells.'
          : 'Walls completely separate the start from the exit.',
        next: 'Enter a custom 0/1 grid or click New Random to solve another maze.',
        variables: { found, pathLength: inPath.size, pruned: dead.size },
        state: render(),
      });
      return tb.build();
    },
  },

  // Category 14: Recursion — Fibonacci Call Tree
  {
    id: 'recursion-fib',
    name: 'Fibonacci Recursion Tree',
    category: 'recursion',
    shortDesc: 'Visualizes stack frames, overlapping subproblems, and return value bubbling for fib(n).',
    intuition: 'Seeing repeated subcalls like fib(3) and fib(2) recomputed across branches immediately explains why naive recursion explodes to O(2^n).',
    visualKind: 'tree',
    complexity: {
      best: 'O(2^n)',
      average: 'O(2^n)',
      worst: 'O(2^n)',
      space: 'O(n) stack depth',
      curveClass: 'O(2^n)',
      note: 'Shows call stack depth vs exponential total calls.',
    },
    inputConfig: {
      type: 'number',
      minVal: 2,
      maxVal: 6,
      defaultDisplay: '5',
      placeholder: '5',
      helperText: 'Enter n between 2 and 6 (e.g., 5 produces 15 calls; 6 produces 25 calls)',
    },
    code: makeCode(
      [
        'def fib(n):',
        '  if n <= 1: return n',
        '  left = fib(n - 1)',
        '  right = fib(n - 2)',
        '  return left + right',
      ],
      [
        'int fib(int n) {',
        '  if (n <= 1) return n;',
        '  int left = fib(n - 1);',
        '  int right = fib(n - 2);',
        '  return left + right; }',
      ],
      [
        'int fib(int n) {',
        '  if (n <= 1) return n;',
        '  int left = fib(n - 1);',
        '  int right = fib(n - 2);',
        '  return left + right; }',
      ],
      [
        'fn fib(n: u32) -> u32 {',
        '  if n <= 1 { return n; }',
        '  let left = fib(n - 1);',
        '  let right = fib(n - 2);',
        '  left + right }',
      ],
      [
        'function fib(n) {',
        '  if (n <= 1) return n;',
        '  const left = fib(n - 1);',
        '  const right = fib(n - 2);',
        '  return left + right; }',
      ]
    ),
    run(input) {
      const targetN = Math.max(2, Math.min(6, input.n ?? 5));
      const tb = new TraceBuilder(200);

      // Precompute exact subtree leaf counts so every node gets collision-free x, y coordinates!
      interface PlanNode {
        id: string;
        n: number;
        depth: number;
        parentId: string | null;
        left?: PlanNode;
        right?: PlanNode;
        x: number;
        y: number;
      }
      let planId = 0;
      let maxDepth = 0;
      const buildPlan = (k: number, depth: number, parentId: string | null): PlanNode => {
        maxDepth = Math.max(maxDepth, depth);
        const node: PlanNode = { id: `f${planId++}`, n: k, depth, parentId, x: 50, y: 12 };
        if (k > 1) {
          node.left = buildPlan(k - 1, depth + 1, node.id);
          node.right = buildPlan(k - 2, depth + 1, node.id);
        }
        return node;
      };
      const planRoot = buildPlan(targetN, 0, null);
      let leafCursor = 0;
      const totalLeaves = (function countLeaves(p: PlanNode): number {
        if (!p.left && !p.right) return 1;
        return (p.left ? countLeaves(p.left) : 0) + (p.right ? countLeaves(p.right) : 0);
      })(planRoot);
      const assignPos = (p: PlanNode): number => {
        p.y = maxDepth === 0 ? 45 : 10 + (p.depth / maxDepth) * 78;
        if (!p.left && !p.right) {
          const x = totalLeaves === 1 ? 50 : 6 + (leafCursor / (totalLeaves - 1)) * 88;
          leafCursor++;
          p.x = x;
          return x;
        }
        const lx = p.left ? assignPos(p.left) : 50;
        const rx = p.right ? assignPos(p.right) : lx;
        p.x = (lx + rx) / 2;
        return p.x;
      };
      assignPos(planRoot);

      const nodes: TreeNodeVisual[] = [];
      const stack: { id: string; label: string; args: string; active: boolean }[] = [];

      const solve = (p: PlanNode): number => {
        const node: TreeNodeVisual = {
          id: p.id,
          value: `f(${p.n})`,
          x: p.x,
          y: p.y,
          parentId: p.parentId,
          state: 'active',
        };
        nodes.push(node);
        stack.forEach((f) => (f.active = false));
        stack.push({ id: p.id, label: 'fib', args: `n=${p.n}`, active: true });

        tb.recurse({
          line: 1,
          what: `Call fib(${p.n}) — push new stack frame`,
          why: p.n <= 1 ? 'Base case reached!' : `Must compute fib(${p.n - 1}) and fib(${p.n - 2}) before returning.`,
          next: p.n <= 1 ? `Return base value ${p.n}.` : `Recurse left into fib(${p.n - 1}).`,
          variables: { n: p.n, stackDepth: stack.length, totalCalls: nodes.length },
          depth: stack.length,
          callStack: stack,
          state: { kind: 'tree', nodes: nodes.map((x2) => ({ ...x2 })) },
        });

        if (p.n <= 1) {
          node.state = 'done';
          node.badge = `=${p.n}`;
          tb.returnFrame({
            line: 2,
            what: `Base case fib(${p.n}) returns ${p.n}`,
            why: 'No further recursion needed for n <= 1.',
            next: 'Pop stack frame and hand value back to caller.',
            variables: { n: p.n, returnVal: p.n, stackDepth: stack.length },
            depth: stack.length,
            callStack: stack,
            state: { kind: 'tree', nodes: nodes.map((x2) => ({ ...x2 })) },
          });
          stack.pop();
          if (stack.length) stack[stack.length - 1].active = true;
          return p.n;
        }

        node.state = 'visited';
        const l = solve(p.left!);
        const r = solve(p.right!);
        const ans = l + r;
        node.state = 'done';
        node.badge = `=${ans}`;
        tb.returnFrame({
          line: 5,
          what: `fib(${p.n}) combines ${l} + ${r} and returns ${ans}`,
          why: 'Both recursive subtrees have returned their results.',
          next: stack.length > 1 ? 'Pop frame and return to parent.' : 'Top-level call complete!',
          variables: { n: p.n, left: l, right: r, returnVal: ans },
          depth: stack.length,
          callStack: stack,
          state: { kind: 'tree', nodes: nodes.map((x2) => ({ ...x2 })) },
        });
        stack.pop();
        if (stack.length) stack[stack.length - 1].active = true;
        return ans;
      };

      const finalAns = solve(planRoot);
      tb.complete({
        line: 5,
        what: `fib(${targetN}) = ${finalAns} required ${nodes.length} total recursive calls`,
        why: 'Repeated subtrees expose exponential overlapping work that memoization eliminates.',
        next: 'Compare with Dynamic Programming or test fib(6) in Custom Input.',
        variables: { n: targetN, result: finalAns, totalCalls: nodes.length },
        state: { kind: 'tree', nodes: nodes.map((x2) => ({ ...x2, state: 'done' })) },
      });
      return tb.build();
    },
  },

  // Category 14: Tower of Hanoi
  {
    id: 'tower-of-hanoi',
    name: 'Tower of Hanoi',
    category: 'recursion',
    shortDesc: 'Moves n disks from peg A to C via peg B using the 2^n − 1 recursive recurrence.',
    intuition: 'To move disk n, recursively park the top n−1 disks on the auxiliary peg, move disk n once, then move the n−1 stack on top.',
    visualKind: 'stackQueue',
    complexity: {
      best: 'O(2^n)',
      average: 'O(2^n)',
      worst: 'O(2^n)',
      space: 'O(n)',
      curveClass: 'O(2^n)',
      note: 'Minimum possible moves is strictly 2^n − 1 (15 moves for 4 disks, 31 for 5).',
    },
    inputConfig: {
      type: 'number',
      minVal: 2,
      maxVal: 6,
      defaultDisplay: '4',
      placeholder: '4',
      helperText: 'Number of disks (2 to 6; requires 2^n − 1 moves)',
    },
    code: makeCode(
      [
        'def hanoi(n, src, aux, dst):',
        '  if n == 0: return',
        '  hanoi(n - 1, src, dst, aux)',
        '  move_disk(src, dst)',
        '  hanoi(n - 1, aux, src, dst)',
      ],
      [
        'void hanoi(int n, char src, char aux, char dst) {',
        '  if (n == 0) return;',
        '  hanoi(n - 1, src, dst, aux);',
        '  moveDisk(src, dst);',
        '  hanoi(n - 1, aux, src, dst); }',
      ],
      [
        'void hanoi(int n, char src, char aux, char dst) {',
        '  if (n == 0) return;',
        '  hanoi(n - 1, src, dst, aux);',
        '  moveDisk(src, dst);',
        '  hanoi(n - 1, aux, src, dst); }',
      ],
      [
        'fn hanoi(n: u32, src: char, aux: char, dst: char) {',
        '  if n == 0 { return; }',
        '  hanoi(n - 1, src, dst, aux);',
        '  move_disk(src, dst);',
        '  hanoi(n - 1, aux, src, dst); }',
      ],
      [
        'function hanoi(n, src, aux, dst) {',
        '  if (n === 0) return;',
        '  hanoi(n - 1, src, dst, aux);',
        '  moveDisk(src, dst);',
        '  hanoi(n - 1, aux, src, dst); }',
      ]
    ),
    run(input) {
      const disks = Math.max(2, Math.min(6, input.n ?? 4));
      const totalOptimal = Math.pow(2, disks) - 1;
      const pegs: Record<string, number[]> = {
        A: Array.from({ length: disks }, (_, i) => disks - i),
        B: [],
        C: [],
      };
      const tb = new TraceBuilder(120);
      let moves = 0;

      const snap = (movedDisk?: number) => ({
        kind: 'stackQueue' as const,
        mode: 'queue' as const,
        items: ['A', 'B', 'C'].map((p) => ({
          id: p,
          value: `Peg ${p}: [${pegs[p].join(', ') || 'empty'}]`,
          meta: `${pegs[p].length} disk${pegs[p].length === 1 ? '' : 's'}`,
          state: pegs[p].includes(movedDisk ?? -1) ? ('active' as const) : ('idle' as const),
        })),
        secondaryItems: { label: `Moves (2^${disks} − 1 = ${totalOptimal})`, values: [moves, '/', totalOptimal] },
      });

      tb.init({
        line: 1,
        what: `Start Tower of Hanoi: ${disks} disks stacked on Peg A`,
        why: 'Never place a larger disk atop a smaller disk.',
        next: `Recursively move top ${disks - 1} disks to Peg B.`,
        variables: { n: disks, moves: 0, optimalMoves: totalOptimal },
        state: snap(),
      });

      const hanoi = (n: number, src: string, aux: string, dst: string, depth: number) => {
        if (n === 0) return;
        hanoi(n - 1, src, dst, aux, depth + 1);
        const disk = pegs[src].pop()!;
        pegs[dst].push(disk);
        moves++;
        tb.swap({
          line: 4,
          what: `Move #${moves}: Disk ${disk} from Peg ${src} -> Peg ${dst}`,
          why: `Smaller disks were cleared out of the way to peg ${aux}.`,
          next: moves < totalOptimal ? 'Continue recursive transfer.' : `All ${disks} disks now stand on Peg C!`,
          variables: { move: moves, disk, from: src, to: dst },
          depth,
          state: snap(disk),
        });
        hanoi(n - 1, aux, src, dst, depth + 1);
      };

      hanoi(disks, 'A', 'B', 'C', 1);
      tb.complete({
        line: 5,
        what: `Tower of Hanoi (${disks} disks) solved in exactly ${moves} (2^${disks} − 1) optimal moves`,
        why: 'Recurrence T(n) = 2T(n−1) + 1 guarantees optimality.',
        next: 'Try 5 or 6 disks in Custom Input to watch moves double each disk.',
        variables: { disks, totalMoves: moves },
        state: snap(),
      });
      return tb.build();
    },
  },
];
