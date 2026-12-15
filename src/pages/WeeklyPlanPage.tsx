import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Coffee,
  Edit3,
  FileQuestion,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SyllabusWeek } from '../types';
import { formatReadableDate, getSessionDate, getWeekDateBounds } from '../utils/dateUtils';

export const WeeklyPlanPage: React.FC = () => {
  const {
    state,
    syllabusWeeks,
    allQuestions,
    setActiveWeekNumber,
    toggleSessionComplete,
    openStudyModal,
    navigateToTopicLearn,
    navigateToTopicPyqs,
    navigateToTopicRevision,
    navigateToTopicPracticeTest,
    setExamLaunchIntent,
    setActiveSection,
    saveCustomWeek,
    resetCustomWeek,
  } = useApp();

  const activeWeekNumber = state.activeWeekNumber;
  const activeWeek =
    syllabusWeeks.find((w) => w.weekNumber === activeWeekNumber) ?? syllabusWeeks[0];

  const weekBounds = getWeekDateBounds(state.settings.planStartDate, activeWeek.weekNumber);
  const completedInWeek = activeWeek.sessions.filter((s) =>
    state.completedSessionIds.includes(s.id)
  ).length;
  const weekPct = Math.round((completedInWeek / activeWeek.sessions.length) * 100);

  const weekExamAttempts = state.examAttempts.filter(
    (a) => a.mode === 'weekly_exam' && a.weekNumber === activeWeek.weekNumber
  );
  const weekQuestionsCount = allQuestions.filter((q) => q.weekNumber === activeWeek.weekNumber).length;

  // Inline provisional syllabus editor state
  const [editingWeek, setEditingWeek] = useState(false);
  const [draftWeek, setDraftWeek] = useState<SyllabusWeek | null>(null);

  const startEditing = () => {
    setDraftWeek(JSON.parse(JSON.stringify(activeWeek)) as SyllabusWeek);
    setEditingWeek(true);
  };

  const handleSaveEdit = () => {
    if (!draftWeek) return;
    saveCustomWeek(draftWeek);
    setEditingWeek(false);
    setDraftWeek(null);
  };

  return (
    <div className="space-y-7">
      {/* Top Navigation Bar: STRICTLY ONE WEEK AT A TIME */}
      <div className="pb-5 border-b border-[#30332E]/15 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
              PHASE {activeWeek.phaseNumber} · {activeWeek.phaseTitle.toUpperCase()}
            </span>
            {activeWeek.isCustomEdited && (
              <span className="font-mono-tabular text-[10px] px-2 py-0.5 bg-[#A5B49A]/30 text-[#203C32] border border-[#203C32]/20">
                CUSTOMIZED
              </span>
            )}
          </div>
          <div className="mt-1.5 flex items-baseline gap-3">
            <span className="font-mono-tabular text-sm font-semibold px-2.5 py-1 bg-[#203C32] text-[#F5F2E9]">
              WEEK {String(activeWeek.weekNumber).padStart(2, '0')}
            </span>
            <h1 className="text-2xl sm:text-4xl text-[#203C32]">{activeWeek.title}</h1>
          </div>
          <p className="font-mono-tabular text-xs text-[#30332E]/75 mt-2">
            {weekBounds.rangeLabel} · Primary Subject: <strong className="text-[#203C32]">{activeWeek.primarySubject}</strong>
          </p>
        </div>

        {/* Week Switcher Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={activeWeekNumber <= 1}
            onClick={() => {
              setEditingWeek(false);
              setActiveWeekNumber(activeWeekNumber - 1);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#203C32]/25 bg-[#EFECE1] text-[#203C32] hover:bg-[#E7E1D5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Week
          </button>

          <label className="sr-only" htmlFor="compact-week-selector">
            Jump to week
          </label>
          <select
            id="compact-week-selector"
            value={activeWeekNumber}
            onChange={(e) => {
              setEditingWeek(false);
              setActiveWeekNumber(Number(e.target.value));
            }}
            className="px-3 py-2 text-xs font-mono-tabular bg-[#F5F2E9] border border-[#203C32]/25 text-[#203C32]"
          >
            {syllabusWeeks.map((w) => (
              <option key={w.weekNumber} value={w.weekNumber}>
                Wk {String(w.weekNumber).padStart(2, '0')}: {w.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={activeWeekNumber >= syllabusWeeks.length}
            onClick={() => {
              setEditingWeek(false);
              setActiveWeekNumber(activeWeekNumber + 1);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#203C32]/25 bg-[#EFECE1] text-[#203C32] hover:bg-[#E7E1D5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next Week
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* B. Weekly Learning Objective + Progress Strip */}
      <section className="bg-[#EFECE1] border border-[#30332E]/15 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[#30332E]/65">
              WEEKLY LEARNING OBJECTIVE (PROVISIONAL GATE 2028 ROADMAP)
            </div>
            <p className="text-sm sm:text-base text-[#30332E] mt-1.5 leading-relaxed">
              {activeWeek.weeklyObjective}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-[#30332E]/70">
              <span>Mon–Fri: 60 min/day (35m concepts · 15m practice · 10m revision/notes)</span>
              <span>·</span>
              <button
                type="button"
                onClick={editingWeek ? () => setEditingWeek(false) : startEditing}
                className="inline-flex items-center gap-1 text-[#203C32] underline underline-offset-4 hover:text-[#BC7356]"
              >
                <Edit3 className="w-3 h-3" />
                {editingWeek ? 'Cancel Edit' : 'Customize Week Plan'}
              </button>
              {activeWeek.isCustomEdited && (
                <button
                  type="button"
                  onClick={() => resetCustomWeek(activeWeek.weekNumber)}
                  className="inline-flex items-center gap-1 text-[#BC7356] underline underline-offset-4"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restore Default
                </button>
              )}
            </div>
          </div>

          <div className="lg:text-right shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-[#30332E]/10">
            <div className="font-mono-tabular text-2xl font-semibold text-[#203C32]">
              {completedInWeek} / {activeWeek.sessions.length}
              <span className="text-sm text-[#30332E]/65 ml-2">({weekPct}%)</span>
            </div>
            <div className="w-40 h-1.5 bg-[#D8D1C2] mt-1.5 lg:ml-auto">
              <div
                className="h-full bg-[#203C32] transition-all duration-300"
                style={{ width: `${weekPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Provisional Week Editor Panel (if opened) */}
      {editingWeek && draftWeek && (
        <section className="bg-[#F5F2E9] border-2 border-[#203C32] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg text-[#203C32]">
              Customize Week {String(draftWeek.weekNumber).padStart(2, '0')} Syllabus
            </h3>
            <button type="button" onClick={() => setEditingWeek(false)} aria-label="Close editor">
              <X className="w-4 h-4 text-[#30332E]" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                Week Title
              </label>
              <input
                type="text"
                value={draftWeek.title}
                onChange={(e) => setDraftWeek({ ...draftWeek, title: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#30332E]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                Weekly Objective
              </label>
              <input
                type="text"
                value={draftWeek.weeklyObjective}
                onChange={(e) => setDraftWeek({ ...draftWeek, weeklyObjective: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#30332E]/20 text-sm"
              />
            </div>
          </div>
          <div className="space-y-2.5">
            {draftWeek.sessions.map((s, idx) => (
              <div key={s.id} className="grid sm:grid-cols-12 gap-2 p-2.5 bg-[#EFECE1] border border-[#30332E]/10">
                <div className="sm:col-span-2 font-mono-tabular text-xs font-semibold flex items-center text-[#203C32]">
                  {s.dayName}
                </div>
                <input
                  type="text"
                  value={s.topicTitle}
                  onChange={(e) => {
                    const next = [...draftWeek.sessions];
                    next[idx] = { ...s, topicTitle: e.target.value };
                    setDraftWeek({ ...draftWeek, sessions: next });
                  }}
                  className="sm:col-span-4 px-2.5 py-1.5 bg-white border border-[#30332E]/20 text-xs"
                  aria-label={`${s.dayName} topic title`}
                />
                <input
                  type="text"
                  value={s.learningObjective}
                  onChange={(e) => {
                    const next = [...draftWeek.sessions];
                    next[idx] = { ...s, learningObjective: e.target.value };
                    setDraftWeek({ ...draftWeek, sessions: next });
                  }}
                  className="sm:col-span-6 px-2.5 py-1.5 bg-white border border-[#30332E]/20 text-xs"
                  aria-label={`${s.dayName} learning objective`}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingWeek(false)}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-[#30332E]/25"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
            >
              <Save className="w-3.5 h-3.5" />
              Save Week Changes
            </button>
          </div>
        </section>
      )}

      {/* C. Five Daily Learning Sessions (Monday - Friday) */}
      <section aria-labelledby="daily-sessions-heading" className="space-y-3.5">
        <h2 id="daily-sessions-heading" className="text-xl text-[#203C32]">
          Monday – Friday Daily Sessions (60 Minutes Each)
        </h2>

        <div className="space-y-3">
          {activeWeek.sessions.map((session) => {
            const isDone = state.completedSessionIds.includes(session.id);
            const isRevised = state.revisedTopicIds.includes(session.topicId);
            const sessionDate = getSessionDate(
              state.settings.planStartDate,
              activeWeek.weekNumber,
              session.dayIndex
            );

            return (
              <article
                key={session.id}
                className={`border transition-colors p-5 ${
                  isDone
                    ? 'bg-[#EFECE1]/90 border-[#203C32]/35'
                    : 'bg-[#FAF8F2] border-[#30332E]/15 hover:border-[#203C32]/40'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left: Checkbox + Topic Content */}
                  <div className="flex items-start gap-4 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleSessionComplete(session.id)}
                      aria-label={`Mark ${session.dayName} (${session.topicTitle}) as ${isDone ? 'incomplete' : 'complete'}`}
                      aria-pressed={isDone}
                      className={`mt-1 w-6 h-6 shrink-0 border flex items-center justify-center transition-colors ${
                        isDone
                          ? 'bg-[#203C32] border-[#203C32] text-[#F5F2E9]'
                          : 'bg-[#F5F2E9] border-[#203C32]/40 hover:border-[#203C32]'
                      }`}
                    >
                      {isDone && <Check className="w-4 h-4 animate-check-settle" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="font-mono-tabular font-semibold uppercase tracking-wider text-[#BC7356]">
                          {session.dayName} · {formatReadableDate(sessionDate, false)}
                        </span>
                        <span className="text-[#30332E]/40">|</span>
                        <span className="font-mono-tabular text-[11px] text-[#30332E]/70">
                          {session.studyMinutes} min (35m + 15m + 10m)
                        </span>
                        {isRevised && (
                          <span className="font-mono-tabular text-[10px] px-2 py-0.5 bg-[#A5B49A]/35 text-[#203C32]">
                            REVISED
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-xl mt-1 ${
                          isDone ? 'text-[#203C32]/80' : 'text-[#203C32]'
                        }`}
                      >
                        {session.topicTitle}
                      </h3>

                      <p className="text-sm text-[#30332E]/85 mt-1.5 leading-relaxed">
                        {session.learningObjective}
                      </p>

                      {/* Key subtopics */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {session.keySubtopics.map((sub) => (
                          <span
                            key={sub}
                            className="text-[11px] px-2.5 py-0.5 bg-[#E7E1D5]/75 border border-[#30332E]/10 text-[#30332E]/85"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Start Learning + 4 Topic Action Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2.5 shrink-0 pl-10 lg:pl-0">
                    <button
                      type="button"
                      onClick={() => openStudyModal(session, activeWeek.weekNumber)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24] transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start Learning
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigateToTopicLearn(session, activeWeek.weekNumber)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-[#30332E]/20 bg-[#F5F2E9] hover:bg-[#E7E1D5]"
                      >
                        <BookOpen className="w-3 h-3" />
                        Learn
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToTopicPyqs(session.topicId, session.subject)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-[#30332E]/20 bg-[#F5F2E9] hover:bg-[#E7E1D5]"
                      >
                        <FileQuestion className="w-3 h-3" />
                        PYQs
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToTopicRevision(session.topicId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-[#30332E]/20 bg-[#F5F2E9] hover:bg-[#E7E1D5]"
                      >
                        <Sparkles className="w-3 h-3" />
                        Quick Revision
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToTopicPracticeTest(session.topicId, activeWeek.weekNumber)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-[#30332E]/20 bg-[#F5F2E9] hover:bg-[#E7E1D5]"
                      >
                        <ClipboardCheck className="w-3 h-3" />
                        Practice Test
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* D & E: Weekend Structure (Saturday Rest Day + Sunday Weekly Exam) */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* D. Saturday Rest Day */}
        <section className="bg-[#E7E1D5]/60 border border-[#30332E]/15 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#30332E]/70">
                SATURDAY · {formatReadableDate(weekBounds.weekSaturday, false).toUpperCase()}
              </span>
              <Coffee className="w-4 h-4 text-[#203C32]/70" />
            </div>
            <h3 className="text-2xl text-[#203C32] mt-2">Complete Cheat & Rest Day</h3>
            <p className="text-sm text-[#30332E]/85 mt-2 leading-relaxed italic">
              “Rest is part of the journey.”
            </p>
            <p className="text-xs text-[#30332E]/75 mt-2">
              No mandatory learning sessions. No examinations. Step back, recharge your curiosity, and let the week’s concepts settle before Sunday’s checkpoint.
            </p>
          </div>
          <div className="mt-5 pt-3 border-t border-[#30332E]/10 font-mono-tabular text-[11px] text-[#203C32]/75">
            Designated off-day · Preserves your active study streak automatically.
          </div>
        </section>

        {/* E. Sunday Weekly Examination */}
        <section className="bg-[#203C32] text-[#F5F2E9] border border-[#203C32] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#A5B49A]">
                SUNDAY · {formatReadableDate(weekBounds.weekSunday, false).toUpperCase()}
              </span>
              <ClipboardCheck className="w-4 h-4 text-[#A5B49A]" />
            </div>
            <h3 className="text-2xl mt-2">Week {String(activeWeek.weekNumber).padStart(2, '0')} Examination</h3>
            <p className="text-xs text-[#E7E1D5]/85 mt-2 leading-relaxed">
              60-minute online assessment drawn strictly from Week {String(activeWeek.weekNumber).padStart(2, '0')} topics. Mixes MCQ, MSQ, and NAT under GATE marking rules.
            </p>

            <div className="mt-4 flex flex-wrap gap-3 font-mono-tabular text-xs text-[#E7E1D5]">
              <span className="px-2.5 py-1 bg-[#F5F2E9]/10 border border-[#F5F2E9]/20">
                {weekQuestionsCount} questions available
              </span>
              {weekExamAttempts[0] && (
                <span className="px-2.5 py-1 bg-[#A5B49A]/25 border border-[#A5B49A]/40 text-[#F5F2E9]">
                  Best recent: {weekExamAttempts[0].score}/{weekExamAttempts[0].maxMarks}
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F5F2E9]/15 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setExamLaunchIntent({ mode: 'weekly_exam', weekNumber: activeWeek.weekNumber });
                setActiveSection('exam');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#BC7356] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#A66045] transition-colors"
            >
              Start Sunday Examination
            </button>
            <span className="font-mono-tabular text-[11px] text-[#A5B49A]">60 MIN</span>
          </div>
        </section>
      </div>
    </div>
  );
};
