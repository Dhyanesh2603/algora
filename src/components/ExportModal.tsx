import React, { useEffect, useState } from 'react';
import { Download, Film, Image as ImageIcon, Layers, X } from 'lucide-react';
import { encodeAnimatedGif, exportPngSnapshot, svgToCanvas, triggerDownload } from '../engine/exporter';
import { AlgorithmDefinition, TraceStep } from '../engine/types';

interface ExportModalProps {
  open: boolean;
  algorithm: AlgorithmDefinition;
  steps: TraceStep[];
  currentStepIndex: number;
  svgRef: React.RefObject<SVGSVGElement | null>;
  canvas3DRef?: React.RefObject<HTMLCanvasElement | null>;
  onJumpStep: (idx: number) => void;
  onCapturingChange?: (capturing: boolean) => void;
  onClose: () => void;
}

function captureWebGLCanvas(canvas: HTMLCanvasElement, width: number, height: number, caption?: string): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) return out;
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  ctx.fillStyle = isDark ? '#0D1016' : '#F1F3EE';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(canvas, 0, 0, width, height);
  if (caption) {
    ctx.fillStyle = 'rgba(22, 24, 26, 0.88)';
    ctx.fillRect(20, height - 46, width - 40, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(caption.slice(0, 96), 34, height - 25);
  }
  return out;
}

