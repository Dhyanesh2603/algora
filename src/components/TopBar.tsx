import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  Download,
  GitCompare,
  Layers,
  Moon,
  Play,
  Search,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { ALL_ALGORITHMS, CATEGORIES } from '../engine/algorithms/registry';
import { AlgorithmDefinition, CategoryId } from '../engine/types';
import { useTheme } from '../theme';

export type AppView = 'home' | 'studio' | 'catalog' | 'compare' | 'challenge';

interface TopBarProps {
  activeView: AppView;
  currentAlgorithm: AlgorithmDefinition;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onNavigate: (view: AppView) => void;
  onSelectAlgorithm: (id: string) => void;
  onOpenExport: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof Play }[] = [
  { id: 'studio', label: 'Studio', icon: Play },
  { id: 'compare', label: 'Compare', icon: GitCompare },
  { id: 'challenge', label: 'Challenge', icon: Target },
  { id: 'catalog', label: 'Catalog', icon: Compass },
];

export function TopBar({
  activeView,
  currentAlgorithm,
  menuOpen,
  onMenuOpenChange,
  onNavigate,
  onSelectAlgorithm,
  onOpenExport,
}: TopBarProps) {
  const { isDark, toggleTheme } = useTheme();
  const [hoveredCategory, setHoveredCategory] = useState<CategoryId>(currentAlgorithm.category);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Keep highlighted domain aligned with active algorithm whenever menu opens
  useEffect(() => {
    if (menuOpen) {
      setHoveredCategory(currentAlgorithm.category);
      setQuery('');
      window.setTimeout(() => searchRef.current?.focus(), 20);
    }
  }, [menuOpen, currentAlgorithm.category]);

  // Global Cmd/Ctrl+K shortcut & Escape / outside click dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onMenuOpenChange(!menuOpen);
      } else if (e.key === 'Escape' && menuOpen) {
        e.preventDefault();
        onMenuOpenChange(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (menuOpen && containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onMenuOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [menuOpen, onMenuOpenChange]);

  const countsByCat = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of ALL_ALGORITHMS) {
      map[a.category] = (map[a.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const visibleAlgorithms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return ALL_ALGORITHMS.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.shortDesc.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.complexity.average.toLowerCase().includes(q)
      );
    }
    return ALL_ALGORITHMS.filter((a) => a.category === hoveredCategory);
  }, [query, hoveredCategory]);

  const activeCategoryMeta = useMemo(
    () => CATEGORIES.find((c) => c.id === hoveredCategory) ?? CATEGORIES[0],
    [hoveredCategory]
  );

  const handlePickAlgorithm = (id: string) => {
    onSelectAlgorithm(id);
    onMenuOpenChange(false);
  };

  return (
    <div ref={containerRef} className="sticky top-0 z-40">
      <header className="bg-white/95 dark:bg-[#12151A]/95 backdrop-blur-md border-b border-[#D9DDD5] dark:border-[#262C36] transition-colors">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5">
          {/* Zone 1: Architectural Brand Emblem + Instant Algorithm Explorer Trigger */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onMenuOpenChange(false);
                onNavigate('home');
              }}
              className="inline-flex items-center gap-2.5 shrink-0 group focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF] focus-visible:outline-offset-4 rounded-lg"
            >
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-lg bg-[#16181A] dark:bg-[#EDF0F5] group-hover:bg-[#1D4ED8] dark:group-hover:bg-[#5B9BFF] transition-colors inline-flex items-end justify-center gap-[3px] p-1.5"
              >
                <span className="w-[3px] h-2 bg-white/60 dark:bg-[#0B0D10]/55 rounded-xs" />
                <span className="w-[3px] h-4 bg-white dark:bg-[#0B0D10] rounded-xs" />
                <span className="w-[3px] h-3 bg-white/80 dark:bg-[#0B0D10]/80 rounded-xs" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[#16181A] dark:text-[#EDF0F5] whitespace-nowrap">
                Algora
              </span>
            </a>

            <span aria-hidden="true" className="hidden sm:inline-block h-5 w-px bg-[#D9DDD5] dark:bg-[#262C36]" />

            {/* Centerpiece Algorithm Mega-Menu Button */}
            <button
              type="button"
              onClick={() => onMenuOpenChange(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="algora-algorithm-explorer"
              className={`inline-flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer min-w-0 max-w-[200px] sm:max-w-[290px] ${
                menuOpen
                  ? 'bg-[#EBF1FE] dark:bg-[#132440] border-[#1D4ED8] dark:border-[#5B9BFF] text-[#1D4ED8] dark:text-[#93C0FF]'
                  : 'bg-[#F5F6F3] dark:bg-[#171B22] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] border-[#D9DDD5] dark:border-[#262C36] hover:border-[#16181A]/40 dark:hover:border-[#3D4758] text-[#16181A] dark:text-[#EDF0F5]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8] dark:text-[#5B9BFF]" />
              <span className="text-xs font-semibold truncate">
                {activeView === 'home' ? (
                  'Algorithms'
                ) : (
                  <>
                    <span className="hidden md:inline text-[#555C63] dark:text-[#9CA4B2] font-medium mr-1">Algorithms:</span>
                    {currentAlgorithm.name}
                  </>
                )}
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium bg-white dark:bg-[#0E1116] text-[#555C63] dark:text-[#9CA4B2] border border-[#D9DDD5] dark:border-[#262C36] rounded shrink-0">
                ⌘K
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 text-[#555C63] dark:text-[#9CA4B2] transition-transform duration-200 ${
                  menuOpen ? 'rotate-180 text-[#1D4ED8] dark:text-[#5B9BFF]' : ''
                }`}
              />
            </button>
          </div>

          {/* Zone 2: Recessed Segmented Mode Switcher */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center p-1 bg-[#ECEEE9] dark:bg-[#171B22] rounded-xl border border-[#D9DDD5]/80 dark:border-[#262C36] shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onMenuOpenChange(false);
                    onNavigate(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#232A35] text-[#16181A] dark:text-[#EDF0F5] shadow-xs'
                      : 'text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      active ? 'text-[#1D4ED8] dark:text-[#5B9BFF]' : 'text-[#788089] dark:text-[#6E7785]'
                    }`}
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switcher + Export CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#D9DDD5] dark:border-[#262C36] bg-[#F5F6F3] dark:bg-[#171B22] text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF]"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F5A623]" /> : <Moon className="w-4 h-4" />}
            </button>

            {activeView === 'home' ? (
              <button
                type="button"
                onClick={() => {
                  onMenuOpenChange(false);
                  onNavigate('studio');
                }}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white dark:text-[#0B0D10] bg-[#16181A] dark:bg-[#EDF0F5] hover:bg-[#1D4ED8] dark:hover:bg-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF] focus-visible:outline-offset-2"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Open Studio</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onMenuOpenChange(false);
                  onOpenExport();
                }}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white dark:text-[#0B0D10] bg-[#16181A] dark:bg-[#EDF0F5] hover:bg-[#1D4ED8] dark:hover:bg-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF] focus-visible:outline-offset-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Mode Switcher Row */}
        <div className="md:hidden border-t border-[#ECEEE9] dark:border-[#1E242D] px-4 py-2 bg-[#FAFBF9] dark:bg-[#0F1217]">
          <nav aria-label="Mobile navigation" className="grid grid-cols-4 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onMenuOpenChange(false);
                    onNavigate(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#16181A] dark:bg-[#EDF0F5] text-white dark:text-[#0B0D10]'
                      : 'text-[#555C63] dark:text-[#9CA4B2] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Instant 19-Domain Algorithm Explorer Mega-Menu */}
      {menuOpen && (
        <div
          id="algora-algorithm-explorer"
          role="dialog"
          aria-label="Algorithm Explorer"
          className="absolute inset-x-0 top-full bg-white dark:bg-[#12151A] border-b border-[#D9DDD5] dark:border-[#262C36] shadow-2xl cadence-menu-reveal"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
            {/* Search & Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ECEEE9] dark:border-[#1E242D]">
              <div className="relative flex-1 max-w-xl">
                <Search className="w-4 h-4 text-[#788089] dark:text-[#6E7785] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 57 algorithms (Dijkstra, AVL, Knapsack, KMP...)"
                  aria-label="Search all algorithms"
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#F5F6F3] dark:bg-[#0E1116] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl text-[#16181A] dark:text-[#EDF0F5] placeholder:text-[#788089] dark:placeholder:text-[#6E7785] focus:outline-none focus:bg-white dark:focus:bg-[#151921] focus:border-[#1D4ED8] dark:focus:border-[#5B9BFF]"
                />
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-[#555C63] dark:text-[#9CA4B2]">
                <span className="font-mono tabular-nums">
                  19 Domains · {ALL_ALGORITHMS.length} Interactive Visualizers
                </span>
                <button
                  type="button"
                  onClick={() => onMenuOpenChange(false)}
                  aria-label="Close algorithm explorer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D9DDD5] dark:border-[#262C36] text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] hover:bg-[#ECEEE9] dark:hover:bg-[#1C2129] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Esc</span>
                </button>
              </div>
            </div>

            {/* 2-Column Domain Browser + Instant Algorithm Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-h-[62vh] overflow-hidden">
              {/* Left Rail: All 19 Categories */}
              <div
                role="tablist"
                aria-label="Algorithm categories"
                className="lg:col-span-4 xl:col-span-3 overflow-y-auto pr-1 max-h-[210px] lg:max-h-[54vh] space-y-0.5 border-b lg:border-b-0 lg:border-r border-[#ECEEE9] dark:border-[#1E242D] pb-3 lg:pb-0 lg:pr-4"
              >
                {CATEGORIES.map((cat) => {
                  const selected = !query.trim() && hoveredCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onMouseEnter={() => {
                        if (!query.trim()) setHoveredCategory(cat.id);
                      }}
                      onClick={() => {
                        setQuery('');
                        setHoveredCategory(cat.id);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg transition-colors text-left cursor-pointer ${
                        selected
                          ? 'bg-[#16181A] dark:bg-[#EDF0F5] text-white dark:text-[#0B0D10] font-semibold'
                          : 'text-[#555C63] dark:text-[#9CA4B2] hover:bg-[#F5F6F3] dark:hover:bg-[#1A2029] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                      }`}
                    >
                      <span className="truncate">
                        <span
                          className={`font-mono mr-2 ${
                            selected ? 'text-white/65 dark:text-[#0B0D10]/60' : 'text-[#9AA1A8] dark:text-[#6E7785]'
                          }`}
                        >
                          {cat.number}.
                        </span>
                        {cat.name}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums shrink-0 ${
                          selected ? 'text-white/80 dark:text-[#0B0D10]/75' : 'text-[#9AA1A8] dark:text-[#6E7785]'
                        }`}
                      >
                        {countsByCat[cat.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Pane: Instant Click-to-Launch Algorithms */}
              <div className="lg:col-span-8 xl:col-span-9 overflow-y-auto max-h-[38vh] lg:max-h-[54vh] pr-1 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#16181A] dark:text-[#EDF0F5]">
                      {query.trim()
                        ? `Search Results (${visibleAlgorithms.length})`
                        : `${activeCategoryMeta.number}. ${activeCategoryMeta.name}`}
                    </h2>
                    {!query.trim() && (
                      <p className="text-xs text-[#555C63] dark:text-[#9CA4B2] mt-0.5">{activeCategoryMeta.tagline}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onMenuOpenChange(false);
                      onNavigate('catalog');
                    }}
                    className="text-xs font-semibold text-[#1D4ED8] dark:text-[#5B9BFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Open full Atlas
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {visibleAlgorithms.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#555C63] dark:text-[#9CA4B2] bg-[#FAFBF9] dark:bg-[#171B22] border border-[#ECEEE9] dark:border-[#262C36] rounded-xl">
                    No algorithms match “{query}”. Try searching for “Sort”, “Tree”, “Dijkstra”, “DP”, or “Hash”.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {visibleAlgorithms.map((algo) => {
                      const isCurrent = algo.id === currentAlgorithm.id;
                      return (
                        <button
                          key={algo.id}
                          type="button"
                          onClick={() => handlePickAlgorithm(algo.id)}
                          className={`group text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                            isCurrent
                              ? 'bg-[#EBF1FE] dark:bg-[#132440] border-[#1D4ED8] dark:border-[#5B9BFF]'
                              : 'bg-[#FAFBF9] dark:bg-[#171B22] hover:bg-white dark:hover:bg-[#1C212A] border-[#ECEEE9] dark:border-[#262C36] hover:border-[#1D4ED8] dark:hover:border-[#5B9BFF]'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-[#16181A] dark:text-[#EDF0F5] group-hover:text-[#1D4ED8] dark:group-hover:text-[#5B9BFF] transition-colors leading-snug">
                                {algo.name}
                              </span>
                              {isCurrent ? (
                                <Check className="w-4 h-4 text-[#1D4ED8] dark:text-[#5B9BFF] shrink-0 mt-0.5" />
                              ) : (
                                <ArrowUpRight className="w-3.5 h-3.5 text-[#9AA1A8] dark:text-[#6E7785] group-hover:text-[#1D4ED8] dark:group-hover:text-[#5B9BFF] shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              )}
                            </div>
                            <p className="text-xs text-[#555C63] dark:text-[#9CA4B2] mt-1 line-clamp-2 leading-relaxed">
                              {algo.shortDesc}
                            </p>
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-mono text-[#788089] dark:text-[#6E7785] pt-2 border-t border-[#ECEEE9] dark:border-[#222833]">
                            <span>Avg {algo.complexity.average}</span>
                            <span>Space {algo.complexity.space}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
