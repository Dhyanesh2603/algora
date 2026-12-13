import { useEffect, useRef } from 'react';
import { StagePalette, useStagePalette } from '../theme';

export type MiniAlgoKind =
  | 'quick-sort'
  | 'merge-sort'
  | 'heap-sort'
  | 'binary-search'
  | 'sliding-window'
  | 'dijkstra'
  | 'bfs-grid'
  | 'astar-maze'
  | 'avl-tree'
  | 'knapsack-dp'
  | 'n-queens'
  | 'convex-hull'
  | 'kmp-string'
  | 'floyd-cycle'
  | 'hash-probe'
  | 'mono-stack'
  | 'bit-xor'
  | 'tower-hanoi'
  | 'fib-tree'
  | 'sieve-primes';

export interface MiniAlgoSpecimen {
  kind: MiniAlgoKind;
  algoId: string;
  title: string;
  domain: 'sorting' | 'graphs' | 'structures' | 'dp-math';
  domainLabel: string;
  bigO: string;
  blurb: string;
}

export const ALL_MINI_SPECIMENS: MiniAlgoSpecimen[] = [
  {
    kind: 'quick-sort',
    algoId: 'quick-sort',
    title: 'Quick Sort',
    domain: 'sorting',
    domainLabel: 'Sorting',
    bigO: 'O(n log n)',
    blurb: 'Pivot partitioning with parabolic swaps',
  },
  {
    kind: 'dijkstra',
    algoId: 'dijkstra',
    title: 'Dijkstra',
    domain: 'graphs',
    domainLabel: 'Graphs',
    bigO: 'O(E log V)',
    blurb: 'Shortest-path edge relaxation wavefront',
  },
  {
    kind: 'astar-maze',
    algoId: 'rat-maze',
    title: 'A* Pathfinding',
    domain: 'graphs',
    domainLabel: 'Graphs',
    bigO: 'O(E)',
    blurb: 'Heuristic frontier navigating obstacles',
  },
  {
    kind: 'avl-tree',
    algoId: 'avl-rotation',
    title: 'AVL Rotations',
    domain: 'structures',
    domainLabel: 'Trees',
    bigO: 'O(log n)',
    blurb: 'Self-balancing height rotation pulses',
  },
  {
    kind: 'convex-hull',
    algoId: 'convex-hull',
    title: 'Convex Hull',
    domain: 'graphs',
    domainLabel: 'Geometry',
    bigO: 'O(n log n)',
    blurb: 'Graham Scan wrapping boundary vertices',
  },
  {
    kind: 'knapsack-dp',
    algoId: 'knapsack-01',
    title: '0/1 Knapsack',
    domain: 'dp-math',
    domainLabel: 'Dynamic Prog.',
    bigO: 'O(n · W)',
    blurb: '2D optimal state wavefront matrix',
  },
  {
    kind: 'n-queens',
    algoId: 'n-queens',
    title: 'N-Queens',
    domain: 'dp-math',
    domainLabel: 'Backtracking',
    bigO: 'O(n!)',
    blurb: 'Constraint pruning & diagonal rays',
  },
  {
    kind: 'merge-sort',
    algoId: 'merge-sort',
    title: 'Merge Sort',
    domain: 'sorting',
    domainLabel: 'Sorting',
    bigO: 'O(n log n)',
    blurb: 'Divide halves & stable sorted merges',
  },
  {
    kind: 'sliding-window',
    algoId: 'sliding-window',
    title: 'Sliding Window',
    domain: 'sorting',
    domainLabel: 'Arrays',
    bigO: 'O(n)',
    blurb: 'Gliding range computing rolling maximum',
  },
  {
    kind: 'floyd-cycle',
    algoId: 'floyd-cycle',
    title: 'Floyd Cycle',
    domain: 'structures',
    domainLabel: 'Linked Lists',
    bigO: 'O(n)',
    blurb: 'Tortoise & Hare meeting inside loop',
  },
  {
    kind: 'kmp-string',
    algoId: 'kmp-search',
    title: 'KMP Search',
    domain: 'dp-math',
    domainLabel: 'Strings',
    bigO: 'O(n + m)',
    blurb: 'Prefix-table skips without backtracking',
  },
  {
    kind: 'tower-hanoi',
    algoId: 'tower-hanoi',
    title: 'Tower of Hanoi',
    domain: 'structures',
    domainLabel: 'Recursion',
    bigO: 'O(2ⁿ)',
    blurb: 'Recursive disk arcs across three pegs',
  },
  {
    kind: 'binary-search',
    algoId: 'binary-search',
    title: 'Binary Search',
    domain: 'sorting',
    domainLabel: 'Searching',
    bigO: 'O(log n)',
    blurb: 'Eliminating half the search space per probe',
  },
  {
    kind: 'heap-sort',
    algoId: 'heap-sort',
    title: 'Heap Sort',
    domain: 'sorting',
    domainLabel: 'Sorting',
    bigO: 'O(n log n)',
    blurb: 'Max-heap sift-down & root extraction',
  },
  {
    kind: 'bfs-grid',
    algoId: 'graph-bfs',
    title: 'BFS Wavefront',
    domain: 'graphs',
    domainLabel: 'Graphs',
    bigO: 'O(V + E)',
    blurb: 'Level-by-level breadth expansion rings',
  },
  {
    kind: 'hash-probe',
    algoId: 'hash-linear-probing',
    title: 'Hash Probing',
    domain: 'structures',
    domainLabel: 'Hashing',
    bigO: 'O(1) avg',
    blurb: 'Key hashing & linear collision hops',
  },
  {
    kind: 'mono-stack',
    algoId: 'monotonic-stack',
    title: 'Monotonic Stack',
    domain: 'structures',
    domainLabel: 'Stack',
    bigO: 'O(n)',
    blurb: 'Next-greater-element stack pops & rays',
  },
  {
    kind: 'bit-xor',
    algoId: 'bit-xor-single',
    title: 'Bitwise XOR',
    domain: 'dp-math',
    domainLabel: 'Bits',
    bigO: 'O(n)',
    blurb: 'Register bit cancellations isolating unique',
  },
  {
    kind: 'fib-tree',
    algoId: 'recursion-fib',
    title: 'Recursion Tree',
    domain: 'structures',
    domainLabel: 'Recursion',
    bigO: 'O(2ⁿ) → O(n)',
    blurb: 'Branching call frames & memoized hits',
  },
  {
    kind: 'sieve-primes',
    algoId: 'sieve-eratosthenes',
    title: 'Prime Sieve',
    domain: 'dp-math',
    domainLabel: 'Math',
    bigO: 'O(n log log n)',
    blurb: 'Multiples crossed out leaving pure primes',
  },
];

/* ============================================================================
 * SHARED HIGH-FPS ANIMATION SCHEDULER (supports live global speed / pause)
 * ============================================================================ */

type DrawSubscriber = (elapsedSec: number) => void;
const subscribers = new Set<DrawSubscriber>();
let rafHandle = 0;
let lastNow = 0;
let virtualElapsed = 1.6;
let globalSpeed = 1;
let reducedMotion = false;

export function setMiniAlgoSpeed(speed: number) {
  globalSpeed = speed;
}

if (typeof window !== 'undefined' && window.matchMedia) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion = mq.matches;
  mq.addEventListener?.('change', (e) => {
    reducedMotion = e.matches;
  });
}

let lastDrawNow = 0;

function tickAll(now: number) {
  if (subscribers.size === 0) {
    rafHandle = 0;
    lastNow = 0;
    lastDrawNow = 0;
    return;
  }
  if (!lastNow) {
    lastNow = now;
    lastDrawNow = now;
  }
  const dt = Math.min((now - lastNow) / 1000, 0.06);
  lastNow = now;
  if (globalSpeed > 0) {
    virtualElapsed += dt * globalSpeed;
    // Pace to ~30fps for smooth instrument motion with minimal main-thread load
    if (now - lastDrawNow >= 32) {
      lastDrawNow = now;
      subscribers.forEach((fn) => fn(virtualElapsed));
    }
  }
  if (!reducedMotion) {
    rafHandle = requestAnimationFrame(tickAll);
  } else {
    rafHandle = 0;
  }
}

