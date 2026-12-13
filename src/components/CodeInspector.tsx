import { AlgorithmDefinition, Language, TraceStep } from '../engine/types';

interface CodeInspectorProps {
  algorithm: AlgorithmDefinition;
  step: TraceStep;
  language: Language;
  debugMode: boolean;
  onLanguageChange: (lang: Language) => void;
}

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'python', label: 'Python' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
  { id: 'rust', label: 'Rust' },
  { id: 'javascript', label: 'JS' },
];

export function CodeInspector({
  algorithm,
  step,
  language,
  debugMode,
  onLanguageChange,
}: CodeInspectorProps) {
  const lines = algorithm.code[language];
  const activeLine = Math.max(1, Math.min(step.line, lines.length));
  const changedSet = new Set(step.changedVars);
  const varEntries = Object.entries(step.variables);

  return (
    <div className="space-y-4">
      {/* Live Statistics Strip (unboxed tabular numbers) */}
      <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl px-4 py-3.5">
        <div className="grid grid-cols-4 gap-2 divide-x divide-[#ECEEE9] dark:divide-[#1E242D]">
          <div className="pr-2 flex flex-col justify-between">
            <div className="text-[11px] text-[#788089] dark:text-[#6E7785] font-medium whitespace-nowrap">Comparisons</div>
            <div className="font-mono text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5] tabular-nums mt-0.5">
              {step.stats.comparisons}
            </div>
          </div>
          <div className="pl-3 pr-2 flex flex-col justify-between">
            <div className="text-[11px] text-[#788089] dark:text-[#6E7785] font-medium whitespace-nowrap">Writes</div>
            <div className="font-mono text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5] tabular-nums mt-0.5">
              {step.stats.swaps}
            </div>
          </div>
          <div className="pl-3 pr-2 flex flex-col justify-between">
            <div className="text-[11px] text-[#788089] dark:text-[#6E7785] font-medium whitespace-nowrap">Visits</div>
            <div className="font-mono text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5] tabular-nums mt-0.5">
              {step.stats.visits}
            </div>
          </div>
          <div className="pl-3 flex flex-col justify-between">
            <div className="text-[11px] text-[#788089] dark:text-[#6E7785] font-medium whitespace-nowrap">Depth / Aux</div>
            <div className="font-mono text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5] tabular-nums mt-0.5">
              {Math.max(step.stats.depth, step.stats.auxSize)}
            </div>
          </div>
        </div>
      </div>

      {/* Synchronized Multi-Language Code Panel */}
      <section aria-label="Synchronized source code" className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#ECEEE9] dark:border-[#1E242D] bg-[#FAFBF9] dark:bg-[#171B22]">
          <h2 className="text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5]">Code Execution</h2>
          <div className="flex items-center gap-0.5 p-0.5 bg-[#ECEEE9] dark:bg-[#0E1116] rounded-md" role="tablist" aria-label="Programming language">
            {LANGUAGES.map((l) => {
              const active = language === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onLanguageChange(l.id)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#232A35] text-[#16181A] dark:text-[#EDF0F5] shadow-xs'
                      : 'text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-2.5 bg-white dark:bg-[#0E1116]">
          <pre className="text-[11.5px] leading-[1.65] font-mono m-0">
            {lines.map((codeLine, idx) => {
              const lineNo = idx + 1;
              const isCurrent = lineNo === activeLine;
              return (
                <div
                  key={lineNo}
                  data-active-line={isCurrent ? 'true' : undefined}
                  className={`flex items-baseline px-3.5 transition-colors duration-150 ${
                    isCurrent
                      ? 'bg-[#EBF1FE] dark:bg-[#132440] text-[#16181A] dark:text-[#EDF0F5] font-medium'
                      : 'text-[#555C63] dark:text-[#9CA4B2]'
                  }`}
                >
                  <span
                    className={`w-5 shrink-0 select-none text-[10.5px] tabular-nums ${
                      isCurrent ? 'text-[#1D4ED8] dark:text-[#5B9BFF] font-semibold' : 'text-[#9AA1A8] dark:text-[#4F5867]'
                    }`}
                  >
                    {isCurrent ? '→' : lineNo}
                  </span>
                  <code className="whitespace-pre-wrap break-words min-w-0 flex-1">{codeLine}</code>
                </div>
              );
            })}
          </pre>
        </div>
      </section>

      {/* Live Variable Inspector */}
      <section aria-label="Live variable inspector" className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#ECEEE9] dark:border-[#1E242D] bg-[#FAFBF9] dark:bg-[#171B22]">
          <h2 className="text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5]">Variable Inspector</h2>
          <span className="text-[11px] font-mono text-[#788089] dark:text-[#6E7785] tabular-nums">
            {varEntries.length} active
          </span>
        </div>

        <div className="p-3.5">
          {varEntries.length === 0 ? (
            <p className="text-xs text-[#788089] dark:text-[#6E7785]">No local variables in scope at this step.</p>
          ) : (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              {varEntries.map(([name, val]) => {
                const changed = changedSet.has(name);
                return (
                  <div
                    key={name}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-xs font-mono transition-colors ${
                      changed
                        ? 'bg-[#FEF4E6] dark:bg-[#2E210D] border-[#C26B08]/50 dark:border-[#F5A623]/55 text-[#16181A] dark:text-[#EDF0F5]'
                        : 'bg-[#FAFBF9] dark:bg-[#171B22] border-[#ECEEE9] dark:border-[#222833] text-[#555C63] dark:text-[#9CA4B2]'
                    }`}
                  >
                    <dt className="truncate text-[#555C63] dark:text-[#9CA4B2]">{name}</dt>
                    <dd className="font-semibold text-[#16181A] dark:text-[#EDF0F5] truncate tabular-nums">
                      {String(val)}
                      {changed && (
                        <span className="ml-1.5 text-[10px] font-normal text-[#C26B08] dark:text-[#F5A623]">
                          Δ
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
        </div>

        {/* Call Stack Frames when recursion or Debug Mode is active */}
        {(debugMode || (step.callStack && step.callStack.length > 0)) && (
          <div className="border-t border-[#ECEEE9] dark:border-[#1E242D] px-4 py-3 bg-[#FAFBF9] dark:bg-[#171B22]">
            <div className="text-[11px] font-semibold text-[#555C63] dark:text-[#9CA4B2] mb-2">
              Call Stack {step.callStack?.length ? `(${step.callStack.length} frames)` : '(main frame)'}
            </div>
            {step.callStack && step.callStack.length > 0 ? (
              <ol className="space-y-1 font-mono text-xs">
                {[...step.callStack].reverse().map((frame, i) => (
                  <li
                    key={frame.id}
                    className={`flex items-center justify-between px-2.5 py-1 rounded ${
                      frame.active
                        ? 'bg-[#EEF0FE] dark:bg-[#211C3D] text-[#3730A3] dark:text-[#C4BAFF] font-semibold'
                        : 'text-[#555C63] dark:text-[#9CA4B2]'
                    }`}
                  >
                    <span>
                      #{step.callStack!.length - i} {frame.label}({frame.args})
                    </span>
                    {frame.active && <span className="text-[10px]">active</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="font-mono text-xs text-[#555C63] dark:text-[#9CA4B2]">
                #1 {algorithm.id.replace(/-/g, '_')}(step={step.stepIndex + 1}) · line {activeLine}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