export function ExportModal({
  open,
  algorithm,
  steps,
  currentStepIndex,
  svgRef,
  canvas3DRef,
  onJumpStep,
  onCapturingChange,
  onClose,
}: ExportModalProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setStatus(null);
      onCapturingChange?.(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose, onCapturingChange]);

  if (!open) return null;

  const safeIdx = Math.max(0, Math.min(currentStepIndex, steps.length - 1));
  const waitFrame = () =>
    new Promise<void>((resolve) => {
      const start = performance.now();
      const check = () => {
        const stage = document.querySelector('[data-testid="stage-viewport"]');
        const settled = stage?.getAttribute('data-motion-progress') === '1.00';
        if (settled || performance.now() - start >= 480) {
          requestAnimationFrame(() => resolve());
          return;
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(() => requestAnimationFrame(check));
    });

  const captureCurrentStage = async (width: number, height: number, caption: string): Promise<HTMLCanvasElement | null> => {
    if (svgRef.current) {
      return svgToCanvas(svgRef.current, width, height, caption);
    }
    if (canvas3DRef?.current) {
      return captureWebGLCanvas(canvas3DRef.current, width, height, caption);
    }
    return null;
  };

  const hasLiveStage = Boolean(svgRef.current || canvas3DRef?.current);

  const handlePngSingle = async () => {
    if (!hasLiveStage) {
      setStatus('Switch to Studio view first to capture the live stage.');
      return;
    }
    setBusy('png');
    setStatus(null);
    try {
      const step = steps[safeIdx];
      const caption = `${algorithm.name} · Step ${safeIdx + 1}/${steps.length} · ${step.what}`;
      if (svgRef.current) {
        await exportPngSnapshot(svgRef.current, `${algorithm.id}-step-${safeIdx + 1}.png`, caption);
      } else if (canvas3DRef?.current) {
        const c = captureWebGLCanvas(canvas3DRef.current, 1200, 680, caption);
        const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
        if (blob) triggerDownload(blob, `${algorithm.id}-3d-step-${safeIdx + 1}.png`);
      }
      setStatus(`Downloaded PNG frame for Step ${safeIdx + 1}.`);
    } finally {
      setBusy(null);
    }
  };

  const handlePngSequence = async () => {
    if (!hasLiveStage) {
      setStatus('Switch to Studio view first to capture the live stage.');
      return;
    }
    setBusy('seq');
    onCapturingChange?.(true);
    setStatus('Sampling key frames...');
    const sampleCount = Math.min(5, steps.length);
    const orig = safeIdx;
    try {
      for (let k = 0; k < sampleCount; k++) {
        const idx = Math.floor((k * (steps.length - 1)) / Math.max(1, sampleCount - 1));
        onJumpStep(idx);
        await waitFrame();
        const c = await captureCurrentStage(1200, 680, `${algorithm.name} · Step ${idx + 1}/${steps.length}`);
        if (c) {
          const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
          if (blob) triggerDownload(blob, `${algorithm.id}-frame-${k + 1}.png`);
        }
      }
      setStatus(`Exported ${sampleCount} PNG sequence frames.`);
    } finally {
      onJumpStep(orig);
      onCapturingChange?.(false);
      setBusy(null);
    }
  };

  const handleAnimatedGif = async () => {
    if (!hasLiveStage) {
      setStatus('Switch to Studio view first to record the live stage.');
      return;
    }
    setBusy('gif');
    onCapturingChange?.(true);
    setStatus('Encoding animated GIF frames...');
    const frameCount = Math.min(12, steps.length);
    const width = 640;
    const height = 360;
    const frames: ImageData[] = [];
    const orig = safeIdx;

    try {
      for (let k = 0; k < frameCount; k++) {
        const idx = Math.floor((k * (steps.length - 1)) / Math.max(1, frameCount - 1));
        onJumpStep(idx);
        await waitFrame();
        const canvas = await captureCurrentStage(width, height, `${algorithm.name} · Step ${idx + 1}/${steps.length}`);
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) frames.push(ctx.getImageData(0, 0, width, height));
        }
      }

      if (frames.length > 0) {
        const gifBlob = encodeAnimatedGif(frames, width, height, 50);
        triggerDownload(gifBlob, `${algorithm.id}-animation.gif`);
        setStatus(`Downloaded animated GIF (${frames.length} frames).`);
      }
    } finally {
      onJumpStep(orig);
      onCapturingChange?.(false);
      setBusy(null);
    }
  };

  const handleVideo = async () => {
    if (!hasLiveStage || typeof MediaRecorder === 'undefined') {
      setStatus('Video recording requires Studio view and a browser supporting MediaRecorder.');
      return;
    }
    setBusy('video');
    onCapturingChange?.(true);
    setStatus('Recording WebM animation...');
    const width = 800;
    const height = 450;
    const recCanvas = document.createElement('canvas');
    recCanvas.width = width;
    recCanvas.height = height;
    const ctx = recCanvas.getContext('2d');
    const stream = recCanvas.captureStream(12);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const done = new Promise<void>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        triggerDownload(blob, `${algorithm.id}-recording.webm`);
        resolve();
      };
    });

    const frameCount = Math.min(16, steps.length);
    const orig = safeIdx;
    try {
      recorder.start();
      for (let k = 0; k < frameCount; k++) {
        const idx = Math.floor((k * (steps.length - 1)) / Math.max(1, frameCount - 1));
        onJumpStep(idx);
        await waitFrame();
        const frameCanvas = await captureCurrentStage(
          width,
          height,
          `${algorithm.name} · Step ${idx + 1}/${steps.length} · ${steps[idx].what}`
        );
        if (frameCanvas && ctx) {
          ctx.drawImage(frameCanvas, 0, 0);
        }
        await new Promise((r) => setTimeout(r, 140));
      }
      recorder.stop();
      await done;
      setStatus(`Downloaded video recording (${frameCount} steps).`);
    } finally {
      onJumpStep(orig);
      onCapturingChange?.(false);
      setBusy(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#16181A]/35 dark:bg-black/70 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="export-dialog-title" className="font-display text-xl font-bold text-[#16181A] dark:text-[#EDF0F5]">
              Export & Record Visualization
            </h2>
            <p className="text-xs text-[#555C63] dark:text-[#9CA4B2] mt-1">
              {algorithm.name} · {steps.length} total steps
            </p>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={busy !== null}
            onClick={handlePngSingle}
            className="text-left p-4 rounded-xl border border-[#D9DDD5] dark:border-[#262C36] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] bg-[#FAFBF9] dark:bg-[#171B22] transition-colors space-y-1.5 cursor-pointer disabled:opacity-50"
          >
            <ImageIcon className="w-4 h-4 text-[#1D4ED8] dark:text-[#5B9BFF]" />
            <div className="text-sm font-semibold text-[#16181A] dark:text-[#EDF0F5]">Current Frame PNG</div>
            <div className="text-xs text-[#555C63] dark:text-[#9CA4B2]">High-resolution still of Step {currentStepIndex + 1} with caption.</div>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handlePngSequence}
            className="text-left p-4 rounded-xl border border-[#D9DDD5] dark:border-[#262C36] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] bg-[#FAFBF9] dark:bg-[#171B22] transition-colors space-y-1.5 cursor-pointer disabled:opacity-50"
          >
            <Layers className="w-4 h-4 text-[#4338CA] dark:text-[#9B8CFF]" />
            <div className="text-sm font-semibold text-[#16181A] dark:text-[#EDF0F5]">PNG Sequence</div>
            <div className="text-xs text-[#555C63] dark:text-[#9CA4B2]">Key milestone frames exported individually for slides.</div>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handleAnimatedGif}
            className="text-left p-4 rounded-xl border border-[#D9DDD5] dark:border-[#262C36] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] bg-[#FAFBF9] dark:bg-[#171B22] transition-colors space-y-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#0D7A68] dark:text-[#2DD4B8]" />
            <div className="text-sm font-semibold text-[#16181A] dark:text-[#EDF0F5]">Animated GIF</div>
            <div className="text-xs text-[#555C63] dark:text-[#9CA4B2]">Looping GIF89a animation encoded directly in browser.</div>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handleVideo}
            className="text-left p-4 rounded-xl border border-[#D9DDD5] dark:border-[#262C36] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] bg-[#FAFBF9] dark:bg-[#171B22] transition-colors space-y-1.5 cursor-pointer disabled:opacity-50"
          >
            <Film className="w-4 h-4 text-[#C26B08] dark:text-[#F5A623]" />
            <div className="text-sm font-semibold text-[#16181A] dark:text-[#EDF0F5]">Video Recording</div>
            <div className="text-xs text-[#555C63] dark:text-[#9CA4B2]">Captures smooth step playback as a WebM video clip.</div>
          </button>
        </div>

        {status && (
          <p role="status" className="text-xs font-mono text-[#0D7A68] dark:text-[#6EE7D5] bg-[#E7F6F3] dark:bg-[#0E2B27] px-3 py-2 rounded-lg">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