function subscribeCanvas(fn: DrawSubscriber): () => void {
  subscribers.add(fn);
  if (reducedMotion) {
    fn(2.6);
  } else if (!rafHandle && typeof requestAnimationFrame !== 'undefined') {
    lastNow = 0;
    lastDrawNow = 0;
    rafHandle = requestAnimationFrame(tickAll);
  }
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && rafHandle) {
      cancelAnimationFrame(rafHandle);
      rafHandle = 0;
      lastNow = 0;
      lastDrawNow = 0;
    }
  };
}

/* ============================================================================
 * OPTICAL CANVAS PRIMITIVES (Ambient Spotlights, Specular Bars, Glowing Packets)
 * ============================================================================ */

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(91,155,255,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawOpticalStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: StagePalette,
  accentHex: string
) {
  // Subtle depth backdrop gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (pal.isDark) {
    bg.addColorStop(0, '#10141D');
    bg.addColorStop(1, '#0A0D13');
  } else {
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#F5F7F3');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft optical radial aura keyed to this algorithm's semantic accent
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 4, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
  glow.addColorStop(0, hexToRgba(accentHex, pal.isDark ? 0.16 : 0.085));
  glow.addColorStop(1, hexToRgba(accentHex, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Fine architectural coordinate dot matrix
  ctx.fillStyle = pal.isDark ? 'rgba(130, 152, 188, 0.14)' : 'rgba(120, 134, 126, 0.18)';
  const step = 16;
  for (let x = 10; x < w; x += step) {
    for (let y = 10; y < h; y += step) {
      ctx.fillRect(x, y, 1.15, 1.15);
    }
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawSpecularBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bw: number,
  bh: number,
  color: string,
  pal: StagePalette,
  glow = false
) {
  if (bh <= 1) return;
  ctx.save();
  if (glow) {
    ctx.fillStyle = hexToRgba(color, pal.isDark ? 0.24 : 0.16);
    roundRect(ctx, x - 2.5, y - 2.5, bw + 5, bh + 5, Math.min(5.5, (bw + 5) / 2));
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(x, y, x, y + bh);
  grad.addColorStop(0, color);
  grad.addColorStop(1, hexToRgba(color, pal.isDark ? 0.42 : 0.68));
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, bw, bh, Math.min(3.5, bw / 2));
  ctx.fill();

  // Crisp luminous crown rim on top of bar
  ctx.fillStyle = pal.isDark ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.55)';
  roundRect(ctx, x + 0.8, y + 0.6, Math.max(1, bw - 1.6), Math.min(2.2, bh), 1.5);
  ctx.fill();
  ctx.restore();
}

function drawGlowingPacket(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  r = 3.6
) {
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, 0.5, x, y, r * 3.4);
  halo.addColorStop(0, hexToRgba(color, 0.72));
  halo.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawGlowingNode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
  stroke: string,
  label: string,
  labelColor: string,
  haloColor?: string
) {
  ctx.save();
  if (haloColor) {
    const halo = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 2.4);
    halo.addColorStop(0, hexToRgba(haloColor, 0.42));
    halo.addColorStop(1, hexToRgba(haloColor, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (label) {
    ctx.fillStyle = labelColor;
    ctx.font = '700 8.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
  }
  ctx.restore();
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/* ============================================================================
 * 20 GALLERY-GRADE MINIATURE LIVE ALGORITHM VISUALIZERS
 * (Bottom 26px reserved for subtle floating overlay caption on full-bleed cards)
 * ============================================================================ */

/* 1. QUICK SORT (Specular Gradient Bars + Pivot Laser + Glowing Parabolic Comet Arc) */
const QS_STATES: { arr: number[]; a: number; b: number; pivot: number; swap: boolean; done?: boolean }[] = [
  { arr: [64, 28, 86, 40, 18, 92, 52, 34, 76, 48], a: 0, b: 9, pivot: 9, swap: false },
  { arr: [64, 28, 86, 40, 18, 92, 52, 34, 76, 48], a: 0, b: 1, pivot: 9, swap: true },
  { arr: [28, 64, 86, 40, 18, 92, 52, 34, 76, 48], a: 1, b: 3, pivot: 9, swap: true },
  { arr: [28, 40, 86, 64, 18, 92, 52, 34, 76, 48], a: 2, b: 4, pivot: 9, swap: true },
  { arr: [28, 40, 18, 64, 86, 92, 52, 34, 76, 48], a: 3, b: 7, pivot: 9, swap: true },
  { arr: [28, 40, 18, 34, 86, 92, 52, 64, 76, 48], a: 4, b: 9, pivot: 4, swap: true },
  { arr: [28, 40, 18, 34, 48, 92, 52, 64, 76, 86], a: 0, b: 2, pivot: 4, swap: true },
  { arr: [18, 28, 34, 40, 48, 52, 64, 76, 86, 92], a: 5, b: 9, pivot: -1, swap: false, done: true },
];

function drawQuickSort(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.swap);
  const padX = 14;
  const baseY = h - 30;
  const maxH = h - 54;
  const n = 10;
  const gap = 4;
  const bw = (w - padX * 2 - gap * (n - 1)) / n;

  const cycle = (t * 1.25) % QS_STATES.length;
  const idx = Math.floor(cycle);
  const frac = easeOutCubic(cycle - idx);
  const st = QS_STATES[idx];
  const prev = QS_STATES[(idx - 1 + QS_STATES.length) % QS_STATES.length];

  // Pivot threshold laser line
  if (st.pivot >= 0) {
    const pv = st.arr[st.pivot];
    const py = baseY - (pv / 100) * maxH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = hexToRgba(pal.pivot, 0.7);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(padX - 6, py);
    ctx.lineTo(w - padX + 6, py);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < n; i++) {
    const val = lerp(prev.arr[i], st.arr[i], frac);
    const bh = Math.max(8, (val / 100) * maxH);
    const x = padX + i * (bw + gap);
    const lift = st.swap && (i === st.a || i === st.b) ? Math.sin((cycle - idx) * Math.PI) * 8 : 0;
    const y = baseY - bh - lift;

    const isHot = st.done || i === st.pivot || i === st.a || i === st.b;
    const col = st.done
      ? pal.settled
      : i === st.pivot
      ? pal.pivot
      : st.swap && (i === st.a || i === st.b)
      ? pal.swap
      : i === st.a || i === st.b
      ? pal.compare
      : pal.neutralBar;

    drawSpecularBar(ctx, x, y, bw, bh, col, pal, isHot);
  }

  // Luminous parabolic swap arc + comet tail
  if (!st.done && st.a !== st.b) {
    const x1 = padX + st.a * (bw + gap) + bw / 2;
    const x2 = padX + st.b * (bw + gap) + bw / 2;
    const y1 = baseY - (st.arr[st.a] / 100) * maxH - 7;
    const y2 = baseY - (st.arr[st.b] / 100) * maxH - 7;
    const mx = (x1 + x2) / 2;
    const my = Math.max(10, Math.min(y1, y2) - 22);
    const arcCol = st.swap ? pal.swap : pal.compare;

    ctx.save();
    ctx.strokeStyle = hexToRgba(arcCol, 0.8);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    ctx.restore();

    const p = cycle - idx;
    const px = (1 - p) * (1 - p) * x1 + 2 * (1 - p) * p * mx + p * p * x2;
    const py = (1 - p) * (1 - p) * y1 + 2 * (1 - p) * p * my + p * p * y2;
    drawGlowingPacket(ctx, px, py, arcCol, 3.6);
  }
}

/* 2. MERGE SORT (Specular Split Waves + Scanning Beam) */
function drawMergeSort(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.active);
  const n = 12;
  const padX = 14;
  const gap = 3.5;
  const bw = (w - padX * 2 - gap * (n - 1)) / n;
  const baseY = h - 30;
  const maxH = h - 54;
  const phase = (t * 0.6) % 3;
  const raw = [72, 24, 58, 16, 90, 44, 82, 32, 66, 20, 96, 48];
  const halfSorted = [16, 24, 44, 58, 72, 90, 20, 32, 48, 66, 82, 96];
  const fullSorted = [16, 20, 24, 32, 44, 48, 58, 66, 72, 82, 90, 96];

  const sweepPos = (phase % 1) * n;
  const sweepIdx = Math.floor(sweepPos);

  // Vertical luminous merge scanner beam
  if (phase < 2) {
    const sx = padX + sweepPos * (bw + gap);
    const beam = ctx.createLinearGradient(sx - 18, 0, sx + 18, 0);
    beam.addColorStop(0, hexToRgba(pal.compare, 0));
    beam.addColorStop(0.5, hexToRgba(pal.compare, pal.isDark ? 0.22 : 0.14));
    beam.addColorStop(1, hexToRgba(pal.compare, 0));
    ctx.fillStyle = beam;
    ctx.fillRect(sx - 18, 10, 36, baseY - 10);
  }

  for (let i = 0; i < n; i++) {
    let val = raw[i];
    if (phase < 1) val = lerp(raw[i], halfSorted[i], easeInOutCubic(phase));
    else if (phase < 2) val = lerp(halfSorted[i], fullSorted[i], easeInOutCubic(phase - 1));
    else val = fullSorted[i];

    const bh = Math.max(8, (val / 100) * maxH);
    const x = padX + i * (bw + gap);
    const isLeft = i < n / 2;
    const isSweep = phase < 2 && i === sweepIdx;
    const col = phase >= 2 ? pal.settled : isSweep ? pal.compare : isLeft ? pal.active : pal.pivot;

    ctx.globalAlpha = phase >= 2 ? 0.96 : i <= sweepIdx ? 0.95 : 0.5;
    drawSpecularBar(ctx, x, baseY - bh, bw, bh, col, pal, isSweep || phase >= 2);
  }
  ctx.globalAlpha = 1;

  if (phase < 2) {
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(w / 2, 12);
    ctx.lineTo(w / 2, baseY);
    ctx.stroke();
    ctx.restore();
  }
}

/* 3. HEAP SORT (Glowing Max-Heap Pyramid + Sift-Down Comet) */
function drawHeapSort(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.pivot);
  const topH = h - 22;
  const nodes: [number, number][] = [
    [0.5, 0.2],
    [0.28, 0.5],
    [0.72, 0.5],
    [0.16, 0.8],
    [0.39, 0.8],
    [0.61, 0.8],
    [0.84, 0.8],
  ];
  const edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  const pulse = (t * 1.35) % 6;
  const edgeIdx = Math.floor(pulse);
  const frac = easeInOutCubic(pulse - edgeIdx);

  edges.forEach(([u, v], idx) => {
    const a = nodes[u];
    const b = nodes[v];
    const isActive = idx === edgeIdx;
    ctx.strokeStyle = isActive ? pal.compare : hexToRgba(pal.axis, 0.8);
    ctx.lineWidth = isActive ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.moveTo(a[0] * w, a[1] * topH);
    ctx.lineTo(b[0] * w, b[1] * topH);
    ctx.stroke();
  });

  const [eu, ev] = edges[edgeIdx];
  const px = lerp(nodes[eu][0], nodes[ev][0], frac) * w;
  const py = lerp(nodes[eu][1], nodes[ev][1], frac) * topH;
  drawGlowingPacket(ctx, px, py, pal.swap, 3.8);

  const vals = [94, 78, 82, 41, 56, 63, 35];
  nodes.forEach(([nx, ny], i) => {
    const x = nx * w;
    const y = ny * topH;
    const isRoot = i === 0;
    const isHot = i === eu || i === ev;
    drawGlowingNode(
      ctx,
      x,
      y,
      isRoot ? 11.5 : 9.5,
      isRoot ? pal.pivot : isHot ? pal.compare : pal.neutralNodeFill,
      isRoot ? pal.pivot : isHot ? pal.compare : pal.neutralNodeStroke,
      String(vals[i]),
      isRoot || isHot ? '#FFFFFF' : pal.ink,
      isRoot ? pal.pivot : isHot ? pal.compare : undefined
    );
  });
}

/* 4. BINARY SEARCH (Smoothly Narrowing Optical Bracket + Pulsing Mid Probe) */
function drawBinarySearch(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.active);
  const n = 10;
  const padX = 12;
  const gap = 3.5;
  const cw = (w - padX * 2 - gap * (n - 1)) / n;
  const cy = (h - 22) * 0.56;
  const ch = 26;

  const steps = [
    { lo: 0, hi: 9, mid: 4, found: false },
    { lo: 5, hi: 9, mid: 7, found: false },
    { lo: 5, hi: 6, mid: 5, found: false },
    { lo: 6, hi: 6, mid: 6, found: true },
  ];
  const cycle = (t * 0.85) % steps.length;
  const idx = Math.floor(cycle);
  const frac = easeInOutCubic(Math.min(1, (cycle - idx) * 1.8));
  const prev = steps[(idx - 1 + steps.length) % steps.length];
  const cur = steps[idx];

  const loF = lerp(prev.lo, cur.lo, frac);
  const hiF = lerp(prev.hi, cur.hi, frac);
  const midF = lerp(prev.mid, cur.mid, frac);

  const rx1 = padX + loF * (cw + gap) - 3;
  const rx2 = padX + (hiF + 1) * (cw + gap) - gap + 3;
  const rangeCol = cur.found ? pal.settled : pal.active;

  // Optical spotlight behind active search interval
  ctx.save();
  ctx.fillStyle = hexToRgba(rangeCol, pal.isDark ? 0.18 : 0.12);
  ctx.strokeStyle = hexToRgba(rangeCol, 0.7);
  ctx.lineWidth = 1.3;
  roundRect(ctx, rx1, cy - ch / 2 - 7, Math.max(cw + 6, rx2 - rx1), ch + 14, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < n; i++) {
    const x = padX + i * (cw + gap);
    const inRange = i >= cur.lo && i <= cur.hi;
    const isMid = i === cur.mid;
    ctx.globalAlpha = inRange ? 1 : 0.28;
    ctx.fillStyle = isMid ? rangeCol : pal.surface;
    ctx.strokeStyle = isMid ? rangeCol : pal.hairline;
    ctx.lineWidth = isMid ? 1.6 : 0.9;
    roundRect(ctx, x, cy - ch / 2, cw, ch, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isMid ? '#FFFFFF' : pal.inkSecondary;
    ctx.font = '600 8.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String((i + 1) * 8), x + cw / 2, cy + 0.5);
  }
  ctx.globalAlpha = 1;

  // Gliding mid beacon
  const mx = padX + midF * (cw + gap) + cw / 2;
  drawGlowingPacket(ctx, mx, cy - ch / 2 - 13, rangeCol, 3.6);
}

/* 5. SLIDING WINDOW (Luminous Gliding Glass Frame Over Specular Bars) */
function drawSlidingWindow(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.active);
  const vals = [34, 68, 46, 88, 76, 94, 40, 62, 84, 50];
  const n = vals.length;
  const k = 3;
  const padX = 14;
  const gap = 4;
  const bw = (w - padX * 2 - gap * (n - 1)) / n;
  const baseY = h - 30;
  const maxH = h - 54;

  const wave = (Math.sin(t * 1.15 - Math.PI / 2) + 1) / 2;
  const posFloat = wave * (n - k);
  const wx = padX + posFloat * (bw + gap) - 4;
  const ww = k * bw + (k - 1) * gap + 8;

  // Translucent luminous window lens
  ctx.save();
  const winGrad = ctx.createLinearGradient(wx, 12, wx, baseY);
  winGrad.addColorStop(0, hexToRgba(pal.active, pal.isDark ? 0.26 : 0.16));
  winGrad.addColorStop(1, hexToRgba(pal.active, pal.isDark ? 0.06 : 0.04));
  ctx.fillStyle = winGrad;
  ctx.strokeStyle = pal.active;
  ctx.lineWidth = 1.6;
  roundRect(ctx, wx, 12, ww, baseY - 8, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < n; i++) {
    const bh = Math.max(10, (vals[i] / 100) * maxH);
    const x = padX + i * (bw + gap);
    const inside = i + 0.5 >= posFloat && i + 0.5 <= posFloat + k;
    ctx.globalAlpha = inside ? 1 : 0.4;
    drawSpecularBar(ctx, x, baseY - bh, bw, bh, inside ? pal.active : pal.neutralBar, pal, inside);
  }
  ctx.globalAlpha = 1;
}

