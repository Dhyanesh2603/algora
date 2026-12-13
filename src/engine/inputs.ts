import {
  AlgorithmDefinition,
  AlgorithmInputConfig,
  AlgorithmRuntimeInput,
  GraphInputEdge,
  InputPreset,
} from './types';

function seededRand(seed: number): () => number {
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateArrayPreset(preset: InputPreset, size = 14, seed = 42): number[] {
  const rand = seededRand(seed);
  const clamped = Math.max(4, Math.min(32, size));

  switch (preset) {
    case 'sorted':
      return Array.from({ length: clamped }, (_, i) => 8 + i * 6);
    case 'reverse':
      return Array.from({ length: clamped }, (_, i) => 8 + (clamped - 1 - i) * 6);
    case 'nearlySorted': {
      const arr = Array.from({ length: clamped }, (_, i) => 10 + i * 6);
      if (clamped >= 6) {
        [arr[1], arr[2]] = [arr[2], arr[1]];
        const mid = Math.floor(clamped / 2);
        [arr[mid], arr[mid + 1]] = [arr[mid + 1], arr[mid]];
        [arr[clamped - 2], arr[clamped - 3]] = [arr[clamped - 3], arr[clamped - 2]];
      } else if (clamped >= 4) {
        [arr[1], arr[2]] = [arr[2], arr[1]];
      }
      return arr;
    }
    case 'duplicates': {
      const pool = [14, 28, 42, 56, 70, 84];
      return Array.from(
        { length: clamped },
        (_, i) => pool[(i * 3 + Math.floor(rand() * pool.length)) % pool.length]
      );
    }
    case 'random':
    default:
      return Array.from({ length: clamped }, () => Math.floor(rand() * 86) + 9);
  }
}

export function generateSolvableMaze(size: number, seed = 42): number[][] {
  const N = Math.max(4, Math.min(8, size));
  const rand = seededRand(seed * 97 + N * 13);
  const grid: number[][] = Array.from({ length: N }, () => Array(N).fill(1));

  // Carve a guaranteed winding escape corridor from (0,0) to (N-1,N-1)
  let r = 0;
  let c = 0;
  grid[0][0] = 0;
  const path = new Set<string>(['0,0']);
  while (r < N - 1 || c < N - 1) {
    const canDown = r < N - 1;
    const canRight = c < N - 1;
    let moveDown = false;
    if (canDown && canRight) {
      moveDown = rand() < 0.5;
    } else if (canDown) {
      moveDown = true;
    }
    if (moveDown) r++;
    else c++;
    grid[r][c] = 0;
    path.add(`${r},${c}`);
  }

  // Open extra branches and dead-end pockets so backtracking visibly prunes dead ends
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      if (path.has(`${i},${j}`)) continue;
      if (rand() < 0.46) grid[i][j] = 0;
    }
  }
  grid[0][0] = 0;
  grid[N - 1][N - 1] = 0;
  return grid;
}

export function formatMazeGrid(grid: number[][]): string {
  return grid.map((row) => row.join('')).join('; ');
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  input?: AlgorithmRuntimeInput;
}

function parseIntList(raw: string): number[] | null {
  const parts = raw
    .replace(/[\[\]()]/g, ' ')
    .split(/[\s,]+/)
    .filter(Boolean);
  if (parts.length === 0) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n) || !Number.isInteger(n))) return null;
  return nums;
}

