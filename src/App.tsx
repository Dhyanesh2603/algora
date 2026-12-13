import { useEffect, useMemo, useRef, useState } from 'react';
import { Grid, Layers } from 'lucide-react';
import { CatalogView } from './components/CatalogView';
import { ChallengeView } from './components/ChallengeView';
import { CodeInspector } from './components/CodeInspector';
import { CompareView } from './components/CompareView';
import { ComplexityChart } from './components/ComplexityChart';
import { ExportModal } from './components/ExportModal';
import { HomeView } from './components/HomeView';
import { InputControlsBar, InputMode, supportsArrayPresetControls } from './components/InputControlsBar';
import { PlaybackDock } from './components/PlaybackDock';
import { StageViewport } from './components/StageViewport';
import { AppView, TopBar } from './components/TopBar';
import {
  getAlgorithmById,
  getCategoryMeta,
} from './engine/algorithms/registry';
import { generateArrayPreset, generateRandomInputForAlgorithm } from './engine/inputs';
import { AlgorithmRuntimeInput, InputPreset, Language } from './engine/types';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [algorithmId, setAlgorithmId] = useState<string>('quick-sort');
  const [language, setLanguage] = useState<Language>('python');
  const [inputMode, setInputMode] = useState<InputMode>('default');
  const [arraySize, setArraySize] = useState<number>(14);
  const [seed, setSeed] = useState<number>(42);
  const [customInput, setCustomInput] = useState<{ input: AlgorithmRuntimeInput; display: string } | null>(null);
  const [randomizedInput, setRandomizedInput] = useState<{ input: AlgorithmRuntimeInput; display: string } | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [debugMode, setDebugMode] = useState<boolean>(false);
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const [exportCapturing, setExportCapturing] = useState<boolean>(false);
  const [algoMenuOpen, setAlgoMenuOpen] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvas3DRef = useRef<HTMLCanvasElement | null>(null);

  const algorithm = useMemo(() => getAlgorithmById(algorithmId), [algorithmId]);
  const categoryMeta = useMemo(() => getCategoryMeta(algorithm.category), [algorithm.category]);

  const { runtimeInput, activeDisplay } = useMemo((): {
    runtimeInput: AlgorithmRuntimeInput;
    activeDisplay: string;
  } => {
    if (inputMode === 'custom' && customInput) {
      return { runtimeInput: customInput.input, activeDisplay: customInput.display };
    }
    if (inputMode === 'randomized' && randomizedInput) {
      return { runtimeInput: randomizedInput.input, activeDisplay: randomizedInput.display };
    }
    if (inputMode === 'default') {
      return { runtimeInput: {}, activeDisplay: algorithm.inputConfig.defaultDisplay };
    }

    // Preset mode ('random' | 'sorted' | 'reverse' | 'nearlySorted' | 'duplicates')
    const presetKind = inputMode as InputPreset;
    const clampedSize = Math.min(algorithm.inputConfig.maxLen ?? 32, Math.max(algorithm.inputConfig.minLen ?? 4, arraySize));

    if (supportsArrayPresetControls(algorithm)) {
      if (algorithm.id === 'dutch-flag') {
        const arr = generateArrayPreset(presetKind, clampedSize, seed).map((v) => v % 3);
        return { runtimeInput: { array: arr }, activeDisplay: arr.join(', ') };
      }
      if (algorithm.id === 'kadane' || algorithm.id === 'dc-max-subarray') {
        const arr = generateArrayPreset(presetKind, clampedSize, seed).map((v, i) =>
          i % 3 === 0 ? -Math.floor(v / 3) : Math.floor(v / 2)
        );
        return { runtimeInput: { array: arr }, activeDisplay: arr.join(', ') };
      }
      if (algorithm.inputConfig.type === 'arrayWithTarget') {
        const raw = generateArrayPreset(presetKind, clampedSize, seed);
        const arr = algorithm.id === 'linear-search' ? raw : [...raw].sort((a, b) => a - b);
        const target =
          algorithm.id === 'two-pointer'
            ? arr[Math.min(2, arr.length - 2)] + arr[Math.max(arr.length - 3, 1)]
            : arr[Math.min(Math.floor(arr.length * 0.68), arr.length - 1)];
        return {
          runtimeInput: { array: arr, target },
          activeDisplay: `${arr.join(', ')} | ${target}`,
        };
      }
      const arr = generateArrayPreset(presetKind, clampedSize, seed);
      return { runtimeInput: { array: arr }, activeDisplay: arr.join(', ') };
    }

    return { runtimeInput: {}, activeDisplay: algorithm.inputConfig.defaultDisplay };
  }, [algorithm, inputMode, arraySize, seed, customInput, randomizedInput]);

  const steps = useMemo(() => algorithm.run(runtimeInput), [algorithm, runtimeInput]);
  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];

  // Reset playback cleanly whenever algorithm or input changes
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithmId, runtimeInput]);

  // Ensure navigating from a scrolled landing page lands cleanly at the top of Studio/Catalog/etc.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeView, algorithmId]);

  // Smooth playback interval respecting speed and Debug Mode
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const effectiveSpeed = debugMode ? Math.min(speed, 0.45) : speed;
    const delayMs = Math.max(150, Math.round(780 / effectiveSpeed));
    const id = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [isPlaying, stepIndex, steps.length, speed, debugMode]);

  // Keyboard shortcuts in Studio view (Space play/pause, Left/Right step)
  useEffect(() => {
    if (activeView !== 'studio' || exportOpen || algoMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && stepIndex >= steps.length - 1) setStepIndex(0);
          return !p;
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((s) => Math.min(steps.length - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeView, exportOpen, algoMenuOpen, stepIndex, steps.length]);

  const handleSelectAlgorithm = (id: string) => {
    setIsPlaying(false);
    setStepIndex(0);
    setAlgorithmId(id);
    setInputMode('default');
    setCustomInput(null);
    setRandomizedInput(null);
    setActiveView('studio');
  };

  const quickAlgorithms = [
    { id: 'quick-sort', label: 'Quick Sort' },
    { id: 'dijkstra', label: 'Dijkstra' },
    { id: 'knapsack-01', label: '0/1 Knapsack' },
    { id: 'avl-rotation', label: 'AVL Rotations' },
    { id: 'n-queens', label: 'N-Queens' },
    { id: 'kmp-search', label: 'KMP String' },
    { id: 'convex-hull', label: 'Convex Hull' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6F3] dark:bg-[#0B0D10] text-[#16181A] dark:text-[#EDF0F5] flex flex-col">
      <TopBar
        activeView={activeView}
        currentAlgorithm={algorithm}
        menuOpen={algoMenuOpen}
        onMenuOpenChange={setAlgoMenuOpen}
        onNavigate={setActiveView}
        onSelectAlgorithm={handleSelectAlgorithm}
        onOpenExport={() => setExportOpen(true)}
      />

      {activeView === 'home' && (
        <HomeView
          onLaunchStudio={(id) => {
            if (id) {
              handleSelectAlgorithm(id);
            } else {
              setActiveView('studio');
            }
          }}
          onOpenExplorer={() => setAlgoMenuOpen(true)}
          onNavigate={setActiveView}
        />
      )}

      {activeView === 'catalog' && (
        <CatalogView
          currentAlgorithmId={algorithmId}
          onSelectAlgorithm={handleSelectAlgorithm}
        />
      )}

      {activeView === 'compare' && <CompareView />}

      {activeView === 'challenge' && <ChallengeView initialAlgorithmId={algorithmId} />}

      {activeView === 'studio' && (
        <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
          {/* Asymmetric Editorial Studio Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pb-5 border-b border-[#D9DDD5] dark:border-[#262C36]">
            <div className="lg:col-span-7 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#555C63] dark:text-[#9CA4B2]">
                <span>{categoryMeta.number}. {categoryMeta.name}</span>
                <span aria-hidden="true">·</span>
                <span>{algorithm.complexity.average} avg</span>
                <span aria-hidden="true">·</span>
                <span>{algorithm.complexity.space} space</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#16181A] dark:text-[#EDF0F5]">
                {algorithm.name}
              </h1>
              <p className="text-sm text-[#555C63] dark:text-[#9CA4B2] max-w-2xl leading-relaxed">
                {algorithm.intuition}
              </p>
            </div>

            {/* Instant Algorithm Explorer + Full Atlas Jump */}
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5">
              <button
                type="button"
                onClick={() => setAlgoMenuOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] hover:text-[#1D4ED8] dark:hover:text-[#5B9BFF] rounded-xl text-[#16181A] dark:text-[#EDF0F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#5B9BFF]" />
                Browse 57 Algorithms
              </button>

              <button
                type="button"
                onClick={() => setActiveView('catalog')}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5] bg-[#ECEEE9] dark:bg-[#1C2129] hover:bg-[#DFE2DC] dark:hover:bg-[#242B35] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Grid className="w-3.5 h-3.5" />
                All 19 Domains
              </button>
            </div>
          </div>

          {/* Quiet Domain Jump Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] font-mono text-[#788089] dark:text-[#6E7785] shrink-0 mr-1">Featured:</span>
            {quickAlgorithms.map((item) => {
              const active = algorithmId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectAlgorithm(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#16181A] dark:bg-[#EDF0F5] text-white dark:text-[#0B0D10]'
                      : 'bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:border-[#16181A] dark:hover:border-[#4B5565]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Asymmetric 65% / 35% Primary Workbench Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Dominant Stage Column (8 of 12 cols = 66.7%) */}
            <div className="lg:col-span-8 space-y-4">
              <InputControlsBar
                algorithm={algorithm}
                activeMode={inputMode}
                activeDisplay={activeDisplay}
                arraySize={arraySize}
                onSelectPreset={(p) => {
                  setIsPlaying(false);
                  setStepIndex(0);
                  setInputMode(p);
                  setCustomInput(null);
                  setRandomizedInput(null);
                }}
                onChangeSize={(sz) => {
                  setIsPlaying(false);
                  setStepIndex(0);
                  setArraySize(sz);
                  if (inputMode === 'default' || inputMode === 'custom' || inputMode === 'randomized') {
                    setInputMode('random');
                  }
                  setCustomInput(null);
                  setRandomizedInput(null);
                }}
                onRandomize={() => {
                  const nextSeed = seed + 17;
                  setIsPlaying(false);
                  setStepIndex(0);
                  setSeed(nextSeed);
                  setCustomInput(null);
                  const clampedSize = Math.min(
                    algorithm.inputConfig.maxLen ?? 32,
                    Math.max(algorithm.inputConfig.minLen ?? 4, arraySize)
                  );
                  const gen = generateRandomInputForAlgorithm(algorithm, clampedSize, nextSeed);
                  setRandomizedInput(gen);
                  setInputMode('randomized');
                }}
                onApplyCustom={(inp, display) => {
                  setIsPlaying(false);
                  setStepIndex(0);
                  setCustomInput({ input: inp, display });
                  setRandomizedInput(null);
                  setInputMode('custom');
                }}
              />

              {/* Focal Anchor: Interactive Visualization Stage */}
              <StageViewport
                step={currentStep}
                svgRef={svgRef}
                canvas3DRef={canvas3DRef}
                speed={debugMode ? Math.min(speed, 0.45) : speed}
                resetKey={algorithmId}
                instantMotion={exportCapturing}
              />

              {/* Docked Playback & Timeline Scrubber */}
              <PlaybackDock
                steps={steps}
                stepIndex={stepIndex}
                isPlaying={isPlaying}
                speed={speed}
                debugMode={debugMode}
                onTogglePlay={() => {
                  if (!isPlaying && stepIndex >= steps.length - 1) setStepIndex(0);
                  setIsPlaying((p) => !p);
                }}
                onStepBack={() => {
                  setIsPlaying(false);
                  setStepIndex((s) => Math.max(0, s - 1));
                }}
                onStepForward={() => {
                  setIsPlaying(false);
                  setStepIndex((s) => Math.min(steps.length - 1, s + 1));
                }}
                onRestart={() => {
                  setIsPlaying(false);
                  setStepIndex(0);
                }}
                onScrub={(idx) => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
                onSpeedChange={setSpeed}
                onToggleDebug={() => setDebugMode((d) => !d)}
              />

              {/* Asymmetric Lower Deck under Stage (7/12 Explanation · 5/12 Complexity Curve) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                <section
                  aria-label="Step-by-step explanation"
                  className="md:col-span-7 bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <h2 className="font-semibold text-[#16181A] dark:text-[#EDF0F5]">Step Explanation</h2>
                      <span className="font-mono text-[#788089] dark:text-[#6E7785] tabular-nums">
                        Line {currentStep.line} · Step {currentStep.stepIndex + 1}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <div className="text-[11px] font-mono text-[#1D4ED8] dark:text-[#5B9BFF] font-semibold">What changed</div>
                        <p className="text-sm font-medium text-[#16181A] dark:text-[#EDF0F5] mt-0.5 leading-snug">
                          {currentStep.what}
                        </p>
                      </div>
                      <div>
                        <div className="text-[11px] font-mono text-[#555C63] dark:text-[#9CA4B2] font-semibold">Why it happens</div>
                        <p className="text-xs text-[#555C63] dark:text-[#9CA4B2] mt-0.5 leading-relaxed">
                          {currentStep.why}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#ECEEE9] dark:border-[#1E242D]">
                        <div className="text-[11px] font-mono text-[#0D7A68] dark:text-[#2DD4B8] font-semibold">Up next</div>
                        <p className="text-xs text-[#16181A] dark:text-[#EDF0F5] mt-0.5 leading-relaxed">
                          {currentStep.next}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#788089] dark:text-[#6E7785] pt-2 border-t border-[#ECEEE9] dark:border-[#1E242D]">
                    {algorithm.complexity.note}
                  </p>
                </section>

                <div className="md:col-span-5 flex flex-col">
                  <ComplexityChart
                    complexity={algorithm.complexity}
                    step={currentStep}
                    totalSteps={steps.length}
                  />
                </div>
              </div>
            </div>

            {/* Right Inspector Column (4 of 12 cols = 33.3%, slightly offset on desktop) */}
            <aside className="lg:col-span-4 lg:mt-10 space-y-4">
              <CodeInspector
                algorithm={algorithm}
                step={currentStep}
                language={language}
                debugMode={debugMode}
                onLanguageChange={setLanguage}
              />
            </aside>
          </div>
        </main>
      )}

      <ExportModal
        open={exportOpen}
        algorithm={algorithm}
        steps={steps}
        currentStepIndex={stepIndex}
        svgRef={svgRef}
        canvas3DRef={canvas3DRef}
        onJumpStep={(idx) => {
          setIsPlaying(false);
          setStepIndex(idx);
        }}
        onCapturingChange={setExportCapturing}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
