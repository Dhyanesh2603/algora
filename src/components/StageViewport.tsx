import React, { useEffect, useRef, useState } from 'react';
import { Box, Maximize2, Move, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { TraceStep } from '../engine/types';
import { ArrayRenderer, IntervalsRenderer } from './renderers/ArrayAndIntervalsRenderer';
import { HashTableRenderer, LinkedListRenderer, StackQueueRenderer } from './renderers/LinearRenderers';
import {
  BitsRenderer,
  BoardRenderer,
  DpGridRenderer,
  GeometryRenderer,
  StringRenderer,
} from './renderers/MatrixStringBitsGeoRenderer';
import { GraphRenderer, TreeRenderer } from './renderers/TreeAndGraphRenderer';
import { CameraPreset, Stage3DViewport } from './Stage3DViewport';
import { useMotionFrame } from './useMotionFrame';
import { useTheme } from '../theme';

interface StageViewportProps {
  step: TraceStep;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  canvas3DRef?: React.MutableRefObject<HTMLCanvasElement | null>;
  compact?: boolean;
  speed?: number;
  resetKey?: string;
  instantMotion?: boolean;
}

const EVENT_LABELS: Record<string, { label: string; color: string; symbol: string }> = {
  init: { label: 'Initialize', color: 'text-[#555C63] dark:text-[#9CA4B2]', symbol: '○' },
  compare: { label: 'Compare', color: 'text-[#C26B08] dark:text-[#F5A623]', symbol: '◇' },
  swap: { label: 'Swap / Rewire', color: 'text-[#C82829] dark:text-[#F86B6B]', symbol: '⇄' },
  visit: { label: 'Inspect', color: 'text-[#1D4ED8] dark:text-[#5B9BFF]', symbol: '●' },
  push: { label: 'Push', color: 'text-[#1D4ED8] dark:text-[#5B9BFF]', symbol: '↑' },
  pop: { label: 'Pop / Backtrack', color: 'text-[#C82829] dark:text-[#F86B6B]', symbol: '↓' },
  enqueue: { label: 'Enqueue', color: 'text-[#1D4ED8] dark:text-[#5B9BFF]', symbol: '→' },
  dequeue: { label: 'Dequeue', color: 'text-[#0D7A68] dark:text-[#2DD4B8]', symbol: '←' },
  recurse: { label: 'Recurse', color: 'text-[#4338CA] dark:text-[#9B8CFF]', symbol: '↳' },
  return: { label: 'Return', color: 'text-[#0D7A68] dark:text-[#2DD4B8]', symbol: '↰' },
  relax: { label: 'Relax Edge', color: 'text-[#C82829] dark:text-[#F86B6B]', symbol: '⚡' },
  merge: { label: 'Merge', color: 'text-[#0D7A68] dark:text-[#2DD4B8]', symbol: '⇶' },
  split: { label: 'Split', color: 'text-[#4338CA] dark:text-[#9B8CFF]', symbol: '⑂' },
  union: { label: 'Union Sets', color: 'text-[#0D7A68] dark:text-[#2DD4B8]', symbol: '∪' },
  find: { label: 'Find Root', color: 'text-[#C26B08] dark:text-[#F5A623]', symbol: '∈' },
  write: { label: 'Write State', color: 'text-[#1D4ED8] dark:text-[#5B9BFF]', symbol: '✎' },
  mark: { label: 'Finalize', color: 'text-[#0D7A68] dark:text-[#2DD4B8]', symbol: '✓' },
  complete: { label: 'Complete', color: 'text-[#0D7A68] dark:text-[#2DD4B8]', symbol: '★' },
};

const CAMERA_PRESET_BUTTONS: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'Isometric' },
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top-Down' },
  { id: 'hero', label: 'Low Angle' },
];

