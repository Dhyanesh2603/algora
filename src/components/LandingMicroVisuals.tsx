import { useEffect, useState } from 'react';
import { useStagePalette } from '../theme';

/* --------------------------------------------------------------------------
 * 1. LIVE CODE-SYNCHRONIZED SORTING DEMO
 * Real bar positions + live executing line + variable inspector ticking in lockstep
 * -------------------------------------------------------------------------- */

interface SyncFrame {
  values: number[];
  pivot: number;
  compare: [number, number] | null;
  swap: [number, number] | null;
  settled: number[];
  line: number;
  vars: { k: string; v: string; changed?: boolean }[];
}

const SYNC_CODE = [
  'pivot, i = arr[hi], lo',
  'for j in range(lo, hi):',
  '  if arr[j] <= pivot:',
  '    swap(arr[i], arr[j]); i += 1',
  'swap(arr[i], arr[hi])  # lock pivot',
];

const SYNC_FRAMES: SyncFrame[] = [
  {
    values: [68, 28, 84, 42, 18, 52],
    pivot: 5,
    compare: [0, 5],
    swap: null,
    settled: [],
    line: 0,
    vars: [
      { k: 'pivot', v: '52', changed: true },
      { k: 'i', v: '0' },
      { k: 'j', v: '0' },
    ],
  },
  {
    values: [68, 28, 84, 42, 18, 52],
    pivot: 5,
    compare: [1, 5],
    swap: null,
    settled: [],
    line: 2,
    vars: [
      { k: 'pivot', v: '52' },
      { k: 'i', v: '0' },
      { k: 'j', v: '1', changed: true },
    ],
  },
  {
    values: [28, 68, 84, 42, 18, 52],
    pivot: 5,
    compare: null,
    swap: [0, 1],
    settled: [],
    line: 3,
    vars: [
      { k: 'pivot', v: '52' },
      { k: 'i', v: '1', changed: true },
      { k: 'j', v: '1' },
    ],
  },
  {
    values: [28, 68, 84, 42, 18, 52],
    pivot: 5,
    compare: [3, 5],
    swap: null,
    settled: [],
    line: 2,
    vars: [
      { k: 'pivot', v: '52' },
      { k: 'i', v: '1' },
      { k: 'j', v: '3', changed: true },
    ],
  },
  {
    values: [28, 42, 84, 68, 18, 52],
    pivot: 5,
    compare: null,
    swap: [1, 3],
    settled: [],
    line: 3,
    vars: [
      { k: 'pivot', v: '52' },
      { k: 'i', v: '2', changed: true },
      { k: 'j', v: '3' },
    ],
  },
  {
    values: [28, 42, 18, 68, 84, 52],
    pivot: 5,
    compare: null,
    swap: [2, 4],
    settled: [],
    line: 3,
    vars: [
      { k: 'pivot', v: '52' },
      { k: 'i', v: '3', changed: true },
      { k: 'j', v: '4', changed: true },
    ],
  },
  {
    values: [28, 42, 18, 52, 84, 68],
    pivot: 3,
    compare: null,
    swap: [3, 5],
    settled: [3],
    line: 4,
    vars: [
      { k: 'pivot', v: '52' },
      { k: 'locked', v: 'idx 3', changed: true },
      { k: 'swaps', v: '4', changed: true },
    ],
  },
];

