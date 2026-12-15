import React, { useMemo } from 'react';
import { BookOpen, Building2, Code2, Flame, History, Layers } from 'lucide-react';
import { ActivityHeatmap } from '../../components/ActivityHeatmap';
import { CircularProgress } from '../../components/CircularProgress';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_COMPANIES, PLACEMENT_PROBLEMS } from '../../data/placementProblems';
import { PLACEMENT_LESSONS } from '../../data/placementRoadmap';
import type { StudyLogEntry } from '../../types';
import type { CodingProblem } from '../../types/placement';

export const PlacementProgressPage: React.FC = () => {
  const {
    state,
    completedLessonsCount,
    totalLessonsCount,
    completionPercent,
    currentMonthNumber,
    streaks,
    openProblemInCoding,
    getProblemStatus,
  } = usePlacement();

  const learnedPct =
    PLACEMENT_PROBLEMS.length > 0
      ? Math.round((state.learnedProblemIds.length / PLACEMENT_PROBLEMS.length) * 100)
      : 0;

  const needsRevisionTopicsCount = Object.values(state.revisionStatuses).filter(
    (s) => s === 'Needs Revision'
  ).length;

  const totalMinutes = useMemo(
    () => Object.values(state.studyLogs).reduce((acc, l) => acc + l.minutesLogged, 0),
    [state.studyLogs]
  );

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

  const monthStats = useMemo(() => {
    return [1, 2, 3, 4, 5].map((m) => {
      const lessons = PLACEMENT_LESSONS.filter((l) => l.monthNumber === m);
      const done = lessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
      const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
      return { month: m, done, total: lessons.length, pct };
    });
  }, [state.completedLessonIds]);

  const difficultyStats = useMemo(() => {
    return (['Easy', 'Medium', 'Hard'] as const).map((diff) => {
      const list = PLACEMENT_PROBLEMS.filter((p) => p.difficulty === diff);
      const learned = list.filter((p) => state.learnedProblemIds.includes(p.id)).length;
      const pct = list.length > 0 ? Math.round((learned / list.length) * 100) : 0;
      return { diff, learned, total: list.length, pct };
    });
  }, [state.learnedProblemIds]);

  const topicStats = useMemo(() => {
    const categories = Array.from(new Set(PLACEMENT_PROBLEMS.map((p) => p.dsaCategory)));
    return categories.map((cat) => {
      const list = PLACEMENT_PROBLEMS.filter((p) => p.dsaCategory === cat);
      const learned = list.filter((p) => state.learnedProblemIds.includes(p.id)).length;
      const pct = list.length > 0 ? Math.round((learned / list.length) * 100) : 0;
      return { cat, learned, total: list.length, pct };
    });
  }, [state.learnedProblemIds]);

  const companyStats = useMemo(() => {
    return PLACEMENT_COMPANIES.map((company) => {
      const list = PLACEMENT_PROBLEMS.filter((p) => p.companies.includes(company));
      const learned = list.filter((p) => state.learnedProblemIds.includes(p.id)).length;
      const pct = list.length > 0 ? Math.round((learned / list.length) * 100) : 0;
      return { company, learned, total: list.length, pct };
    });
  }, [state.learnedProblemIds]);

  const recentlyViewed = useMemo(
    () =>
      state.recentlyViewedProblemIds
        .map((id) => PLACEMENT_PROBLEMS.find((p) => p.id === id))
        .filter((p): p is CodingProblem => Boolean(p)),
    [state.recentlyViewedProblemIds]
  );

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          INDEPENDENT TRACK ANALYTICS · PYTHON + DSA
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Placement Progress</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Tracked completely independently from your GATE 2028 preparation under the same authenticated account.
        </p>
      </header>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
          <CircularProgress percentage={completionPercent} size={76} strokeWidth={6} color="#203C32" />
          <div>
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">Roadmap</div>
            <div className="text-base font-semibold text-[#203C32]">
              {completedLessonsCount}/{totalLessonsCount}
            </div>
            <div className="text-[11px] text-[#30332E]/70">
              Month {currentMonthNumber} · Wk {state.currentWeek}
            </div>
          </div>
        </div>

        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
          <CircularProgress percentage={learnedPct} size={76} strokeWidth={6} color="#BC7356" />
          <div>
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">DSA Problems</div>
            <div className="text-base font-semibold text-[#203C32]">
              {state.learnedProblemIds.length}/{PLACEMENT_PROBLEMS.length} Learned
            </div>
            <div className="text-[11px] text-[#30332E]/70">
              {state.viewedProblemIds.length} opened · {state.needsRevisionProblemIds.length} revision
            </div>
          </div>
        </div>

        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 space-y-1">
          <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase text-[#30332E]/65">
            <span>Bookmarks &amp; Revision</span>
            <Code2 className="w-4 h-4 text-[#203C32]" />
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#203C32]">
            {state.bookmarkedProblemIds.length}
          </div>
          <div className="text-[11px] text-[#30332E]/75">
            Bookmarked · {needsRevisionTopicsCount} topics &amp; {state.needsRevisionProblemIds.length} problems to revise
          </div>
        </div>

        <div className="bg-[#203C32] text-[#F5F2E9] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] uppercase text-[#A5B49A]">Consistency</span>
            <Flame className="w-4 h-4 text-[#BC7356]" />
          </div>
          <div className="font-mono-tabular text-2xl font-semibold">
            {(totalMinutes / 60).toFixed(1)} hrs
          </div>
          <div className="font-mono-tabular text-[11px] text-[#E7E1D5]/80">
            Streak: {streaks.currentStreak}d · Best: {streaks.bestStreak}d
          </div>
        </div>
      </div>

      {/* Month-by-Month & Difficulty-Wise Completion */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
          <h2 className="text-xl text-[#203C32]">5-Month Roadmap Completion</h2>
          <div className="space-y-3">
            {monthStats.map((m) => (
              <div key={m.month}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-[#203C32]">Month {m.month}</span>
                  <span className="font-mono-tabular text-[#30332E]/75">
                    {m.done}/{m.total} ({m.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-[#E7E1D5] border border-[#30332E]/10">
                  <div className="h-full bg-[#BC7356]" style={{ width: `${m.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#BC7356]" />
            <h2 className="text-xl text-[#203C32]">Difficulty-Wise Problem Completion</h2>
          </div>
          <div className="space-y-4">
            {difficultyStats.map((d) => (
              <div key={d.diff}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-[#203C32]">{d.diff}</span>
                  <span className="font-mono-tabular text-[#30332E]/75">
                    {d.learned}/{d.total} learned ({d.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#E7E1D5] border border-[#30332E]/10">
                  <div
                    className={`h-full ${
                      d.diff === 'Easy'
                        ? 'bg-[#A5B49A]'
                        : d.diff === 'Medium'
                        ? 'bg-[#BC7356]'
                        : 'bg-[#203C32]'
                    }`}
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Topic-Wise & Company-Wise Problem Progress */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-4">
          <h2 className="text-xl text-[#203C32]">Topic-Wise DSA Problem Completion</h2>
          <div className="space-y-3">
            {topicStats.map((t) => (
              <div key={t.cat}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-[#203C32]">{t.cat}</span>
                  <span className="font-mono-tabular text-[#30332E]/75">
                    {t.learned}/{t.total} ({t.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-[#EFECE1] border border-[#30332E]/10">
                  <div className="h-full bg-[#203C32]" style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#BC7356]" />
            <h2 className="text-xl text-[#203C32]">Company-Wise Learning Progress</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {companyStats.map((c) => (
              <div key={c.company} className="p-3 bg-[#EFECE1]/75 border border-[#30332E]/10 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#203C32]">{c.company}</span>
                  <span className="font-mono-tabular text-[#30332E]/75">
                    {c.learned}/{c.total}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E7E1D5]">
                  <div className="h-full bg-[#BC7356]" style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Heatmap */}
      <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6">
        <h2 className="text-xl text-[#203C32] mb-4">16-Week Study &amp; Learning Heatmap</h2>
        <ActivityHeatmap studyLogs={heatmapLogs} planStartDate="2026-12-14" weeksToShow={16} />
      </section>

      {/* Recently Viewed Questions */}
      <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#BC7356]" />
          <h2 className="text-xl text-[#203C32]">Recently Viewed Questions</h2>
        </div>
        {recentlyViewed.length === 0 ? (
          <p className="text-xs text-[#30332E]/70">
            No questions opened yet. Visit Coding Practice to explore problem breakdowns and Python solutions.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recentlyViewed.map((prob) => (
              <button
                key={prob.id}
                type="button"
                onClick={() => openProblemInCoding(prob.id)}
                className="p-3.5 bg-[#EFECE1]/75 border border-[#30332E]/15 hover:border-[#203C32] text-left flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-mono-tabular text-[10px] uppercase text-[#BC7356]">
                    {prob.difficulty} · {getProblemStatus(prob.id)}
                  </div>
                  <div className="text-xs font-semibold text-[#203C32] truncate mt-0.5">
                    {prob.title}
                  </div>
                </div>
                <BookOpen className="w-3.5 h-3.5 text-[#203C32] shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
