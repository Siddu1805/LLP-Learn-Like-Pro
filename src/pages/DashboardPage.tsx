import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  ClipboardCheck,
  Flame,
  Play,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { CircularProgress } from '../components/CircularProgress';
import { useApp } from '../context/AppContext';
import { MOTIVATIONAL_QUOTES } from '../data/quotes';
import { ALL_SUBJECTS } from '../data/syllabus';
import {
  formatFullDate,
  getDaysRemaining,
  getTodaysMissionSession,
  getWeekDateBounds,
} from '../utils/dateUtils';

export const DashboardPage: React.FC = () => {
  const {
    state,
    syllabusWeeks,
    allQuestions,
    streaks,
    totalSessionsCount,
    completedSessionsCount,
    toggleSessionComplete,
    openStudyModal,
    setActiveSection,
    setExamLaunchIntent,
    saveWeeklyReflection,
  } = useApp();

  const today = useMemo(() => new Date(), []);
  const daysRemaining = useMemo(
    () => getDaysRemaining(state.settings.gateTargetDate, today),
    [state.settings.gateTargetDate, today]
  );

  const activeWeek =
    syllabusWeeks.find((w) => w.weekNumber === state.activeWeekNumber) ?? syllabusWeeks[0];
  const weekBounds = getWeekDateBounds(state.settings.planStartDate, activeWeek.weekNumber);

  // Today's mission prefers activeWeek if user navigated, or calendar-aligned today
  const calendarMission = useMemo(
    () =>
      getTodaysMissionSession(
        state.settings.planStartDate,
        syllabusWeeks,
        state.completedSessionIds,
        today
      ),
    [state.settings.planStartDate, syllabusWeeks, state.completedSessionIds, today]
  );

  // Use activeWeek's first incomplete or matching weekday session so Dashboard & Weekly stay intuitively linked
  const missionSession = useMemo(() => {
    if (activeWeek.weekNumber === calendarMission.weekNumber) {
      return calendarMission.session;
    }
    return (
      activeWeek.sessions.find((s) => !state.completedSessionIds.includes(s.id)) ??
      activeWeek.sessions[0]
    );
  }, [activeWeek, calendarMission, state.completedSessionIds]);

  const isMissionDone = state.completedSessionIds.includes(missionSession.id);

  const weekCompletedCount = activeWeek.sessions.filter((s) =>
    state.completedSessionIds.includes(s.id)
  ).length;
  const weekTotalCount = activeWeek.sessions.length;
  const weekCompletionPct = Math.round((weekCompletedCount / weekTotalCount) * 100);

  const weekExams = state.examAttempts.filter(
    (a) => a.mode === 'weekly_exam' && a.weekNumber === activeWeek.weekNumber
  );
  const latestWeekExam = weekExams[0];

  // Motivational quote cycling
  const [quoteIndex, setQuoteIndex] = useState(() => today.getDate() % MOTIVATIONAL_QUOTES.length);
  const currentQuote = MOTIVATIONAL_QUOTES[quoteIndex];

  // Weekly Reflection state
  const existingReflection = state.weeklyReflections[activeWeek.weekNumber];
  const [learned, setLearned] = useState(existingReflection?.learned ?? '');
  const [difficult, setDifficult] = useState(existingReflection?.difficult ?? '');
  const [toRevise, setToRevise] = useState(existingReflection?.toRevise ?? '');
  const [improveNextWeek, setImproveNextWeek] = useState(existingReflection?.improveNextWeek ?? '');

  useEffect(() => {
    const r = state.weeklyReflections[activeWeek.weekNumber];
    setLearned(r?.learned ?? '');
    setDifficult(r?.difficult ?? '');
    setToRevise(r?.toRevise ?? '');
    setImproveNextWeek(r?.improveNextWeek ?? '');
  }, [activeWeek.weekNumber, state.weeklyReflections]);

  // Independent 4-pillar calculations (never fake hardcoded %)
  const overallLearningPct =
    totalSessionsCount > 0 ? Math.round((completedSessionsCount / totalSessionsCount) * 100) : 0;

  const totalQuestionsCount = allQuestions.length;
  const solvedUniqueCount = Object.keys(state.solvedQuestionIds).length;
  const solvedCorrectCount = Object.values(state.solvedQuestionIds).filter((v) => v.isCorrect).length;
  const practicePct =
    totalQuestionsCount > 0 ? Math.round((solvedUniqueCount / totalQuestionsCount) * 100) : 0;

  const revisedCount = state.revisedTopicIds.length;
  const revisionPct =
    totalSessionsCount > 0 ? Math.round((revisedCount / totalSessionsCount) * 100) : 0;

  const avgExamScorePct = useMemo(() => {
    if (state.examAttempts.length === 0) return 0;
    const sumPct = state.examAttempts.reduce(
      (acc, a) => acc + (a.maxMarks > 0 ? Math.max(0, (a.score / a.maxMarks) * 100) : 0),
      0
    );
    return Math.round(sumPct / state.examAttempts.length);
  }, [state.examAttempts]);

  const subjectStats = useMemo(() => {
    return ALL_SUBJECTS.filter((s) => s !== 'Comprehensive Revision').map((subj) => {
      const sessions = syllabusWeeks.flatMap((w) => w.sessions).filter((s) => s.subject === subj);
      const done = sessions.filter((s) => state.completedSessionIds.includes(s.id)).length;
      const revised = sessions.filter((s) => state.revisedTopicIds.includes(s.topicId)).length;
      const pct = sessions.length > 0 ? Math.round((done / sessions.length) * 100) : 0;
      return {
        subject: subj,
        total: sessions.length,
        done,
        revised,
        pct,
      };
    });
  }, [syllabusWeeks, state.completedSessionIds, state.revisedTopicIds]);

  const dailyConsistencyPct = useMemo(() => {
    if (streaks.activeDaysTotal === 0) return 0;
    // Compare active days against elapsed planned study days (Mon-Fri + Sun) since start
    const start = new Date(state.settings.planStartDate + 'T00:00:00');
    const diffDays = Math.max(
      1,
      Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );
    const expectedStudyDays = Math.max(1, Math.round((diffDays * 6) / 7));
    return Math.min(100, Math.round((streaks.activeDaysTotal / expectedStudyDays) * 100));
  }, [streaks.activeDaysTotal, state.settings.planStartDate, today]);

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <header className="pb-6 border-b border-[#30332E]/15">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
              PERSONAL ACADEMIC STUDIO · GATE 2028 CSE
            </div>
            <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1.5">
              LLP — Learn Like Pro
            </h1>
            <p className="text-sm text-[#30332E]/80 mt-1">
              Your journey to GATE 2028 starts here.
            </p>
          </div>

          {/* 4-column compact telemetry ledger */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                Prep Week
              </div>
              <div className="font-mono-tabular text-base font-semibold text-[#203C32] mt-0.5">
                Week {String(activeWeek.weekNumber).padStart(2, '0')}
              </div>
            </div>
            <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                Today
              </div>
              <div className="font-mono-tabular text-xs font-medium text-[#203C32] mt-1">
                {today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
            <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                Target Countdown
              </div>
              <div className="font-mono-tabular text-base font-semibold text-[#BC7356] mt-0.5">
                {daysRemaining} days
              </div>
            </div>
            <div className="bg-[#EFECE1] border border-[#30332E]/15 px-3.5 py-2.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                Study Streak
              </div>
              <div className="font-mono-tabular text-base font-semibold text-[#203C32] mt-0.5 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#BC7356]" />
                {streaks.currentStreak}d
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#30332E]/65">
          <span>{formatFullDate(today)}</span>
          <span className="font-mono-tabular">
            Provisional target: {state.settings.gateTargetDate} (configurable in Settings)
          </span>
        </div>
      </header>

      {/* Asymmetric Primary Row: Today's Mission + Weekly Progress */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Today's Mission (7 cols) */}
        <section
          aria-labelledby="todays-mission-heading"
          className="lg:col-span-7 bg-[#203C32] text-[#F5F2E9] p-6 sm:p-7 border border-[#203C32] flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#A5B49A]">
                TODAY’S MISSION · WEEK {String(activeWeek.weekNumber).padStart(2, '0')}
              </span>
              <span className="font-mono-tabular text-xs px-2.5 py-0.5 bg-[#F5F2E9]/10 border border-[#F5F2E9]/20 text-[#E7E1D5]">
                60 min · 35m / 15m / 10m
              </span>
            </div>

            {calendarMission.isRestDay && (
              <div className="mt-4 px-3.5 py-2.5 bg-[#F5F2E9]/10 border-l-2 border-[#A5B49A] text-xs text-[#E7E1D5]">
                Saturday Rest Day — <span className="italic">Rest is part of the journey.</span> Previewing your next active session below if you choose to study ahead.
              </div>
            )}

            {calendarMission.isExamDay && (
              <div className="mt-4 px-3.5 py-2.5 bg-[#BC7356]/25 border-l-2 border-[#BC7356] text-xs text-[#F5F2E9] flex items-center justify-between gap-3">
                <span>Sunday Weekly Examination Day — 60-minute assessment for Week {String(activeWeek.weekNumber).padStart(2, '0')}.</span>
                <button
                  type="button"
                  onClick={() => {
                    setExamLaunchIntent({ mode: 'weekly_exam', weekNumber: activeWeek.weekNumber });
                    setActiveSection('exam');
                  }}
                  className="shrink-0 underline font-semibold uppercase tracking-wider text-[11px]"
                >
                  Open Exam
                </button>
              </div>
            )}

            <div className="mt-5">
              <div className="text-xs font-medium uppercase tracking-wider text-[#A5B49A]">
                {missionSession.subject} · {missionSession.dayName}
              </div>
              <h2 id="todays-mission-heading" className="text-2xl sm:text-3xl mt-1.5 leading-tight text-[#F5F2E9]">
                {missionSession.topicTitle}
              </h2>
              <p className="text-sm text-[#E7E1D5]/85 mt-3 leading-relaxed">
                {missionSession.learningObjective}
              </p>
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-[#F5F2E9]/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openStudyModal(missionSession, activeWeek.weekNumber)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#BC7356] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#A66045] transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                Start Learning
              </button>

              <button
                type="button"
                onClick={() => toggleSessionComplete(missionSession.id)}
                aria-pressed={isMissionDone}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  isMissionDone
                    ? 'bg-[#A5B49A] text-[#203C32] border-[#A5B49A]'
                    : 'bg-transparent text-[#F5F2E9] border-[#F5F2E9]/35 hover:bg-[#F5F2E9]/10'
                }`}
              >
                <span
                  className={`w-4 h-4 flex items-center justify-center border ${
                    isMissionDone ? 'bg-[#203C32] border-[#203C32] text-[#F5F2E9]' : 'border-[#F5F2E9]/60'
                  }`}
                >
                  {isMissionDone && <Check className="w-3 h-3 animate-check-settle" />}
                </span>
                {isMissionDone ? 'Completed Today' : 'Mark Complete'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveSection('weekly')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A5B49A] hover:text-[#F5F2E9] transition-colors"
            >
              Open Week {String(activeWeek.weekNumber).padStart(2, '0')} Plan
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Weekly Progress Card (5 cols) */}
        <section
          aria-labelledby="weekly-progress-heading"
          className="lg:col-span-5 bg-[#EFECE1] border border-[#30332E]/15 p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#30332E]/70">
                WEEKLY SNAPSHOT
              </span>
              <span className="font-mono-tabular text-xs text-[#203C32] font-medium">
                {weekBounds.rangeLabel}
              </span>
            </div>
            <h2 id="weekly-progress-heading" className="text-2xl text-[#203C32] mt-1">
              {activeWeek.title}
            </h2>

            <div className="mt-5 flex items-center gap-5">
              <CircularProgress
                percentage={weekCompletionPct}
                size={96}
                strokeWidth={7}
                sublabel="Done"
              />
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-[#30332E]/70">Topics completed: </span>
                  <span className="font-mono-tabular font-semibold text-[#203C32]">
                    {weekCompletedCount} / {weekTotalCount}
                  </span>
                </div>
                <div>
                  <span className="text-[#30332E]/70">Weekly hours logged: </span>
                  <span className="font-mono-tabular font-semibold text-[#203C32]">
                    {weekCompletedCount}.0 / 5.0 hrs
                  </span>
                </div>
                <div>
                  <span className="text-[#30332E]/70">Sunday exam: </span>
                  <span
                    className={`font-mono-tabular font-semibold ${
                      latestWeekExam ? 'text-[#203C32]' : 'text-[#BC7356]'
                    }`}
                  >
                    {latestWeekExam
                      ? `${latestWeekExam.score}/${latestWeekExam.maxMarks} (${latestWeekExam.accuracyPercent}% acc)`
                      : 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* Mon - Sun weekly strip */}
            <div className="mt-6">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65 mb-2">
                Daily Activity Rhythm
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {activeWeek.sessions.map((s) => {
                  const done = state.completedSessionIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => openStudyModal(s, activeWeek.weekNumber)}
                      title={`${s.dayName}: ${s.topicTitle}`}
                      className={`py-2 text-center border text-[11px] font-mono-tabular transition-colors ${
                        done
                          ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                          : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/15 hover:border-[#203C32]'
                      }`}
                    >
                      {s.dayName.slice(0, 3)}
                    </button>
                  );
                })}
                <div
                  title="Saturday: Rest Day"
                  className="py-2 text-center border border-[#30332E]/10 bg-[#E7E1D5]/70 text-[11px] font-mono-tabular text-[#30332E]/60"
                >
                  Sat
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExamLaunchIntent({ mode: 'weekly_exam', weekNumber: activeWeek.weekNumber });
                    setActiveSection('exam');
                  }}
                  title="Sunday: Weekly Examination"
                  className={`py-2 text-center border text-[11px] font-mono-tabular transition-colors ${
                    latestWeekExam
                      ? 'bg-[#A5B49A] text-[#203C32] border-[#203C32]/30 font-semibold'
                      : 'bg-[#BC7356]/15 text-[#BC7356] border-[#BC7356]/40 hover:bg-[#BC7356]/25'
                  }`}
                >
                  Sun
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#30332E]/12 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setExamLaunchIntent({ mode: 'weekly_exam', weekNumber: activeWeek.weekNumber });
                setActiveSection('exam');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:text-[#BC7356]"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {latestWeekExam ? 'Retake / Review Sunday Exam' : 'Take Sunday Weekly Exam'}
            </button>
            <span className="font-mono-tabular text-[11px] text-[#30332E]/60">60m · 20Q</span>
          </div>
        </section>
      </div>

      {/* Motivation + Weekly Reflection Section */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Quiet Editorial Motivation */}
        <section
          aria-label="Daily Motivation"
          className="lg:col-span-5 bg-[#E7E1D5]/55 border border-[#30332E]/15 p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
                DAILY PERSPECTIVE
              </span>
              <button
                type="button"
                onClick={() => setQuoteIndex((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
                aria-label="Show another motivational note"
                className="inline-flex items-center gap-1 text-[11px] text-[#30332E]/70 hover:text-[#203C32]"
              >
                <RefreshCw className="w-3 h-3" />
                Next note
              </button>
            </div>
            <blockquote className="mt-4 font-editorial text-2xl leading-snug text-[#203C32]">
              “{currentQuote.text}”
            </blockquote>
            {currentQuote.subtext && (
              <p className="mt-2.5 text-xs text-[#30332E]/75 leading-relaxed">
                {currentQuote.subtext}
              </p>
            )}
          </div>
          <div className="mt-6 pt-3 border-t border-[#30332E]/10 text-[11px] text-[#30332E]/65 italic">
            Not just preparing for an exam. Building a better version of yourself, one hour at a time.
          </div>
        </section>

        {/* Weekly Reflection Journal */}
        <section
          aria-labelledby="weekly-reflection-heading"
          className="lg:col-span-7 bg-[#EFECE1] border border-[#30332E]/15 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#30332E]/65">
                WEEK {String(activeWeek.weekNumber).padStart(2, '0')} JOURNAL
              </span>
              <h2 id="weekly-reflection-heading" className="text-xl text-[#203C32]">
                Weekly Reflection
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                saveWeeklyReflection({
                  weekNumber: activeWeek.weekNumber,
                  learned,
                  difficult,
                  toRevise,
                  improveNextWeek,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#182E26]"
            >
              <Save className="w-3.5 h-3.5" />
              Save Reflection
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ref-learned" className="block text-[11px] font-semibold uppercase tracking-wider text-[#30332E]/75 mb-1">
                What did I learn?
              </label>
              <textarea
                id="ref-learned"
                rows={2}
                value={learned}
                onChange={(e) => setLearned(e.target.value)}
                placeholder="Core concepts that clicked..."
                className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-2.5 text-xs text-[#30332E]"
              />
            </div>
            <div>
              <label htmlFor="ref-difficult" className="block text-[11px] font-semibold uppercase tracking-wider text-[#30332E]/75 mb-1">
                What was difficult?
              </label>
              <textarea
                id="ref-difficult"
                rows={2}
                value={difficult}
                onChange={(e) => setDifficult(e.target.value)}
                placeholder="Tricky edge cases or proofs..."
                className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-2.5 text-xs text-[#30332E]"
              />
            </div>
            <div>
              <label htmlFor="ref-revise" className="block text-[11px] font-semibold uppercase tracking-wider text-[#30332E]/75 mb-1">
                What should I revise?
              </label>
              <textarea
                id="ref-revise"
                rows={2}
                value={toRevise}
                onChange={(e) => setToRevise(e.target.value)}
                placeholder="Formulas or topics needing revisit..."
                className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-2.5 text-xs text-[#30332E]"
              />
            </div>
            <div>
              <label htmlFor="ref-improve" className="block text-[11px] font-semibold uppercase tracking-wider text-[#30332E]/75 mb-1">
                What will I improve next week?
              </label>
              <textarea
                id="ref-improve"
                rows={2}
                value={improveNextWeek}
                onChange={(e) => setImproveNextWeek(e.target.value)}
                placeholder="Habit, pacing, or accuracy goal..."
                className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-2.5 text-xs text-[#30332E]"
              />
            </div>
          </div>
          {existingReflection?.updatedAt && (
            <div className="mt-2 font-mono-tabular text-[10px] text-[#30332E]/55">
              Last saved: {new Date(existingReflection.updatedAt).toLocaleString()}
            </div>
          )}
        </section>
      </div>

      {/* Fitness-Style Preparation Tracker */}
      <section aria-labelledby="fitness-tracker-heading" className="pt-4 border-t border-[#30332E]/15 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
              PREPARATION FITNESS LEDGER
            </div>
            <h2 id="fitness-tracker-heading" className="text-2xl sm:text-3xl text-[#203C32] mt-1">
              Consistency & Mastery Tracker
            </h2>
            <p className="text-xs text-[#30332E]/75 mt-1">
              Calculated directly from saved logs. Ticking a learning session is Step 1—mastery combines learning, PYQ practice, revision, and weekly exams.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('progress')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#203C32]/30 text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:bg-[#E7E1D5]"
          >
            Full Analytics
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Distinct Readiness Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
            <CircularProgress percentage={overallLearningPct} size={78} strokeWidth={6} color="#203C32" />
            <div>
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                1. Learning
              </div>
              <div className="text-sm font-semibold text-[#203C32] mt-0.5">
                {completedSessionsCount} / {totalSessionsCount} topics
              </div>
              <div className="text-[11px] text-[#30332E]/70 mt-0.5">
                Syllabus sessions completed
              </div>
            </div>
          </div>

          <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
            <CircularProgress percentage={practicePct} size={78} strokeWidth={6} color="#BC7356" />
            <div>
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                2. Question Practice
              </div>
              <div className="text-sm font-semibold text-[#203C32] mt-0.5">
                {solvedUniqueCount} / {totalQuestionsCount} Qs
              </div>
              <div className="text-[11px] text-[#30332E]/70 mt-0.5">
                {solvedCorrectCount} solved accurately
              </div>
            </div>
          </div>

          <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
            <CircularProgress percentage={revisionPct} size={78} strokeWidth={6} color="#6D8263" />
            <div>
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                3. Revision Room
              </div>
              <div className="text-sm font-semibold text-[#203C32] mt-0.5">
                {revisedCount} / {totalSessionsCount} sheets
              </div>
              <div className="text-[11px] text-[#30332E]/70 mt-0.5">
                Marked as revised
              </div>
            </div>
          </div>

          <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
            <CircularProgress percentage={avgExamScorePct} size={78} strokeWidth={6} color="#203C32" />
            <div>
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/65">
                4. Examination Avg
              </div>
              <div className="text-sm font-semibold text-[#203C32] mt-0.5">
                {state.examAttempts.length} {state.examAttempts.length === 1 ? 'attempt' : 'attempts'}
              </div>
              <div className="text-[11px] text-[#30332E]/70 mt-0.5">
                Best streak: {streaks.bestStreak}d · Consistency {dailyConsistencyPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Heatmap + Subject Progress Bars */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#EFECE1] border border-[#30332E]/15 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#203C32]" />
                <h3 className="text-lg text-[#203C32]">Activity Heatmap</h3>
              </div>
              <div className="flex items-center gap-3 font-mono-tabular text-xs">
                <span className="text-[#BC7356]">Streak: {streaks.currentStreak}d</span>
                <span className="text-[#30332E]/70">Best: {streaks.bestStreak}d</span>
              </div>
            </div>
            <ActivityHeatmap
              studyLogs={state.studyLogs}
              planStartDate={state.settings.planStartDate}
              weeksToShow={12}
            />
          </div>

          <div className="lg:col-span-7 bg-[#EFECE1] border border-[#30332E]/15 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#203C32]" />
                <h3 className="text-lg text-[#203C32]">Subject-Wise Syllabus & Revision</h3>
              </div>
              <span className="font-mono-tabular text-[11px] text-[#30332E]/65">
                <BookOpen className="w-3 h-3 inline mr-1" />Learned · <Sparkles className="w-3 h-3 inline mr-1" />Revised
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {subjectStats.map((item) => (
                <div key={item.subject}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[#30332E] truncate pr-2">{item.subject}</span>
                    <span className="font-mono-tabular text-[11px] text-[#30332E]/75 shrink-0">
                      {item.done}/{item.total} · {item.revised} rev
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#E7E1D5] border border-[#30332E]/10 overflow-hidden">
                    <div
                      className="h-full bg-[#203C32] transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
