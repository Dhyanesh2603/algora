import { useEffect, useRef, useState } from 'react';
import { getStepMotionDuration, springEase } from '../engine/motionPhysics';
import { TraceStep, VisualState } from '../engine/types';

export interface MotionFrame {
  /** Normalized linear progress from 0 (step start) to 1 (settled). */
  t: number;
  /** Spring-eased progress with subtle Apple-grade overshoot. */
  spring: number;
  /** Previous visual state (same visual kind only) for continuous physical interpolation. */
  prevState: VisualState | null;
  /** Monotonic transition counter so renderers can distinguish fresh step transitions. */
  transitionId: number;
}

/**
 * Drives real 60fps requestAnimationFrame transitions whenever `step` changes.
 * Automatically scales duration to playback `speed` and respects `prefers-reduced-motion`.
 */
export function useMotionFrame(step: TraceStep, speed = 1, instant = false): MotionFrame {
  const [t, setT] = useState<number>(1);
  const prevStepRef = useRef<TraceStep | null>(null);
  const committedPrevStateRef = useRef<VisualState | null>(null);
  const transitionIdRef = useRef<number>(0);
  const speedRef = useRef<number>(speed);
  speedRef.current = speed;

  // Detect synchronous step change so first rendered frame of a new step already starts at t = 0
  // with the exact previous state snapshot (zero 1-frame flicker!).
  const stepChanged =
    prevStepRef.current !== null &&
    prevStepRef.current !== step &&
    (prevStepRef.current.stepIndex !== step.stepIndex ||
      prevStepRef.current.what !== step.what ||
      prevStepRef.current.state.kind !== step.state.kind);

  if (stepChanged) {
    const prev = prevStepRef.current!;
    committedPrevStateRef.current =
      prev.state.kind === step.state.kind ? prev.state : null;
    transitionIdRef.current += 1;
  }
  prevStepRef.current = step;

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (instant || reducedMotion) {
      setT(1);
      return;
    }

    const duration = getStepMotionDuration(step.event, speedRef.current);
    let rafId = 0;
    const startTime = performance.now();
    setT(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const nextT = Math.min(1, elapsed / duration);
      setT(nextT);
      if (nextT < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [step, instant]);

  const effectiveT = stepChanged && !instant ? 0 : t;
  return {
    t: effectiveT,
    spring: springEase(effectiveT),
    prevState: committedPrevStateRef.current,
    transitionId: transitionIdRef.current,
  };
}
