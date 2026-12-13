import { ComplexityClass, ComplexityProfile, TraceStep } from '../engine/types';
import { useStagePalette } from '../theme';

interface ComplexityChartProps {
  complexity: ComplexityProfile;
  step: TraceStep;
  totalSteps: number;
}

const CURVES: { id: ComplexityClass; label: string; fn: (x: number) => number }[] = [
  { id: 'O(1)', label: 'O(1)', fn: () => 0.08 },
  { id: 'O(log n)', label: 'O(log n)', fn: (x) => 0.1 + (0.24 * Math.log2(1 + x * 12)) / 3.7 },
  { id: 'O(sqrt(n))', label: 'O(√n)', fn: (x) => 0.1 + 0.42 * Math.sqrt(x) },
  { id: 'O(n)', label: 'O(n)', fn: (x) => 0.08 + 0.62 * x },
  { id: 'O(n log n)', label: 'O(n log n)', fn: (x) => 0.08 + 0.78 * x * (0.4 + 0.6 * x) },
  { id: 'O(n^2)', label: 'O(n²)', fn: (x) => 0.08 + 0.88 * x * x },
  { id: 'O(2^n)', label: 'O(2ⁿ)', fn: (x) => Math.min(0.96, 0.08 + 0.9 * Math.pow(x, 3.2)) },
];

export function ComplexityChart({ complexity, step, totalSteps }: ComplexityChartProps) {
  const pal = useStagePalette();
  const w = 320;
  const h = 136;
  const padL = 28;
  const padR = 56;
  const padT = 14;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const progress = totalSteps > 1 ? step.stepIndex / (totalSteps - 1) : 1;
  const activeCurve = CURVES.find((c) => c.id === complexity.curveClass) ?? CURVES[3];

  const buildPath = (fn: (x: number) => number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = padL + t * plotW;
      const y = padT + (1 - Math.min(0.98, fn(t))) * plotH;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const markerX = padL + progress * plotW;
  const markerY = padT + (1 - Math.min(0.98, activeCurve.fn(progress))) * plotH;

  return (
    <section
      aria-label="Complexity analysis"
      className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-4 flex flex-col justify-between gap-3 h-full"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5]">Growth & Complexity</h2>
        <span className="text-xs font-mono font-semibold text-[#1D4ED8] dark:text-[#5B9BFF]">{complexity.average}</span>
      </div>

      {/* Live Growth Curve SVG */}
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-[126px]"
        role="img"
        aria-label={`Time complexity curve showing ${complexity.curveClass}`}
      >
        <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={pal.hairline} strokeWidth={1.2} />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={pal.hairline} strokeWidth={1.2} />
        <text
          x={padL + plotW / 2}
          y={h - 4}
          textAnchor="middle"
          fontSize={9.5}
          fontFamily="IBM Plex Mono, monospace"
          fill={pal.inkMuted}
        >
          Input size (n) / Execution progress
        </text>
        <text
          x={10}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize={9.5}
          fontFamily="IBM Plex Mono, monospace"
          fill={pal.inkMuted}
          transform={`rotate(-90 10 ${padT + plotH / 2})`}
        >
          Ops
        </text>

        {CURVES.map((c) => {
          const isActive = c.id === activeCurve.id;
          const endY = padT + (1 - Math.min(0.98, c.fn(1))) * plotH;
          return (
            <g key={c.id}>
              <path
                d={buildPath(c.fn)}
                fill="none"
                stroke={isActive ? pal.active : pal.isDark ? '#27303E' : '#DCE0D8'}
                strokeWidth={isActive ? 2.4 : 1.1}
              />
              {isActive && (
                <text
                  x={padL + plotW + 6}
                  y={endY + 3}
                  fontSize={10}
                  fontWeight={600}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={pal.active}
                >
                  {c.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Live execution dot along active curve */}
        <circle cx={markerX} cy={markerY} r={4.5} fill={pal.active} stroke={pal.surface} strokeWidth={1.5} />
      </svg>

      {/* Best / Avg / Worst / Space table */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#ECEEE9] dark:border-[#1E242D] text-[11px]">
        <div>
          <div className="text-[#788089] dark:text-[#6E7785]">Best</div>
          <div className="font-mono font-semibold text-[#0D7A68] dark:text-[#2DD4B8] mt-0.5">{complexity.best}</div>
        </div>
        <div>
          <div className="text-[#788089] dark:text-[#6E7785]">Average</div>
          <div className="font-mono font-semibold text-[#16181A] dark:text-[#EDF0F5] mt-0.5">{complexity.average}</div>
        </div>
        <div>
          <div className="text-[#788089] dark:text-[#6E7785]">Worst</div>
          <div className="font-mono font-semibold text-[#C82829] dark:text-[#F86B6B] mt-0.5">{complexity.worst}</div>
        </div>
        <div>
          <div className="text-[#788089] dark:text-[#6E7785]">Space</div>
          <div className="font-mono font-semibold text-[#4338CA] dark:text-[#9B8CFF] mt-0.5">{complexity.space}</div>
        </div>
      </div>
    </section>
  );
}
