import { MouseEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  GitCompare,
  Layers,
  Pause,
  Play,
  Target,
} from 'lucide-react';
import { ALL_ALGORITHMS, CATEGORIES } from '../engine/algorithms/registry';
import {
  LiveBacktrackingDemo,
  LiveCodeSyncDemo,
  LiveCompareRaceDemo,
  LiveGraphWavefrontDemo,
} from './LandingMicroVisuals';
import {
  ALL_MINI_SPECIMENS,
  MiniAlgoCanvas,
  MiniAlgoSpecimen,
  setMiniAlgoSpeed,
} from './MiniAlgoAnimations';
import { AppView } from './TopBar';

interface HomeViewProps {
  onLaunchStudio: (algoId?: string) => void;
  onOpenExplorer: () => void;
  onNavigate: (view: AppView) => void;
}

type SpecimenFilter = 'all' | 'sorting' | 'graphs' | 'structures' | 'dp-math';

const FILTER_TABS: { id: SpecimenFilter; label: string }[] = [
  { id: 'all', label: 'All Live (20)' },
  { id: 'sorting', label: 'Sorting & Arrays' },
  { id: 'graphs', label: 'Graphs & Geometry' },
  { id: 'structures', label: 'Trees & Structures' },
  { id: 'dp-math', label: 'DP, Strings & Math' },
];

const SPEED_OPTIONS: { value: number; label: string; ariaLabel: string }[] = [
  { value: 0, label: 'Pause', ariaLabel: 'Pause all live animations' },
  { value: 0.5, label: '0.5×', ariaLabel: 'Set animation speed to 0.5x' },
  { value: 1, label: '1×', ariaLabel: 'Set animation speed to 1x' },
  { value: 2, label: '2×', ariaLabel: 'Set animation speed to 2x' },
];

// 12 distinct live tiles framing the opening full-width mosaic hero
const HERO_TOP_ROW = ALL_MINI_SPECIMENS.slice(0, 5); // Quick Sort, Dijkstra, A*, AVL, Convex Hull
const HERO_LEFT_TILE = ALL_MINI_SPECIMENS[5]; // 0/1 Knapsack DP
const HERO_RIGHT_TILE = ALL_MINI_SPECIMENS[6]; // N-Queens
const HERO_BOTTOM_ROW = ALL_MINI_SPECIMENS.slice(7, 12); // Merge Sort, Sliding Window, Floyd Cycle, KMP, Hanoi