export function LiveCodeSyncDemo() {
  const pal = useStagePalette();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % SYNC_FRAMES.length);
    }, 1150);
    return () => window.clearInterval(id);
  }, []);

  const frame = SYNC_FRAMES[tick];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
      {/* Left: Animated Bars Stage */}
      <div className="sm:col-span-6 rounded-xl border border-[#E2E6DE] dark:border-[#242B37] drafting-grid p-4 flex flex-col justify-between min-h-[196px]">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#788089] dark:text-[#6E7785]">
          <span>Quick Sort · Partition</span>
          <span className="tabular-nums">Step {tick + 1}/{SYNC_FRAMES.length}</span>
        </div>

        <div className="flex items-end justify-center gap-2.5 h-32 pt-4">
          {frame.values.map((val, idx) => {
            const isSwap = frame.swap?.includes(idx);
            const isComp = frame.compare?.includes(idx);
            const isPivot = frame.pivot === idx;
            const isSettled = frame.settled.includes(idx);

            const barColor = isSettled
              ? pal.settled
              : isSwap
              ? pal.swap
              : isPivot
              ? pal.pivot
              : isComp
              ? pal.compare
              : pal.neutralBar;

            const heightPx = Math.max(18, Math.round((val / 100) * 96));
            const liftPx = isSwap ? -7 : isComp ? -3 : 0;

            return (
              <div key={idx} className="flex flex-col items-center gap-1.5 flex-1 max-w-[36px]">
                <span
                  className="text-[10px] font-mono font-semibold tabular-nums transition-colors duration-200"
                  style={{ color: isSwap || isComp || isPivot || isSettled ? barColor : pal.inkMuted }}
                >
                  {val}
                </span>
                <div
                  className="w-full rounded-t-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    height: `${heightPx}px`,
                    transform: `translateY(${liftPx}px)`,
                    backgroundColor: barColor,
                  }}
                />
                <span className="text-[10px] font-mono text-[#788089] dark:text-[#6E7785]">{idx}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Synchronized Line Execution + Live Variables */}
      <div className="sm:col-span-6 rounded-xl border border-[#E2E6DE] dark:border-[#242B37] bg-[#FAFBF9] dark:bg-[#0E1116] p-3.5 flex flex-col justify-between gap-3">
        <div className="space-y-1 font-mono text-[11.5px]">
          {SYNC_CODE.map((code, i) => {
            const active = i === frame.line;
            return (
              <div
                key={i}
                className={`flex items-center gap-2 px-2 py-1 rounded-md transition-colors ${
                  active
                    ? 'bg-[#EBF1FE] dark:bg-[#132440] text-[#1D4ED8] dark:text-[#93C0FF] font-semibold'
                    : 'text-[#555C63] dark:text-[#8E97A8]'
                }`}
              >
                <span className="w-3 text-[10px] shrink-0 text-right opacity-75">
                  {active ? '→' : i + 1}
                </span>
                <span className="truncate">{code}</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#E2E6DE] dark:border-[#1E242D]">
          {frame.vars.map((v) => (
            <div
              key={v.k}
              className={`px-2 py-1 rounded-md text-[11px] font-mono flex items-center justify-between transition-colors ${
                v.changed
                  ? 'bg-[#FEF4E6] dark:bg-[#2E210D] text-[#92400E] dark:text-[#FCD07A]'
                  : 'bg-white dark:bg-[#151922] text-[#555C63] dark:text-[#9CA4B2]'
              }`}
            >
              <span className="opacity-75">{v.k}</span>
              <span className="font-semibold tabular-nums">{v.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * 2. LIVE DIJKSTRA GRAPH WAVEFRONT DEMO
 * -------------------------------------------------------------------------- */

const MINI_NODES = [
  { id: 'A', x: 48, y: 98 },
  { id: 'B', x: 138, y: 42 },
  { id: 'C', x: 146, y: 152 },
  { id: 'D', x: 244, y: 98 },
  { id: 'E', x: 332, y: 52 },
  { id: 'F', x: 338, y: 148 },
];

const MINI_EDGES: { u: number; v: number; w: number; pathStep: number }[] = [
  { u: 0, v: 1, w: 4, pathStep: 1 },
  { u: 0, v: 2, w: 2, pathStep: 1 },
  { u: 2, v: 1, w: 1, pathStep: 2 },
  { u: 2, v: 3, w: 5, pathStep: 2 },
  { u: 1, v: 3, w: 3, pathStep: 3 },
  { u: 3, v: 4, w: 2, pathStep: 4 },
  { u: 3, v: 5, w: 6, pathStep: 4 },
  { u: 4, v: 5, w: 1, pathStep: 5 },
];

const DIST_BY_PHASE: string[][] = [
  ['0', '∞', '∞', '∞', '∞', '∞'],
  ['0', '4', '2', '∞', '∞', '∞'],
  ['0', '3', '2', '7', '∞', '∞'],
  ['0', '3', '2', '6', '∞', '∞'],
  ['0', '3', '2', '6', '8', '12'],
  ['0', '3', '2', '6', '8', '9'],
];

const SETTLED_BY_PHASE: number[][] = [
  [0],
  [0, 2],
  [0, 2, 1],
  [0, 2, 1, 3],
  [0, 2, 1, 3, 4],
  [0, 2, 1, 3, 4, 5],
];

const OPTIMAL_EDGE_SET = new Set(['0-2', '2-1', '1-3', '3-4', '4-5']);

export function LiveGraphWavefrontDemo() {
  const pal = useStagePalette();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % DIST_BY_PHASE.length);
    }, 1200);
    return () => window.clearInterval(id);
  }, []);

  const settled = new Set(SETTLED_BY_PHASE[phase]);
  const activeNode = SETTLED_BY_PHASE[phase][SETTLED_BY_PHASE[phase].length - 1];

  return (
    <div className="rounded-xl border border-[#E2E6DE] dark:border-[#242B37] drafting-grid p-3 min-h-[196px] flex flex-col justify-between">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#788089] dark:text-[#6E7785] px-1">
        <span>Dijkstra · Wavefront Relaxation</span>
        <span className="tabular-nums">dist[F] = {DIST_BY_PHASE[phase][5]}</span>
      </div>

      <svg
        viewBox="0 0 386 190"
        className="w-full h-40 overflow-visible"
        role="img"
        aria-label="Animated Dijkstra shortest path graph relaxing weighted edges"
      >
        {MINI_EDGES.map((e, idx) => {
          const a = MINI_NODES[e.u];
          const b = MINI_NODES[e.v];
          const key = `${e.u}-${e.v}`;
          const isOptimal = OPTIMAL_EDGE_SET.has(key);
          const isRelaxing = e.pathStep === phase;
          const isLocked = isOptimal && e.pathStep <= phase;
          const stroke = isRelaxing
            ? pal.swap
            : isLocked
            ? pal.settled
            : pal.axis;
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;

          return (
            <g key={idx}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={stroke}
                strokeWidth={isRelaxing ? 3 : isLocked ? 2.6 : 1.5}
                strokeLinecap="round"
                className="transition-colors duration-300"
              />
              {isRelaxing && (
                <circle r={4.5} fill={pal.swap}>
                  <animateMotion
                    dur="0.9s"
                    repeatCount="indefinite"
                    path={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                  />
                </circle>
              )}
              <rect
                x={mx - 9}
                y={my - 8}
                width={18}
                height={16}
                rx={4}
                fill={pal.surface}
                stroke={pal.hairline}
                strokeWidth={1}
              />
              <text
                x={mx}
                y={my + 3.5}
                textAnchor="middle"
                fontSize={10}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={600}
                fill={isRelaxing ? pal.swap : pal.inkSecondary}
              >
                {e.w}
              </text>
            </g>
          );
        })}

        {MINI_NODES.map((n, idx) => {
          const isCur = idx === activeNode;
          const isDone = settled.has(idx);
          const fill = isCur ? pal.activeSoft : isDone ? pal.settledSoft : pal.neutralNodeFill;
          const stroke = isCur ? pal.active : isDone ? pal.settled : pal.neutralNodeStroke;
          const textFill = isCur ? pal.activeText : isDone ? pal.settledText : pal.ink;

          return (
            <g key={n.id}>
              {isCur && (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={24}
                  fill="none"
                  stroke={pal.active}
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                  opacity={0.75}
                />
              )}
              <circle
                cx={n.x}
                cy={n.y}
                r={18}
                fill={fill}
                stroke={stroke}
                strokeWidth={isCur ? 2.5 : 1.8}
                className="transition-all duration-300"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontFamily="Bricolage Grotesque, sans-serif"
                fontWeight={700}
                fill={textFill}
              >
                {n.id}
              </text>
              <text
                x={n.x}
                y={n.y + 30}
                textAnchor="middle"
                fontSize={10}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={600}
                fill={isDone ? pal.settled : pal.inkMuted}
              >
                d={DIST_BY_PHASE[phase][idx]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * 3. LIVE SIDE-BY-SIDE COMPLEXITY RACE DEMO (O(n log n) vs O(n²))
 * -------------------------------------------------------------------------- */

export function LiveCompareRaceDemo() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % 24);
    }, 260);
    return () => window.clearInterval(id);
  }, []);

  const quickPct = Math.min(100, Math.round((step / 10) * 100));
  const mergePct = Math.min(100, Math.round((step / 12) * 100));
  const bubblePct = Math.min(100, Math.round((step / 21) * 100));

  const racers = [
    {
      name: 'Quick Sort',
      bigO: 'O(n log n)',
      pct: quickPct,
      ops: Math.min(34, step * 4),
      done: quickPct >= 100,
      barClass: 'bg-[#0D7A68] dark:bg-[#2DD4B8]',
    },
    {
      name: 'Merge Sort',
      bigO: 'O(n log n)',
      pct: mergePct,
      ops: Math.min(41, step * 4),
      done: mergePct >= 100,
      barClass: 'bg-[#1D4ED8] dark:bg-[#5B9BFF]',
    },
    {
      name: 'Bubble Sort',
      bigO: 'O(n²)',
      pct: bubblePct,
      ops: Math.min(138, step * 7),
      done: bubblePct >= 100,
      barClass: 'bg-[#C26B08] dark:bg-[#F5A623]',
    },
  ];

  return (
    <div className="rounded-xl border border-[#E2E6DE] dark:border-[#242B37] bg-[#FAFBF9] dark:bg-[#0E1116] p-4 space-y-3.5 min-h-[172px] flex flex-col justify-center">
      {racers.map((r) => (
        <div key={r.name} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#16181A] dark:text-[#EDF0F5]">{r.name}</span>
              <span className="font-mono text-[11px] text-[#788089] dark:text-[#6E7785]">{r.bigO}</span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[#555C63] dark:text-[#9CA4B2]">
              {r.ops} ops {r.done ? '· Done' : ''}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#ECEEE9] dark:bg-[#1B212C] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ease-out ${r.barClass}`}
              style={{ width: `${r.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * 4. LIVE N-QUEENS BACKTRACKING & CHALLENGE PREVIEW
 * -------------------------------------------------------------------------- */

const QUEEN_FRAMES: { queens: [number, number][]; conflict?: [number, number]; status: string }[] = [
  { queens: [[0, 1]], status: 'Place Q1 at (0, 1)' },
  { queens: [[0, 1], [1, 3]], status: 'Safe diagonal at (1, 3)' },
  { queens: [[0, 1], [1, 3], [2, 1]], conflict: [2, 1], status: 'Column conflict at (2, 1) — backtrack' },
  { queens: [[0, 1], [1, 3], [2, 0]], status: 'Valid branch at (2, 0)' },
  { queens: [[0, 1], [1, 3], [2, 0], [3, 2]], status: 'All 4 Queens settled without conflict' },
];

export function LiveBacktrackingDemo() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % QUEEN_FRAMES.length);
    }, 1250);
    return () => window.clearInterval(id);
  }, []);

  const frame = QUEEN_FRAMES[idx];
  const isSolved = idx === QUEEN_FRAMES.length - 1;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-xl border border-[#E2E6DE] dark:border-[#242B37] bg-[#FAFBF9] dark:bg-[#0E1116] p-4 min-h-[172px]">
      <div className="sm:col-span-5 flex justify-center">
        <div className="grid grid-cols-4 gap-1 p-1.5 rounded-lg border border-[#D9DDD5] dark:border-[#262C36] bg-white dark:bg-[#141821]">
          {Array.from({ length: 16 }, (_, cell) => {
            const r = Math.floor(cell / 4);
            const c = cell % 4;
            const hasQueen = frame.queens.some(([qr, qc]) => qr === r && qc === c);
            const isConflict = frame.conflict?.[0] === r && frame.conflict?.[1] === c;
            const even = (r + c) % 2 === 0;
            return (
              <div
                key={cell}
                className={`w-7 h-7 rounded-sm flex items-center justify-center text-xs font-mono font-bold transition-colors ${
                  isConflict
                    ? 'bg-[#FDECEC] dark:bg-[#331519] text-[#C82829] dark:text-[#FCA5A5]'
                    : hasQueen && isSolved
                    ? 'bg-[#E7F6F3] dark:bg-[#0E2B27] text-[#0D7A68] dark:text-[#6EE7D5]'
                    : hasQueen
                    ? 'bg-[#EBF1FE] dark:bg-[#132440] text-[#1D4ED8] dark:text-[#93C0FF]'
                    : even
                    ? 'bg-[#F5F6F3] dark:bg-[#191F2B]'
                    : 'bg-[#E7EAE3] dark:bg-[#12161F]'
                }`}
              >
                {hasQueen ? '♛' : ''}
              </div>
            );
          })}
        </div>
      </div>

      <div className="sm:col-span-7 space-y-2.5">
        <div className="text-[11px] font-mono text-[#788089] dark:text-[#6E7785]">
          Backtracking Search · 4-Queens
        </div>
        <div className="text-sm font-semibold text-[#16181A] dark:text-[#EDF0F5] leading-snug">
          {frame.status}
        </div>
        <div className="text-xs text-[#555C63] dark:text-[#9CA4B2] leading-relaxed">
          Pause any execution in Challenge Mode to predict the next swap, relaxation, or backtrack branch before revealing the answer.
        </div>
      </div>
    </div>
  );
}
