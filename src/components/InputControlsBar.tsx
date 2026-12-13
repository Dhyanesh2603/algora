import React, { useEffect, useState } from 'react';
import { Shuffle, SlidersHorizontal } from 'lucide-react';
import { parseCustomInput } from '../engine/inputs';
import { AlgorithmDefinition, AlgorithmRuntimeInput, InputPreset } from '../engine/types';

export type InputMode = 'default' | InputPreset | 'randomized' | 'custom';

interface InputControlsBarProps {
  algorithm: AlgorithmDefinition;
  activeMode: InputMode;
  activeDisplay: string;
  arraySize: number;
  onSelectPreset: (preset: InputPreset) => void;
  onChangeSize: (size: number) => void;
  onApplyCustom: (input: AlgorithmRuntimeInput, display: string) => void;
  onRandomize: () => void;
}

const PRESETS: { id: InputPreset; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Sorted' },
  { id: 'reverse', label: 'Reverse' },
  { id: 'nearlySorted', label: 'Nearly Sorted' },
  { id: 'duplicates', label: 'Duplicates' },
];

const SIZE_OPTIONS = [10, 14, 18, 24] as const;

export function supportsArrayPresetControls(algorithm: AlgorithmDefinition): boolean {
  if (algorithm.id === 'coin-change' || algorithm.id === 'bit-xor-single') return false;
  return algorithm.inputConfig.type === 'array' || algorithm.inputConfig.type === 'arrayWithTarget';
}

export function InputControlsBar({
  algorithm,
  activeMode,
  activeDisplay,
  arraySize,
  onSelectPreset,
  onChangeSize,
  onApplyCustom,
  onRandomize,
}: InputControlsBarProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [rawValue, setRawValue] = useState(activeDisplay);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setShowCustom(false);
    setRawValue(activeDisplay);
    setError(null);
  }, [algorithm.id]);

  useEffect(() => {
    if (!showCustom) {
      setRawValue(activeDisplay);
    }
  }, [activeDisplay, showCustom]);

  const showArrayPresets = supportsArrayPresetControls(algorithm);
  const maxLen = algorithm.inputConfig.maxLen ?? 32;
  const showSizeControl = showArrayPresets && maxLen >= 18;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseCustomInput(rawValue, algorithm.inputConfig);
    if (!res.valid || !res.input) {
      setError(res.error ?? 'Invalid custom input.');
      return;
    }
    setError(null);
    onApplyCustom(res.input, rawValue.trim());
    setShowCustom(false);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {showArrayPresets ? (
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#ECEEE9] dark:bg-[#171B22] border border-transparent dark:border-[#262C36] rounded-lg"
              role="group"
              aria-label="Input presets"
            >
              {PRESETS.map((p) => {
                const active = activeMode === p.id || (activeMode === 'default' && p.id === 'random');
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setError(null);
                      onSelectPreset(p.id);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#232A35] text-[#16181A] dark:text-[#EDF0F5] shadow-xs'
                        : 'text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {showSizeControl && (
              <div
                className="flex items-center gap-1 p-1 bg-[#ECEEE9] dark:bg-[#171B22] border border-transparent dark:border-[#262C36] rounded-lg"
                role="group"
                aria-label="Problem size"
              >
                <span className="px-1.5 text-[11px] font-mono text-[#555C63] dark:text-[#9CA4B2]">N:</span>
                {SIZE_OPTIONS.filter((sz) => sz <= maxLen).map((sz) => {
                  const active = arraySize === sz && activeMode !== 'custom';
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setError(null);
                        onChangeSize(sz);
                      }}
                      className={`px-2 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        active
                          ? 'bg-white dark:bg-[#232A35] text-[#16181A] dark:text-[#EDF0F5] shadow-xs'
                          : 'text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div
            className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] truncate max-w-[460px]"
            title={activeDisplay}
          >
            Input: <span className="text-[#16181A] dark:text-[#EDF0F5]">{activeDisplay}</span>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setError(null);
              onRandomize();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#16181A] dark:text-[#EDF0F5] bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            New Random
          </button>
          <button
            type="button"
            onClick={() => {
              setRawValue(activeDisplay);
              setError(null);
              setShowCustom((v) => !v);
            }}
            aria-expanded={showCustom}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showCustom || activeMode === 'custom'
                ? 'bg-[#EBF1FE] dark:bg-[#132440] border-[#1D4ED8] dark:border-[#5B9BFF] text-[#1D4ED8] dark:text-[#93C0FF]'
                : 'bg-white dark:bg-[#12151A] border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Custom Input
          </button>
        </div>
      </div>

      {showCustom && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1 min-w-0">
            <label htmlFor="custom-algo-input" className="block text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5] mb-1">
              Custom Input
            </label>
            <input
              id="custom-algo-input"
              type="text"
              value={rawValue}
              onChange={(e) => {
                setRawValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder={algorithm.inputConfig.placeholder ?? algorithm.inputConfig.defaultDisplay}
              className="w-full px-3 py-2 text-xs font-mono bg-[#FAFBF9] dark:bg-[#0E1116] border border-[#C9CEC4] dark:border-[#2A313E] rounded-lg text-[#16181A] dark:text-[#EDF0F5] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#5B9BFF]"
            />
            {algorithm.inputConfig.helperText && !error && (
              <p className="text-[11px] text-[#788089] dark:text-[#6E7785] mt-1">{algorithm.inputConfig.helperText}</p>
            )}
            {error && (
              <p role="alert" className="text-xs font-medium text-[#C82829] dark:text-[#F86B6B] mt-1">
                {error}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] rounded-lg transition-colors cursor-pointer"
            >
              Apply Input
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCustom(false);
                setError(null);
              }}
              className="px-3 py-2 text-xs font-medium text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
