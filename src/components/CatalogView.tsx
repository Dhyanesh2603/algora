import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { ALL_ALGORITHMS, CATEGORIES } from '../engine/algorithms/registry';
import { CategoryId } from '../engine/types';

interface CatalogViewProps {
  currentAlgorithmId: string;
  onSelectAlgorithm: (id: string) => void;
}

export function CatalogView({ currentAlgorithmId, onSelectAlgorithm }: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ALGORITHMS.filter((algo) => {
      if (selectedCategory !== 'all' && algo.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        algo.name.toLowerCase().includes(q) ||
        algo.shortDesc.toLowerCase().includes(q) ||
        algo.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of ALL_ALGORITHMS) {
      map[a.category] = (map[a.category] ?? 0) + 1;
    }
    return map;
  }, []);

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Asymmetric Editorial Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#D9DDD5] dark:border-[#262C36]">
        <div className="lg:col-span-7">
          <p className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] mb-2">
            19 Computer Science Domains · {ALL_ALGORITHMS.length} Interactive Visualizations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#16181A] dark:text-[#EDF0F5]">
            Algorithm Atlas
          </h1>
          <p className="text-sm sm:text-base text-[#555C63] dark:text-[#9CA4B2] mt-2 max-w-2xl leading-relaxed">
            Every algorithm runs on the same step-by-step visualization engine—with synchronized multi-language code, live variables, and interactive playback.
          </p>
        </div>
        <div className="lg:col-span-5">
          <label htmlFor="catalog-search" className="sr-only">
            Search algorithms
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#788089] dark:text-[#6E7785] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search algorithms (e.g. Dijkstra, Knapsack, KMP, AVL)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl text-[#16181A] dark:text-[#EDF0F5] placeholder:text-[#788089] dark:placeholder:text-[#6E7785] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#5B9BFF]"
            />
          </div>
        </div>
      </div>

      {/* Asymmetric 28% Rail / 72% Catalog Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
        {/* Left Category Index Rail */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-3">
          <div className="flex items-center justify-between px-2.5 py-1.5 mb-1">
            <span className="text-xs font-semibold text-[#16181A] dark:text-[#EDF0F5]">Categories</span>
            <span className="text-xs font-mono text-[#788089] dark:text-[#6E7785] tabular-nums">19</span>
          </div>
          <div className="space-y-0.5 max-h-[540px] overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-lg transition-colors text-left cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#16181A] dark:bg-[#EDF0F5] text-white dark:text-[#0B0D10] font-semibold'
                  : 'text-[#555C63] dark:text-[#9CA4B2] hover:bg-[#F5F6F3] dark:hover:bg-[#1A2029] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
              }`}
            >
              <span>All Domains</span>
              <span className="font-mono tabular-nums opacity-75">{ALL_ALGORITHMS.length}</span>
            </button>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs rounded-lg transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-[#EBF1FE] dark:bg-[#132440] text-[#1D4ED8] dark:text-[#93C0FF] font-semibold'
                      : 'text-[#555C63] dark:text-[#9CA4B2] hover:bg-[#F5F6F3] dark:hover:bg-[#1A2029] hover:text-[#16181A] dark:hover:text-[#EDF0F5]'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono text-[11px] opacity-65 mr-2">{cat.number}.</span>
                    {cat.name}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums opacity-70 shrink-0">
                    {countsByCategory[cat.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Algorithm Cards Grid */}
        <div className="lg:col-span-9 space-y-8">
          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-[#16181A] dark:text-[#EDF0F5]">No algorithms matched &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-3 text-xs font-semibold text-[#1D4ED8] dark:text-[#5B9BFF] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            CATEGORIES.filter((c) => selectedCategory === 'all' || c.id === selectedCategory).map((cat) => {
              const items = filtered.filter((a) => a.category === cat.id);
              if (items.length === 0) return null;
              return (
                <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="space-y-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#D9DDD5] dark:border-[#262C36]">
                    <h2 id={`cat-${cat.id}`} className="font-display text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5]">
                      {cat.number}. {cat.name}
                    </h2>
                    <p className="text-xs text-[#555C63] dark:text-[#9CA4B2]">{cat.tagline}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map((algo) => {
                      const isCurrent = algo.id === currentAlgorithmId;
                      return (
                        <button
                          key={algo.id}
                          type="button"
                          onClick={() => onSelectAlgorithm(algo.id)}
                          className={`group text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] dark:focus-visible:outline-[#5B9BFF] ${
                            isCurrent
                              ? 'bg-[#EBF1FE]/50 dark:bg-[#132440]/80 border-[#1D4ED8] dark:border-[#5B9BFF]'
                              : 'bg-white dark:bg-[#12151A] border-[#D9DDD5] dark:border-[#262C36] hover:border-[#16181A] dark:hover:border-[#4B5565]'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                              <h3 className="font-display text-base font-semibold text-[#16181A] dark:text-[#EDF0F5] group-hover:text-[#1D4ED8] dark:group-hover:text-[#5B9BFF] transition-colors">
                                {algo.name}
                              </h3>
                              <ArrowRight className="w-4 h-4 text-[#788089] dark:text-[#6E7785] group-hover:text-[#1D4ED8] dark:group-hover:text-[#5B9BFF] group-hover:translate-x-0.5 transition-all shrink-0" />
                            </div>
                            <p className="text-xs text-[#555C63] dark:text-[#9CA4B2] leading-relaxed">
                              {algo.shortDesc}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] font-mono text-[#555C63] dark:text-[#9CA4B2] pt-2 border-t border-[#ECEEE9] dark:border-[#1E242D]">
                            <span className="text-[#16181A] dark:text-[#EDF0F5] font-semibold">Avg {algo.complexity.average}</span>
                            <span aria-hidden="true">·</span>
                            <span>Space {algo.complexity.space}</span>
                            {isCurrent && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#1D4ED8] dark:text-[#5B9BFF] font-semibold">Open in Studio</span>
                              </>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
