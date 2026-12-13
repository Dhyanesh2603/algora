import { Bug, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { TraceStep } from '../engine/types';

interface PlaybackDockProps {
  steps: TraceStep[];
  stepIndex: number;
  isPlaying: boolean;
  speed: number;
  debugMode: boolean;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onRestart: () => void;
  onScrub: (idx: number) => void;
  onSpeedChange: (speed: number) => void;
  onToggleDebug: () => void;
}

export function PlaybackDock({
  steps,
  stepIndex,
  isPlaying,
  speed,
  debugMode,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onRestart,
  onScrub,
  onSpeedChange,
  onToggleDebug,
}: PlaybackDockProps) {
  const maxIndex = Math.max(0, steps.length - 1);

  return (
    <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-4 space-y-3.5">
      {/* Row 1: Transport Controls + Speed + Debug */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart visualization"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onStepBack}
            disabled={stepIndex <= 0}
            aria-label="Step back"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause playback' : 'Play visualization'}
            className="h-10 px-5 inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Pause' : stepIndex >= maxIndex ? 'Replay' : 'Play'}
          </button>
          <button
            type="button"
            onClick={onStepForward}
            disabled={stepIndex >= maxIndex}
            aria-label="Step forward"
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed slider & Debug toggle */}
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex items-center gap-2.5 text-xs text-[#555C63] dark:text-[#9CA4B2]">
            <span className="font-medium whitespace-nowrap">Speed</span>
            <input
              type="range"
              aria-label="Playback speed"
              min={0.25}
              max={4}
              step={0.25}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="cadence-range w-24 sm:w-28"
            />
            <span className="font-mono font-semibold text-[#16181A] dark:text-[#EDF0F5] w-11 text-right tabular-nums">
              {speed.toFixed(2).replace(/\.00$/, '')}x
            </span>
          </label>

          <button
            type="button"
            onClick={onToggleDebug}
            aria-pressed={debugMode}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              debugMode
                ? 'bg-[#EEF0FE] dark:bg-[#211C3D] border-[#4338CA] dark:border-[#9B8CFF] text-[#3730A3] dark:text-[#C4BAFF]'
                : 'bg-white dark:bg-[#171B22] border-[#D9DDD5] dark:border-[#262C36] text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#F5F6F3] dark:hover:bg-[#1C2129]'
            }`}
          >
            <Bug className="w-3.5 h-3.5" />
            Debug Mode
          </button>
        </div>
      </div>

      {/* Row 2: Scrubbable Timeline with Event Markers */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[#555C63] dark:text-[#9CA4B2]">
          <span className="font-medium">Execution Timeline</span>
          <span className="font-mono tabular-nums text-[#16181A] dark:text-[#EDF0F5] font-medium">
            Step {stepIndex + 1} / {steps.length}
          </span>
        </div>

        <div className="relative pt-1">
          <input
            type="range"
            aria-label="Execution timeline scrubber"
            min={0}
            max={maxIndex}
            value={stepIndex}
            onChange={(e) => onScrub(Number(e.target.value))}
            className="cadence-range w-full"
          />
          {/* Subtle event tick marks beneath scrubber */}
          <div className="flex items-center justify-between h-2 mt-1 gap-px overflow-hidden" aria-hidden="true">
            {steps.map((st, idx) => {
              const color =
                st.event === 'swap' || st.event === 'relax'
                  ? 'bg-[#C82829] dark:bg-[#F86B6B]'
                  : st.event === 'compare'
                  ? 'bg-[#C26B08] dark:bg-[#F5A623]'
                  : st.event === 'complete' || st.event === 'merge' || st.event === 'union'
                  ? 'bg-[#0D7A68] dark:bg-[#2DD4B8]'
                  : 'bg-[#D9DDD5] dark:bg-[#2B3340]';
              return (
                <div
                  key={idx}
                  onClick={() => onScrub(idx)}
                  className={`flex-1 h-full rounded-[1px] transition-opacity cursor-pointer ${color} ${
                    idx <= stepIndex ? 'opacity-100' : 'opacity-30 hover:opacity-70'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