/* 6. DIJKSTRA SHORTEST PATH (Glowing Weighted Constellation + Dual Wavefront Pulses) */
function drawDijkstra(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.settled);
  const topH = h - 22;
  const pts: [number, number][] = [
    [0.13, 0.52],
    [0.36, 0.22],
    [0.38, 0.8],
    [0.62, 0.48],
    [0.86, 0.24],
    [0.86, 0.78],
  ];
  const edges: [number, number, boolean][] = [
    [0, 1, false],
    [0, 2, true],
    [2, 1, true],
    [2, 3, false],
    [1, 3, true],
    [3, 4, true],
    [3, 5, false],
    [4, 5, true],
  ];
  const wave = (t * 1.15) % 6.5;

  edges.forEach(([u, v, opt], i) => {
    const a = pts[u];
    const b = pts[v];
    const lit = opt && wave >= i * 0.55;
    if (lit) {
      ctx.strokeStyle = hexToRgba(pal.settled, pal.isDark ? 0.28 : 0.2);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(a[0] * w, a[1] * topH);
      ctx.lineTo(b[0] * w, b[1] * topH);
      ctx.stroke();
    }
    ctx.strokeStyle = lit ? pal.settled : hexToRgba(pal.axis, 0.65);
    ctx.lineWidth = lit ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(a[0] * w, a[1] * topH);
    ctx.lineTo(b[0] * w, b[1] * topH);
    ctx.stroke();

    if (opt) {
      const p = (t * 0.95 + i * 0.21) % 1;
      const px = lerp(a[0], b[0], p) * w;
      const py = lerp(a[1], b[1], p) * topH;
      drawGlowingPacket(ctx, px, py, pal.swap, 3.2);
    }
  });

  const labels = ['S', 'B', 'C', 'D', 'E', 'T'];
  pts.forEach(([nx, ny], i) => {
    const x = nx * w;
    const y = ny * topH;
    const isCur = Math.floor(wave) === i;
    const done = wave > i;
    if (isCur) {
      const rr = 11 + ((t * 14) % 12);
      ctx.strokeStyle = hexToRgba(pal.active, 1 - (rr - 11) / 12);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawGlowingNode(
      ctx,
      x,
      y,
      9.5,
      isCur ? pal.active : done ? pal.settled : pal.neutralNodeFill,
      isCur ? pal.active : done ? pal.settled : pal.neutralNodeStroke,
      labels[i],
      isCur || done ? '#FFFFFF' : pal.ink,
      isCur ? pal.active : done ? pal.settled : undefined
    );
  });
}