function handleTilePointerMove(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function HeroMosaicTile({
  specimen,
  phaseOffset,
  tall = false,
  onSelect,
}: {
  specimen: MiniAlgoSpecimen;
  phaseOffset: number;
  tall?: boolean;
  onSelect: (algoId: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(specimen.algoId)}
      onMouseMove={handleTilePointerMove}
      aria-label={`Open ${specimen.title} visualizer (${specimen.bigO})`}
      className={`group algora-tile-surface relative w-full text-left rounded-xl overflow-hidden bg-white dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] hover:border-[#1D4ED8]/75 dark:hover:border-[#5B9BFF]/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF] ${
        tall ? 'h-full min-h-[248px]' : 'h-[158px] sm:h-[172px] lg:h-[188px]'
      }`}
    >
      {/* 100% Full-Bleed Live Algorithmic Canvas */}
      <div className="absolute inset-0">
        <MiniAlgoCanvas kind={specimen.kind} phaseOffset={phaseOffset} />
      </div>

      {/* Pointer-Tracking Optical Sheen */}
      <div className="algora-tile-sheen" aria-hidden="true" />

      {/* Feather-Light Bottom Contrast Scrim + Crisp Floating Typography */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 pt-7 pb-2.5 px-3 bg-gradient-to-t from-white/95 via-white/75 to-transparent dark:from-[#0C0F14]/95 dark:via-[#0C0F14]/72 dark:to-transparent flex items-end justify-between gap-2">
        <span className="text-xs font-semibold tracking-[-0.01em] text-[#14171A] dark:text-[#EEF2F7] group-hover:text-[#1D4ED8] dark:group-hover:text-[#74AEFF] transition-colors truncate">
          {specimen.title}
        </span>
        <span className="inline-flex items-center gap-1 text-[10.5px] font-mono tabular-nums text-[#525A62] dark:text-[#9AA5B4] group-hover:text-[#1D4ED8] dark:group-hover:text-[#74AEFF] transition-colors shrink-0">
          <span>{specimen.bigO}</span>
          <ArrowUpRight className="w-3 h-3 opacity-65 group-hover:opacity-100 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </button>
  );
}

export function HomeView({ onLaunchStudio, onOpenExplorer, onNavigate }: HomeViewProps) {
  const [filter, setFilter] = useState<SpecimenFilter>('all');
  const [motionSpeed, setMotionSpeed] = useState<number>(1);

  useEffect(() => {
    setMiniAlgoSpeed(motionSpeed);
  }, [motionSpeed]);

  useEffect(() => {
    return () => {
      setMiniAlgoSpeed(1);
    };
  }, []);

  const filteredSpecimens = useMemo(() => {
    if (filter === 'all') return ALL_MINI_SPECIMENS;
    return ALL_MINI_SPECIMENS.filter((s) => s.domain === filter);
  }, [filter]);

  const domainCards = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const algos = ALL_ALGORITHMS.filter((a) => a.category === cat.id);
      return {
        ...cat,
        count: algos.length,
        flagshipId: algos[0]?.id ?? 'quick-sort',
        sampleNames: algos.slice(0, 3).map((a) => a.name).join(' · '),
      };
    });
  }, []);

  return (
    <main className="flex-1 flex flex-col">
      {/* =====================================================================
          BAND 1: FULL-WIDTH LIVING ALGORITHMIC MOSAIC HERO
          12 full-bleed optical live algorithms framing the architectural centerpiece
         ===================================================================== */}
      <section
        aria-label="Algora living algorithmic mosaic"
        className="w-full lg:min-h-[calc(100vh-4rem)] flex items-center border-b border-[#D9DDD5] dark:border-[#222833] bg-[#F4F5F2] dark:bg-[#090B0E]"
      >
        <div className="max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-6 space-y-3.5">
          {/* Top Row: 5 Small Live Animations Across the Full Width */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {HERO_TOP_ROW.map((spec, idx) => (
              <div
                key={spec.kind}
                className={idx === 4 ? 'col-span-2 sm:col-span-1' : ''}
              >
                <HeroMosaicTile
                  specimen={spec}
                  phaseOffset={idx * 0.7}
                  onSelect={onLaunchStudio}
                />
              </div>
            ))}
          </div>

          {/* Center Row: Left Live Tile + Architectural Center Manifesto + Right Live Tile */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3.5 items-stretch">
            {/* Left Live Flank */}
            <div className="hidden lg:block lg:col-span-1">
              <HeroMosaicTile
                specimen={HERO_LEFT_TILE}
                phaseOffset={1.3}
                tall
                onSelect={onLaunchStudio}
              />
            </div>

            {/* Center Focal Manifesto Block */}
            <div className="lg:col-span-3 relative rounded-2xl overflow-hidden algora-centerpiece-bg border border-[#D4D9D0] dark:border-[#262E3C] px-6 py-7 sm:px-10 sm:py-8 flex flex-col items-center justify-center text-center gap-4 algora-reveal">
              {/* Hairline top optical accent glint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#1D4ED8]/45 dark:via-[#6BA6FF]/55 to-transparent"
              />

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono text-[#525A62] dark:text-[#9BA5B4]">
                <span className="tabular-nums">{ALL_ALGORITHMS.length} Executable Algorithms</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{CATEGORIES.length} Domains</span>
                <span aria-hidden="true">·</span>
                <span>2D SVG &amp; 3D WebGL</span>
              </div>

              <h1 className="font-display text-[clamp(2.2rem,3.65vw,3.4rem)] font-bold tracking-[-0.025em] leading-[1.05] text-[#14171A] dark:text-[#F0F3F8] max-w-2xl">
                Every algorithm,{' '}
                <span className="algora-ink-accent">alive in motion.</span>
              </h1>

              <p className="text-sm sm:text-[15px] text-[#4E565E] dark:text-[#A3ADBC] leading-relaxed max-w-xl text-pretty">
                Click any live tile around this page to trace Python, C++, Java, Rust, or
                JavaScript—with live variable deltas and an interactive 3D stage.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onLaunchStudio('quick-sort')}
                  className="algora-cta-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#1D4ED8] dark:bg-[#5B9BFF] text-white dark:text-[#070A10] hover:bg-[#1E40AF] dark:hover:bg-[#7BB0FF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF]"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Enter Interactive Studio
                </button>

                <button
                  type="button"
                  onClick={onOpenExplorer}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-white/85 dark:bg-[#171C24] border border-[#D4D9D0] dark:border-[#2C3545] text-[#14171A] dark:text-[#EDF0F5] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] hover:text-[#1D4ED8] dark:hover:text-[#74AEFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-[#6BA6FF]" />
                  Browse All {ALL_ALGORITHMS.length}
                </button>
              </div>
            </div>

            {/* Right Live Flank */}
            <div className="hidden lg:block lg:col-span-1">
              <HeroMosaicTile
                specimen={HERO_RIGHT_TILE}
                phaseOffset={2.1}
                tall
                onSelect={onLaunchStudio}
              />
            </div>

            {/* Compact side-by-side flank tiles on smaller screens */}
            <div className="grid grid-cols-2 gap-3.5 lg:hidden">
              <HeroMosaicTile
                specimen={HERO_LEFT_TILE}
                phaseOffset={1.3}
                onSelect={onLaunchStudio}
              />
              <HeroMosaicTile
                specimen={HERO_RIGHT_TILE}
                phaseOffset={2.1}
                onSelect={onLaunchStudio}
              />
            </div>
          </div>

          {/* Bottom Row: 5 More Small Live Animations Across the Full Width */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {HERO_BOTTOM_ROW.map((spec, idx) => (
              <div
                key={spec.kind}
                className={idx === 4 ? 'col-span-2 sm:col-span-1' : ''}
              >
                <HeroMosaicTile
                  specimen={spec}
                  phaseOffset={idx * 0.9 + 0.4}
                  onSelect={onLaunchStudio}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2: FULL-WIDTH SPECIMEN WALL — 20 SMALL LIVE ANIMATIONS
          Filterable gallery with live global speed control
         ===================================================================== */}
      <section className="max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-7">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-[#D9DDD5] dark:border-[#242B36]">
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-[#525A62] dark:text-[#9AA5B4]">
              Live Specimen Wall · Click any animation to inspect
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#14171A] dark:text-[#EEF2F7]">
              Twenty algorithms running side by side.
            </h2>
          </div>

          <div className="flex flex-wrap items-center xl:justify-end gap-2.5">
            {/* Live Motion Speed Segmented Control */}
            <div
              role="group"
              aria-label="Global animation speed"
              className="inline-flex items-center gap-0.5 p-1 bg-[#EAECE7] dark:bg-[#151921] rounded-xl border border-[#D7DCD3] dark:border-[#252C38] shrink-0"
            >
              {SPEED_OPTIONS.map((opt) => {
                const active = motionSpeed === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-label={opt.ariaLabel}
                    aria-pressed={active}
                    onClick={() => setMotionSpeed(opt.value)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono font-semibold tabular-nums rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#252D3B] text-[#1D4ED8] dark:text-[#74AEFF] shadow-xs'
                        : 'text-[#525A62] dark:text-[#96A0B0] hover:text-[#14171A] dark:hover:text-[#EEF2F7]'
                    }`}
                  >
                    {opt.value === 0 ? <Pause className="w-3 h-3" /> : null}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Domain Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter live algorithm specimens"
              className="flex items-center gap-1 p-1 bg-[#EAECE7] dark:bg-[#151921] rounded-xl border border-[#D7DCD3] dark:border-[#252C38] overflow-x-auto shrink-0"
            >
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#252D3B] text-[#14171A] dark:text-[#EEF2F7] shadow-xs'
                        : 'text-[#525A62] dark:text-[#96A0B0] hover:text-[#14171A] dark:hover:text-[#EEF2F7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {filteredSpecimens.map((spec, idx) => (
            <button
              key={spec.kind}
              type="button"
              onClick={() => onLaunchStudio(spec.algoId)}
              onMouseMove={handleTilePointerMove}
              className="group algora-tile-surface relative text-left rounded-xl overflow-hidden bg-white dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] hover:border-[#1D4ED8]/75 dark:hover:border-[#5B9BFF]/80 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF]"
            >
              <div className="algora-tile-sheen" aria-hidden="true" />
              <div className="relative h-[132px] w-full overflow-hidden">
                <MiniAlgoCanvas kind={spec.kind} phaseOffset={idx * 0.55 + 1.1} />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-white dark:from-[#11151C] to-transparent"
                />
              </div>
              <div className="px-3.5 pt-1 pb-3.5 space-y-1 flex-1 flex flex-col justify-between relative z-10">
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono tabular-nums text-[#6B737C] dark:text-[#7E8898]">
                    <span>{spec.domainLabel}</span>
                    <span>{spec.bigO}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#14171A] dark:text-[#EEF2F7] group-hover:text-[#1D4ED8] dark:group-hover:text-[#74AEFF] transition-colors truncate">
                      {spec.title}
                    </h3>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8D959E] dark:text-[#6E7785] group-hover:text-[#1D4ED8] dark:group-hover:text-[#74AEFF] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
                <p className="text-xs text-[#525A62] dark:text-[#9AA5B4] line-clamp-1 pt-0.5">
                  {spec.blurb}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* =====================================================================
          BAND 3: HOW ALGORA TEACHES — LIVE CODE, WAVEFRONTS, RACES & CHALLENGE
         ===================================================================== */}
      <section className="border-t border-[#D9DDD5] dark:border-[#222833] bg-white dark:bg-[#0D1016]">
        <div className="max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-mono text-[#525A62] dark:text-[#9AA5B4]">
                Inside the Interactive Workbench
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#14171A] dark:text-[#EEF2F7]">
                Every movement stays locked to live code and math.
              </h2>
            </div>
            <p className="text-sm text-[#525A62] dark:text-[#9AA5B4] max-w-md leading-relaxed">
              Scrub any timeline frame-by-frame, flip into 3D orbit space, race two algorithms on
              the exact same input, or test yourself in Challenge Mode.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <article className="lg:col-span-7 bg-[#FAFBF9] dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#6B737C] dark:text-[#7E8898]">
                    01. Synchronized 5-Language Execution
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#14171A] dark:text-[#EEF2F7]">
                    Watch code lines and variable deltas tick with every swap
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchStudio('quick-sort')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#74AEFF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Studio
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <LiveCodeSyncDemo />
            </article>

            <article className="lg:col-span-5 bg-[#FAFBF9] dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#6B737C] dark:text-[#7E8898]">
                    02. Spatial Graphs &amp; 3D Stage
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#14171A] dark:text-[#EEF2F7]">
                    Trace weighted relaxations in 2D or 3D space
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchStudio('dijkstra')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#74AEFF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Try Dijkstra
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <LiveGraphWavefrontDemo />
            </article>

            <article className="lg:col-span-5 bg-[#FAFBF9] dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#6B737C] dark:text-[#7E8898]">
                    03. Head-to-Head Compare Mode
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#14171A] dark:text-[#EEF2F7]">
                    Race O(n log n) directly against O(n²)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('compare')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#74AEFF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  Compare
                </button>
              </div>
              <LiveCompareRaceDemo />
            </article>

            <article className="lg:col-span-7 bg-[#FAFBF9] dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#6B737C] dark:text-[#7E8898]">
                    04. Predict-the-Next-Step Challenge
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#14171A] dark:text-[#EEF2F7]">
                    Build real intuition by predicting swaps, paths, and backtracks
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('challenge')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#74AEFF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  Challenge
                </button>
              </div>
              <LiveBacktrackingDemo />
            </article>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 4: COMPLETE 19-DOMAIN ATLAS DIRECTORY + QUIET FOOTER
         ===================================================================== */}
      <section className="max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[#525A62] dark:text-[#9AA5B4]">
              Complete Curriculum
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#14171A] dark:text-[#EEF2F7]">
              All {CATEGORIES.length} computer science domains · {ALL_ALGORITHMS.length} visualizers
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#242B36] text-[#14171A] dark:text-[#EEF2F7] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF] hover:text-[#1D4ED8] dark:hover:text-[#74AEFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            Open Full Catalog
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {domainCards.map((domain) => (
            <button
              key={domain.id}
              type="button"
              onClick={() => onLaunchStudio(domain.flagshipId)}
              onMouseMove={handleTilePointerMove}
              className="group algora-tile-surface relative overflow-hidden text-left p-3.5 rounded-xl bg-white dark:bg-[#11151C] border border-[#D7DCD3] dark:border-[#232A36] hover:border-[#1D4ED8]/75 dark:hover:border-[#5B9BFF]/80 flex flex-col justify-between gap-2 cursor-pointer"
            >
              <div className="algora-tile-sheen" aria-hidden="true" />
              <div className="space-y-0.5 relative z-10">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#6B737C] dark:text-[#7E8898]">
                  <span>{domain.number}</span>
                  <span className="tabular-nums">{domain.count} algos</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#14171A] dark:text-[#EEF2F7] group-hover:text-[#1D4ED8] dark:group-hover:text-[#74AEFF] transition-colors truncate">
                    {domain.name}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8D959E] dark:text-[#6E7785] group-hover:text-[#1D4ED8] dark:group-hover:text-[#74AEFF] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
              <p className="relative z-10 text-[11px] text-[#525A62] dark:text-[#9AA5B4] line-clamp-1">
                {domain.sampleNames}
              </p>
            </button>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#D9DDD5] dark:border-[#222833] bg-white/80 dark:bg-[#0B0E13]">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#525A62] dark:text-[#9AA5B4]">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-sm text-[#14171A] dark:text-[#EEF2F7]">
              Algora
            </span>
            <span aria-hidden="true">·</span>
            <span>Interactive Algorithm Visualization Engine</span>
          </div>
          <nav aria-label="Footer navigation" className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onLaunchStudio('quick-sort')}
              className="hover:text-[#14171A] dark:hover:text-[#EEF2F7] transition-colors cursor-pointer"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="hover:text-[#14171A] dark:hover:text-[#EEF2F7] transition-colors cursor-pointer"
            >
              Compare
            </button>
            <button
              type="button"
              onClick={() => onNavigate('challenge')}
              className="hover:text-[#14171A] dark:hover:text-[#EEF2F7] transition-colors cursor-pointer"
            >
              Challenge
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="hover:text-[#14171A] dark:hover:text-[#EEF2F7] transition-colors cursor-pointer"
            >
              Catalog
            </button>
          </nav>
        </div>
      </footer>
    </main>
  );
}
