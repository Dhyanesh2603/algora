/**
 * Pure, deterministic 60fps spring physics & motion choreography math
 * for Cadence Algorithm Visualization Engine.
 */

export interface Point2D {
  x: number;
  y: number;
}

export interface SwapArcTransform {
  x: number;
  yOffset: number;
  scale: number;
  tiltDeg: number;
  elevation: number;
}

/**
 * Clamp a numeric value to [min, max].
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Linear interpolation between a and b.
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Smooth cubic-bezier-like ease-out (Apple-style fast launch, silky settle).
 */
export function easeOutExpo(t: number): number {
  const c = clamp(t, 0, 1);
  if (c === 1) return 1;
  return 1 - Math.pow(2, -10 * c);
}

/**
 * Smooth ease-in-out cubic for symmetric arc traversal.
 */
export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Analytical underdamped harmonic spring curve mapping normalized time t in [0, 1]
 * to a tactile spring response with crisp overshoot and exact settle at t = 1.
 *
 * Defaults (zeta=0.68, omega=10.5) produce a snappy ~5% overshoot reminiscent of
 * Apple's UIKit / SwiftUI spring animations.
 */
export function springEase(t: number, zeta = 0.68, omega = 10.5): number {
  const c = clamp(t, 0, 1);
  if (c <= 0) return 0;
  if (c >= 1) return 1;

  const wd = omega * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  const raw =
    1 -
    Math.exp(-zeta * omega * c) *
      (Math.cos(wd * c) + (zeta / Math.sqrt(Math.max(0.01, 1 - zeta * zeta))) * Math.sin(wd * c));

  // Normalize endpoint so t=1 hits 1.000 smoothly without jump
  const endVal =
    1 -
    Math.exp(-zeta * omega) *
      (Math.cos(wd) + (zeta / Math.sqrt(Math.max(0.01, 1 - zeta * zeta))) * Math.sin(wd));
  return raw / (endVal || 1);
}

/**
 * Soft pop envelope peaking at t ~ 0.35 and settling back to 0 at t = 1.
 * Great for scale pops, highlight surges, and settle bursts.
 */
export function impulseEnvelope(t: number): number {
  const c = clamp(t, 0, 1);
  return Math.sin(Math.PI * Math.pow(c, 0.72));
}

/**
 * Evaluate a 2D point along a quadratic Bézier curve p0 -> ctrl -> p1.
 */
export function pointAlongQuadratic(p0: Point2D, ctrl: Point2D, p1: Point2D, t: number): Point2D {
  const u = 1 - clamp(t, 0, 1);
  const s = clamp(t, 0, 1);
  return {
    x: u * u * p0.x + 2 * u * s * ctrl.x + s * s * p1.x,
    y: u * u * p0.y + 2 * u * s * ctrl.y + s * s * p1.y,
  };
}

/**
 * Interpolate a 2D point linearly between p0 and p1.
 */
export function interpolatePoint(p0: Point2D, p1: Point2D, t: number): Point2D {
  return {
    x: lerp(p0.x, p1.x, t),
    y: lerp(p0.y, p1.y, t),
  };
}

/**
 * Compute physical 2D swap arc transform for an element moving from `fromX` to `toX`.
 * `direction = -1` arches gracefully upward (over), `direction = +1` arches downward (under).
 */
export function computeSwapArc(
  fromX: number,
  toX: number,
  t: number,
  arcHeight = 36,
  direction: -1 | 1 = -1
): SwapArcTransform {
  const c = clamp(t, 0, 1);
  const easedX = easeInOutCubic(c);
  const arcBell = Math.sin(Math.PI * c); // 0 at ends, 1 at midpoint
  const distanceFactor = Math.min(1.4, Math.max(0.75, Math.abs(toX - fromX) / 140));
  const yOffset = direction * arcHeight * distanceFactor * arcBell || 0;
  const x = lerp(fromX, toX, easedX);
  const scale = 1 + (direction === -1 ? 0.055 : 0.025) * arcBell;
  const tiltDeg =
    ((toX >= fromX ? 1 : -1) * (direction === -1 ? 3.2 : -1.8) * Math.sin(Math.PI * 2 * c) * 0.5) || 0;
  const elevation = direction === -1 ? arcBell : arcBell * 0.45;
  return { x, yOffset, scale, tiltDeg, elevation };
}

/**
 * Detects if a step transition represents a physical swap between two indices.
 * Returns a map from CURRENT index -> PREVIOUS index so each bar animates from
 * where its value physically lived in the prior frame to its new slot!
 */
export function detectArrayOriginMap(
  prevValues: number[] | undefined,
  currValues: number[],
  swapping: [number, number] | null | undefined
): Record<number, number> {
  const map: Record<number, number> = {};
  if (!prevValues || prevValues.length !== currValues.length) return map;

  if (swapping && swapping[0] !== swapping[1]) {
    const [a, b] = swapping;
    if (
      a >= 0 &&
      b >= 0 &&
      a < currValues.length &&
      b < currValues.length &&
      prevValues[a] === currValues[b] &&
      prevValues[b] === currValues[a]
    ) {
      map[a] = b;
      map[b] = a;
      return map;
    }
  }

  // Fallback: detect single-pair transposition even if `swapping` wasn't explicitly set
  const diffs: number[] = [];
  for (let i = 0; i < currValues.length; i++) {
    if (prevValues[i] !== currValues[i]) diffs.push(i);
  }
  if (
    diffs.length === 2 &&
    prevValues[diffs[0]] === currValues[diffs[1]] &&
    prevValues[diffs[1]] === currValues[diffs[0]]
  ) {
    map[diffs[0]] = diffs[1];
    map[diffs[1]] = diffs[0];
  } else if (diffs.length >= 3 && diffs.length <= 6) {
    // Detect adjacent right-shift (Insertion Sort / Shell Sort)
    const first = diffs[0];
    const last = diffs[diffs.length - 1];
    let isRightShift = true;
    for (let k = 1; k < diffs.length; k++) {
      if (diffs[k] !== diffs[k - 1] + 1) isRightShift = false;
    }
    if (isRightShift && currValues[first] === prevValues[last]) {
      map[first] = last;
      for (let i = first + 1; i <= last; i++) {
        map[i] = i - 1;
      }
    }
  }

  return map;
}

/**
 * Compute optimal animation duration (ms) for a step transition based on playback speed
 * and event type (swaps & rotations get slightly richer time to breathe).
 */
export function getStepMotionDuration(event: string, speed = 1): number {
  const base =
    event === 'swap' || event === 'relax' || event === 'merge' || event === 'union'
      ? 480
      : event === 'compare' || event === 'write'
      ? 360
      : event === 'complete'
      ? 520
      : 380;
  const clampedSpeed = clamp(speed, 0.25, 4);
  return Math.round(clamp(base / Math.pow(clampedSpeed, 0.72), 130, 720));
}
