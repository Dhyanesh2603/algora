import { useId } from 'react';
import {
  computeSwapArc,
  detectArrayOriginMap,
  easeInOutCubic,
  easeOutExpo,
  impulseEnvelope,
  lerp,
  pointAlongQuadratic,
} from '../../engine/motionPhysics';
import { ArrayVisualState, IntervalsVisualState } from '../../engine/types';
import { useStagePalette } from '../../theme';
import { MotionFrame } from '../useMotionFrame';

interface ArrayRendererProps {
  state: ArrayVisualState;
  motion: MotionFrame;
}

export function ArrayRenderer({ state, motion }: ArrayRendererProps) {
  const p = useStagePalette();
  const uid = useId();
  const liftShadowId = `algora-lift-shadow-${uid}`;
  const softGlowId = `algora-soft-glow-${uid}`;
  const {
    values,
    comparing = [],
    swapping = null,
    sorted = [],
    active = [],
    pivot = null,
    windowRange = null,
    partitionRange = null,
    pointers = {},
    auxArray,
    target,
    barMode = true,
  } = state;

  const prev = motion.prevState?.kind === 'array' ? motion.prevState : null;
  const { t, spring } = motion;

  const n = Math.max(values.length, 1);
  const svgW = 860;
  const svgH = auxArray ? 410 : 340;
  const padX = 48;
  const usableW = svgW - padX * 2;
  const slotW = usableW / n;
  const gap = Math.min(12, Math.max(2, slotW * 0.16));
  const itemW = Math.max(12, slotW - gap);

  const absMax = Math.max(
    ...values.map((v) => Math.abs(v)),
    ...(prev ? prev.values.map((v) => Math.abs(v)) : []),
    10
  );
  const maxBarH = 164;
  const baselineY = 248;

  const cmpSet = new Set(comparing);
  const swapSet = new Set(swapping ? [swapping[0], swapping[1]] : []);
  const sortedSet = new Set(sorted);
  const prevSortedSet = new Set(prev?.sorted ?? []);
  const activeSet = new Set(active);

  // Physical swap / shift origin tracking: tells us where each bar's value lived in prev step!
  const originMap = detectArrayOriginMap(prev?.values, values, swapping);
  const swapPair: [number, number] | null =
    swapping && swapping[0] !== swapping[1]
      ? swapping
      : (() => {
          const moved = Object.keys(originMap).map(Number);
          if (moved.length === 2 && originMap[moved[0]] === moved[1]) {
            return [Math.min(moved[0], moved[1]), Math.max(moved[0], moved[1])];
          }
          return null;
        })();

  const slotX = (idx: number) => padX + idx * slotW + gap / 2;
  const slotCenterX = (idx: number) => slotX(idx) + itemW / 2;

  const getFillAndStroke = (idx: number) => {
    if (swapSet.has(idx)) return { fill: p.swapSoft, stroke: p.swap, text: p.swapText, bar: p.swap, glow: p.swap };
    if (cmpSet.has(idx)) return { fill: p.compareSoft, stroke: p.compare, text: p.compareText, bar: p.compare, glow: p.compare };
    if (pivot === idx) return { fill: p.pivotSoft, stroke: p.pivot, text: p.pivotText, bar: p.pivot, glow: p.pivot };
    if (activeSet.has(idx)) return { fill: p.activeSoft, stroke: p.active, text: p.activeText, bar: p.active, glow: p.active };
    if (sortedSet.has(idx)) return { fill: p.settledSoft, stroke: p.settled, text: p.settledText, bar: p.settled, glow: p.settled };
    return { fill: p.surface, stroke: p.axis, text: p.ink, bar: p.neutralBar, glow: p.neutralBar };
  };

  // Compute gliding pointer groups (grouped by final index for clean stacking, but each glides from prev index!)
  const pointerEntries = Object.entries(pointers).filter(([, idx]) => idx >= 0 && idx < n);
  const stackSlotByLabel: Record<string, number> = {};
  const countPerIdx: Record<number, number> = {};
  for (const [label, idx] of pointerEntries) {
    stackSlotByLabel[label] = countPerIdx[idx] ?? 0;
    countPerIdx[idx] = (countPerIdx[idx] ?? 0) + 1;
  }

  // Smoothly interpolated Partition Bracket
  const partRange = partitionRange
    ? (() => {
        const prevPR = prev?.partitionRange;
        const targetX1 = slotX(partitionRange[0]);
        const targetX2 = slotX(partitionRange[1]) + itemW;
        const x1 = prevPR ? lerp(slotX(prevPR[0]), targetX1, spring) : targetX1;
        const x2 = prevPR ? lerp(slotX(prevPR[1]) + itemW, targetX2, spring) : targetX2;
        return { x1, x2, label: `active [${partitionRange[0]}..${partitionRange[1]}]` };
      })()
    : null;

  // Smoothly interpolated Sliding Window
  const winBox = windowRange
    ? (() => {
        const prevW = prev?.windowRange;
        const tx = padX + windowRange[0] * slotW + 2;
        const tw = Math.max(24, (windowRange[1] - windowRange[0] + 1) * slotW - 4);
        const px = prevW ? padX + prevW[0] * slotW + 2 : tx;
        const pw = prevW ? Math.max(24, (prevW[1] - prevW[0] + 1) * slotW - 4) : tw;
        return { x: lerp(px, tx, spring), w: lerp(pw, tw, spring) };
      })()
    : null;

  const popImpulse = impulseEnvelope(t);

  return (
    <g>
      <defs>
        <filter id={liftShadowId} x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="8" stdDeviation="5" floodColor={p.shadowFlood} floodOpacity={p.shadowOpacity} />
        </filter>
        <filter id={softGlowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {target !== null && target !== undefined && (
        <g transform={`translate(${padX}, 22)`}>
          <rect x={0} y={-14} width={132} height={24} rx={5} fill={p.activeSoft} stroke={p.active} strokeWidth={1.2} />
          <text x={10} y={2} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill={p.activeText}>
            Target = {target}
          </text>
        </g>
      )}

      {/* Smoothly gliding Partition Bracket */}
      {partRange && (
        <g>
          <path
            d={`M ${partRange.x1} 37 L ${partRange.x1} 28 L ${partRange.x2} 28 L ${partRange.x2} 37`}
            fill="none"
            stroke={p.pivot}
            strokeWidth={1.6}
          />
          <text
            x={(partRange.x1 + partRange.x2) / 2}
            y={21}
            textAnchor="middle"
            fontSize={11}
            fontFamily="IBM Plex Mono, monospace"
            fill={p.pivotText}
            fontWeight={600}
          >
            {partRange.label}
          </text>
        </g>
      )}

      {/* Smoothly gliding Sliding Window */}
      {winBox && (
        <rect
          x={winBox.x}
          width={winBox.w}
          y={46}
          height={barMode ? 214 : 148}
          rx={8}
          fill={p.activeSoft}
          fillOpacity={p.isDark ? 0.42 : 0.48}
          stroke={p.active}
          strokeWidth={1.6}
          strokeDasharray="6 4"
        />
      )}

      {/* Animated Comparison Caliper Bridge */}
      {comparing.length === 2 && comparing[0] !== comparing[1] && !swapPair && (
        (() => {
          const x1 = slotCenterX(comparing[0]);
          const x2 = slotCenterX(comparing[1]);
          const midX = (x1 + x2) / 2;
          const bridgeY = barMode ? 44 : 96;
          const drawP = easeOutExpo(t);
          const span = Math.abs(x2 - x1);
          const leftCur = lerp(midX, Math.min(x1, x2), drawP);
          const rightCur = lerp(midX, Math.max(x1, x2), drawP);
          return (
            <g opacity={0.95}>
              <path
                d={`M ${leftCur} ${bridgeY + 10} L ${leftCur} ${bridgeY} L ${rightCur} ${bridgeY} L ${rightCur} ${bridgeY + 10}`}
                fill="none"
                stroke={p.compare}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
              {span > 30 && (
                <g transform={`translate(${midX}, ${bridgeY}) scale(${0.85 + 0.25 * popImpulse})`}>
                  <rect x={-11} y={-9} width={22} height={18} rx={4} fill={p.compareSoft} stroke={p.compare} strokeWidth={1.2} />
                  <text y={4} textAnchor="middle" fontSize={11} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={p.compare}>
                    ◇
                  </text>
                </g>
              )}
            </g>
          );
        })()
      )}

      {/* Animated Parabolic Swap Arc + Opposing Racing Comet Sparks */}
      {swapPair && (
        (() => {
          const x1 = slotCenterX(swapPair[0]);
          const x2 = slotCenterX(swapPair[1]);
          const midX = (x1 + x2) / 2;
          const baseArcY = barMode ? 58 : 104;
          const ctrlY = barMode ? 18 : 66;
          const p0 = { x: x1, y: baseArcY };
          const ctrl = { x: midX, y: ctrlY };
          const p1 = { x: x2, y: baseArcY };
          const cometA = pointAlongQuadratic(p0, ctrl, p1, easeInOutCubic(t));
          const cometB = pointAlongQuadratic(p1, { x: midX, y: baseArcY + 18 }, p0, easeInOutCubic(t));
          const arcOpacity = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08));
          return (
            <g>
              <path
                d={`M ${x1} ${baseArcY} Q ${midX} ${ctrlY} ${x2} ${baseArcY}`}
                fill="none"
                stroke={p.swap}
                strokeWidth={2}
                strokeDasharray="5 4"
                opacity={arcOpacity}
              />
              {t < 0.98 && (
                <>
                  <circle cx={cometA.x} cy={cometA.y} r={8} fill={p.swap} fillOpacity={0.24} />
                  <circle cx={cometA.x} cy={cometA.y} r={4} fill={p.swap} />
                  <circle cx={cometB.x} cy={cometB.y} r={7} fill={p.swap} fillOpacity={0.2} />
                  <circle cx={cometB.x} cy={cometB.y} r={3.5} fill={p.swap} />
                </>
              )}
            </g>
          );
        })()
      )}

      {barMode && (
        <line
          x1={padX - 8}
          y1={baselineY}
          x2={svgW - padX + 8}
          y2={baselineY}
          stroke={p.hairline}
          strokeWidth={1.5}
        />
      )}

      {/* Fixed Index Axis Labels (always anchored cleanly to slots) */}
      {values.map((_, idx) => (
        <text
          key={`idx-${idx}`}
          x={slotCenterX(idx)}
          y={barMode ? baselineY + 18 : 196}
          textAnchor="middle"
          fontSize={n > 20 ? 9 : n > 14 ? 10 : 11}
          fontFamily="IBM Plex Mono, monospace"
          fill={p.inkMuted}
        >
          {barMode || n > 20 ? idx : `[${idx}]`}
        </text>
      ))}

      {/* Kinetic Array Bars / Cells with True Parabolic Crossover Motion */}
      {values.map((val, idx) => {
        const targetX = slotX(idx);
        const originIdx = originMap[idx];
        const isMoving = originIdx !== undefined && originIdx !== idx;
        const isSwapped = swapSet.has(idx);
        const isCompared = cmpSet.has(idx);
        const isPivot = pivot === idx;
        const isActive = activeSet.has(idx);
        const newlySorted = sortedSet.has(idx) && !prevSortedSet.has(idx);
        const style = getFillAndStroke(idx);

        // Determine physical 2D trajectory
        let renderX = targetX;
        let liftY = 0;
        let scale = 1;
        let tiltDeg = 0;
        let elevated = false;

        if (isMoving) {
          const fromX = slotX(originIdx);
          const dir: -1 | 1 = targetX > fromX ? -1 : 1;
          const arc = computeSwapArc(fromX, targetX, t, barMode ? 32 : 42, dir);
          renderX = arc.x;
          liftY = arc.yOffset;
          scale = arc.scale;
          tiltDeg = arc.tiltDeg;
          elevated = arc.elevation > 0.15;
        } else if (isCompared || isActive) {
          liftY = -7 * popImpulse;
          scale = 1 + 0.03 * popImpulse;
          elevated = popImpulse > 0.2;
        } else if (isPivot) {
          liftY = -5 * easeOutExpo(t);
          scale = 1 + 0.025 * popImpulse;
        } else if (newlySorted) {
          liftY = -6 * popImpulse;
          scale = 1 + 0.045 * popImpulse;
        }

        const centerX = renderX + itemW / 2;

        if (barMode) {
          const targetH = Math.max(22, (Math.abs(val) / absMax) * maxBarH);
          const prevVal = prev && prev.values.length === values.length ? prev.values[idx] : val;
          const prevH = Math.max(22, (Math.abs(prevVal) / absMax) * maxBarH);
          const h = isMoving ? targetH : lerp(prevH, targetH, spring);
          const y = baselineY - h + liftY;
          const pivotY = y + h / 2;

          return (
            <g
              key={idx}
              transform={
                tiltDeg !== 0 || scale !== 1
                  ? `translate(${centerX}, ${pivotY}) rotate(${tiltDeg.toFixed(2)}) scale(${scale.toFixed(3)}) translate(${-centerX}, ${-pivotY})`
                  : undefined
              }
              filter={elevated ? `url(#${liftShadowId})` : undefined}
            >
              {/* Soft ground shadow when bar lifts during a swap */}
              {isMoving && t < 0.96 && (
                <ellipse
                  cx={centerX}
                  cy={baselineY + 2}
                  rx={(itemW / 2) * (0.85 - Math.min(0.25, Math.abs(liftY) / 140))}
                  ry={3.5}
                  fill={p.shadowFlood}
                  fillOpacity={p.shadowOpacity * Math.sin(Math.PI * t)}
                />
              )}

              {/* Expanding settle shockwave on newly sorted bar */}
              {newlySorted && t < 0.95 && (
                <rect
                  x={renderX - 5 * t}
                  y={y - 5 * t}
                  width={itemW + 10 * t}
                  height={h + 10 * t}
                  rx={6}
                  fill="none"
                  stroke={p.settled}
                  strokeWidth={2}
                  opacity={(1 - t) * 0.75}
                />
              )}

              <rect
                x={renderX}
                y={y}
                height={h}
                width={itemW}
                rx={4.5}
                fill={style.bar}
                stroke={isSwapped || isCompared || isPivot || isActive || sortedSet.has(idx) ? style.stroke : p.hairline}
                strokeWidth={isSwapped || isCompared || isPivot ? 1.8 : 1.1}
              />

              {/* Crisp architectural highlight strip along top of bar */}
              <rect
                x={renderX + 2}
                y={y + 2}
                width={Math.max(4, itemW - 4)}
                height={3}
                rx={1.5}
                fill="#FFFFFF"
                fillOpacity={p.highlightOpacity}
              />

              <text
                x={centerX}
                y={y - 8}
                textAnchor="middle"
                fontSize={n > 20 ? 9.5 : n > 14 ? 10.5 : 12}
                fontWeight={700}
                fontFamily="IBM Plex Mono, monospace"
                fill={style.text}
              >
                {val}
              </text>
            </g>
          );
        }

        // Box / Cell Mode (Two Pointer, Binary Search, Prefix Sum, etc.)
        const boxH = 56;
        const boxY = 122 + liftY;
        const pivotY = boxY + boxH / 2;

        return (
          <g
            key={idx}
            transform={
              tiltDeg !== 0 || scale !== 1
                ? `translate(${centerX}, ${pivotY}) rotate(${tiltDeg.toFixed(2)}) scale(${scale.toFixed(3)}) translate(${-centerX}, ${-pivotY})`
                : undefined
            }
            filter={elevated ? `url(#${liftShadowId})` : undefined}
          >
            {newlySorted && t < 0.95 && (
              <rect
                x={renderX - 6 * t}
                y={boxY - 6 * t}
                width={itemW + 12 * t}
                height={boxH + 12 * t}
                rx={9}
                fill="none"
                stroke={p.settled}
                strokeWidth={2}
                opacity={(1 - t) * 0.75}
              />
            )}
            <rect
              x={renderX}
              y={boxY}
              width={itemW}
              height={boxH}
              rx={7}
              fill={style.fill}
              stroke={style.stroke}
              strokeWidth={isSwapped || isCompared || isActive ? 2.2 : 1.6}
            />
            <text
              x={centerX}
              y={boxY + 34}
              textAnchor="middle"
              fontSize={n > 18 ? 11 : n > 13 ? 12.5 : 15}
              fontWeight={700}
              fontFamily="IBM Plex Mono, monospace"
              fill={style.text}
            >
              {val}
            </text>
          </g>
        );
      })}

      {/* Persistent Gliding Pointer Calipers (smoothly glide horizontally from prev index -> curr index!) */}
      {pointerEntries.map(([label, idx]) => {
        const prevIdx = prev?.pointers?.[label];
        const targetCx = slotCenterX(idx);
        const startCx =
          prevIdx !== undefined && prevIdx >= 0 && prevIdx < n ? slotCenterX(prevIdx) : targetCx;
        const cx = lerp(startCx, targetCx, spring);
        const stackRow = stackSlotByLabel[label] ?? 0;
        const basePointerY = (barMode ? baselineY + 36 : 216) + stackRow * 18;
        const isPivotPtr = label === 'pivot';
        const ptrColor = isPivotPtr ? p.pivot : label === 'j' || label === 'right' ? p.compare : p.active;
        const pillW = Math.max(26, label.length * 7.5 + 16);

        return (
          <g key={`ptr-${label}`} transform={`translate(${cx}, ${basePointerY})`}>
            {stackRow === 0 && (
              <polygon points="0,-12 -4,-6 4,-6" fill={ptrColor} />
            )}
            <rect
              x={-pillW / 2}
              y={-5}
              width={pillW}
              height={16}
              rx={4}
              fill={p.surface}
              stroke={ptrColor}
              strokeWidth={1.3}
            />
            <text
              y={6}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={700}
              fontFamily="IBM Plex Mono, monospace"
              fill={ptrColor}
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* Auxiliary Array (Counting Sort / Prefix Sum / Merge Buffer) */}
      {auxArray && (
        <g transform={`translate(${padX}, ${svgH - 76})`}>
          <text x={0} y={-8} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
            {auxArray.label}
          </text>
          {auxArray.values.map((v, i) => {
            const cw = Math.min(58, usableW / Math.max(auxArray.values.length, 1) - 6);
            const cx = i * (cw + 6);
            const isAct = auxArray.activeIndex === i;
            const sc = isAct ? 1 + 0.08 * popImpulse : 1;
            return (
              <g
                key={i}
                transform={`translate(${cx + cw / 2}, 19) scale(${sc.toFixed(3)}) translate(${-cw / 2}, -19)`}
              >
                <rect
                  width={cw}
                  height={38}
                  rx={5}
                  fill={isAct ? p.activeSoft : p.surfaceMuted}
                  stroke={isAct ? p.active : p.hairline}
                  strokeWidth={isAct ? 2 : 1}
                />
                <text
                  x={cw / 2}
                  y={23}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={isAct ? p.activeText : p.ink}
                >
                  {v}
                </text>
                <text x={cw / 2} y={52} textAnchor="middle" fontSize={10} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
                  {i}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

export function IntervalsRenderer({ state, motion }: { state: IntervalsVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { items, merged = [], sweepTime, domainMax } = state;
  const prev = motion.prevState?.kind === 'intervals' ? motion.prevState : null;
  const { t, spring } = motion;
  const padX = 56;
  const usableW = 748;
  const scaleX = (val: number) => padX + (val / Math.max(domainMax, 1)) * usableW;
  const pop = impulseEnvelope(t);

  const stateColor = (st?: string) => {
    if (st === 'selected') return { fill: p.settledSoft, stroke: p.settled, text: p.settledText };
    if (st === 'active') return { fill: p.activeSoft, stroke: p.active, text: p.activeText };
    if (st === 'rejected') return { fill: p.swapSoft, stroke: p.swap, text: p.swapText };
    if (st === 'merged') return { fill: p.pivotSoft, stroke: p.pivot, text: p.pivotText };
    return { fill: p.surface, stroke: p.axis, text: p.ink };
  };

  const prevSweep = prev?.sweepTime;
  const animatedSweepX =
    sweepTime !== null && sweepTime !== undefined
      ? lerp(prevSweep !== null && prevSweep !== undefined ? scaleX(prevSweep) : scaleX(sweepTime), scaleX(sweepTime), spring)
      : null;

  return (
    <g>
      <line x1={padX} y1={310} x2={padX + usableW} y2={310} stroke={p.axis} strokeWidth={1.5} />
      {Array.from({ length: Math.min(11, domainMax + 1) }, (_, idx) => {
        const tm = Math.round((idx * domainMax) / 10);
        const x = scaleX(tm);
        return (
          <g key={idx}>
            <line x1={x} y1={34} x2={x} y2={314} stroke={p.gridLine} strokeWidth={1} />
            <text x={x} y={330} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
              t={tm}
            </text>
          </g>
        );
      })}

      {/* Smoothly gliding Sweep Line */}
      {animatedSweepX !== null && (
        <g>
          <line
            x1={animatedSweepX}
            x2={animatedSweepX}
            y1={28}
            y2={312}
            stroke={p.compare}
            strokeWidth={2.2}
            strokeDasharray="5 3"
          />
          <circle cx={animatedSweepX} cy={30} r={4.5} fill={p.compare} />
        </g>
      )}

      {(() => {
        const availH = merged.length > 0 ? 204 : 262;
        const rowStep = Math.min(32, availH / Math.max(items.length, 1));
        const barH = Math.max(15, Math.min(24, rowStep - 5));
        const labelFont = barH < 18 ? 9.5 : 11;
        return items.map((item, i) => {
          const x = scaleX(item.start);
          const w = Math.max(24, scaleX(item.end) - x);
          const y = 38 + i * rowStep;
          const c = stateColor(item.state);
          const isAct = item.state === 'active';
          const lift = isAct ? -3 * pop : 0;
          return (
            <g key={item.id} transform={`translate(0, ${lift})`}>
              <rect
                x={x}
                y={y}
                width={w}
                height={barH}
                rx={barH < 18 ? 4 : 5}
                fill={c.fill}
                stroke={c.stroke}
                strokeWidth={isAct ? 2.2 : 1.5}
              />
              <text x={x + 7} y={y + barH * 0.68} fontSize={labelFont} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={c.text}>
                {item.label}
              </text>
            </g>
          );
        });
      })()}

      {merged.length > 0 && (
        <g transform="translate(0, 260)">
          <text x={padX} y={-8} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.pivotText}>
            Merged Result
          </text>
          {merged.map((m, idx) => {
            const x = scaleX(m.start);
            const targetW = Math.max(24, scaleX(m.end) - x);
            const prevM = prev?.merged?.[idx];
            const w = prevM ? lerp(Math.max(24, scaleX(prevM.end) - scaleX(prevM.start)), targetW, spring) : lerp(12, targetW, spring);
            return (
              <g key={m.id}>
                <rect x={x} y={0} width={w} height={28} rx={5} fill={p.pivotSoft} stroke={p.pivot} strokeWidth={1.8} />
                <text x={x + w / 2} y={18} textAnchor="middle" fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.pivotText}>
                  {m.label}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}