export function StageViewport({
  step,
  svgRef,
  canvas3DRef,
  compact = false,
  speed = 1,
  resetKey,
  instantMotion = false,
}: StageViewportProps) {
  const { isDark } = useTheme();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [is3D, setIs3D] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [cameraResetNonce, setCameraResetNonce] = useState(0);
  const [zoomNonce, setZoomNonce] = useState<{ dir: -1 | 1; seq: number }>({ dir: 1, seq: 0 });
  const dragging = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const motion = useMotionFrame(step, speed, is3D || instantMotion);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setCameraPreset('iso');
    setCameraResetNonce((n) => n + 1);
  }, [resetKey]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (is3D) return;
    dragging.current = { startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (is3D || !dragging.current) return;
    setPan({
      x: dragging.current.origX + (e.clientX - dragging.current.startX),
      y: dragging.current.origY + (e.clientY - dragging.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragging.current = null;
  };

  const resetCamera = () => {
    if (is3D) {
      setCameraPreset('iso');
      setCameraResetNonce((n) => n + 1);
    } else {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  const handleZoomOut = () => {
    if (is3D) {
      setZoomNonce((prev) => ({ dir: -1, seq: prev.seq + 1 }));
    } else {
      setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))));
    }
  };

  const handleZoomIn = () => {
    if (is3D) {
      setZoomNonce((prev) => ({ dir: 1, seq: prev.seq + 1 }));
    } else {
      setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
    }
  };

  const eventMeta = EVENT_LABELS[step.event] ?? EVENT_LABELS.visit;

  const renderVisual = () => {
    const s = step.state;
    switch (s.kind) {
      case 'array':
        return <ArrayRenderer state={s} motion={motion} />;
      case 'intervals':
        return <IntervalsRenderer state={s} motion={motion} />;
      case 'linkedList':
        return <LinkedListRenderer state={s} motion={motion} />;
      case 'stackQueue':
        return <StackQueueRenderer state={s} motion={motion} />;
      case 'hashTable':
        return <HashTableRenderer state={s} motion={motion} />;
      case 'tree':
        return <TreeRenderer state={s} motion={motion} />;
      case 'graph':
        return <GraphRenderer state={s} motion={motion} />;
      case 'dpGrid':
        return <DpGridRenderer state={s} motion={motion} />;
      case 'board':
        return <BoardRenderer state={s} motion={motion} />;
      case 'string':
        return <StringRenderer state={s} motion={motion} />;
      case 'bits':
        return <BitsRenderer state={s} motion={motion} />;
      case 'geometry':
        return <GeometryRenderer state={s} motion={motion} />;
    }
  };

  const viewHeight = step.state.kind === 'array' && step.state.auxArray ? 420 : 350;

  return (
    <div
      className="relative flex flex-col border border-[#D9DDD5] dark:border-[#262C36] rounded-xl bg-white dark:bg-[#12151A] overflow-hidden"
      data-testid="stage-viewport"
      data-step={step.stepIndex}
      data-event={step.event}
      data-view-mode={is3D ? '3d' : '2d'}
      data-motion-progress={motion.t.toFixed(2)}
    >
      {/* Top quiet utility bar inside drafting frame */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-[#ECEEE9] dark:border-[#1E242D] bg-[#FAFBF9] dark:bg-[#171B22]">
        <div className="flex items-center gap-4 text-xs text-[#555C63] dark:text-[#9CA4B2] min-w-0">
          <span className={`font-mono font-semibold whitespace-nowrap ${eventMeta.color}`}>
            {eventMeta.symbol} {eventMeta.label}
          </span>
          <span aria-hidden="true" className="text-[#C9CEC4] dark:text-[#3A4352]">·</span>
          <span className="font-mono text-[#555C63] dark:text-[#9CA4B2] whitespace-nowrap tabular-nums">
            Step Cost {step.stepComplexity}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!compact && (
            <button
              type="button"
              onClick={() => setIs3D((v) => !v)}
              aria-pressed={is3D}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                is3D
                  ? 'bg-[#1D4ED8] dark:bg-[#3B82F6] text-white'
                  : 'text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129]'
              }`}
              title="Toggle True Three.js 3D WebGL Stage"
            >
              <Box className="w-3.5 h-3.5" />
              {is3D ? '3D WebGL' : '3D Stage'}
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="p-1.5 rounded-md text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          {!is3D && (
            <span className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] w-10 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
          )}
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="p-1.5 rounded-md text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            aria-label="Reset camera view"
            className="p-1.5 rounded-md text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Real 3D Camera Angle Presets Bar (when WebGL 3D Stage is active) */}
      {is3D && !compact && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-[#F5F6F3] dark:bg-[#12151A] border-b border-[#ECEEE9] dark:border-[#1E242D] text-xs text-[#555C63] dark:text-[#9CA4B2]">
          <div className="flex items-center gap-1.5" role="group" aria-label="3D camera angles">
            <span className="font-mono text-[11px] text-[#788089] dark:text-[#6E7785] mr-1">Camera:</span>
            {CAMERA_PRESET_BUTTONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setCameraPreset(p.id);
                  setCameraResetNonce((n) => n + 1);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  cameraPreset === p.id
                    ? 'bg-[#16181A] dark:bg-[#EDF0F5] text-white dark:text-[#0B0D10]'
                    : 'bg-white dark:bg-[#171B22] border border-[#D9DDD5] dark:border-[#262C36] text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#788089] dark:text-[#6E7785] inline-flex items-center gap-1.5">
            <Move className="w-3 h-3" /> Drag to orbit · Scroll to zoom · Right-drag to pan
          </span>
        </div>
      )}

      {/* Interactive Stage: True Three.js WebGL 3D OR 60fps 2D Architectural Drafting SVG */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative select-none overflow-hidden flex items-center justify-center ${
          is3D ? 'bg-[#F1F3EE] dark:bg-[#0D1016]' : 'drafting-grid cursor-grab active:cursor-grabbing'
        } ${compact ? 'h-[260px]' : 'h-[360px] xl:h-[410px]'}`}
      >
        {is3D && !compact ? (
          <Stage3DViewport
            step={step}
            speed={speed}
            isDark={isDark}
            cameraPreset={cameraPreset}
            cameraResetNonce={cameraResetNonce}
            zoomNonce={zoomNonce}
            canvasRef={canvas3DRef}
          />
        ) : (
          <div className={`w-full h-full min-h-0 flex items-center justify-center ${compact ? '' : 'pb-10'}`}>
            <div
              className="w-full h-full min-h-0 flex items-center justify-center transition-transform duration-150 ease-out"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            >
              <svg
                ref={svgRef}
                viewBox={`0 0 860 ${viewHeight}`}
                className="w-full h-full max-h-full"
                role="img"
                aria-label={`Algorithm visualization stage: ${step.what}`}
              >
                {renderVisual()}
              </svg>
            </div>
          </div>
        )}

        {/* Quiet dual-coded legend in bottom-left (solid surface, zero backdrop-filter over WebGL) */}
        {!compact && (
          <div className="pointer-events-none absolute bottom-3 left-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-[#555C63] dark:text-[#9CA4B2] bg-white dark:bg-[#12151A] px-2.5 py-1 rounded border border-[#ECEEE9] dark:border-[#262C36]">
            <span className="text-[#1D4ED8] dark:text-[#5B9BFF] font-medium">● Active</span>
            <span className="text-[#C26B08] dark:text-[#F5A623] font-medium">◇ Compare</span>
            <span className="text-[#C82829] dark:text-[#F86B6B] font-medium">⇄ Swap / Relax</span>
            <span className="text-[#0D7A68] dark:text-[#2DD4B8] font-medium">✓ Settled</span>
          </div>
        )}
        {!compact && !is3D && (
          <div className="pointer-events-none absolute bottom-3 right-4 hidden sm:flex items-center gap-1 text-[11px] text-[#788089] dark:text-[#6E7785] bg-white dark:bg-[#12151A] px-2 py-1 rounded border border-[#ECEEE9] dark:border-[#262C36]">
            <Maximize2 className="w-3 h-3" /> Drag to pan
          </div>
        )}
      </div>
    </div>
  );
}
