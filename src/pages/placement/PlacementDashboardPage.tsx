import React, { useMemo } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Code2,
  Flame,
  Play,
  Sparkles,
} from 'lucide-react';
import { ActivityHeatmap } from '../../components/ActivityHeatmap';
import { CircularProgress } from '../../components/CircularProgress';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_PROBLEMS } from '../../data/placementProblems';
import { PLACEMENT_LESSONS, PLACEMENT_WEEKS } from '../../data/placementRoadmap';
import type { StudyLogEntry } from '../../types';

export const PlacementDashboardPage: React.FC = () => {
  const {
    state,
    completedLessonsCount,
    totalLessonsCount,
    completionPercent,
    currentMonthNumber,
    streaks,
    openLesson,
    toggleLessonComplete,
    openProblemInCoding,
    setActiveSection,
  } = usePlacement();

  const currentWeekObj =
    PLACEMENT_WEEKS.find((w) => w.weekNumber === state.currentWeek) ?? PLACEMENT_WEEKS[0];

  const weekLessons = useMemo(
    () => PLACEMENT_LESSONS.filter((l) => currentWeekObj.lessonIds.includes(l.id)),
    [currentWeekObj]
  );

  const nextLesson =
    weekLessons.find((l) => !state.completedLessonIds.includes(l.id)) ??
    weekLessons[0] ??
    PLACEMENT_LESSONS[0];

  const isNextDone = state.completedLessonIds.includes(nextLesson.id);
  const weekCompletedCount = weekLessons.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;
  const weekPct =
    weekLessons.length > 0 ? Math.round((weekCompletedCount / weekLessons.length) * 100) : 0;

  const needsRevisionCount = Object.values(state.revisionStatuses).filter(
    (s) => s === 'Needs Revision'
  ).length;

  const heatmapLogs = useMemo(() => {
    const out: Record<string, StudyLogEntry> = {};
    Object.entries(state.studyLogs).forEach(([k, v]) => {
      out[k] = {
        date: v.date,
        minutesLogged: v.minutesLogged,
        sessionsCompleted: v.lessonsCompleted,
        questionsSolved: v.problemsSolved,
        revisionsCompleted: 0,
      };
    });
    return out;
  }, [state.studyLogs]);

  const suggestedProblem =
    PLACEMENT_PROBLEMS.find((p) => !state.learnedProblemIds.includes(p.id)) ?? PLACEMENT_PROBLEMS[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="pb-6 border-b border-[#30332E]/15 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
            PLACEMENT PREPARATION · 5-MONTH PYTHON + DSA TRACK
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1.5">
            Python + DSA Studio
          </h1>
          <p className="text-sm text-[#30332E]/80 mt-1">
            Beginner-friendly Python programming, core DSA patterns, and company-style coding preparation.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">Roadmap</div>
            <div className="font-mono-tabular text-sm font-semibold text-[#203C32] mt-0.5">
              Month {currentMonthNumber} · Wk {String(state.currentWeek).padStart(2, '0')}
            </div>
          </div>
          <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">Lessons</div>
            <div className="font-mono-tabular text-sm font-semibold text-[#203C32] mt-0.5">
              {completedLessonsCount} / {totalLessonsCount}
            </div>
          </div>
          <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">Problems Learned</div>
            <div className="font-mono-tabular text-sm font-semibold text-[#BC7356] mt-0.5">
              {state.learnedProblemIds.length} / {PLACEMENT_PROBLEMS.length}
            </div>
          </div>
          <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">Streak</div>
            <div className="font-mono-tabular text-sm font-semibold text-[#203C32] mt-0.5 flex items-center gap-1">
              <Flame className="w-4 h-4 text-[#BC7356]" />
              {streaks.currentStreak}d
            </div>
          </div>
        </div>
      </header>

      {/* Primary Asymmetric Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Next Lesson Focus Card (7 cols) */}
        <section className="lg:col-span-7 bg-[#203C32] text-[#F5F2E9] p-6 sm:p-7 border border-[#203C32] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#A5B49A]">
                UP NEXT · MONTH {nextLesson.monthNumber} · WEEK {String(nextLesson.weekNumber).padStart(2, '0')} · DAY {nextLesson.dayNumber}
              </span>
              <span className="font-mono-tabular text-xs px-2.5 py-0.5 bg-[#F5F2E9]/10 border border-[#F5F2E9]/20">
                {nextLesson.category}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl mt-4 leading-tight">{nextLesson.title}</h2>
            <p className="text-sm text-[#E7E1D5]/85 mt-3 leading-relaxed">
              {nextLesson.summary}
            </p>
          </div>

          <div className="mt-7 pt-5 border-t border-[#F5F2E9]/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openLesson(nextLesson.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#BC7356] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#A66045]"
              >
                <Play className="w-3.5 h-3.5" />
                Open Lesson
              </button>
              <button
                type="button"
                onClick={() => toggleLessonComplete(nextLesson.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border ${
                  isNextDone
                    ? 'bg-[#A5B49A] text-[#203C32] border-[#A5B49A]'
                    : 'border-[#F5F2E9]/35 text-[#F5F2E9] hover:bg-[#F5F2E9]/10'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {isNextDone ? 'Completed' : 'Mark Completed'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A5B49A] hover:text-[#F5F2E9]"
            >
              View Week {String(state.currentWeek).padStart(2, '0')} Roadmap
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Active Week Summary (5 cols) */}
        <section className="lg:col-span-5 bg-[#EFECE1] border border-[#30332E]/15 p-6 flex flex-col justify-between">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#30332E]/70">
              WEEK {String(currentWeekObj.weekNumber).padStart(2, '0')} SNAPSHOT
            </div>
            <h2 className="text-2xl text-[#203C32] mt-1">{currentWeekObj.title}</h2>

            <div className="mt-5 flex items-center gap-5">
              <CircularProgress
                percentage={weekPct}
                size={92}
                strokeWidth={7}
                color="#BC7356"
                sublabel="Week"
              />
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-[#30332E]/70">Lessons done: </span>
                  <strong className="font-mono-tabular text-[#203C32]">
                    {weekCompletedCount} / {weekLessons.length}
                  </strong>
                </div>
                <div>
                  <span className="text-[#30332E]/70">Overall track: </span>
                  <strong className="font-mono-tabular text-[#203C32]">{completionPercent}%</strong>
                </div>
                <div>
                  <span className="text-[#30332E]/70">Needs revision: </span>
                  <strong className="font-mono-tabular text-[#BC7356]">{needsRevisionCount}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#30332E]/12 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => openProblemInCoding(suggestedProblem.id)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:text-[#BC7356]"
            >
              <Code2 className="w-3.5 h-3.5" />
              Study Next DSA Problem
            </button>
          </div>
        </section>
      </div>

      {/* Quick Action Studio Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => openProblemInCoding(suggestedProblem.id)}
          className="text-left bg-[#FAF8F2] border border-[#30332E]/15 hover:border-[#203C32] p-5 space-y-2 transition-colors"
        >
          <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-wider text-[#BC7356] font-semibold">
            <span>CODING PRACTICE</span>
            <Code2 className="w-4 h-4" />
          </div>
          <div className="text-lg font-editorial text-[#203C32]">{suggestedProblem.title}</div>
          <p className="text-xs text-[#30332E]/75">
            {suggestedProblem.difficulty} · {suggestedProblem.dsaCategory}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('company')}
          className="text-left bg-[#FAF8F2] border border-[#30332E]/15 hover:border-[#203C32] p-5 space-y-2 transition-colors"
        >
          <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-wider text-[#203C32] font-semibold">
            <span>COMPANY-BASED PREP</span>
            <Building2 className="w-4 h-4" />
          </div>
          <div className="text-lg font-editorial text-[#203C32]">10 Target Companies</div>
          <p className="text-xs text-[#30332E]/75">
            Amazon, Microsoft, Google, Adobe, TCS, Infosys &amp; more
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('revision')}
          className="text-left bg-[#FAF8F2] border border-[#30332E]/15 hover:border-[#203C32] p-5 space-y-2 transition-colors"
        >
          <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-wider text-[#BC7356] font-semibold">
            <span>REVISION ROOM</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-lg font-editorial text-[#203C32]">
            {needsRevisionCount} Topics · {state.needsRevisionProblemIds.length} Problems Marked
          </div>
          <p className="text-xs text-[#30332E]/75">
            Review bookmarked problems, items needing revision &amp; key patterns
          </p>
        </button>
      </div>

      {/* Placement Activity Heatmap */}
      <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-xl text-[#203C32]">Python + DSA Consistency Ledger</h2>
          <span className="font-mono-tabular text-xs text-[#30332E]/75">
            {streaks.activeDaysTotal} active coding days · Best streak {streaks.bestStreak}d
          </span>
        </div>
        <ActivityHeatmap studyLogs={heatmapLogs} planStartDate="2026-12-14" weeksToShow={12} />
      </section>
    </div>
  );
};
