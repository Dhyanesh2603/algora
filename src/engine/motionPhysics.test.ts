import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSwapArc,
  detectArrayOriginMap,
  getStepMotionDuration,
  pointAlongQuadratic,
  springEase,
} from './motionPhysics';

test('springEase starts at 0, overshoots subtly mid-flight, and settles exactly at 1', () => {
  assert.equal(springEase(0), 0);
  assert.equal(springEase(1), 1);
  // Mid-flight should have smooth progress and subtle overshoot above 1.0 around t=0.45..0.65
  const midSamples = [0.35, 0.45, 0.55, 0.65].map((t) => springEase(t));
  assert.ok(midSamples.some((v) => v > 1.0), 'expected subtle Apple-grade spring overshoot');
  assert.ok(Math.abs(springEase(0.999) - 1) < 0.01);
});

test('computeSwapArc produces opposing parabolic arc lifts and lands exactly at destination', () => {
  const start = computeSwapArc(100, 300, 0, 36, -1);
  const midOver = computeSwapArc(100, 300, 0.5, 36, -1);
  const midUnder = computeSwapArc(300, 100, 0.5, 36, 1);
  const end = computeSwapArc(100, 300, 1, 36, -1);

  assert.equal(start.x, 100);
  assert.equal(start.yOffset, 0);
  assert.ok(midOver.yOffset < -20, 'over-arc must lift upward (negative yOffset)');
  assert.ok(midUnder.yOffset > 20, 'under-arc must dip downward (positive yOffset)');
  assert.ok(midOver.scale > 1.02, 'lifted bar scales subtly for depth');
  assert.equal(end.x, 300);
  assert.ok(Math.abs(end.yOffset) < 1e-9);
});

test('detectArrayOriginMap tracks swapped indices and insertion shifts', () => {
  const swapMap = detectArrayOriginMap([10, 50, 20, 40], [10, 40, 20, 50], [1, 3]);
  assert.deepEqual(swapMap, { 1: 3, 3: 1 });

  // Also detects swap automatically even if swapping tuple is omitted
  const autoSwapMap = detectArrayOriginMap([5, 9, 2], [2, 9, 5], null);
  assert.deepEqual(autoSwapMap, { 0: 2, 2: 0 });

  // Detects right-shift insertion
  const shiftMap = detectArrayOriginMap([10, 20, 30, 15], [10, 15, 20, 30], null);
  assert.deepEqual(shiftMap, { 1: 3, 2: 1, 3: 2 });
});

test('pointAlongQuadratic and getStepMotionDuration behave deterministically', () => {
  const p = pointAlongQuadratic({ x: 0, y: 0 }, { x: 50, y: -40 }, { x: 100, y: 0 }, 0.5);
  assert.equal(p.x, 50);
  assert.equal(p.y, -20);

  const slowSwap = getStepMotionDuration('swap', 0.5);
  const fastSwap = getStepMotionDuration('swap', 2.0);
  assert.ok(slowSwap > fastSwap, 'higher speed must produce snappier transition duration');
});
