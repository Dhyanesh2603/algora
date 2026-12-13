import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { COMPARE_PAIRS, getAlgorithmById } from '../engine/algorithms/registry';
import { generateArrayPreset } from '../engine/inputs';
import { InputPreset } from '../engine/types';
import { StageViewport } from './StageViewport';

export function CompareView() {
  const [pairId, setPairId] = useState(COMPARE_PAIRS[0].id);
  const [preset, setPreset] = useState<InputPreset>('random');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const pair = COMPARE_PAIRS.find((p) => p.id === pairId) ?? COMPARE_PAIRS[0];
  const leftAlgo = getAlgorithmById(pair.leftId);
  const rightAlgo = getAlgorithmById(pair.rightId);

  const needsSortedInput =
    leftAlgo.inputConfig.type === 'arrayWithTarget' ||
    rightAlgo.inputConfig.type === 'arrayWithTarget';

  const sharedInput = useMemo(() => {
    const base = generateArrayPreset(preset, 12, 91);
    const arr = needsSortedInput ? [...base].sort((a, b) => a - b) : base;
    return { array: arr, target: arr[Math.min(8, arr.length - 1)] };
  }, [preset, needsSortedInput]);

  const leftSteps = useMemo(() => leftAlgo.run(sharedInput), [leftAlgo, sharedInput]);
  const rightSteps = useMemo(() => rightAlgo.run(sharedInput), [rightAlgo, sharedInput]);
  const maxSteps = Math.max(leftSteps.length, rightSteps.length);

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [pairId, preset]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= maxSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIdx((s) => Math.min(maxSteps - 1, s + 1)), 420);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, maxSteps]);

  const leftStep = leftSteps[Math.min(stepIdx, leftSteps.length - 1)];
  const rightStep = rightSteps[Math.min(stepIdx, rightSteps.length - 1)];

  const leftTotalOps = leftStep.stats.comparisons + leftStep.stats.swaps + leftStep.stats.visits;
  const rightTotalOps = rightStep.stats.comparisons + rightStep.stats.swaps + rightStep.stats.visits;
  const maxOps = Math.max(leftTotalOps, rightTotalOps, 1);

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Pair Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[#D9DDD5] dark:border-[#262C36]">
        <div className="lg:col-span-6">
          <p className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] mb-1.5">Side-by-Side Execution Race</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#16181A] dark:text-[#EDF0F5]">
            {pair.title}
          </h1>
          <p className="text-sm text-[#555C63] dark:text-[#9CA4B2] mt-1.5">{pair.subtitle}</p>
        </div>

        <div className="lg:col-span-6 flex flex-wrap lg:justify-end gap-1.5">
          {COMPARE_PAIRS.map((p) => {
            const active = p.id === pair.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(0);
                  setPairId(p.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#16181A] dark:bg-[#EDF0F5] text-white dark:text-[#0B0D10] border-[#16181A] dark:border-[#EDF0F5]'
                    : 'bg-white dark:bg-[#12151A] text-[#555C63] dark:text-[#9CA4B2] border-[#D9DDD5] dark:border-[#262C36] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                }`}
              >
                {p.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Synchronized Transport Controls */}
      <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Restart comparison"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            disabled={stepIdx <= 0}
            aria-label="Step back both"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] disabled:opacity-40 cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= maxSteps - 1) setStepIdx(0);
              setIsPlaying((v) => !v);
            }}
            className="h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause Race' : 'Run Synchronized'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.min(maxSteps - 1, s + 1));
            }}
            disabled={stepIdx >= maxSteps - 1}
            aria-label="Step forward both"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] disabled:opacity-40 cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <span className="ml-2 font-mono text-xs text-[#555C63] dark:text-[#9CA4B2] tabular-nums">
            Tick {stepIdx + 1} / {maxSteps}
          </span>
        </div>

        {(leftAlgo.inputConfig.type === 'array' || leftAlgo.inputConfig.type === 'arrayWithTarget') && (
          <div className="flex items-center gap-1 p-1 bg-[#ECEEE9] dark:bg-[#171B22] rounded-lg">
            {(['random', 'sorted', 'reverse', 'nearlySorted'] as InputPreset[]).map((pr) => (
              <button
                key={pr}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(0);
                  setPreset(pr);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  preset === pr
                    ? 'bg-white dark:bg-[#232A35] text-[#16181A] dark:text-[#EDF0F5] shadow-xs'
                    : 'text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                }`}
              >
                {pr === 'nearlySorted' ? 'Nearly Sorted' : pr[0].toUpperCase() + pr.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Dual Synchronized Stages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          { algo: leftAlgo, step: leftStep, total: leftSteps.length, ops: leftTotalOps, accentClass: 'bg-[#1D4ED8] dark:bg-[#5B9BFF]' },
          { algo: rightAlgo, step: rightStep, total: rightSteps.length, ops: rightTotalOps, accentClass: 'bg-[#0D7A68] dark:bg-[#2DD4B8]' },
        ].map((side) => (
          <section key={side.algo.id} className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5]">{side.algo.name}</h2>
                <p className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2]">
                  Avg {side.algo.complexity.average} · Worst {side.algo.complexity.worst} · Space {side.algo.complexity.space}
                </p>
              </div>
              <span className="text-xs font-mono font-semibold tabular-nums text-[#16181A] dark:text-[#EDF0F5]">
                {side.step.stepIndex + 1} / {side.total} steps
              </span>
            </div>

            <StageViewport step={side.step} compact />

            <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-4 space-y-2.5">
              <p className="text-xs font-medium text-[#16181A] dark:text-[#EDF0F5]">{side.step.what}</p>
              <div className="flex items-center gap-4 text-[11px] font-mono text-[#555C63] dark:text-[#9CA4B2] tabular-nums">
                <span>Comparisons: <strong className="text-[#16181A] dark:text-[#EDF0F5]">{side.step.stats.comparisons}</strong></span>
                <span>·</span>
                <span>Swaps/Writes: <strong className="text-[#16181A] dark:text-[#EDF0F5]">{side.step.stats.swaps}</strong></span>
                <span>·</span>
                <span>Visits: <strong className="text-[#16181A] dark:text-[#EDF0F5]">{side.step.stats.visits}</strong></span>
              </div>
              <div className="h-2 bg-[#ECEEE9] dark:bg-[#1C2129] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${side.accentClass}`}
                  style={{
                    width: `${Math.max(4, (side.ops / maxOps) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Key Architectural Takeaway */}
      <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5]">Comparison Insight</h3>
          <p className="text-sm text-[#555C63] dark:text-[#9CA4B2] mt-1">{pair.takeaway}</p>
        </div>
        <div className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] shrink-0 tabular-nums">
          Total Trace Length: {leftAlgo.name} ({leftSteps.length}) vs {rightAlgo.name} ({rightSteps.length})
        </div>
      </div>
    </main>
  );
}