/* 7. BFS EXPANSION RINGS (Luminous Concentric Sonar Wavefront) */
function drawBfsGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.active);
  const topH = h - 22;
  const cols = 10;
  const rows = 5;
  const padX = 12;
  const padY = 10;
  const cw = (w - padX * 2) / cols;
  const ch = (topH - padY * 2) / rows;
  const srcR = 2;
  const srcC = 4;
  const wave = (t * 2.1) % 8.5;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dist = Math.hypot(r - srcR, c - srcC);
      const isFrontier = Math.abs(dist - wave) < 0.72;
      const isVisited = dist < wave - 0.4;
      const x = padX + c * cw + 1.5;
      const y = padY + r * ch + 1.5;
      const isOrigin = r === srcR && c === srcC;

      if (isFrontier) {
        ctx.fillStyle = hexToRgba(pal.compare, 0.24);
        roundRect(ctx, x - 1.5, y - 1.5, cw, ch, 4);
        ctx.fill();
      }
      ctx.fillStyle = isOrigin
        ? pal.pivot
        : isFrontier
        ? pal.compare
        : isVisited
        ? hexToRgba(pal.active, pal.isDark ? 0.34 : 0.22)
        : hexToRgba(pal.surfaceMuted, 0.7);
      ctx.strokeStyle = isFrontier ? pal.compare : isVisited ? hexToRgba(pal.active, 0.65) : pal.hairline;
      ctx.lineWidth = isFrontier ? 1.5 : 0.7;
      roundRect(ctx, x, y, cw - 3, ch - 3, 3);
      ctx.fill();
      ctx.stroke();
    }
  }
}

/* 8. A* PATHFINDING MAZE (Glowing Heuristic Trail Around Sculpted Walls) */
const ASTAR_WALLS = new Set(['1,3', '2,3', '3,3', '1,6', '2,6', '3,6', '4,6']);
const ASTAR_PATH: [number, number][] = [
  [2, 1], [2, 2], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 5], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7], [2, 8],
];

function drawAStarMaze(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.settled);
  const topH = h - 22;
  const cols = 10;
  const rows = 5;
  const padX = 12;
  const padY = 10;
  const cw = (w - padX * 2) / cols;
  const ch = (topH - padY * 2) / rows;
  const progress = (t * 4.5) % (ASTAR_PATH.length + 5);
  const curLen = Math.min(ASTAR_PATH.length, Math.floor(progress));

  const visitedSet = new Set<string>();
  for (let i = 0; i < curLen; i++) visitedSet.add(`${ASTAR_PATH[i][0]},${ASTAR_PATH[i][1]}`);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = `${r},${c}`;
      const isWall = ASTAR_WALLS.has(key);
      const isStart = r === 2 && c === 1;
      const isEnd = r === 2 && c === 8;
      const onPath = visitedSet.has(key);
      const x = padX + c * cw + 1.5;
      const y = padY + r * ch + 1.5;

      ctx.fillStyle = isWall
        ? pal.isDark
          ? '#07090D'
          : '#2C323A'
        : isStart
        ? pal.active
        : isEnd
        ? pal.settled
        : onPath
        ? hexToRgba(pal.compare, pal.isDark ? 0.25 : 0.2)
        : hexToRgba(pal.surface, 0.72);
      ctx.strokeStyle = onPath ? hexToRgba(pal.compare, 0.75) : pal.hairline;
      ctx.lineWidth = onPath ? 1.1 : 0.65;
      roundRect(ctx, x, y, cw - 3, ch - 3, 2.5);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (curLen > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < curLen; i++) {
      const [r, c] = ASTAR_PATH[i];
      const cx = padX + (c + 0.5) * cw;
      const cy = padY + (r + 0.5) * ch;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = hexToRgba(pal.settled, pal.isDark ? 0.3 : 0.2);
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.strokeStyle = pal.settled;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    const [hr, hc] = ASTAR_PATH[curLen - 1];
    drawGlowingPacket(ctx, padX + (hc + 0.5) * cw, padY + (hr + 0.5) * ch, pal.settled, 3.6);
  }
}

