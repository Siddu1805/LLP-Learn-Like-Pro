import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { LessonReaderPanel } from '../../components/LessonReaderPanel';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_LESSONS } from '../../data/placementRoadmap';

export const PlacementPythonPage: React.FC = () => {
  const { state, selectedLessonId, setSelectedLessonId } = usePlacement();
  const [query, setQuery] = useState('');

  const pythonLessons = useMemo(
    () => PLACEMENT_LESSONS.filter((l) => l.monthNumber === 1),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pythonLessons;
    return pythonLessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.simpleExplanation.toLowerCase().includes(q)
    );
  }, [pythonLessons, query]);

  const activeLesson =
    pythonLessons.find((l) => l.id === selectedLessonId) ?? filtered[0] ?? pythonLessons[0];

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          MONTH 1 CURRICULUM · WEEKS 01 – 04
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Python Fundamentals</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Zero-to-confident Python basics with plain-English explanations, runnable code traces, common pitfalls, and practice questions.
        </p>
      </header>

      <div className="bg-[#EFECE1] border border-[#30332E]/15 p-3.5 relative">
        <Search className="w-4 h-4 text-[#30332E]/50 absolute left-6 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Python fundamentals (loops, strings, dicts, lambda, OOP)..."
          aria-label="Search Python lessons"
          className="w-full pl-9 pr-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-[#EFECE1] border border-[#30332E]/15 divide-y divide-[#30332E]/10">
          {filtered.map((lesson) => {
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
                    WK {String(lesson.weekNumber).padStart(2, '0')} · DAY {lesson.dayNumber}
                  </span>
                  {isDone && <Check className="w-3.5 h-3.5" />}
                </div>
                <div className="text-sm font-medium mt-0.5">{lesson.title}</div>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-8">
          <LessonReaderPanel lesson={activeLesson} />
        </div>
      </div>
    </div>
  );
};