function parseGraphEdges(
  raw: string,
  weighted: boolean,
  allowNegative: boolean
): {
  nodes: string[];
  edges: GraphInputEdge[];
  start?: string;
  goal?: string;
  error?: string;
} {
  const [edgeSection, metaSection] = raw.split('|').map((s) => s.trim());
  if (!edgeSection) {
    return { nodes: [], edges: [], error: 'Provide at least one edge (e.g., A-B:4, B-C:2).' };
  }

  const tokens = edgeSection
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length < 1 || tokens.length > 26) {
    return { nodes: [], edges: [], error: 'Enter between 1 and 26 edges separated by commas.' };
  }

  const nodeOrder: string[] = [];
  const addNode = (id: string) => {
    if (!nodeOrder.includes(id)) nodeOrder.push(id);
  };
  const edges: GraphInputEdge[] = [];

  for (const tok of tokens) {
    // Supports: A-B:4, A->B:4, A-B:-3, A-B (weight=1), A B 4
    let from = '';
    let to = '';
    let weight: number | undefined;

    const arrowMatch = tok.match(/^([A-Za-z0-9_]+)\s*(?:->|-|–|—)\s*([A-Za-z0-9_]+)(?:\s*[:=]\s*(-?\d+))?$/);
    const spaceMatch = tok.match(/^([A-Za-z0-9_]+)\s+([A-Za-z0-9_]+)(?:\s+(-?\d+))?$/);
    const m = arrowMatch ?? spaceMatch;
    if (!m) {
      return {
        nodes: [],
        edges: [],
        error: weighted
          ? `Could not parse edge "${tok}". Use format "A-B:4" or "A->B:-2".`
          : `Could not parse edge "${tok}". Use format "A-B" or "A->B".`,
      };
    }

    from = m[1].toUpperCase().slice(0, 4);
    to = m[2].toUpperCase().slice(0, 4);
    if (from === to) {
      return { nodes: [], edges: [], error: `Self-loop "${tok}" is not supported.` };
    }
    if (weighted) {
      weight = m[3] !== undefined ? Number(m[3]) : 1;
      if (!Number.isInteger(weight) || weight < -99 || weight > 999) {
        return { nodes: [], edges: [], error: `Edge weight in "${tok}" must be an integer between -99 and 999.` };
      }
      if (!allowNegative && weight < 0) {
        return {
          nodes: [],
          edges: [],
          error: `Negative weight "${tok}" is not allowed for this algorithm (try Bellman-Ford for negative weights).`,
        };
      }
    }
    addNode(from);
    addNode(to);
    edges.push(weighted ? { from, to, weight } : { from, to });
  }

  if (nodeOrder.length < 2 || nodeOrder.length > 14) {
    return { nodes: [], edges: [], error: 'Graph must have between 2 and 14 distinct vertices.' };
  }

  let start: string | undefined;
  let goal: string | undefined;
  if (metaSection) {
    const cleaned = metaSection.replace(/^(start|from|src)\s*[:=]\s*/i, '').trim();
    const pairMatch = cleaned.match(/^([A-Za-z0-9_]+)\s*(?:->|-|to|,|\s+)\s*([A-Za-z0-9_]+)$/i);
    if (pairMatch) {
      start = pairMatch[1].toUpperCase().slice(0, 4);
      goal = pairMatch[2].toUpperCase().slice(0, 4);
    } else {
      const single = cleaned.match(/^([A-Za-z0-9_]+)$/);
      if (single) {
        start = single[1].toUpperCase().slice(0, 4);
      } else {
        return {
          nodes: [],
          edges: [],
          error: 'After "|", specify start node (e.g., "| A") or path ("| A -> F").',
        };
      }
    }
    if (start && !nodeOrder.includes(start)) {
      return { nodes: [], edges: [], error: `Start vertex "${start}" is not in the graph edges.` };
    }
    if (goal && !nodeOrder.includes(goal)) {
      return { nodes: [], edges: [], error: `Goal vertex "${goal}" is not in the graph edges.` };
    }
  }

  return { nodes: nodeOrder, edges, start, goal };
}

