import { useId } from 'react';
import {
  easeInOutCubic,
  easeOutExpo,
  impulseEnvelope,
  interpolatePoint,
  lerp,
} from '../../engine/motionPhysics';
import { GraphVisualState, TreeVisualState } from '../../engine/types';
import { useStagePalette } from '../../theme';
import { MotionFrame } from '../useMotionFrame';

export function TreeRenderer({ state, motion }: { state: TreeVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const uid = useId();
  const treeShadowId = `tree-node-shadow-${uid}`;
  const { nodes, traversalOrder = [], highlightPath = [] } = state;
  const prev = motion.prevState?.kind === 'tree' ? motion.prevState : null;
  const { t, spring } = motion;
  const svgW = 860;
  const svgH = 340;
  const mapX = (nx: number) => 44 + (nx / 100) * (svgW - 88);
  const mapY = (ny: number) => 28 + (ny / 100) * (svgH - 76);

  const prevById = new Map(prev ? prev.nodes.map((n) => [n.id, n]) : []);
  const pathSet = new Set(highlightPath);
  const pop = impulseEnvelope(t);

  // Compute smoothly spring-interpolated 2D coordinates for EVERY node (makes AVL rotations physically pivot!)
  const animatedPos = new Map<string, { x: number; y: number; isNew: boolean; moved: boolean }>();
  for (const nd of nodes) {
    const tx = mapX(nd.x);
    const ty = mapY(nd.y);
    const pNode = prevById.get(nd.id);
    if (pNode) {
      const px = mapX(pNode.x);
      const py = mapY(pNode.y);
      const moved = Math.hypot(tx - px, ty - py) > 2;
      animatedPos.set(nd.id, {
        x: lerp(px, tx, spring),
        y: lerp(py, ty, spring),
        isNew: false,
        moved,
      });
    } else {
      animatedPos.set(nd.id, { x: tx, y: ty, isNew: prev !== null, moved: false });
    }
  }

  const styleFor = (st?: string) => {
    if (st === 'active') return { fill: p.activeSoft, stroke: p.active, text: p.activeText };
    if (st === 'comparing') return { fill: p.compareSoft, stroke: p.compare, text: p.compareText };
    if (st === 'done') return { fill: p.settledSoft, stroke: p.settled, text: p.settledText };
    if (st === 'visited') return { fill: p.pivotSoft, stroke: p.pivot, text: p.pivotText };
    return { fill: p.neutralNodeFill, stroke: p.neutralNodeStroke, text: p.ink };
  };

  return (
    <g>
      <defs>
        <filter id={treeShadowId} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor={p.shadowFlood} floodOpacity={p.shadowOpacity} />
        </filter>
      </defs>

      {/* Smoothly Pivoting Edges */}
      {nodes.map((nd) => {
        if (!nd.parentId) return null;
        const pPos = animatedPos.get(nd.parentId);
        const cPos = animatedPos.get(nd.id);
        if (!pPos || !cPos) return null;
        const onPath = pathSet.has(nd.parentId) && pathSet.has(nd.id);
        const comet = onPath ? interpolatePoint(pPos, cPos, easeInOutCubic(t)) : null;

        return (
          <g key={`te-${nd.id}`}>
            <line
              x1={pPos.x}
              y1={pPos.y}
              x2={cPos.x}
              y2={cPos.y}
              stroke={onPath ? p.active : p.axis}
              strokeWidth={onPath ? 2.8 : 1.7}
              strokeLinecap="round"
            />
            {/* Traveling Cobalt signal bead down active search / recursion edge */}
            {comet && t < 0.96 && (
              <>
                <circle cx={comet.x} cy={comet.y} r={7.5} fill={p.active} fillOpacity={0.24} />
                <circle cx={comet.x} cy={comet.y} r={3.5} fill={p.active} />
              </>
            )}
            {nd.edgeLabel && (
              <text
                x={(pPos.x + cPos.x) / 2 + (cPos.x < pPos.x ? -9 : 9)}
                y={(pPos.y + cPos.y) / 2}
                fontSize={11}
                fontWeight={600}
                fontFamily="IBM Plex Mono, monospace"
                fill={p.pivotText}
              >
                {nd.edgeLabel}
              </text>
            )}
          </g>
        );
      })}

      {/* Spring-Animated Nodes */}
      {(() => {
        const baseR = nodes.length > 14 ? 15 : nodes.length > 10 ? 18 : 21;
        return nodes.map((nd) => {
          const pos = animatedPos.get(nd.id)!;
          const c = styleFor(nd.state);
          const wide = String(nd.value).length > 3;
          const r = wide ? baseR + 3 : baseR;
          const pNode = prevById.get(nd.id);
          const stateChanged = pNode?.state !== nd.state;
          const isActive = nd.state === 'active' || nd.state === 'comparing';
          const scale = pos.isNew
            ? lerp(0.25, 1, spring)
            : isActive && stateChanged
            ? 1 + 0.14 * pop
            : pos.moved
            ? 1 + 0.06 * pop
            : 1;

          return (
            <g
              key={nd.id}
              transform={`translate(${pos.x}, ${pos.y}) scale(${scale.toFixed(3)})`}
              filter={pos.moved || isActive ? `url(#${treeShadowId})` : undefined}
            >
              {/* Expanding concentric sonar wave on new / active nodes */}
              {(pos.isNew || (isActive && stateChanged)) && t < 0.96 && (
                <circle
                  r={r + 22 * easeOutExpo(t)}
                  fill="none"
                  stroke={c.stroke}
                  strokeWidth={2}
                  opacity={(1 - t) * 0.72}
                />
              )}
              {nd.state === 'active' && (
                <circle
                  r={r + 5}
                  fill="none"
                  stroke={p.active}
                  strokeWidth={1.6}
                  strokeDasharray="5 3"
                  opacity={0.78}
                />
              )}
              <circle r={r} fill={c.fill} stroke={c.stroke} strokeWidth={2.2} />
              <text
                y={4}
                textAnchor="middle"
                fontSize={nodes.length > 14 ? (wide ? 9.5 : 11) : wide ? 11 : 13}
                fontWeight={700}
                fontFamily="IBM Plex Mono, monospace"
                fill={c.text}
              >
                {nd.value}
              </text>
              {nd.badge && (
                <text
                  y={-(r + 6)}
                  textAnchor="middle"
                  fontSize={nodes.length > 12 ? 9 : 10}
                  fontWeight={600}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={nd.badge.includes('!') ? p.swap : p.inkSecondary}
                >
                  {nd.badge}
                </text>
              )}
            </g>
          );
        });
      })()}

      {/* Traversal Sequence Tape */}
      {traversalOrder.length > 0 && (
        <g transform="translate(48, 326)">
          <text fontSize={traversalOrder.length > 12 ? 10.5 : 12} fontWeight={600} fontFamily="IBM Plex Mono, monospace" fill={p.settledText}>
            Sequence: {traversalOrder.join(' → ')}
          </text>
        </g>
      )}
    </g>
  );
}

export function GraphRenderer({ state, motion }: { state: GraphVisualState; motion: MotionFrame }) {
  const p = useStagePalette();
  const uid = useId();
  const arrowId = `g-arrow-${uid}`;
  const arrowRedId = `g-arrow-red-${uid}`;
  const graphShadowId = `graph-node-shadow-${uid}`;
  const { nodes, edges, frontier, order = [] } = state;
  const prev = motion.prevState?.kind === 'graph' ? motion.prevState : null;
  const { t } = motion;

  const svgW = 860;
  const svgH = 340;
  const mapX = (nx: number) => 52 + (nx / 100) * (svgW - 104);
  const mapY = (ny: number) => 36 + (ny / 100) * (svgH - 96);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const prevNodeById = new Map(prev ? prev.nodes.map((n) => [n.id, n]) : []);
  const pop = impulseEnvelope(t);
  const nodeR = nodes.length > 10 ? 17 : nodes.length > 7 ? 20 : 23;
  const compactWeights = edges.length > 11;

  const nodeColor = (st?: string) => {
    if (st === 'active') return { fill: p.activeSoft, stroke: p.active, text: p.activeText };
    if (st === 'path') return { fill: p.settledSoft, stroke: p.settled, text: p.settledText };
    if (st === 'visited') return { fill: p.pivotSoft, stroke: p.pivot, text: p.pivotText };
    if (st === 'frontier') return { fill: p.compareSoft, stroke: p.compare, text: p.compareText };
    return { fill: p.neutralNodeFill, stroke: p.neutralNodeStroke, text: p.ink };
  };

  const edgeStroke = (st?: string) => {
    if (st === 'relaxed') return { stroke: p.swap, width: 3.4 };
    if (st === 'path' || st === 'mst') return { stroke: p.settled, width: 3.4 };
    if (st === 'active') return { stroke: p.active, width: 3.0 };
    if (st === 'rejected') return { stroke: p.hairline, width: 1.2 };
    return { stroke: p.axis, width: 1.7 };
  };

  return (
    <g>
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX={String(nodeR + 4)} refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={p.inkMuted} />
        </marker>
        <marker id={arrowRedId} viewBox="0 0 10 10" refX={String(nodeR + 4)} refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={p.swap} />
        </marker>
        <filter id={graphShadowId} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor={p.shadowFlood} floodOpacity={p.shadowOpacity} />
        </filter>
      </defs>

      {/* Edges with Dynamic Draw-In & Traveling Signal Comets */}
      {edges.map((e, i) => {
        const u = byId.get(e.from);
        const v = byId.get(e.to);
        if (!u || !v) return null;
        const x1 = mapX(u.x);
        const y1 = mapY(u.y);
        const x2 = mapX(v.x);
        const y2 = mapY(v.y);
        const es = edgeStroke(e.state);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;

        const prevEdge = prev?.edges[i];
        const edgeEnergized =
          (e.state === 'relaxed' || e.state === 'active' || e.state === 'mst' || e.state === 'path') &&
          prevEdge?.state !== e.state;
        const isRelaxedNow = e.state === 'relaxed' || e.state === 'active';
        const showComet = (edgeEnergized || isRelaxedNow) && t < 0.98;

        const drawP = edgeEnergized ? easeOutExpo(t) : 1;
        const drawTip = interpolatePoint({ x: x1, y: y1 }, { x: x2, y: y2 }, drawP);
        const cometPos = interpolatePoint({ x: x1, y: y1 }, { x: x2, y: y2 }, easeInOutCubic(t));
        const trailPos = interpolatePoint({ x: x1, y: y1 }, { x: x2, y: y2 }, Math.max(0, easeInOutCubic(t) - 0.14));
        const pillBounce = showComet ? 1 + 0.14 * Math.exp(-Math.pow((t - 0.5) * 4.5, 2)) : 1;

        return (
          <g key={`ge-${i}`}>
            {/* Base static edge underneath */}
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={edgeEnergized ? p.hairline : es.stroke}
              strokeWidth={edgeEnergized ? 1.7 : es.width}
              strokeDasharray={e.state === 'rejected' ? '4 4' : undefined}
              markerEnd={e.directed && !edgeEnergized ? (e.state === 'relaxed' ? `url(#${arrowRedId})` : `url(#${arrowId})`) : undefined}
            />

            {/* Animated draw-in overlay stroke */}
            {edgeEnergized && (
              <line
                x1={x1}
                y1={y1}
                x2={drawTip.x}
                y2={drawTip.y}
                stroke={es.stroke}
                strokeWidth={es.width}
                strokeLinecap="round"
                markerEnd={e.directed && drawP > 0.9 ? (e.state === 'relaxed' ? `url(#${arrowRedId})` : `url(#${arrowId})`) : undefined}
              />
            )}

            {/* Traveling multi-layered signal comet packet */}
            {showComet && (
              <g>
                <line
                  x1={trailPos.x}
                  y1={trailPos.y}
                  x2={cometPos.x}
                  y2={cometPos.y}
                  stroke={es.stroke}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={0.34}
                />
                <circle cx={cometPos.x} cy={cometPos.y} r={10} fill={es.stroke} fillOpacity={0.24} />
                <circle cx={cometPos.x} cy={cometPos.y} r={4.8} fill={es.stroke} stroke={p.stageBg} strokeWidth={1.4} />
              </g>
            )}

            {e.weight !== undefined && (
              <g transform={`translate(${mx}, ${my}) scale(${pillBounce.toFixed(3)})`}>
                <rect
                  x={compactWeights ? -12 : -14}
                  y={compactWeights ? -9 : -10}
                  width={compactWeights ? 24 : 28}
                  height={compactWeights ? 18 : 20}
                  rx={5}
                  fill={isRelaxedNow ? p.swapSoft : p.surface}
                  stroke={es.stroke}
                  strokeWidth={isRelaxedNow ? 1.5 : 1}
                />
                <text
                  y={compactWeights ? 3.5 : 4}
                  textAnchor="middle"
                  fontSize={compactWeights ? 10 : 11}
                  fontWeight={700}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={e.weight < 0 || isRelaxedNow ? p.swapText : p.ink}
                >
                  {e.weight}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Vertices with Spring Pop, Concentric Sonar Waves & Floating Distance Updates */}
      {nodes.map((n) => {
        const cx = mapX(n.x);
        const cy = mapY(n.y);
        const nc = nodeColor(n.state);
        const prevN = prevNodeById.get(n.id);
        const distImproved = prevN !== undefined && prevN.dist !== n.dist;
        const newlyActive = n.state === 'active' && prevN?.state !== 'active';
        const newlySettled = (n.state === 'visited' || n.state === 'path') && prevN?.state !== n.state;

        const scale = distImproved
          ? 1 + 0.16 * pop
          : newlyActive
          ? 1 + 0.13 * pop
          : newlySettled
          ? 1 + 0.09 * pop
          : 1;

        const sonarColor = distImproved ? p.swap : newlyActive ? p.active : newlySettled ? p.settled : null;
        const showSonar = sonarColor !== null && t < 0.96;

        return (
          <g
            key={n.id}
            transform={`translate(${cx}, ${cy})`}
            filter={n.state === 'active' || distImproved ? `url(#${graphShadowId})` : undefined}
          >
            {/* Concentric Sonar Shockwave */}
            {showSonar && (
              <>
                <circle
                  r={nodeR + 28 * easeOutExpo(t)}
                  fill="none"
                  stroke={sonarColor}
                  strokeWidth={2.2}
                  opacity={(1 - t) * 0.72}
                />
                <circle
                  r={nodeR + 15 * easeOutExpo(t)}
                  fill={sonarColor}
                  fillOpacity={(1 - t) * 0.14}
                />
              </>
            )}

            <g transform={`scale(${scale.toFixed(3)})`}>
              {n.state === 'active' && (
                <circle
                  r={nodeR + 5}
                  fill="none"
                  stroke={p.active}
                  strokeWidth={1.6}
                  strokeDasharray="5 3"
                  opacity={0.82}
                />
              )}
              <circle r={nodeR} fill={nc.fill} stroke={nc.stroke} strokeWidth={2.3} />
              <text
                y={nodeR < 20 ? 4 : 5}
                textAnchor="middle"
                fontSize={nodes.length > 10 ? 12.5 : nodes.length > 7 ? 13.5 : 15}
                fontWeight={700}
                fontFamily="Bricolage Grotesque, sans-serif"
                fill={nc.text}
              >
                {n.label}
              </text>
            </g>

            {n.dist !== undefined && (
              <g transform={`translate(0, ${-(nodeR + 9) - (distImproved ? 7 * pop : 0)})`}>
                {distImproved && (
                  <rect
                    x={-18}
                    y={-12}
                    width={36}
                    height={17}
                    rx={4}
                    fill={p.swapSoft}
                    stroke={p.swap}
                    strokeWidth={1.1}
                    opacity={Math.max(0.25, 1 - t * 0.35)}
                  />
                )}
                <text
                  textAnchor="middle"
                  fontSize={nodes.length > 10 ? 10.5 : 11.5}
                  fontWeight={700}
                  fontFamily="IBM Plex Mono, monospace"
                  fill={distImproved ? p.swapText : p.ink}
                >
                  {n.dist}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Frontier / Order footer */}
      <g transform="translate(44, 318)">
        {frontier && (
          <text fontSize={order.length > 7 ? 11 : 12} fontFamily="IBM Plex Mono, monospace" fill={p.inkSecondary}>
            <tspan fontWeight={600} fill={p.ink}>{frontier.label}: </tspan>
            {frontier.items.length ? frontier.items.join(' · ') : 'empty'}
          </text>
        )}
        {order.length > 0 && (
          <text x={415} fontSize={order.length > 7 ? 11 : 12} fontFamily="IBM Plex Mono, monospace" fill={p.settledText} fontWeight={600}>
            Order: {order.join(' → ')}
          </text>
        )}
      </g>
    </g>
  );
}
