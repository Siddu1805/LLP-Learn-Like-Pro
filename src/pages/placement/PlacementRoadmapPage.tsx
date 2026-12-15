import React, { useMemo, useState } from 'react';
import { BookOpen, Check, ChevronLeft, ChevronRight, Code2 } from 'lucide-react';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_PROBLEMS } from '../../data/placementProblems';
import { PLACEMENT_LESSONS, PLACEMENT_WEEKS } from '../../data/placementRoadmap';

const MONTHS = [
  { num: 1, label: 'Month 1: Python Fundamentals' },
  { num: 2, label: 'Month 2: DSA Foundations' },
  { num: 3, label: 'Month 3: Core DS & Algo' },
  { num: 4, label: 'Month 4: Trees, Graphs & Greedy' },
  { num: 5, label: 'Month 5: DP & Placement Prep' },
];

export const PlacementRoadmapPage: React.FC = () => {
  const {
    state,
    setCurrentWeek,
    toggleLessonComplete,
    openLesson,
    openProblemInCoding,
  } = usePlacement();

  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    const wk = PLACEMENT_WEEKS.find((w) => w.weekNumber === state.currentWeek);
    return wk?.monthNumber ?? 1;
  });

  const activeWeek =
    PLACEMENT_WEEKS.find((w) => w.weekNumber === state.currentWeek) ?? PLACEMENT_WEEKS[0];

  const monthWeeks = useMemo(
    () => PLACEMENT_WEEKS.filter((w) => w.monthNumber === selectedMonth),
    [selectedMonth]
  );

  const activeLessons = useMemo(
    () => PLACEMENT_LESSONS.filter((l) => activeWeek.lessonIds.includes(l.id)),
    [activeWeek]
  );

  const activeWeekProblems = useMemo(
    () => PLACEMENT_PROBLEMS.filter((p) => p.weekNumber === activeWeek.weekNumber),
    [activeWeek.weekNumber]
  );

  return (
    <div className="space-y-7">
      <header className="pb-5 border-b border-[#30332E]/15 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
            BEGINNER TO INTERVIEW · 5 MONTHS · 20 WEEKS
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">
            5-Month Learning Roadmap
          </h1>
          <p className="text-sm text-[#30332E]/80 mt-1">
            Step-by-step progression from zero programming experience to placement coding rounds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={activeWeek.weekNumber <= 1}
            onClick={() => {
              const prev = activeWeek.weekNumber - 1;
              setCurrentWeek(prev);
              const wk = PLACEMENT_WEEKS.find((w) => w.weekNumber === prev);
              if (wk) setSelectedMonth(wk.monthNumber);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[#203C32]/25 bg-[#EFECE1] disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev Week
          </button>
          <button
            type="button"
            disabled={activeWeek.weekNumber >= PLACEMENT_WEEKS.length}
            onClick={() => {
              const nxt = activeWeek.weekNumber + 1;
              setCurrentWeek(nxt);
              const wk = PLACEMENT_WEEKS.find((w) => w.weekNumber === nxt);
              if (wk) setSelectedMonth(wk.monthNumber);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[#203C32]/25 bg-[#EFECE1] disabled:opacity-40"
          >
            Next Week
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Month Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {MONTHS.map((m) => {
          const isSelected = selectedMonth === m.num;
          const weeksInM = PLACEMENT_WEEKS.filter((w) => w.monthNumber === m.num);
          const lessonIdsInM = weeksInM.flatMap((w) => w.lessonIds);
          const doneInM = lessonIdsInM.filter((id) => state.completedLessonIds.includes(id)).length;
          return (
            <button
              key={m.num}
              type="button"
              onClick={() => {
                setSelectedMonth(m.num);
                if (weeksInM[0]) setCurrentWeek(weeksInM[0].weekNumber);
              }}
              className={`p-3 text-left border transition-colors ${
                isSelected
                  ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                  : 'bg-[#EFECE1] text-[#30332E] border-[#30332E]/15 hover:border-[#203C32]'
              }`}
            >
              <div className={`font-mono-tabular text-[10px] uppercase ${isSelected ? 'text-[#A5B49A]' : 'text-[#BC7356]'}`}>
                Month {m.num} · {doneInM}/{lessonIdsInM.length}
              </div>
              <div className="text-xs font-semibold mt-0.5 leading-snug">
                {m.label.replace(`Month ${m.num}: `, '')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Weeks Selector inside Selected Month */}
      <div className="grid sm:grid-cols-4 gap-3">
        {monthWeeks.map((w) => {
          const isCur = w.weekNumber === activeWeek.weekNumber;
          const done = w.lessonIds.filter((id) => state.completedLessonIds.includes(id)).length;
          return (
            <button
              key={w.weekNumber}
              type="button"
              onClick={() => setCurrentWeek(w.weekNumber)}
              className={`p-3.5 text-left border transition-colors ${
                isCur
                  ? 'bg-[#FAF8F2] border-2 border-[#203C32]'
                  : 'bg-[#EFECE1]/70 border-[#30332E]/15 hover:border-[#203C32]'
              }`}
            >
              <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase">
                <span className="text-[#BC7356] font-semibold">
                  WEEK {String(w.weekNumber).padStart(2, '0')}
                </span>
                <span>
                  {done}/{w.lessonIds.length}
                </span>
              </div>
              <div className="text-xs font-semibold text-[#203C32] mt-1 leading-snug">{w.title}</div>
            </button>
          );
        })}
      </div>

      {/* Focused Active Week View */}
      <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-5">
        <div className="pb-4 border-b border-[#30332E]/12">
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
            {activeWeek.monthTitle.toUpperCase()} · WEEK {String(activeWeek.weekNumber).padStart(2, '0')}
          </div>
          <h2 className="text-2xl sm:text-3xl text-[#203C32] mt-1">{activeWeek.title}</h2>
          <p className="text-sm text-[#30332E]/85 mt-1.5">{activeWeek.objective}</p>
        </div>

        {/* Lessons in this week */}
        <div className="space-y-3">
          {activeLessons.map((lesson) => {
            const done = state.completedLessonIds.includes(lesson.id);
            const revStatus = state.revisionStatuses[lesson.id];
            return (
              <div
                key={lesson.id}
                className={`p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  done ? 'bg-[#EFECE1]/85 border-[#203C32]/30' : 'bg-[#F5F2E9] border-[#30332E]/15'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(lesson.id)}
                    aria-label={`Mark ${lesson.title} as ${done ? 'incomplete' : 'complete'}`}
                    aria-pressed={done}
                    className={`mt-0.5 w-6 h-6 shrink-0 border flex items-center justify-center ${
                      done
                        ? 'bg-[#203C32] border-[#203C32] text-[#F5F2E9]'
                        : 'bg-[#FAF8F2] border-[#203C32]/40'
                    }`}
                  >
                    {done && <Check className="w-4 h-4 animate-check-settle" />}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase">
                      <span className="text-[#BC7356] font-semibold">
                        DAY {lesson.dayNumber} · {lesson.category}
                      </span>
                      {revStatus && revStatus !== 'Not Started' && (
                        <span className="px-2 py-0.5 bg-[#E7E1D5] text-[#203C32]">{revStatus}</span>
                      )}
                    </div>
                    <h3 className="text-lg text-[#203C32] mt-0.5">{lesson.title}</h3>
                    <p className="text-xs text-[#30332E]/80 mt-0.5">{lesson.summary}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openLesson(lesson.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider shrink-0 self-start sm:self-center"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Study Lesson
                </button>
              </div>
            );
          })}
        </div>

        {/* Coding Problems mapped to this week */}
        {activeWeekProblems.length > 0 && (
          <div className="pt-4 border-t border-[#30332E]/12 space-y-2.5">
            <div className="font-mono-tabular text-xs uppercase tracking-wider text-[#203C32] font-semibold">
              Practice Coding Problems for Week {String(activeWeek.weekNumber).padStart(2, '0')}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {activeWeekProblems.map((prob) => {
                const learned = state.learnedProblemIds.includes(prob.id);
                return (
                  <button
                    key={prob.id}
                    type="button"
                    onClick={() => openProblemInCoding(prob.id)}
                    className="p-3.5 bg-[#EFECE1] border border-[#30332E]/15 hover:border-[#203C32] text-left flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-mono-tabular text-[10px] uppercase text-[#BC7356]">
                        {prob.difficulty} · {prob.dsaCategory}
                      </div>
                      <div className="text-sm font-medium text-[#203C32] mt-0.5">{prob.title}</div>
                    </div>
                    <span
                      className={`font-mono-tabular text-[10px] px-2 py-0.5 ${
                        learned ? 'bg-[#203C32] text-[#F5F2E9]' : 'bg-[#F5F2E9] text-[#30332E]/70'
                      }`}
                    >
                      {learned ? 'LEARNED' : <Code2 className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