/* 9. AVL TREE ROTATIONS (Fluid Kinetic Node Rebalancing + Luminous Rotation Arc) */
function drawAvlTree(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.pivot);
  const topH = h - 22;
  const ease = easeInOutCubic((Math.sin(t * 1.3) + 1) / 2);

  const nA: [number, number] = [lerp(0.32, 0.27, ease), lerp(0.22, 0.56, ease)];
  const nB: [number, number] = [lerp(0.54, 0.5, ease), lerp(0.48, 0.22, ease)];
  const nC: [number, number] = [lerp(0.76, 0.73, ease), lerp(0.74, 0.56, ease)];
  const nL: [number, number] = [lerp(0.17, 0.15, ease), lerp(0.55, 0.82, ease)];
  const nR: [number, number] = [lerp(0.85, 0.85, ease), lerp(0.84, 0.82, ease)];

  const drawEdge = (p: [number, number], q: [number, number], col: string, glow = false) => {
    if (glow) {
      ctx.strokeStyle = hexToRgba(col, 0.24);
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(p[0] * w, p[1] * topH);
      ctx.lineTo(q[0] * w, q[1] * topH);
      ctx.stroke();
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = glow ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(p[0] * w, p[1] * topH);
    ctx.lineTo(q[0] * w, q[1] * topH);
    ctx.stroke();
  };

  drawEdge(nB, nA, pal.settled, true);
  drawEdge(nB, nC, pal.settled, true);
  drawEdge(nA, nL, pal.axis);
  drawEdge(nC, nR, pal.axis);

  // Orbiting rotation indicator arc
  ctx.save();
  ctx.strokeStyle = hexToRgba(pal.pivot, 0.75);
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(w * 0.5, topH * 0.4, 24, Math.PI * 1.1, Math.PI * 1.82);
  ctx.stroke();
  ctx.restore();

  const nodes: { p: [number, number]; lbl: string; color: string; glow?: boolean }[] = [
    { p: nA, lbl: '18', color: pal.active, glow: true },
    { p: nB, lbl: '30', color: ease > 0.5 ? pal.settled : pal.compare, glow: true },
    { p: nC, lbl: '45', color: pal.pivot, glow: true },
    { p: nL, lbl: '9', color: pal.neutralNodeStroke },
    { p: nR, lbl: '60', color: pal.neutralNodeStroke },
  ];

  for (const item of nodes) {
    drawGlowingNode(
      ctx,
      item.p[0] * w,
      item.p[1] * topH,
      10,
      item.color,
      item.color,
      item.lbl,
      '#FFFFFF',
      item.glow ? item.color : undefined
    );
  }
}

/* 10. 0/1 KNAPSACK 2D DP HEATMAP MATRIX */
function drawKnapsackDp(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.compare);
  const topH = h - 24;
  const rows = 5;
  const cols = 6;
  const padX = 12;
  const padY = 12;
  const cw = (w - padX * 2) / cols;
  const ch = (topH - padY * 2) / rows;
  const wave = (t * 2.2) % (rows + cols + 2.5);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const diag = r + c;
      const isCur = Math.abs(diag - wave) < 0.72;
      const isDone = diag < wave - 0.4;
      const isPeak = isDone && r === rows - 1 && c === cols - 1;
      const x = padX + c * cw + 1.5;
      const y = padY + r * ch + 1.5;

      if (isCur || isPeak) {
        ctx.fillStyle = hexToRgba(isPeak ? pal.settled : pal.compare, 0.26);
        roundRect(ctx, x - 1.8, y - 1.8, cw + 0.6, ch + 0.6, 4.5);
        ctx.fill();
      }
      ctx.fillStyle = isPeak
        ? pal.settled
        : isCur
        ? pal.compare
        : isDone
        ? hexToRgba(pal.active, pal.isDark ? 0.28 + (diag / 12) * 0.25 : 0.16 + (diag / 12) * 0.2)
        : hexToRgba(pal.surfaceMuted, 0.7);
      ctx.strokeStyle = isPeak ? pal.settled : isCur ? pal.compare : isDone ? hexToRgba(pal.active, 0.7) : pal.hairline;
      ctx.lineWidth = isCur || isPeak ? 1.5 : 0.75;
      roundRect(ctx, x, y, cw - 3, ch - 3, 3.5);
      ctx.fill();
      ctx.stroke();

      if (isDone || isCur) {
        ctx.fillStyle = isCur || isPeak ? '#FFFFFF' : pal.activeText;
        ctx.font = '600 8.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(r * 4 + c * 2), x + (cw - 3) / 2, y + (ch - 3) / 2 + 0.5);
      }
    }
  }
}

/* 11. N-QUEENS BACKTRACKING BOARD (Diagonal Conflict Lasers + Luminous Solved Crown) */
const NQ_STEPS: { queens: [number, number][]; bad?: [number, number]; conflictFrom?: [number, number]; solved?: boolean }[] = [
  { queens: [[0, 1]] },
  { queens: [[0, 1], [1, 3]] },
  { queens: [[0, 1], [1, 3], [2, 1]], bad: [2, 1], conflictFrom: [0, 1] },
  { queens: [[0, 1], [1, 3], [2, 0]] },
  { queens: [[0, 1], [1, 3], [2, 0], [3, 2]], solved: true },
];