export function parseCustomInput(
  raw: string,
  config: AlgorithmInputConfig
): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a value before applying custom input.' };
  }

  const minLen = config.minLen ?? 2;
  const maxLen = config.maxLen ?? 32;
  const minVal = config.minVal ?? -9999;
  const maxVal = config.maxVal ?? 9999;

  if (config.type === 'array') {
    const nums = parseIntList(trimmed);
    if (!nums || nums.length < minLen || nums.length > maxLen) {
      return {
        valid: false,
        error: `Enter between ${minLen} and ${maxLen} integers separated by commas (e.g., 42, 17, 65, 23).`,
      };
    }
    if (nums.some((n) => n < minVal || n > maxVal)) {
      return { valid: false, error: `Values must be between ${minVal} and ${maxVal}.` };
    }
    return { valid: true, input: { array: nums } };
  }

  if (config.type === 'arrayWithTarget') {
    const [arrPart, targetPart] = trimmed.split('|').map((s) => s.trim());
    if (!arrPart || !targetPart) {
      return {
        valid: false,
        error: 'Use format "numbers | target" (e.g., 12, 24, 38, 51, 64 | 38).',
      };
    }
    const nums = parseIntList(arrPart);
    const target = Number(targetPart);
    if (!nums || nums.length < minLen || nums.length > maxLen) {
      return { valid: false, error: `Provide ${minLen}–${maxLen} integers before the "|" separator.` };
    }
    if (nums.some((n) => n < minVal || n > maxVal)) {
      return { valid: false, error: `Array values must be between ${minVal} and ${maxVal}.` };
    }
    if (!Number.isInteger(target) || target < -99999 || target > 99999) {
      return { valid: false, error: 'Target after "|" must be a valid integer.' };
    }
    return { valid: true, input: { array: nums, target } };
  }

  if (config.type === 'stringPair') {
    const [text, pattern] = trimmed.split('|').map((s) => s.trim().toUpperCase());
    if (!text || !pattern) {
      return { valid: false, error: 'Use format "TEXT | PATTERN" (e.g., ABABDABACD | ABAC).' };
    }
    const maxStrLen = config.maxLen ?? 36;
    if (text.length < 2 || text.length > maxStrLen || pattern.length < 1 || pattern.length > maxStrLen) {
      return {
        valid: false,
        error: `Strings must be 2–${maxStrLen} characters (pattern 1–${maxStrLen}).`,
      };
    }
    if (config.patternMustFit && pattern.length > text.length) {
      return {
        valid: false,
        error: `Pattern length (${pattern.length}) cannot exceed text length (${text.length}).`,
      };
    }
    return { valid: true, input: { text, pattern } };
  }

  if (config.type === 'number') {
    const n = Number(trimmed);
    const lo = config.minVal ?? 2;
    const hi = config.maxVal ?? 100;
    if (!Number.isInteger(n) || n < lo || n > hi) {
      return { valid: false, error: `Enter a whole number between ${lo} and ${hi}.` };
    }
    return { valid: true, input: { n } };
  }

  if (config.type === 'numberPair') {
    const parts = trimmed
      .split(/[\s,|]+/)
      .filter(Boolean)
      .map(Number);
    const lo = config.minVal ?? 1;
    const hi = config.maxVal ?? 100000;
    if (parts.length !== 2 || parts.some((n) => !Number.isInteger(n) || n < lo || n > hi)) {
      return { valid: false, error: `Enter two integers between ${lo} and ${hi} (e.g., 1071, 462).` };
    }
    return { valid: true, input: { a: parts[0], b: parts[1] } };
  }

  if (config.type === 'intervals') {
    // Supports "1-4, 2-6, 8-10" OR "[1,4], [2,6], [8,10]"
    const pairs: [number, number][] = [];
    const bracketMatches = [...trimmed.matchAll(/[\[(]\s*(-?\d+)\s*[,:-]\s*(-?\d+)\s*[\])]/g)];
    if (bracketMatches.length > 0) {
      for (const m of bracketMatches) {
        pairs.push([Number(m[1]), Number(m[2])]);
      }
    } else {
      const chunks = trimmed
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const ch of chunks) {
        const m = ch.match(/^(-?\d+)\s*(?:-|\.\.|:)\s*(-?\d+)$/);
        if (!m) {
          return {
            valid: false,
            error: `Invalid interval "${ch}". Use format "1-4, 2-6, 8-10" or "[1,4], [2,6]".`,
          };
        }
        pairs.push([Number(m[1]), Number(m[2])]);
      }
    }
    if (pairs.length < 2 || pairs.length > 14) {
      return { valid: false, error: 'Enter between 2 and 14 intervals (e.g., 1-4, 2-6, 5-8, 10-13).' };
    }
    for (const [s, e] of pairs) {
      if (!Number.isInteger(s) || !Number.isInteger(e) || s < 0 || e <= s || e > 200) {
        return { valid: false, error: `Each interval [start, end] must satisfy 0 <= start < end <= 200 (got [${s}, ${e}]).` };
      }
    }
    return { valid: true, input: { intervals: pairs } };
  }

  if (config.type === 'graph' || config.type === 'graphWeighted') {
    const parsed = parseGraphEdges(
      trimmed,
      config.type === 'graphWeighted',
      Boolean(config.allowNegativeWeights)
    );
    if (parsed.error) return { valid: false, error: parsed.error };
    return {
      valid: true,
      input: {
        graph: {
          nodes: parsed.nodes,
          edges: parsed.edges,
          start: parsed.start,
          goal: parsed.goal,
        },
      },
    };
  }

  if (config.type === 'knapsack') {
    const [itemsPart, capPart] = trimmed.split('|').map((s) => s.trim());
    if (!itemsPart || !capPart) {
      return {
        valid: false,
        error: 'Use format "w:v, w:v, ... | capacity" (e.g., 1:6, 2:10, 3:12, 4:17 | 8).',
      };
    }
    const items: { weight: number; value: number }[] = [];
    const chunks = itemsPart
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const ch of chunks) {
      const m = ch.match(/^\(?(\d+)\s*[:/]\s*(\d+)\)?$/);
      if (!m) {
        return { valid: false, error: `Invalid item "${ch}". Use "weight:value" (e.g., 2:10).` };
      }
      const weight = Number(m[1]);
      const value = Number(m[2]);
      if (weight < 1 || weight > 16 || value < 1 || value > 999) {
        return { valid: false, error: 'Weights must be 1–16 and values 1–999.' };
      }
      items.push({ weight, value });
    }
    const capacity = Number(capPart.replace(/^[wW]\s*=\s*/, ''));
    if (items.length < 2 || items.length > 8) {
      return { valid: false, error: 'Provide between 2 and 8 knapsack items.' };
    }
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 14) {
      return { valid: false, error: 'Knapsack capacity after "|" must be an integer between 1 and 14.' };
    }
    return { valid: true, input: { knapsack: { items, capacity } } };
  }

  if (config.type === 'freqMap') {
    const chunks = trimmed
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (chunks.length < 2 || chunks.length > 9) {
      return { valid: false, error: 'Provide 2–9 symbol:frequency pairs (e.g., A:45, B:13, C:12, D:16).' };
    }
    const entries: { symbol: string; freq: number }[] = [];
    const seen = new Set<string>();
    for (const ch of chunks) {
      const m = ch.match(/^([A-Za-z0-9])\s*[:=]\s*(\d+)$/);
      if (!m) {
        return { valid: false, error: `Invalid entry "${ch}". Use "Symbol:Freq" (e.g., A:45).` };
      }
      const symbol = m[1].toUpperCase();
      const freq = Number(m[2]);
      if (seen.has(symbol)) {
        return { valid: false, error: `Duplicate symbol "${symbol}".` };
      }
      if (freq < 1 || freq > 999) {
        return { valid: false, error: 'Frequencies must be integers between 1 and 999.' };
      }
      seen.add(symbol);
      entries.push({ symbol, freq });
    }
    return { valid: true, input: { freqMap: entries } };
  }

  if (config.type === 'points') {
    const pts: { x: number; y: number }[] = [];
    const parenMatches = [...trimmed.matchAll(/\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g)];
    if (parenMatches.length > 0) {
      for (const m of parenMatches) {
        pts.push({ x: Number(m[1]), y: Number(m[2]) });
      }
    } else {
      const chunks = trimmed
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const ch of chunks) {
        const m = ch.match(/^(-?\d+(?:\.\d+)?)\s*[: ]\s*(-?\d+(?:\.\d+)?)$/);
        if (!m) {
          return {
            valid: false,
            error: `Invalid point "${ch}". Use "(x,y)" pairs (e.g., (10,20), (80,30), (50,85)).`,
          };
        }
        pts.push({ x: Number(m[1]), y: Number(m[2]) });
      }
    }
    if (pts.length < 3 || pts.length > 20) {
      return { valid: false, error: 'Provide between 3 and 20 2D points.' };
    }
    if (pts.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))) {
      return { valid: false, error: 'All point coordinates must be finite numbers.' };
    }
    return { valid: true, input: { points: pts } };
  }

  if (config.type === 'linkedCycle') {
    const [arrPart, cycPart] = trimmed.split('|').map((s) => s.trim());
    const nums = parseIntList(arrPart);
    if (!nums || nums.length < 3 || nums.length > 12) {
      return {
        valid: false,
        error: 'Provide 3–12 node values before "|" (e.g., 3, 7, 11, 19, 25, 31 | cycle=2).',
      };
    }
    let cycleIndex = -1;
    if (cycPart) {
      const cleaned = cycPart.replace(/^(cycle|loop|to)\s*[:=]?\s*/i, '').trim().toLowerCase();
      if (cleaned === 'none' || cleaned === 'null' || cleaned === '-1') {
        cycleIndex = -1;
      } else {
        const idx = Number(cleaned);
        if (!Number.isInteger(idx) || idx < 0 || idx >= nums.length) {
          return {
            valid: false,
            error: `Cycle target index must be "none" or 0..${nums.length - 1}.`,
          };
        }
        cycleIndex = idx;
      }
    }
    return { valid: true, input: { array: nums, cycleIndex } };
  }

  if (config.type === 'rangeQuery') {
    const [arrPart, rangePart] = trimmed.split('|').map((s) => s.trim());
    if (!arrPart || !rangePart) {
      return {
        valid: false,
        error: 'Use format "leaf values | L..R" (e.g., 4, 7, 2, 9, 5, 8, 3, 6 | 1..5).',
      };
    }
    const minRangeLen = config.minLen ?? 2;
    const maxRangeLen = config.maxLen ?? 16;
    const nums = parseIntList(arrPart);
    if (!nums || nums.length < minRangeLen || nums.length > maxRangeLen) {
      return { valid: false, error: `Provide ${minRangeLen}–${maxRangeLen} integer leaves before "|".` };
    }
    const m = rangePart.match(/^\[?\s*(\d+)\s*(?:\.\.|-|,|:)\s*(\d+)\s*\]?$/);
    if (!m) {
      return { valid: false, error: 'Query range after "|" must look like "1..5" or "1-5".' };
    }
    const ql = Number(m[1]);
    const qr = Number(m[2]);
    if (ql < 0 || qr >= nums.length || ql > qr) {
      return {
        valid: false,
        error: `Query bounds must satisfy 0 <= L <= R <= ${nums.length - 1}.`,
      };
    }
    return { valid: true, input: { array: nums, queryRange: [ql, qr] } };
  }

  if (config.type === 'maze') {
    // Either a single integer grid size (4..8) OR semicolon/slash separated binary rows
    if (/^\d+$/.test(trimmed)) {
      const size = Number(trimmed);
      if (size < 4 || size > 8) {
        return { valid: false, error: 'Maze grid size must be between 4 and 8, or enter custom 0/1 rows separated by ";".' };
      }
      return { valid: true, input: { mazeGrid: generateSolvableMaze(size, size * 17 + 5) } };
    }
    const rows = trimmed
      .split(/[;/\n]+/)
      .map((r) => r.replace(/\s+/g, ''))
      .filter(Boolean);
    if (rows.length < 3 || rows.length > 8) {
      return { valid: false, error: 'Enter 3–8 maze rows separated by ";" (0=open, 1=wall), or a grid size 4–8.' };
    }
    const cols = rows[0].length;
    if (cols < 3 || cols > 8 || rows.some((r) => r.length !== cols || !/^[01.#]+$/.test(r))) {
      return {
        valid: false,
        error: 'Every row must have equal length (3–8) using 0/. (open) and 1/# (wall).',
      };
    }
    const grid = rows.map((r) => r.split('').map((ch) => (ch === '1' || ch === '#' ? 1 : 0)));
    grid[0][0] = 0;
    grid[rows.length - 1][cols - 1] = 0;
    return { valid: true, input: { mazeGrid: grid } };
  }

  return { valid: false, error: 'Unsupported input configuration.' };
}

/**
 * Generates a fresh, nontrivial, valid input for ANY of the 57 algorithms
 * so "New Random" works universally across arrays, graphs, trees, DP, strings, math, geometry, and mazes.
 */
export function generateRandomInputForAlgorithm(
  algo: AlgorithmDefinition,
  size = 14,
  seed = 42
): { input: AlgorithmRuntimeInput; display: string } {
  const rand = seededRand(seed * 31 + algo.id.length * 17);
  const cfg = algo.inputConfig;
  const clampedSize = Math.max(cfg.minLen ?? 4, Math.min(cfg.maxLen ?? 32, size));

  switch (cfg.type) {
    case 'array': {
      if (algo.id === 'dutch-flag') {
        const arr = Array.from({ length: clampedSize }, () => Math.floor(rand() * 3));
        return { input: { array: arr }, display: arr.join(', ') };
      }
      if (algo.id === 'kadane' || algo.id === 'dc-max-subarray') {
        const arr = Array.from({ length: clampedSize }, (_, i) => {
          const val = Math.floor(rand() * 44) + 5;
          return (i + Math.floor(rand() * 3)) % 3 === 0 ? -val : val;
        });
        return { input: { array: arr }, display: arr.join(', ') };
      }
      if (algo.id === 'bit-xor-single') {
        const maxPairs = Math.max(1, Math.floor(((cfg.maxLen ?? 32) - 1) / 2));
        const minPairs = Math.max(1, Math.ceil(((cfg.minLen ?? 3) - 1) / 2));
        const pairCount = Math.max(minPairs, Math.min(maxPairs, Math.min(7, Math.floor(clampedSize / 2))));
        const used = new Set<number>();
        const vals: number[] = [];
        while (used.size < pairCount) {
          const v = Math.floor(rand() * 220) + 11;
          if (!used.has(v)) {
            used.add(v);
            vals.push(v, v);
          }
        }
        let lone = Math.floor(rand() * 220) + 15;
        while (used.has(lone)) lone += 3;
        vals.push(lone);
        // Shuffle deterministically
        for (let i = vals.length - 1; i > 0; i--) {
          const j = Math.floor(rand() * (i + 1));
          [vals[i], vals[j]] = [vals[j], vals[i]];
        }
        return { input: { array: vals }, display: vals.join(', ') };
      }
      if (algo.id === 'bst-insert' || algo.id === 'avl-rotation' || algo.id === 'tree-traversals') {
        const count = Math.max(cfg.minLen ?? 4, Math.min(cfg.maxLen ?? 13, Math.min(13, Math.max(8, clampedSize))));
        const seen = new Set<number>();
        const arr: number[] = [];
        while (arr.length < count) {
          const v = Math.floor(rand() * 89) + 10;
          if (!seen.has(v)) {
            seen.add(v);
            arr.push(v);
          }
        }
        return { input: { array: arr }, display: arr.join(', ') };
      }
      if (algo.id === 'counting-sort') {
        const arr = Array.from({ length: clampedSize }, () => Math.floor(rand() * 11) + 1);
        return { input: { array: arr }, display: arr.join(', ') };
      }
      if (algo.id === 'radix-sort') {
        const arr = Array.from({ length: clampedSize }, () => Math.floor(rand() * 880) + 12);
        return { input: { array: arr }, display: arr.join(', ') };
      }
      if (algo.id === 'linked-list-reverse' || algo.id === 'circular-queue' || algo.id === 'hash-linear-probing' || algo.id === 'hash-chaining') {
        const len = Math.max(cfg.minLen ?? 4, Math.min(cfg.maxLen ?? 10, Math.min(10, Math.max(7, clampedSize))));
        const arr = Array.from({ length: len }, () => Math.floor(rand() * 88) + 10);
        return { input: { array: arr }, display: arr.join(', ') };
      }
      const arr = Array.from({ length: clampedSize }, () => Math.floor(rand() * 86) + 9);
      return { input: { array: arr }, display: arr.join(', ') };
    }

    case 'arrayWithTarget': {
      if (algo.id === 'coin-change') {
        const coinSets = [
          [1, 3, 4, 6],
          [1, 2, 5, 7],
          [1, 4, 5, 8],
          [2, 3, 7],
          [1, 3, 5, 9],
        ];
        const coins = coinSets[Math.floor(rand() * coinSets.length)];
        const target = Math.floor(rand() * 8) + 11; // 11..18
        return { input: { array: coins, target }, display: `${coins.join(', ')} | ${target}` };
      }
      if (algo.id === 'two-pointer') {
        const arr = Array.from({ length: clampedSize }, (_, i) => 5 + i * 5 + Math.floor(rand() * 4)).sort((a, b) => a - b);
        const i1 = Math.floor(rand() * Math.floor(clampedSize / 2));
        const i2 = Math.floor(clampedSize / 2) + Math.floor(rand() * Math.ceil(clampedSize / 2));
        const target = arr[i1] + arr[Math.min(clampedSize - 1, i2)];
        return { input: { array: arr, target }, display: `${arr.join(', ')} | ${target}` };
      }
      const arr = Array.from({ length: clampedSize }, () => Math.floor(rand() * 86) + 9).sort((a, b) => a - b);
      const target = arr[Math.floor(rand() * arr.length)];
      return { input: { array: arr, target }, display: `${arr.join(', ')} | ${target}` };
    }

    case 'stringPair': {
      if (algo.id === 'edit-distance') {
        const pairs = [
          ['ALGORITHM', 'LOGARITHM'],
          ['INTENTION', 'EXECUTION'],
          ['SUNDAY', 'SATURDAY'],
          ['DYNAMIC', 'DIAMOND'],
          ['NETWORK', 'FRAMEWORK'],
          ['KITTEN', 'SITTING'],
        ];
        const [a, b] = pairs[Math.floor(rand() * pairs.length)];
        return { input: { text: a, pattern: b }, display: `${a} | ${b}` };
      }
      const pairs = [
        ['ABABDABACDABABCABAB', 'ABABCAB'],
        ['AABAACAADAABAABAABA', 'AABAABA'],
        ['GCATCGCAGAGAGTATACAGTACG', 'GCAGAGAG'],
        ['VISUALALGORITHMENGINE', 'RITHM'],
        ['DATASTRUCTUREANDALGO', 'STRUCT'],
        ['BCABACABACABABACABA', 'ABACABA'],
      ];
      const [text, pattern] = pairs[Math.floor(rand() * pairs.length)];
      return { input: { text, pattern }, display: `${text} | ${pattern}` };
    }

    case 'number': {
      if (algo.id === 'n-queens') {
        const n = [4, 5, 6, 7][Math.floor(rand() * 4)];
        return { input: { n }, display: String(n) };
      }
      if (algo.id === 'recursion-fib') {
        const n = [4, 5, 6][Math.floor(rand() * 3)];
        return { input: { n }, display: String(n) };
      }
      if (algo.id === 'tower-of-hanoi') {
        const n = [3, 4, 5][Math.floor(rand() * 3)];
        return { input: { n }, display: String(n) };
      }
      if (algo.id === 'sieve-eratosthenes') {
        const n = [40, 50, 60, 72, 80][Math.floor(rand() * 5)];
        return { input: { n }, display: String(n) };
      }
      const n = Math.floor(rand() * 480) + 45;
      return { input: { n }, display: String(n) };
    }

    case 'numberPair': {
      const pairs: [number, number][] = [
        [1071, 462],
        [1440, 610],
        [890, 550],
        [2346, 918],
        [1596, 672],
        [987, 610],
      ];
      const [a, b] = pairs[Math.floor(rand() * pairs.length)];
      return { input: { a, b }, display: `${a}, ${b}` };
    }

    case 'intervals': {
      const count = 9;
      const intervals: [number, number][] = [];
      for (let i = 0; i < count; i++) {
        const s = Math.floor(rand() * 24) + 1;
        const len = Math.floor(rand() * 6) + 2;
        intervals.push([s, s + len]);
      }
      return {
        input: { intervals },
        display: intervals.map(([s, e]) => `${s}-${e}`).join(', '),
      };
    }

    case 'graph': {
      const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
      const edges: GraphInputEdge[] = [];
      if (cfg.directed) {
        // Generate guaranteed DAG (edges strictly forward in topological order)
        for (let i = 0; i < labels.length - 1; i++) {
          edges.push({ from: labels[i], to: labels[Math.min(labels.length - 1, i + 1 + Math.floor(rand() * 2))] });
          if (i + 2 < labels.length && rand() < 0.65) {
            edges.push({ from: labels[i], to: labels[Math.min(labels.length - 1, i + 2 + Math.floor(rand() * 2))] });
          }
        }
        const unique = edges.filter((e, idx) => edges.findIndex((x) => x.from === e.from && x.to === e.to) === idx);
        const display = unique.map((e) => `${e.from}->${e.to}`).join(', ');
        return { input: { graph: { nodes: labels, edges: unique } }, display };
      }
      // Connected undirected graph with cross-edges
      for (let i = 1; i < labels.length; i++) {
        const parent = Math.max(0, i - 1 - Math.floor(rand() * 2));
        edges.push({ from: labels[parent], to: labels[i] });
      }
      for (let k = 0; k < 5; k++) {
        const u = Math.floor(rand() * (labels.length - 2));
        const v = u + 2 + Math.floor(rand() * Math.min(3, labels.length - u - 2));
        if (!edges.some((e) => (e.from === labels[u] && e.to === labels[v]) || (e.from === labels[v] && e.to === labels[u]))) {
          edges.push({ from: labels[u], to: labels[v] });
        }
      }
      const display = `${edges.map((e) => `${e.from}-${e.to}`).join(', ')} | A`;
      return { input: { graph: { nodes: labels, edges, start: 'A' } }, display };
    }

    case 'graphWeighted': {
      const labels = cfg.allowNegativeWeights
        ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
        : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
      const edges: GraphInputEdge[] = [];
      for (let i = 0; i < labels.length - 1; i++) {
        const w = Math.floor(rand() * 8) + 2;
        edges.push({ from: labels[i], to: labels[i + 1], weight: w });
        if (i + 2 < labels.length) {
          const w2 = Math.floor(rand() * 9) + 2;
          edges.push({ from: labels[i], to: labels[i + 2], weight: w2 });
        }
      }
      if (cfg.allowNegativeWeights) {
        // Add 2 safe forward negative shortcut edges (no negative cycle)
        edges[2].weight = -3;
        if (edges.length > 7) edges[7].weight = -2;
      } else {
        edges.push({ from: 'B', to: 'E', weight: Math.floor(rand() * 6) + 2 });
        edges.push({ from: 'C', to: 'G', weight: Math.floor(rand() * 7) + 3 });
      }
      const sep = cfg.directed ? '->' : '-';
      const goal = labels[labels.length - 1];
      const display =
        algo.id === 'kruskal-mst'
          ? edges.map((e) => `${e.from}-${e.to}:${e.weight}`).join(', ')
          : `${edges.map((e) => `${e.from}${sep}${e.to}:${e.weight}`).join(', ')} | A -> ${goal}`;
      return {
        input: { graph: { nodes: labels, edges, start: 'A', goal } },
        display,
      };
    }

    case 'knapsack': {
      const count = 6;
      const items = Array.from({ length: count }, (_, i) => ({
        weight: Math.min(6, i + 1 + Math.floor(rand() * 2)),
        value: Math.floor(rand() * 18) + 5 + i * 3,
      }));
      const capacity = 9;
      return {
        input: { knapsack: { items, capacity } },
        display: `${items.map((it) => `${it.weight}:${it.value}`).join(', ')} | ${capacity}`,
      };
    }

    case 'freqMap': {
      const syms = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
      const entries = syms.map((symbol) => ({
        symbol,
        freq: Math.floor(rand() * 44) + 4,
      }));
      return {
        input: { freqMap: entries },
        display: entries.map((e) => `${e.symbol}:${e.freq}`).join(', '),
      };
    }

    case 'points': {
      const pts = Array.from({ length: 14 }, () => ({
        x: Math.floor(rand() * 82) + 9,
        y: Math.floor(rand() * 78) + 10,
      }));
      return {
        input: { points: pts },
        display: pts.map((p) => `(${p.x},${p.y})`).join(', '),
      };
    }

    case 'linkedCycle': {
      const len = 9;
      const arr = Array.from({ length: len }, (_, i) => (i + 1) * 5 + Math.floor(rand() * 4));
      const cycleIndex = Math.floor(rand() * 5) + 1;
      return {
        input: { array: arr, cycleIndex },
        display: `${arr.join(', ')} | cycle=${cycleIndex}`,
      };
    }

    case 'rangeQuery': {
      const arr = Array.from({ length: 8 }, () => Math.floor(rand() * 18) + 2);
      const ql = Math.floor(rand() * 3) + 1;
      const qr = ql + 2 + Math.floor(rand() * (7 - ql - 2));
      return {
        input: { array: arr, queryRange: [ql, qr] },
        display: `${arr.join(', ')} | ${ql}..${qr}`,
      };
    }

    case 'maze': {
      const grid = generateSolvableMaze(7, seed);
      return {
        input: { mazeGrid: grid },
        display: formatMazeGrid(grid),
      };
    }
  }
}
