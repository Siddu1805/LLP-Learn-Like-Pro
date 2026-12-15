import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { LessonReaderPanel } from '../../components/LessonReaderPanel';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_LESSONS } from '../../data/placementRoadmap';

export const PlacementDsaLibraryPage: React.FC = () => {
  const { state, selectedLessonId, setSelectedLessonId } = usePlacement();
  const [query, setQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<number | 'All'>('All');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 16;

  const dsaLessons = useMemo(
    () => PLACEMENT_LESSONS.filter((l) => l.monthNumber >= 2),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dsaLessons.filter((l) => {
      if (monthFilter !== 'All' && l.monthNumber !== monthFilter) return false;
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.simpleExplanation.toLowerCase().includes(q)
      );
    });
  }, [dsaLessons, monthFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeLesson =
    dsaLessons.find((l) => l.id === selectedLessonId) ?? filtered[0] ?? dsaLessons[0];

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          MONTHS 2 – 5 CURRICULUM · WEEKS 05 – 20
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">DSA Topic Library</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Core Data Structures and Algorithms taught from intuition up—arrays, hashing, sliding window, linked lists, stacks, binary search, trees, graphs, and DP.
        </p>
      </header>

      <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4 grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-[#30332E]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search DSA topics (sliding window, Dijkstra, knapsack, tries)..."
            aria-label="Search DSA topics"
            className="w-full pl-9 pr-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            aria-label="Filter by roadmap month"
            value={monthFilter}
            onChange={(e) => {
              const v = e.target.value;
              setMonthFilter(v === 'All' ? 'All' : Number(v));
              setPage(1);
            }}
            className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
          >
            <option value="All">All DSA Months (M2–M5)</option>
            <option value={2}>Month 2: DSA Foundations</option>
            <option value={3}>Month 3: Core DS &amp; Algorithms</option>
            <option value={4}>Month 4: Trees, Graphs &amp; Greedy</option>
            <option value={5}>Month 5: DP &amp; Placement Prep</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-[#EFECE1] border border-[#30332E]/15 divide-y divide-[#30332E]/10">
          {paged.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#30332E]/70">
              No DSA lessons match your filter.
            </div>
          ) : (
            paged.map((lesson) => {
              const isSelected = lesson.id === activeLesson.id;
              const isDone = state.completedLessonIds.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left p-3.5 transition-colors ${
                    isSelected
                      ? 'bg-[#203C32] text-[#F5F2E9]'
                      : 'hover:bg-[#E7E1D5]/80 text-[#30332E]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase">
                    <span className={isSelected ? 'text-[#A5B49A]' : 'text-[#BC7356]'}>
                      M{lesson.monthNumber} · WK {String(lesson.weekNumber).padStart(2, '0')}
                    </span>
                    {isDone && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-sm font-medium mt-0.5">{lesson.title}</div>
                </button>
              );
            })
          )}
          {totalPages > 1 && (
            <div className="p-3 bg-[#E7E1D5]/60 flex items-center justify-between text-xs font-mono-tabular">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 border border-[#30332E]/20 bg-[#F5F2E9] disabled:opacity-40"
              >
                Prev
              </button>
              <span>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 border border-[#30332E]/20 bg-[#F5F2E9] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </aside>

        <div className="lg:col-span-8">
          <LessonReaderPanel lesson={activeLesson} />
        </div>
      </div>
    </div>
  );
};