function drawNQueens(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.pivot);
  const topH = h - 24;
  const size = Math.min(w - 28, topH - 18);
  const ox = (w - size) / 2;
  const oy = (topH - size) / 2 + 4;
  const cell = size / 4;
  const st = NQ_STEPS[Math.floor((t * 0.9) % NQ_STEPS.length)];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const hasQ = st.queens.some(([qr, qc]) => qr === r && qc === c);
      const isBad = st.bad?.[0] === r && st.bad?.[1] === c;
      const even = (r + c) % 2 === 0;

      if (hasQ) {
        ctx.fillStyle = hexToRgba(isBad ? pal.swap : st.solved ? pal.settled : pal.active, 0.22);
        roundRect(ctx, ox + c * cell - 0.5, oy + r * cell - 0.5, cell + 1, cell + 1, 5);
        ctx.fill();
      }
      ctx.fillStyle = isBad
        ? hexToRgba(pal.swap, pal.isDark ? 0.35 : 0.22)
        : hasQ && st.solved
        ? hexToRgba(pal.settled, pal.isDark ? 0.32 : 0.22)
        : hasQ
        ? hexToRgba(pal.active, pal.isDark ? 0.32 : 0.2)
        : even
        ? pal.boardEven
        : pal.boardOdd;
      ctx.strokeStyle = isBad ? pal.swap : hasQ ? (st.solved ? pal.settled : pal.active) : pal.hairline;
      ctx.lineWidth = hasQ ? 1.5 : 0.7;
      roundRect(ctx, ox + c * cell + 1.2, oy + r * cell + 1.2, cell - 2.4, cell - 2.4, 4);
      ctx.fill();
      ctx.stroke();

      if (hasQ) {
        ctx.fillStyle = isBad ? pal.swap : st.solved ? pal.settled : pal.active;
        ctx.font = `700 ${Math.round(cell * 0.58)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♛', ox + (c + 0.5) * cell, oy + (r + 0.54) * cell);
      }
    }
  }

  // Luminous conflict beam when backtracking
  if (st.bad && st.conflictFrom) {
    const [r1, c1] = st.conflictFrom;
    const [r2, c2] = st.bad;
    ctx.save();
    ctx.strokeStyle = hexToRgba(pal.swap, 0.3);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ox + (c1 + 0.5) * cell, oy + (r1 + 0.5) * cell);
    ctx.lineTo(ox + (c2 + 0.5) * cell, oy + (r2 + 0.5) * cell);
    ctx.stroke();
    ctx.strokeStyle = pal.swap;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.restore();
  }
}

/* 12. CONVEX HULL (Glowing Radial Radar Sweep + Luminous Hull Perimeter) */
const HULL_PTS: [number, number][] = [
  [0.16, 0.7], [0.28, 0.26], [0.54, 0.16], [0.83, 0.32], [0.85, 0.74], [0.5, 0.86],
  [0.43, 0.48], [0.6, 0.56], [0.35, 0.62], [0.66, 0.36], [0.5, 0.35],
];
const HULL_RING = [0, 1, 2, 3, 4, 5, 0];

function drawConvexHull(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.settled);
  const topH = h - 22;
  const segs = (t * 1.45) % (HULL_RING.length + 1.2);
  const fullSegs = Math.min(HULL_RING.length - 1, Math.floor(segs));
  const closed = fullSegs >= HULL_RING.length - 1;

  if (closed) {
    ctx.fillStyle = hexToRgba(pal.settled, pal.isDark ? 0.18 : 0.14);
    ctx.beginPath();
    HULL_RING.forEach((idx, i) => {
      const [px, py] = HULL_PTS[idx];
      if (i === 0) ctx.moveTo(px * w, py * topH);
      else ctx.lineTo(px * w, py * topH);
    });
    ctx.fill();
  }

  ctx.save();
  const hullCol = closed ? pal.settled : pal.active;
  ctx.beginPath();
  let tipX = HULL_PTS[0][0] * w;
  let tipY = HULL_PTS[0][1] * topH;
  for (let i = 0; i <= fullSegs; i++) {
    const [px, py] = HULL_PTS[HULL_RING[i]];
    tipX = px * w;
    tipY = py * topH;
    if (i === 0) ctx.moveTo(tipX, tipY);
    else ctx.lineTo(tipX, tipY);
  }
  if (!closed) {
    const frac = segs - fullSegs;
    const [x1, y1] = HULL_PTS[HULL_RING[fullSegs]];
    const [x2, y2] = HULL_PTS[HULL_RING[fullSegs + 1]];
    tipX = lerp(x1, x2, frac) * w;
    tipY = lerp(y1, y2, frac) * topH;
    ctx.lineTo(tipX, tipY);
  }
  ctx.strokeStyle = hexToRgba(hullCol, pal.isDark ? 0.3 : 0.2);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = hullCol;
  ctx.lineWidth = 2.3;
  ctx.stroke();
  ctx.restore();

  if (!closed) {
    drawGlowingPacket(ctx, tipX, tipY, pal.compare, 3.6);
  }

  const hullSet = new Set(HULL_RING);
  HULL_PTS.forEach(([px, py], i) => {
    const isHull = hullSet.has(i);
    ctx.fillStyle = isHull ? pal.settled : pal.neutralBar;
    ctx.beginPath();
    ctx.arc(px * w, py * topH, isHull ? 4.2 : 2.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

/* 13. KMP PATTERN MATCHING (Smoothly Sliding Pattern + Glowing Match Links) */
function drawKmpString(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.settled);
  const topH = h - 22;
  const text = 'ABABDABACAB';
  const pat = 'ABAC';
  const padX = 12;
  const cw = (w - padX * 2) / text.length;
  const cycle = (t * 0.95) % (text.length - pat.length + 1);
  const shift = Math.floor(cycle);

  const yTop = topH * 0.34;
  const yBot = topH * 0.72;

  for (let i = 0; i < text.length; i++) {
    const x = padX + i * cw;
    const inWin = i >= shift && i < shift + pat.length;
    const match = inWin && text[i] === pat[i - shift];
    ctx.fillStyle = match
      ? hexToRgba(pal.settled, pal.isDark ? 0.32 : 0.22)
      : inWin
      ? hexToRgba(pal.compare, pal.isDark ? 0.28 : 0.2)
      : hexToRgba(pal.surface, 0.75);
    ctx.strokeStyle = match ? pal.settled : inWin ? pal.compare : pal.hairline;
    ctx.lineWidth = inWin ? 1.4 : 0.8;
    roundRect(ctx, x + 1, yTop - 12, cw - 2, 24, 3.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = match ? pal.settledText : pal.ink;
    ctx.font = '700 9.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text[i], x + cw / 2, yTop);
  }

  for (let j = 0; j < pat.length; j++) {
    const i = shift + j;
    const x = padX + i * cw;
    const match = text[i] === pat[j];
    const col = match ? pal.settled : pal.swap;

    // Vertical comparison laser link
    ctx.strokeStyle = hexToRgba(col, 0.65);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + cw / 2, yTop + 12);
    ctx.lineTo(x + cw / 2, yBot - 11);
    ctx.stroke();

    ctx.fillStyle = hexToRgba(col, 0.24);
    roundRect(ctx, x - 0.5, yBot - 12.5, cw + 1, 25, 4.5);
    ctx.fill();
    ctx.fillStyle = col;
    roundRect(ctx, x + 1, yBot - 11, cw - 2, 22, 3.5);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pat[j], x + cw / 2, yBot);
  }
}

/* 14. FLOYD CYCLE DETECTION (Tortoise & Hare Comet Orbits + Collision Flash) */
function drawFloydCycle(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.active);
  const topH = h - 22;
  const cx = w * 0.62;
  const cy = topH * 0.52;
  const r = Math.min(w * 0.28, topH * 0.36);

  // Entry tail
  ctx.strokeStyle = hexToRgba(pal.axis, 0.85);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.13, cy);
  ctx.lineTo(cx - r, cy);
  ctx.stroke();

  // Loop ring
  ctx.strokeStyle = hexToRgba(pal.axis, 0.85);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const ang = Math.PI + (i / 6) * Math.PI * 2;
    drawGlowingNode(ctx, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 5.5, pal.neutralNodeFill, pal.neutralNodeStroke, '', pal.ink);
  }
  drawGlowingNode(ctx, w * 0.13, cy, 5.5, pal.neutralNodeFill, pal.neutralNodeStroke, '', pal.ink);
  drawGlowingNode(ctx, w * 0.27, cy, 5.5, pal.neutralNodeFill, pal.neutralNodeStroke, '', pal.ink);

  // Comet trail arcs behind Tortoise (1x) and Hare (2x)
  const slowAng = Math.PI + t * 1.15;
  const fastAng = Math.PI + t * 2.3;

  ctx.save();
  ctx.strokeStyle = hexToRgba(pal.active, 0.6);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, slowAng - 0.55, slowAng);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(pal.swap, 0.7);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, fastAng - 0.85, fastAng);
  ctx.stroke();
  ctx.restore();

  const sx = cx + Math.cos(slowAng) * r;
  const sy = cy + Math.sin(slowAng) * r;
  const fx = cx + Math.cos(fastAng) * r;
  const fy = cy + Math.sin(fastAng) * r;

  if (Math.hypot(sx - fx, sy - fy) < 12) {
    ctx.strokeStyle = pal.settled;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawGlowingPacket(ctx, sx, sy, pal.active, 4.2);
  drawGlowingPacket(ctx, fx, fy, pal.swap, 4.2);
}

/* 15. HASH TABLE LINEAR PROBING (Glowing Bounce Arcs) */
function drawHashProbe(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.compare);
  const topH = h - 22;
  const slots = 7;
  const padX = 12;
  const gap = 4;
  const sw = (w - padX * 2 - gap * (slots - 1)) / slots;
  const y = topH * 0.64;
  const cycle = (t * 1.45) % 4;
  const probeStep = Math.floor(cycle);
  const frac = easeOutCubic(cycle - probeStep);
  const occupied = new Set([1, 2, 4]);
  const probeIdx = 1 + probeStep;

  for (let i = 0; i < slots; i++) {
    const x = padX + i * (sw + gap);
    const isHit = i === probeIdx;
    const isCollision = isHit && occupied.has(i);
    const isSettled = isHit && !occupied.has(i);

    if (isHit) {
      ctx.fillStyle = hexToRgba(isCollision ? pal.swap : pal.settled, 0.24);
      roundRect(ctx, x - 2, y - 16, sw + 4, 32, 6);
      ctx.fill();
    }
    ctx.fillStyle = isCollision
      ? hexToRgba(pal.swap, pal.isDark ? 0.35 : 0.22)
      : isSettled
      ? hexToRgba(pal.settled, pal.isDark ? 0.35 : 0.22)
      : occupied.has(i)
      ? hexToRgba(pal.active, pal.isDark ? 0.28 : 0.16)
      : hexToRgba(pal.surface, 0.75);
    ctx.strokeStyle = isCollision ? pal.swap : isSettled ? pal.settled : occupied.has(i) ? pal.active : pal.hairline;
    ctx.lineWidth = isHit ? 1.8 : 1;
    roundRect(ctx, x, y - 14, sw, 28, 4.5);
    ctx.fill();
    ctx.stroke();
  }

  const xStart = padX + 1 * (sw + gap) + sw / 2;
  const xEnd = padX + probeIdx * (sw + gap) + sw / 2;
  const arcCol = occupied.has(probeIdx) ? pal.swap : pal.settled;
  ctx.strokeStyle = hexToRgba(arcCol, 0.85);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(xStart, y - 16);
  ctx.quadraticCurveTo((xStart + xEnd) / 2, y - 42, xEnd, y - 16);
  ctx.stroke();

  const px = (1 - frac) * (1 - frac) * xStart + 2 * (1 - frac) * frac * ((xStart + xEnd) / 2) + frac * frac * xEnd;
  const py = (1 - frac) * (1 - frac) * (y - 16) + 2 * (1 - frac) * frac * (y - 42) + frac * frac * (y - 16);
  drawGlowingPacket(ctx, px, py, arcCol, 3.6);
}

/* 16. MONOTONIC STACK */
function drawMonoStack(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.pivot);
  const arr = [42, 76, 58, 92, 36, 70];
  const active = Math.floor((t * 1.05) % arr.length);
  const leftW = w * 0.58;
  const padX = 12;
  const bw = (leftW - padX * 2 - 15) / arr.length;
  const baseY = h - 30;
  const maxH = h - 54;

  for (let i = 0; i < arr.length; i++) {
    const bh = (arr[i] / 100) * maxH;
    const x = padX + i * (bw + 3);
    const col = i === active ? pal.active : i < active ? pal.settled : pal.neutralBar;
    ctx.globalAlpha = i <= active ? 0.96 : 0.38;
    drawSpecularBar(ctx, x, baseY - bh, bw, bh, col, pal, i === active);
  }
  ctx.globalAlpha = 1;

  const sx = w * 0.67;
  const sw = w * 0.24;
  ctx.strokeStyle = pal.axis;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sx, 14);
  ctx.lineTo(sx, baseY);
  ctx.lineTo(sx + sw, baseY);
  ctx.lineTo(sx + sw, 14);
  ctx.stroke();

  const stackCount = (active % 3) + 1;
  for (let s = 0; s < stackCount; s++) {
    const sy = baseY - (s + 1) * 18 - 2;
    drawSpecularBar(ctx, sx + 4, sy, sw - 8, 14, s === stackCount - 1 ? pal.compare : pal.pivot, pal, s === stackCount - 1);
  }
}

/* 17. BITWISE XOR REGISTER */
function drawBitXor(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.settled);
  const topH = h - 22;
  const bitsA = [1, 0, 1, 1, 0, 1, 0, 1];
  const bitsB = [0, 1, 1, 0, 1, 1, 0, 0];
  const sweep = Math.floor((t * 2.6) % 9);
  const padX = 12;
  const gap = 3;
  const bw = (w - padX * 2 - gap * 7) / 8;

  // Vertical luminous column scanner
  if (sweep < 8) {
    const sx = padX + sweep * (bw + gap);
    ctx.fillStyle = hexToRgba(pal.compare, pal.isDark ? 0.16 : 0.12);
    roundRect(ctx, sx - 2, topH * 0.12, bw + 4, topH * 0.8, 5);
    ctx.fill();
  }

  const drawRow = (bits: number[], y: number, mode: 'a' | 'b' | 'res') => {
    for (let i = 0; i < 8; i++) {
      const x = padX + i * (bw + gap);
      const isCur = i === sweep;
      const on = bits[i] === 1;
      const show = mode !== 'res' || i <= sweep;
      if (isCur || (mode === 'res' && show && on)) {
        ctx.fillStyle = hexToRgba(isCur ? pal.compare : pal.settled, 0.24);
        roundRect(ctx, x - 1.5, y - 1.5, bw + 3, 20, 4.5);
        ctx.fill();
      }
      ctx.fillStyle = !show
        ? hexToRgba(pal.surfaceMuted, 0.5)
        : isCur
        ? pal.compare
        : mode === 'res' && on
        ? pal.settled
        : on
        ? pal.active
        : pal.surface;
      ctx.strokeStyle = isCur ? pal.compare : pal.hairline;
      ctx.lineWidth = isCur ? 1.4 : 0.7;
      roundRect(ctx, x, y, bw, 17, 3.5);
      ctx.fill();
      ctx.stroke();

      if (show) {
        ctx.fillStyle = isCur || on ? '#FFFFFF' : pal.inkMuted;
        ctx.font = '700 8.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(bits[i]), x + bw / 2, y + 9);
      }
    }
  };

  const res = bitsA.map((v, i) => v ^ bitsB[i]);
  drawRow(bitsA, topH * 0.16, 'a');
  drawRow(bitsB, topH * 0.44, 'b');
  drawRow(res, topH * 0.72, 'res');
}

/* 18. TOWER OF HANOI (Fluid Parabolic Disk Flight Across 3 Pegs!) */
const HANOI_SEQ: { from: number; to: number; disk: number; before: number[][] }[] = [
  { from: 0, to: 2, disk: 1, before: [[3, 2, 1], [], []] },
  { from: 0, to: 1, disk: 2, before: [[3, 2], [], [1]] },
  { from: 2, to: 1, disk: 1, before: [[3], [2], [1]] },
  { from: 0, to: 2, disk: 3, before: [[3], [2, 1], []] },
  { from: 1, to: 0, disk: 1, before: [[], [2, 1], [3]] },
  { from: 1, to: 2, disk: 2, before: [[1], [2], [3]] },
  { from: 0, to: 2, disk: 1, before: [[1], [], [3, 2]] },
];

function drawTowerHanoi(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.pivot);
  const pegXs = [w * 0.22, w * 0.5, w * 0.78];
  const baseY = h - 32;

  // Base platform + 3 pegs
  ctx.fillStyle = pal.axis;
  roundRect(ctx, 16, baseY, w - 32, 4, 2);
  ctx.fill();
  for (const px of pegXs) {
    roundRect(ctx, px - 2, 22, 4, baseY - 22, 2);
    ctx.fill();
  }

  const cycle = (t * 0.9) % HANOI_SEQ.length;
  const idx = Math.floor(cycle);
  const frac = easeInOutCubic(cycle - idx);
  const mv = HANOI_SEQ[idx];

  const colors = ['', pal.compare, pal.active, pal.pivot];
  const widths = [0, 22, 34, 48];
  const dh = 10.5;

  // Draw stationary disks
  mv.before.forEach((stack, pIdx) => {
    stack.forEach((disk, level) => {
      if (pIdx === mv.from && disk === mv.disk) return; // animated in flight below
      const dw = widths[disk];
      drawSpecularBar(ctx, pegXs[pIdx] - dw / 2, baseY - (level + 1) * (dh + 2), dw, dh, colors[disk], pal);
    });
  });

  // Draw smoothly arcing disk in flight!
  const startLevel = mv.before[mv.from].length - 1;
  const endLevel = mv.before[mv.to].length;
  const sx = pegXs[mv.from];
  const sy = baseY - (startLevel + 1) * (dh + 2);
  const ex = pegXs[mv.to];
  const ey = baseY - (endLevel + 1) * (dh + 2);
  const fx = lerp(sx, ex, frac);
  const fy = lerp(sy, ey, frac) - Math.sin(frac * Math.PI) * 34;
  const dw = widths[mv.disk];

  drawSpecularBar(ctx, fx - dw / 2, fy, dw, dh, colors[mv.disk], pal, true);
}

/* 19. RECURSION CALL TREE (Glowing Branching Call Frames & Memoized Cache Hits) */
function drawFibTree(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.active);
  const topH = h - 22;
  const nodes: { p: [number, number]; memo?: boolean }[] = [
    { p: [0.5, 0.18] },
    { p: [0.28, 0.48] },
    { p: [0.72, 0.48], memo: true },
    { p: [0.16, 0.8] },
    { p: [0.4, 0.8], memo: true },
    { p: [0.6, 0.8], memo: true },
    { p: [0.84, 0.8], memo: true },
  ];
  const edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  const cycle = (t * 1.65) % nodes.length;
  const cur = Math.floor(cycle);

  for (const [u, v] of edges) {
    const lit = v <= cur;
    const col = lit ? (nodes[v].memo ? pal.settled : pal.active) : pal.axis;
    ctx.strokeStyle = col;
    ctx.lineWidth = lit ? 2.1 : 1.1;
    ctx.beginPath();
    ctx.moveTo(nodes[u].p[0] * w, nodes[u].p[1] * topH);
    ctx.lineTo(nodes[v].p[0] * w, nodes[v].p[1] * topH);
    ctx.stroke();
  }

  nodes.forEach((n, i) => {
    const isCur = i === cur;
    const done = i < cur;
    const col = isCur ? pal.compare : done ? (n.memo ? pal.settled : pal.active) : pal.neutralNodeFill;
    drawGlowingNode(
      ctx,
      n.p[0] * w,
      n.p[1] * topH,
      isCur ? 9 : 7.5,
      col,
      isCur || done ? col : pal.neutralNodeStroke,
      '',
      '#FFFFFF',
      isCur || done ? col : undefined
    );
  });
}

/* 20. SIEVE OF ERATOSTHENES (Luminous Prime Constellation) */
const PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);

function drawSievePrimes(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: StagePalette) {
  drawOpticalStage(ctx, w, h, pal, pal.settled);
  const topH = h - 22;
  const cols = 8;
  const rows = 4;
  const padX = 11;
  const padY = 10;
  const cw = (w - padX * 2) / cols;
  const ch = (topH - padY * 2) / rows;
  const stages = [2, 3, 5, 99];
  const pActive = stages[Math.floor((t * 0.72) % stages.length)];

  for (let i = 0; i < cols * rows; i++) {
    const num = i + 2;
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = padX + c * cw + 1.5;
    const y = padY + r * ch + 1.5;
    const isCrossed =
      (pActive >= 2 && num > 2 && num % 2 === 0) ||
      (pActive >= 3 && num > 3 && num % 3 === 0) ||
      (pActive >= 5 && num > 5 && num % 5 === 0);
    const isPivot = num === pActive;
    const isPrimeFinal = pActive === 99 && PRIMES.has(num);

    ctx.save();
    if (isPivot || isPrimeFinal) {
      ctx.fillStyle = hexToRgba(isPivot ? pal.compare : pal.settled, 0.26);
      roundRect(ctx, x - 1.5, y - 1.5, cw, ch, 4.5);
      ctx.fill();
    }
    ctx.fillStyle = isPivot
      ? pal.compare
      : isPrimeFinal
      ? pal.settled
      : isCrossed
      ? pal.surfaceMuted
      : pal.surface;
    ctx.strokeStyle = isPivot ? pal.compare : isPrimeFinal ? pal.settled : pal.hairline;
    ctx.lineWidth = isPivot || isPrimeFinal ? 1.4 : 0.65;
    ctx.globalAlpha = isCrossed ? 0.24 : 1;
    roundRect(ctx, x, y, cw - 3, ch - 3, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.globalAlpha = isCrossed ? 0.3 : 1;
    ctx.fillStyle = isPivot || isPrimeFinal ? '#FFFFFF' : pal.inkSecondary;
    ctx.font = '600 8px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), x + (cw - 3) / 2, y + (ch - 3) / 2 + 0.5);
  }
  ctx.globalAlpha = 1;
}

function renderMiniAlgo(
  kind: MiniAlgoKind,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  pal: StagePalette
) {
  switch (kind) {
    case 'quick-sort':
      drawQuickSort(ctx, w, h, t, pal);
      break;
    case 'merge-sort':
      drawMergeSort(ctx, w, h, t, pal);
      break;
    case 'heap-sort':
      drawHeapSort(ctx, w, h, t, pal);
      break;
    case 'binary-search':
      drawBinarySearch(ctx, w, h, t, pal);
      break;
    case 'sliding-window':
      drawSlidingWindow(ctx, w, h, t, pal);
      break;
    case 'dijkstra':
      drawDijkstra(ctx, w, h, t, pal);
      break;
    case 'bfs-grid':
      drawBfsGrid(ctx, w, h, t, pal);
      break;
    case 'astar-maze':
      drawAStarMaze(ctx, w, h, t, pal);
      break;
    case 'avl-tree':
      drawAvlTree(ctx, w, h, t, pal);
      break;
    case 'knapsack-dp':
      drawKnapsackDp(ctx, w, h, t, pal);
      break;
    case 'n-queens':
      drawNQueens(ctx, w, h, t, pal);
      break;
    case 'convex-hull':
      drawConvexHull(ctx, w, h, t, pal);
      break;
    case 'kmp-string':
      drawKmpString(ctx, w, h, t, pal);
      break;
    case 'floyd-cycle':
      drawFloydCycle(ctx, w, h, t, pal);
      break;
    case 'hash-probe':
      drawHashProbe(ctx, w, h, t, pal);
      break;
    case 'mono-stack':
      drawMonoStack(ctx, w, h, t, pal);
      break;
    case 'bit-xor':
      drawBitXor(ctx, w, h, t, pal);
      break;
    case 'tower-hanoi':
      drawTowerHanoi(ctx, w, h, t, pal);
      break;
    case 'fib-tree':
      drawFibTree(ctx, w, h, t, pal);
      break;
    case 'sieve-primes':
      drawSievePrimes(ctx, w, h, t, pal);
      break;
  }
}

interface MiniAlgoCanvasProps {
  kind: MiniAlgoKind;
  phaseOffset?: number;
  className?: string;
}

export function MiniAlgoCanvas({ kind, phaseOffset = 0, className = '' }: MiniAlgoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pal = useStagePalette();
  const palRef = useRef<StagePalette>(pal);
  const redrawRef = useRef<(() => void) | null>(null);
  palRef.current = pal;

  // Immediate re-render whenever theme palette toggles (even when paused)
  useEffect(() => {
    redrawRef.current?.();
  }, [pal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssW = 240;
    let cssH = 140;
    let unsub: (() => void) | null = null;

    const drawFrame = (elapsed: number) => {
      renderMiniAlgo(kind, ctx, cssW, cssH, elapsed + phaseOffset, palRef.current);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      cssW = rect.width;
      cssH = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(virtualElapsed);
    };

    redrawRef.current = () => drawFrame(virtualElapsed);
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const start = () => {
      if (!unsub) {
        drawFrame(virtualElapsed);
        unsub = subscribeCanvas(drawFrame);
      }
    };

    const stop = () => {
      if (unsub) {
        unsub();
        unsub = null;
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting);
          if (visible) start();
          else stop();
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(canvas);
    } else {
      start();
    }

    return () => {
      redrawRef.current = null;
      stop();
      io?.disconnect();
      ro.disconnect();
    };
  }, [kind, phaseOffset]);

  return (
    <canvas
      ref={canvasRef}
      className={`block w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
