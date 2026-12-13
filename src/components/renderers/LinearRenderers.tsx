import { useId } from 'react';
import {
  easeInOutCubic,
  easeOutExpo,
  impulseEnvelope,
  interpolatePoint,
  lerp,
  pointAlongQuadratic,
} from '../../engine/motionPhysics';
import { HashTableVisualState, LinkedListVisualState, StackQueueVisualState } from '../../engine/types';
import { useStagePalette } from '../../theme';
import { MotionFrame } from '../useMotionFrame';

export function LinkedListRenderer({ state, motion }: { state: LinkedListVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const uid = useId();
  const arrowId = `ll-arrow-${uid}`;
  const arrowGreenId = `ll-arrow-green-${uid}`;
  const arrowAccentId = `ll-arrow-accent-${uid}`;
  const { nodes, pointers, cycleEdge } = state;
  const prev = motion.prevState?.kind === 'linkedList' ? motion.prevState : null;
  const { t, spring } = motion;

  const n = Math.max(nodes.length, 1);
  const startX = 44;
  const spacing = Math.min(126, 772 / n);
  const nodeW = Math.max(44, Math.min(74, spacing - 20));
  const ptrSplit = nodeW < 56 ? 14 : 22;
  const nodeH = 44;
  const y = 165;
  const pop = impulseEnvelope(t);

  const posById: Record<string, { x: number; y: number }> = {};
  nodes.forEach((nd, i) => {
    posById[nd.id] = { x: startX + i * spacing, y };
  });

  const prevNodeById = new Map(prev ? prev.nodes.map((nd) => [nd.id, nd]) : []);

  const colorFor = (st?: string) => {
    if (st === 'active') return { fill: p.activeSoft, stroke: p.active, text: p.activeText };
    if (st === 'done') return { fill: p.settledSoft, stroke: p.settled, text: p.settledText };
    if (st === 'cycle') return { fill: p.compareSoft, stroke: p.compare, text: p.compareText };
    return { fill: p.surface, stroke: p.axis, text: p.ink };
  };

  // Stack multiple pointers on the same node neatly while each glides smoothly from its prev node
  const pointerEntries = Object.entries(pointers).filter(([, nid]) => Boolean(posById[nid]));
  const ptrStackRow: Record<string, number> = {};
  const perNodeCount: Record<string, number> = {};
  for (const [lbl, nid] of pointerEntries) {
    ptrStackRow[lbl] = perNodeCount[nid] ?? 0;
    perNodeCount[nid] = (perNodeCount[nid] ?? 0) + 1;
  }

  return (
    <g>
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={p.inkSecondary} />
        </marker>
        <marker id={arrowGreenId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={p.settled} />
        </marker>
        <marker id={arrowAccentId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={p.compare} />
        </marker>
      </defs>

      {/* Next-pointer arrows with animated rewire draw-in & spark */}
      {nodes.map((nd) => {
        if (!nd.nextId || !posById[nd.nextId]) return null;
        if (cycleEdge && cycleEdge[0] === nd.id && cycleEdge[1] === nd.nextId) {
          const from = posById[nd.id];
          const to = posById[nd.nextId];
          const p0 = { x: from.x + nodeW / 2, y: y + nodeH };
          const p1 = { x: to.x + nodeW / 2, y: y + nodeH + 4 };
          const ctrl = { x: (p0.x + p1.x) / 2, y: y + 122 };
          const bead = pointAlongQuadratic(p0, ctrl, p1, easeInOutCubic(t));
          return (
            <g key={`cyc-${nd.id}`}>
              <path
                d={`M ${p0.x} ${p0.y} C ${p0.x} ${y + 112}, ${p1.x} ${y + 112}, ${p1.x} ${p1.y}`}
                fill="none"
                stroke={p.compare}
                strokeWidth={2.2}
                strokeDasharray="5 4"
                markerEnd={`url(#${arrowAccentId})`}
              />
              {t < 0.96 && <circle cx={bead.x} cy={bead.y} r={4} fill={p.compare} />}
            </g>
          );
        }

        const from = posById[nd.id];
        const to = posById[nd.nextId];
        const goesRight = to.x >= from.x;
        const x1 = goesRight ? from.x + nodeW : from.x;
        const x2 = goesRight ? to.x - 4 : to.x + nodeW + 4;
        const ly = goesRight ? y + nodeH / 2 : y + nodeH / 2 + 12;
        const prevNd = prevNodeById.get(nd.id);
        const rewired = prevNd && prevNd.nextId !== nd.nextId;
        const tip = rewired ? interpolatePoint({ x: x1, y: ly }, { x: x2, y: ly }, easeOutExpo(t)) : { x: x2, y: ly };

        return (
          <g key={`edge-${nd.id}-${nd.nextId}`}>
            <line
              x1={x1}
              y1={ly}
              x2={tip.x}
              y2={tip.y}
              stroke={goesRight ? p.inkSecondary : p.settled}
              strokeWidth={rewired ? 2.8 : 2}
              markerEnd={goesRight ? `url(#${arrowId})` : `url(#${arrowGreenId})`}
            />
            {rewired && t < 0.96 && (
              <circle cx={tip.x} cy={tip.y} r={5} fill={p.settled} fillOpacity={0.65} />
            )}
          </g>
        );
      })}

      {/* Node boxes with tactile active pop */}
      {nodes.map((nd) => {
        const pos = posById[nd.id];
        const c = colorFor(nd.state);
        const prevNd = prevNodeById.get(nd.id);
        const becameActive = nd.state === 'active' && prevNd?.state !== 'active';
        const lift = becameActive ? -6 * pop : 0;
        const sc = becameActive ? 1 + 0.06 * pop : 1;
        const cx = pos.x + nodeW / 2;
        const cy = pos.y + nodeH / 2 + lift;
        return (
          <g
            key={nd.id}
            transform={`translate(${cx}, ${cy}) scale(${sc.toFixed(3)}) translate(${-cx}, ${-(pos.y + nodeH / 2)})`}
          >
            {becameActive && t < 0.95 && (
              <rect
                x={pos.x - 6 * t}
                y={pos.y - 6 * t}
                width={nodeW + 12 * t}
                height={nodeH + 12 * t}
                rx={10}
                fill="none"
                stroke={p.active}
                strokeWidth={2}
                opacity={(1 - t) * 0.7}
              />
            )}
            <rect x={pos.x} y={pos.y} width={nodeW} height={nodeH} rx={7} fill={c.fill} stroke={c.stroke} strokeWidth={2} />
            <line x1={pos.x + nodeW - ptrSplit} y1={pos.y} x2={pos.x + nodeW - ptrSplit} y2={pos.y + nodeH} stroke={c.stroke} strokeWidth={1} strokeOpacity={0.5} />
            <text x={pos.x + (nodeW - ptrSplit) / 2} y={pos.y + 27} textAnchor="middle" fontSize={nodeW < 54 ? 11.5 : 14} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={c.text}>
              {nd.value}
            </text>
            <circle cx={pos.x + nodeW - ptrSplit / 2} cy={pos.y + nodeH / 2} r={2.8} fill={nd.nextId ? c.stroke : p.axis} />
            {!nd.nextId && (
              <text x={pos.x + nodeW / 2} y={pos.y + nodeH + 18} textAnchor="middle" fontSize={10} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
                null
              </text>
            )}
          </g>
        );
      })}

      {/* Persistent Gliding Pointer Calipers */}
      {pointerEntries.map(([lbl, nid]) => {
        const targetPos = posById[nid];
        const prevNid = prev?.pointers?.[lbl];
        const startPos = prevNid && posById[prevNid] ? posById[prevNid] : targetPos;
        const px = lerp(startPos.x, targetPos.x, spring) + nodeW / 2;
        const row = ptrStackRow[lbl] ?? 0;
        const py = y - 22 - row * 22;
        const color = lbl === 'fast' || lbl === 'next' ? p.compare : lbl === 'prev' ? p.settled : p.active;
        const pillW = Math.max(36, lbl.length * 7.5 + 16);
        return (
          <g key={`llptr-${lbl}`} transform={`translate(${px}, ${py})`}>
            {row === 0 && <polygon points="0,12 -4,6 4,6" fill={color} />}
            <rect x={-pillW / 2} y={-9} width={pillW} height={17} rx={4} fill={p.surface} stroke={color} strokeWidth={1.3} />
            <text y={3} textAnchor="middle" fontSize={10.5} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={color}>
              {lbl}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function StackQueueRenderer({ state, motion }: { state: StackQueueVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { mode, items, secondaryItems, incoming, outgoing } = state;
  const prev = motion.prevState?.kind === 'stackQueue' ? motion.prevState : null;
  const { t, spring } = motion;
  const pop = impulseEnvelope(t);

  if (mode === 'circular') {
    const cx = 430;
    const cy = 185;
    const count = Math.max(items.length, 1);
    const nodeR = count > 6 ? 24 : 30;
    const r = count > 6 ? 112 : 108;

    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={p.hairline} strokeWidth={2} strokeDasharray="6 4" />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize={12} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
          Ring Buffer
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
          cap = {count}
        </text>
        {items.map((it, idx) => {
          const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          const isAct = it.state === 'active';
          const isFilled = it.state === 'highlight' || isAct;
          const prevIt = prev?.items[idx];
          const changed = prevIt?.value !== it.value || prevIt?.state !== it.state;
          const sc = isAct || changed ? 1 + 0.14 * pop : 1;
          return (
            <g key={it.id} transform={`translate(${x}, ${y})`}>
              {(isAct || changed) && t < 0.95 && (
                <circle r={nodeR + 18 * easeOutExpo(t)} fill="none" stroke={p.active} strokeWidth={2} opacity={(1 - t) * 0.7} />
              )}
              <g transform={`scale(${sc.toFixed(3)})`}>
                <circle
                  r={nodeR}
                  fill={isAct ? p.activeSoft : isFilled ? p.settledSoft : p.surface}
                  stroke={isAct ? p.active : isFilled ? p.settled : p.axis}
                  strokeWidth={2.2}
                />
                <text y={4} textAnchor="middle" fontSize={count > 6 ? 12.5 : 14} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={isAct ? p.activeText : isFilled ? p.settledText : p.ink}>
                  {it.value}
                </text>
              </g>
              <text
                y={nodeR + 14}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={600}
                fontFamily="IBM Plex Mono, monospace"
                fill={it.meta?.includes('front') || it.meta?.includes('rear') || it.meta === 'F/R' ? p.activeText : p.inkMuted}
              >
                {it.meta}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (mode === 'stack') {
    const stackX = 330;
    const stackW = 200;
    const baseY = 268;
    const itemH = Math.max(20, Math.min(38, Math.floor(216 / Math.max(items.length, 1)) - 4));
    const prevIds = new Set(prev ? prev.items.map((x) => x.id) : []);

    return (
      <g>
        {/* Stack open-top container */}
        <path
          d={`M ${stackX - 10} 50 L ${stackX - 10} ${baseY + 8} L ${stackX + stackW + 10} ${baseY + 8} L ${stackX + stackW + 10} 50`}
          fill="none"
          stroke={p.inkSecondary}
          strokeWidth={2}
        />
        <text x={stackX + stackW / 2} y={baseY + 28} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
          LIFO Stack (Bottom → Top)
        </text>

        {incoming !== null && incoming !== undefined && (
          <g transform={`translate(${lerp(stackX - 170, stackX - 135, spring)}, 88)`}>
            <text fontSize={12} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={p.activeText}>
              + Push: {incoming} →
            </text>
          </g>
        )}
        {outgoing !== null && outgoing !== undefined && (
          <g transform={`translate(${lerp(stackX + stackW + 12, stackX + stackW + 36, spring)}, ${lerp(110, 74, spring)})`} opacity={Math.max(0.35, 1 - t * 0.45)}>
            <text fontSize={12} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={p.swapText}>
              → Popped: {outgoing}
            </text>
          </g>
        )}

        {items.map((it, idx) => {
          const targetY = baseY - (idx + 1) * (itemH + 4);
          const isNew = prev !== null && !prevIds.has(it.id);
          const y = isNew ? lerp(24, targetY, spring) : targetY;
          const isTop = idx === items.length - 1;
          return (
            <g key={it.id} opacity={isNew ? easeOutExpo(Math.min(1, t * 2)) : 1}>
              <rect
                x={stackX}
                y={y}
                width={stackW}
                height={itemH}
                rx={5}
                fill={isTop ? p.activeSoft : p.surface}
                stroke={isTop ? p.active : p.axis}
                strokeWidth={isTop ? 2.2 : 1.4}
              />
              <text x={stackX + 16} y={y + itemH * 0.65} fontSize={itemH < 28 ? 11.5 : 14} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={isTop ? p.activeText : p.ink}>
                {it.value}
              </text>
              {it.meta && (
                <text x={stackX + stackW - 14} y={y + itemH * 0.63} textAnchor="end" fontSize={itemH < 28 ? 10 : 11} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
                  {it.meta}
                </text>
              )}
            </g>
          );
        })}

        {secondaryItems && (
          <g transform="translate(56, 324)">
            <text x={0} y={-8} fontSize={11} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
              {secondaryItems.label}
            </text>
            {secondaryItems.values.map((v, i) => {
              const w = Math.min(76, 740 / Math.max(secondaryItems.values.length, 1) - 6);
              const act = secondaryItems.activeIdx === i;
              const sc = act ? 1 + 0.08 * pop : 1;
              return (
                <g key={i} transform={`translate(${i * (w + 6) + w / 2}, 17) scale(${sc.toFixed(3)}) translate(${-w / 2}, -17)`}>
                  <rect width={w} height={34} rx={4} fill={act ? p.settledSoft : p.surfaceMuted} stroke={act ? p.settled : p.hairline} strokeWidth={act ? 2 : 1.4} />
                  <text x={w / 2} y={21} textAnchor="middle" fontSize={secondaryItems.values.length > 10 ? 10.5 : 12} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={act ? p.settledText : p.ink}>
                    {v}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </g>
    );
  }

  // Horizontal lanes (Queue / Tower of Hanoi pegs)
  return (
    <g>
      {items.map((it, i) => {
        const y = 64 + i * 74;
        const isAct = it.state === 'active';
        const lift = isAct ? -4 * pop : 0;
        return (
          <g key={it.id} transform={`translate(110, ${y + lift})`}>
            <rect width={640} height={52} rx={8} fill={isAct ? p.activeSoft : p.surface} stroke={isAct ? p.active : p.axis} strokeWidth={isAct ? 2.2 : 1.6} />
            <text x={20} y={31} fontSize={14} fontWeight={700} fontFamily="IBM Plex Mono, monospace" fill={isAct ? p.activeText : p.ink}>
              {it.value}
            </text>
            {it.meta && (
              <text x={620} y={31} textAnchor="end" fontSize={12} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
                {it.meta}
              </text>
            )}
          </g>
        );
      })}
      {secondaryItems && (
        <text x={430} y={320} textAnchor="middle" fontSize={13} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.activeText}>
          {secondaryItems.label}: {secondaryItems.values.join(' ')}
        </text>
      )}
    </g>
  );
}

export function HashTableRenderer({ state, motion }: { state: HashTableVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const { mode, buckets, activeKey, computedHash, loadFactor } = state;
  const { t, spring } = motion;
  const pop = impulseEnvelope(t);

  const rowStep = Math.min(42, Math.floor(276 / Math.max(buckets.length, 1)));
  const rowH = Math.max(18, Math.min(34, rowStep - 5));
  const entryH = Math.max(15, rowH - 4);
  const maxChain = Math.max(1, ...buckets.map((b) => b.entries.length));
  const entryStep = Math.min(96, Math.floor(700 / maxChain));
  const entryW = Math.max(48, Math.min(74, entryStep - 16));
  const labelFont = rowH < 24 ? 10.5 : 12;
  const entryFont = rowH < 24 ? 11 : 13;

  const hashBeamTargetY =
    computedHash !== undefined && computedHash !== null ? 52 + computedHash * rowStep + rowH / 2 : null;
  const beamBead =
    hashBeamTargetY !== null
      ? pointAlongQuadratic({ x: 310, y: 28 }, { x: 18, y: (28 + hashBeamTargetY) / 2 }, { x: 48, y: hashBeamTargetY }, easeInOutCubic(t))
      : null;

  return (
    <g>
      <text x={48} y={30} fontSize={12} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
        {mode === 'chaining' ? 'Separate Chaining' : 'Open Addressing (Linear Probing)'}
        {activeKey !== undefined && activeKey !== null ? `  ·  h(${activeKey}) = ${computedHash}` : ''}
        {loadFactor !== undefined ? `  ·  Load α = ${loadFactor.toFixed(2)}` : ''}
      </text>

      {/* Flowing Hash Trajectory Beam into Bucket h(k) */}
      {hashBeamTargetY !== null && (
        <g>
          <path
            d={`M 310 30 Q 14 ${(30 + hashBeamTargetY) / 2} 46 ${hashBeamTargetY}`}
            fill="none"
            stroke={p.active}
            strokeWidth={1.6}
            strokeDasharray="4 4"
            opacity={0.6}
          />
          {beamBead && t < 0.96 && (
            <>
              <circle cx={beamBead.x} cy={beamBead.y} r={7} fill={p.active} fillOpacity={0.24} />
              <circle cx={beamBead.x} cy={beamBead.y} r={3.5} fill={p.active} />
            </>
          )}
        </g>
      )}

      {buckets.map((b, i) => {
        const y = 52 + i * rowStep;
        const isTargetBucket = computedHash === b.index;
        return (
          <g key={b.index} transform={`translate(48, ${y})`}>
            <rect
              width={56}
              height={rowH}
              rx={5}
              fill={b.probed ? p.swapSoft : isTargetBucket ? p.activeSoft : p.surfaceMuted}
              stroke={b.probed ? p.swap : isTargetBucket ? p.active : p.axis}
              strokeWidth={b.probed || isTargetBucket ? 2 : 1.4}
            />
            <text x={28} y={rowH * 0.65} textAnchor="middle" fontSize={labelFont} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={b.probed ? p.swapText : isTargetBucket ? p.activeText : p.ink}>
              [{b.index}]
            </text>

            {b.entries.length === 0 ? (
              <text x={74} y={rowH * 0.65} fontSize={rowH < 24 ? 10 : 11} fontFamily="IBM Plex Mono, monospace" fill={p.inkMuted}>
                empty
              </text>
            ) : (
              b.entries.map((entry, j) => {
                const targetEx = 74 + j * entryStep;
                const isAct = entry.state === 'active';
                const isCol = entry.state === 'collision';
                const ex = isAct ? lerp(targetEx + 22, targetEx, spring) : targetEx;
                const sc = isAct || isCol ? 1 + 0.08 * pop : 1;
                const midY = rowH / 2;
                return (
                  <g
                    key={`${b.index}-${j}`}
                    transform={`translate(${ex + entryW / 2}, ${midY}) scale(${sc.toFixed(3)}) translate(${-(ex + entryW / 2)}, ${-midY})`}
                  >
                    <line x1={ex - 16} y1={midY} x2={ex} y2={midY} stroke={p.inkMuted} strokeWidth={1.5} />
                    <rect
                      x={ex}
                      y={(rowH - entryH) / 2}
                      width={entryW}
                      height={entryH}
                      rx={5}
                      fill={isCol ? p.swapSoft : isAct ? p.activeSoft : p.surface}
                      stroke={isCol ? p.swap : isAct ? p.active : p.settled}
                      strokeWidth={2}
                    />
                    <text
                      x={ex + entryW / 2}
                      y={midY + Math.round(entryFont * 0.35)}
                      textAnchor="middle"
                      fontSize={entryFont}
                      fontWeight={700}
                      fontFamily="IBM Plex Mono, monospace"
                      fill={isCol ? p.swapText : isAct ? p.activeText : p.ink}
                    >
                      {entry.key}
                    </text>
                  </g>
                );
              })
            )}
          </g>
        );
      })}
    </g>
  );
}
