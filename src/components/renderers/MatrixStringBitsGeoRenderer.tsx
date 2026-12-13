import { useId } from 'react';
import {
  easeInOutCubic,
  easeOutExpo,
  impulseEnvelope,
  interpolatePoint,
  lerp,
  pointAlongQuadratic,
} from '../../engine/motionPhysics';
import {
  BitsVisualState,
  BoardVisualState,
  DpGridVisualState,
  GeometryVisualState,
  StringVisualState,
} from '../../engine/types';
import { useStagePalette } from '../../theme';
import { MotionFrame } from '../useMotionFrame';

export function DpGridRenderer({ state, motion }: { state: DpGridVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const uid = useId();
  const dpArrowId = `dp-arrow-${uid}`;
  const { rowLabels, colLabels, cells, activeCell, dependencies = [], pathCells = [], formula } = state;
  const prev = motion.prevState?.kind === 'dpGrid' ? motion.prevState : null;
  const { t, spring } = motion;
  const pop = impulseEnvelope(t);

  const rows = cells.length;
  const cols = cells[0]?.length ?? 0;

  const leftPad = cols > 9 ? 114 : 148;
  const topPad = 56;
  const cellW = Math.min(82, (824 - leftPad) / Math.max(cols, 1));
  const cellH = Math.min(44, 248 / Math.max(rows, 1));
  const headerFont = cellW < 42 ? 10.5 : 12;
  const rowLabelFont = cellH < 28 ? 10 : 11;
  const cellFont = cellW < 42 || cellH < 28 ? 10.5 : 13;

  const isDep = (r: number, c: number) => dependencies.some(([dr, dc]) => dr === r && dc === c);
  const isPath = (r: number, c: number) => pathCells.some(([pr, pc]) => pr === r && pc === c);

  const cellCenter = (r: number, c: number) => ({
    x: leftPad + c * cellW + (cellW - 3) / 2,
    y: topPad + r * cellH + (cellH - 3) / 2,
  });

  // Smoothly gliding Cobalt focus caliper reticle
  const reticle = activeCell
    ? (() => {
        const tx = leftPad + activeCell[1] * cellW;
        const ty = topPad + activeCell[0] * cellH;
        const pAct = prev?.activeCell;
        const px = pAct ? leftPad + pAct[1] * cellW : tx;
        const py = pAct ? topPad + pAct[0] * cellH : ty;
        return { x: lerp(px, tx, spring), y: lerp(py, ty, spring) };
      })()
    : null;

  return (
    <g>
      <defs>
        <marker id={dpArrowId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={p.compare} />
        </marker>
      </defs>

      {formula && (
        <text x={leftPad} y={24} fontSize={12} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={p.activeText}>
          {formula}
        </text>
      )}

      {/* Column Headers */}
      {colLabels.map((lbl, c) => (
        <text
          key={`cl-${c}`}
          x={leftPad + c * cellW + (cellW - 3) / 2}
          y={topPad - 10}
          textAnchor="middle"
          fontSize={headerFont}
          fontWeight={600}
          fontFamily="IBM Plex Mono, monospace"
          fill={p.inkSecondary}
        >
          {lbl}
        </text>
      ))}

      {/* Rows & Cells */}
      {cells.map((row, r) => (
        <g key={`r-${r}`}>
          <text
            x={leftPad - 10}
            y={topPad + r * cellH + (cellH - 3) / 2 + 4}
            textAnchor="end"
            fontSize={rowLabelFont}
            fontWeight={600}
            fontFamily="IBM Plex Mono, monospace"
            fill={p.inkSecondary}
          >
            {rowLabels[r] ?? r}
          </text>
          {row.map((val, c) => {
            const act = activeCell && activeCell[0] === r && activeCell[1] === c;
            const dep = isDep(r, c);
            const path = isPath(r, c);
            const fill = act ? p.activeSoft : dep ? p.compareSoft : path ? p.settledSoft : p.surface;
            const stroke = act ? p.active : dep ? p.compare : path ? p.settled : p.hairline;
            const x = leftPad + c * cellW;
            const y = topPad + r * cellH;
            const valChanged = prev && prev.cells[r]?.[c] !== val;
            const textScale = act || valChanged ? 1 + 0.22 * pop : 1;
            const cx = x + (cellW - 3) / 2;
            const cy = y + (cellH - 3) / 2;
            return (
              <g key={`c-${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width={cellW - 3}
                  height={cellH - 3}
                  rx={5}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={act || dep || path ? 2 : 1}
                />
                <g transform={`translate(${cx}, ${cy}) scale(${textScale.toFixed(3)})`}>
                  <text
                    y={Math.round(cellFont * 0.36)}
                    textAnchor="middle"
                    fontSize={cellFont}
                    fontWeight={700}
                    fontFamily="IBM Plex Mono, monospace"
                    fill={act ? p.activeText : dep ? p.compareText : path ? p.settledText : p.ink}
                  >
                    {val ?? ''}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      ))}

      {/* Gliding Cobalt Focus Reticle */}
      {reticle && (
        <rect
          x={reticle.x - 2}
          y={reticle.y - 2}
          width={cellW + 1}
          height={cellH + 1}
          rx={7}
          fill="none"
          stroke={p.active}
          strokeWidth={2.4}
        />
      )}

      {/* Flowing Dependency Arrows + Streaming Data Orbs into Active Cell */}
      {activeCell &&
        dependencies.map(([dr, dc], idx) => {
          const from = cellCenter(dr, dc);
          const to = cellCenter(activeCell[0], activeCell[1]);
          const ctrl = {
            x: (from.x + to.x) / 2 + (idx % 2 === 0 ? -10 : 10),
            y: (from.y + to.y) / 2 - 8,
          };
          const orb = pointAlongQuadratic(from, ctrl, to, easeInOutCubic(t));
          const endX = to.x - (to.x - from.x) * 0.24;
          const endY = to.y - (to.y - from.y) * 0.24;
          return (
            <g key={`dep-${idx}`}>
              <path
                d={`M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${endX} ${endY}`}
                fill="none"
                stroke={p.compare}
                strokeWidth={1.9}
                strokeDasharray="4 3"
                markerEnd={`url(#${dpArrowId})`}
              />
              {t < 0.96 && (
                <>
                  <circle cx={orb.x} cy={orb.y} r={7.5} fill={p.compare} fillOpacity={0.24} />
                  <circle cx={orb.x} cy={orb.y} r={3.8} fill={p.compare} stroke={p.stageBg} strokeWidth={1.2} />
                </>
              )}
            </g>
          );
        })}
    </g>
  );
}

export function BoardRenderer({ state, motion }: { state: BoardVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { rows, cols, cells, caption } = state;
  const prev = motion.prevState?.kind === 'board' ? motion.prevState : null;
  const { t, spring } = motion;
  const pop = impulseEnvelope(t);

  const cellSize = Math.min(54, Math.floor(264 / Math.max(rows, 1)), Math.floor(620 / Math.max(cols, 1)));
  const boardW = cols * cellSize;
  const boardH = rows * cellSize;
  const startX = (860 - boardW) / 2;
  const startY = (320 - boardH) / 2;

  const cellStyle = (st?: string, parity?: boolean) => {
    if (st === 'wall') return { fill: p.wallFill, stroke: p.wallStroke, text: p.wallText };
    if (st === 'active') return { fill: p.activeSoft, stroke: p.active, text: p.activeText };
    if (st === 'placed' || st === 'path') return { fill: p.settledSoft, stroke: p.settled, text: p.settledText };
    if (st === 'conflict') return { fill: p.swapSoft, stroke: p.swap, text: p.swapText };
    if (st === 'visited') return { fill: p.surfaceMuted, stroke: p.hairline, text: p.inkMuted };
    return { fill: parity ? p.boardOdd : p.boardEven, stroke: p.hairline, text: p.ink };
  };

  return (
    <g>
      {cells.map((row, r) =>
        row.map((cell, c) => {
          const st = cellStyle(cell.state, (r + c) % 2 === 1);
          const x = startX + c * cellSize;
          const y = startY + r * cellSize;
          const prevCell = prev?.cells[r]?.[c];
          const newlyPlaced = (cell.state === 'placed' || cell.state === 'path') && prevCell?.state !== cell.state;
          const isConflict = cell.state === 'conflict';
          const shakeX = isConflict && t < 0.85 ? Math.sin(t * Math.PI * 6) * 4 * (1 - t) : 0;
          const symScale = newlyPlaced ? lerp(0.3, 1, spring) : cell.state === 'active' ? 1 + 0.16 * pop : 1;
          const cx = x + (cellSize - 3) / 2;
          const cy = y + (cellSize - 3) / 2;

          return (
            <g key={`b-${r}-${c}`} transform={shakeX ? `translate(${shakeX.toFixed(2)}, 0)` : undefined}>
              <rect
                x={x}
                y={y}
                width={cellSize - 3}
                height={cellSize - 3}
                rx={5}
                fill={st.fill}
                stroke={st.stroke}
                strokeWidth={cell.state === 'active' || isConflict || newlyPlaced ? 2.2 : 1.5}
              />
              {(newlyPlaced || isConflict) && t < 0.95 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={10 + 22 * easeOutExpo(t)}
                  fill="none"
                  stroke={isConflict ? p.swap : p.settled}
                  strokeWidth={2}
                  opacity={(1 - t) * 0.7}
                />
              )}
              <g transform={`translate(${cx}, ${cy}) scale(${symScale.toFixed(3)})`}>
                {(() => {
                  const symFont = Math.max(10, Math.min(17, Math.floor(cellSize * 0.44)));
                  return (
                    <text
                      y={Math.round(symFont * 0.35)}
                      textAnchor="middle"
                      fontSize={symFont}
                      fontWeight={700}
                      fontFamily="IBM Plex Mono, monospace"
                      fill={st.text}
                    >
                      {cell.value}
                    </text>
                  );
                })()}
              </g>
            </g>
          );
        })
      )}
      {caption && (
        <text x={430} y={326} textAnchor="middle" fontSize={12} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
          {caption}
        </text>
      )}
    </g>
  );
}

export function StringRenderer({ state, motion }: { state: StringVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { text, pattern, textOffset, compareIndex, matchIndices = [], mismatchIndex, auxTable, foundOffsets = [] } = state;
  const prev = motion.prevState?.kind === 'string' ? motion.prevState : null;
  const { t, spring } = motion;
  const pop = impulseEnvelope(t);

  const padX = 48;
  const cellW = Math.min(44, Math.floor(760 / Math.max(text.length, 1)));
  const charFont = cellW < 26 ? 11.5 : cellW < 34 ? 13 : 15;
  const idxFont = cellW < 26 ? 8.5 : 10;
  const matchSet = new Set(matchIndices);

  // Spring-gliding Pattern strip!
  const prevOffset = prev?.textOffset ?? textOffset;
  const animatedOffsetX = padX + lerp(prevOffset, textOffset, spring) * cellW;
  const scanIndex = mismatchIndex ?? compareIndex;
  const mismatchShake = mismatchIndex !== null && mismatchIndex !== undefined && t < 0.85 ? Math.sin(t * Math.PI * 6) * 3.5 * (1 - t) : 0;

  return (
    <g>
      <text x={padX} y={42} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
        TEXT (length {text.length})
      </text>

      {/* Vertical Alignment Scan Beam connecting Text[i] and Pattern[j] */}
      {scanIndex !== null && scanIndex !== undefined && (
        <g>
          <line
            x1={padX + scanIndex * cellW + (cellW - 4) / 2}
            y1={96}
            x2={padX + scanIndex * cellW + (cellW - 4) / 2}
            y2={132}
            stroke={mismatchIndex !== null && mismatchIndex !== undefined ? p.swap : p.active}
            strokeWidth={2.2}
            strokeDasharray="4 3"
          />
          {t < 0.96 && (
            <circle
              cx={padX + scanIndex * cellW + (cellW - 4) / 2}
              cy={lerp(96, 132, easeInOutCubic(t))}
              r={4}
              fill={mismatchIndex !== null && mismatchIndex !== undefined ? p.swap : p.active}
            />
          )}
        </g>
      )}

      {text.split('').map((ch, i) => {
        const x = padX + i * cellW;
        const isMis = mismatchIndex === i;
        const isMat = matchSet.has(i);
        const isCmp = compareIndex === i;
        const lift = isCmp || isMis ? -4 * pop : 0;
        return (
          <g key={`t-${i}`} transform={`translate(${x + (isMis ? mismatchShake : 0)}, ${54 + lift})`}>
            <rect
              width={cellW - 4}
              height={42}
              rx={5}
              fill={isMis ? p.swapSoft : isMat ? p.settledSoft : isCmp ? p.activeSoft : p.surface}
              stroke={isMis ? p.swap : isMat ? p.settled : isCmp ? p.active : p.axis}
              strokeWidth={isMis || isMat || isCmp ? 2.2 : 1.2}
            />
            <text
              x={(cellW - 4) / 2}
              y={26}
              textAnchor="middle"
              fontSize={charFont}
              fontWeight={700}
              fontFamily="IBM Plex Mono, monospace"
              fill={isMis ? p.swapText : isMat ? p.settledText : isCmp ? p.activeText : p.ink}
            >
              {ch}
            </text>
            <text x={(cellW - 4) / 2} y={56} textAnchor="middle" fontSize={idxFont} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
              {i}
            </text>
          </g>
        );
      })}

      {/* Spring-Gliding Pattern Tape */}
      <g transform={`translate(${animatedOffsetX + mismatchShake}, 132)`}>
        <text x={0} y={-8} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.activeText}>
          PATTERN (offset {textOffset})
        </text>
        {pattern.split('').map((ch, j) => {
          const textPos = textOffset + j;
          const isMis = mismatchIndex === textPos;
          const isMat = matchSet.has(textPos);
          return (
            <g key={`p-${j}`} transform={`translate(${j * cellW}, 0)`}>
              <rect
                width={cellW - 4}
                height={42}
                rx={5}
                fill={isMis ? p.swapSoft : isMat ? p.settledSoft : p.activeSoft}
                stroke={isMis ? p.swap : isMat ? p.settled : p.active}
                strokeWidth={2}
              />
              <text
                x={(cellW - 4) / 2}
                y={26}
                textAnchor="middle"
                fontSize={charFont}
                fontWeight={700}
                fontFamily="IBM Plex Mono, monospace"
                fill={isMis ? p.swapText : isMat ? p.settledText : p.activeText}
              >
                {ch}
              </text>
            </g>
          );
        })}
      </g>

      {/* LPS or Rolling Hash Aux Table */}
      {auxTable && (
        <g transform={`translate(${padX}, 228)`}>
          <text x={0} y={-8} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
            {auxTable.label}
          </text>
          {(() => {
            const auxGap = auxTable.values.length > 14 ? 4 : 6;
            const auxW = Math.min(
              Math.max(40, cellW),
              Math.max(24, Math.floor(760 / Math.max(auxTable.values.length, 1)) - auxGap)
            );
            const auxFont = auxW < 34 ? 10.5 : 12;
            return auxTable.values.map((v, i) => {
              const act = auxTable.activeIndex === i;
              const sc = act ? 1 + 0.1 * pop : 1;
              return (
                <g key={i} transform={`translate(${i * (auxW + auxGap) + auxW / 2}, 17) scale(${sc.toFixed(3)}) translate(${-auxW / 2}, -17)`}>
                  <rect width={auxW} height={34} rx={4} fill={act ? p.compareSoft : p.surfaceMuted} stroke={act ? p.compare : p.hairline} strokeWidth={act ? 2 : 1.4} />
                  <text x={auxW / 2} y={22} textAnchor="middle" fontSize={auxFont} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={act ? p.compareText : p.ink}>
                    {v}
                  </text>
                </g>
              );
            });
          })()}
        </g>
      )}

      {foundOffsets.length > 0 && (
        <text x={padX} y={310} fontSize={12} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={p.settledText}>
          Matches found at offset(s): [{foundOffsets.join(', ')}]
        </text>
      )}
    </g>
  );
}

export function BitsRenderer({ state, motion }: { state: BitsVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { registers, operationLabel } = state;
  const { t } = motion;
  const pop = impulseEnvelope(t);
  const bitCount = Math.max(8, registers[0]?.bits.length ?? 8);
  const startX = bitCount > 8 ? 148 : 180;
  const gap = bitCount > 8 ? 4 : 8;
  const bitW = Math.min(54, Math.floor((836 - startX) / bitCount) - gap);
  const bitH = bitCount > 8 ? 42 : 48;
  const bitFont = bitCount > 8 ? 14 : 18;

  return (
    <g>
      {operationLabel && (
        <text x={startX} y={36} fontSize={14} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={p.activeText}>
          {operationLabel}
        </text>
      )}

      {Array.from({ length: bitCount }, (_, idx) => {
        const exp = bitCount - 1 - idx;
        const pow = 1 << exp;
        return (
          <text
            key={idx}
            x={startX + idx * (bitW + gap) + bitW / 2}
            y={66}
            textAnchor="middle"
            fontSize={bitCount > 8 ? 9.5 : 11}
            fontFamily="IBM Plex Mono, monospace"
            fill={p.inkMuted}
          >
            {bitCount > 8 ? `b${exp}` : `2^${exp} (${pow})`}
          </text>
        );
      })}

      {registers.map((reg, rIdx) => {
        const y = 82 + rIdx * 76;
        const activeSet = new Set(reg.activeBits ?? []);
        const changedSet = new Set(reg.changedBits ?? []);
        return (
          <g key={reg.label} transform={`translate(0, ${y})`}>
            <text x={startX - 16} y={24} textAnchor="end" fontSize={12.5} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.ink}>
              {reg.label}
            </text>
            <text x={startX - 16} y={42} textAnchor="end" fontSize={10.5} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
              dec = {reg.decimal}
            </text>
            {reg.bits.map((b, i) => {
              const isChanged = changedSet.has(i);
              const isAct = activeSet.has(i);
              const fill = isChanged ? p.settledSoft : isAct ? p.activeSoft : b === 1 ? p.bitOneFill : p.surface;
              const stroke = isChanged ? p.settled : isAct ? p.active : b === 1 ? p.bitOneFill : p.hairline;
              const text = isChanged ? p.settledText : isAct ? p.activeText : b === 1 ? p.bitOneText : p.inkMuted;
              const flipScaleY = isChanged ? Math.max(0.18, Math.abs(Math.cos(Math.PI * Math.min(1, t * 1.15)))) : isAct ? 1 + 0.08 * pop : 1;
              const bx = startX + i * (bitW + gap);
              return (
                <g key={i} transform={`translate(${bx + bitW / 2}, ${bitH / 2})`}>
                  {isChanged && t < 0.95 && (
                    <rect
                      x={-bitW / 2 - 5 * t}
                      y={-bitH / 2 - 5 * t}
                      width={bitW + 10 * t}
                      height={bitH + 10 * t}
                      rx={8}
                      fill="none"
                      stroke={p.settled}
                      strokeWidth={2}
                      opacity={(1 - t) * 0.72}
                    />
                  )}
                  <g transform={`scale(1, ${flipScaleY.toFixed(3)})`}>
                    <rect x={-bitW / 2} y={-bitH / 2} width={bitW} height={bitH} rx={6} fill={fill} stroke={stroke} strokeWidth={2} />
                    <text y={Math.round(bitFont * 0.36)} textAnchor="middle" fontSize={bitFont} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={text}>
                      {b}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

export function GeometryRenderer({ state, motion }: { state: GeometryVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { points, segments, polygonIds } = state;
  const prev = motion.prevState?.kind === 'geometry' ? motion.prevState : null;
  const { t } = motion;
  const pop = impulseEnvelope(t);

  const svgW = 860;
  const svgH = 340;
  const mapX = (nx: number) => 64 + (nx / 100) * (svgW - 128);
  const mapY = (ny: number) => svgH - 36 - (ny / 100) * (svgH - 72);
  const byId = new Map(points.map((pt) => [pt.id, pt]));
  const prevSegCount = prev?.segments.length ?? 0;

  const polyPoints = polygonIds
    ?.map((id) => {
      const pt = byId.get(id);
      return pt ? `${mapX(pt.x)},${mapY(pt.y)}` : '';
    })
    .filter(Boolean)
    .join(' ');

  return (
    <g>
      <line x1={54} y1={svgH - 32} x2={svgW - 44} y2={svgH - 32} stroke={p.axis} strokeWidth={1.5} />
      <line x1={54} y1={26} x2={54} y2={svgH - 32} stroke={p.axis} strokeWidth={1.5} />

      {/* Closed Hull Fill with smooth fade-in */}
      {polyPoints && (
        <polygon
          points={polyPoints}
          fill={p.settledSoft}
          fillOpacity={0.55 * easeOutExpo(t)}
          stroke={p.settled}
          strokeWidth={2.5}
        />
      )}

      {/* Animated Drawing Hull Segments */}
      {segments.map((s, i) => {
        const a = byId.get(s.from);
        const b = byId.get(s.to);
        if (!a || !b) return null;
        const p0 = { x: mapX(a.x), y: mapY(a.y) };
        const p1 = { x: mapX(b.x), y: mapY(b.y) };
        const isNewest = i >= prevSegCount;
        const tip = isNewest ? interpolatePoint(p0, p1, easeOutExpo(t)) : p1;
        const stroke = s.state === 'hull' ? p.settled : p.active;
        return (
          <g key={`seg-${i}`}>
            <line
              x1={p0.x}
              y1={p0.y}
              x2={tip.x}
              y2={tip.y}
              stroke={stroke}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            {isNewest && t < 0.96 && (
              <>
                <circle cx={tip.x} cy={tip.y} r={8} fill={stroke} fillOpacity={0.24} />
                <circle cx={tip.x} cy={tip.y} r={4} fill={stroke} />
              </>
            )}
          </g>
        );
      })}

      {/* Vertices with spring pop & sonar ring on active point */}
      {points.map((pt) => {
        const cx = mapX(pt.x);
        const cy = mapY(pt.y);
        const isAct = pt.state === 'active';
        const isHull = pt.state === 'hull';
        const r = isAct ? 9 * (1 + 0.15 * pop) : isHull ? 7 : 5.5;
        return (
          <g key={pt.id} transform={`translate(${cx}, ${cy})`}>
            {isAct && t < 0.96 && (
              <circle r={9 + 20 * easeOutExpo(t)} fill="none" stroke={p.active} strokeWidth={2} opacity={(1 - t) * 0.75} />
            )}
            <circle
              r={r}
              fill={isAct ? p.active : isHull ? p.settled : p.surface}
              stroke={isAct ? p.active : isHull ? p.settled : p.inkSecondary}
              strokeWidth={2}
            />
            <text x={11} y={-8} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.ink}>
              {pt.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
