import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  History,
  Play,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import type {
  DifficultyLevel,
  ExamAnswerRecord,
  ExamAttempt,
  ExamConfig,
  Question,
} from '../types';
import { buildExamAttempt, isAnswerAttempted, selectExamQuestions } from '../utils/examEngine';

type ExamPhase = 'lobby' | 'running' | 'results';

export const WeeklyExamPage: React.FC = () => {
  const {
    state,
    syllabusWeeks,
    allQuestions,
    examLaunchIntent,
    setExamLaunchIntent,
    saveExamAttempt,
    showToast,
  } = useApp();

  const [phase, setPhase] = useState<ExamPhase>('lobby');
  const [config, setConfig] = useState<ExamConfig>(() => {
    if (examLaunchIntent) {
      return {
        mode: examLaunchIntent.mode,
        weekNumber: examLaunchIntent.weekNumber,
        topicId: examLaunchIntent.topicId,
        durationMinutes:
          examLaunchIntent.mode === 'topic_practice'
            ? 20
            : state.settings.defaultExamDurationMinutes,
        questionCount:
          examLaunchIntent.mode === 'topic_practice'
            ? 10
            : state.settings.defaultExamQuestionCount,
        easyPercent: state.settings.difficultyMix.easy,
        mediumPercent: state.settings.difficultyMix.medium,
        hardPercent: state.settings.difficultyMix.hard,
        includeOriginalPractice: true,
        officialGateMarking: examLaunchIntent.mode === 'weekly_exam',
      };
    }
    return {
      mode: 'weekly_exam',
      weekNumber: state.activeWeekNumber,
      durationMinutes: state.settings.defaultExamDurationMinutes,
      questionCount: state.settings.defaultExamQuestionCount,
      easyPercent: state.settings.difficultyMix.easy,
      mediumPercent: state.settings.difficultyMix.medium,
      hardPercent: state.settings.difficultyMix.hard,
      includeOriginalPractice: true,
      officialGateMarking: true,
    };
  });

  useEffect(() => {
    if (examLaunchIntent) {
      setExamLaunchIntent(null);
    }
  }, [examLaunchIntent, setExamLaunchIntent]);

  // Running exam state
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ExamAnswerRecord>>({});
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [startedAtIso, setStartedAtIso] = useState('');
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const hasSubmittedRef = useRef(false);

  // Results state
  const [activeAttempt, setActiveAttempt] = useState<ExamAttempt | null>(null);
  const [reviewQuestionsSnapshot, setReviewQuestionsSnapshot] = useState<Question[]>([]);

  const selectedWeekObj =
    syllabusWeeks.find((w) => w.weekNumber === config.weekNumber) ?? syllabusWeeks[0];

  const candidatePreview = useMemo(
    () => selectExamQuestions(allQuestions, config),
    [allQuestions, config]
  );

  const finalizeAndSubmit = useCallback(
    (autoExpired = false) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      setConfirmSubmitOpen(false);

      const totalConfigured = config.durationMinutes * 60;
      const timeTaken = Math.max(1, totalConfigured - secondsLeft);
      const title =
        config.mode === 'weekly_exam'
          ? `Week ${String(config.weekNumber).padStart(2, '0')} Sunday Examination`
          : `Topic Practice: ${
              selectedWeekObj.sessions.find((s) => s.topicId === config.topicId)?.topicTitle ??
              'Selected Topic'
            }`;

      const attempt = buildExamAttempt({
        id: `exam-${Date.now()}`,
        config,
        title,
        questions: examQuestions,
        answers,
        startedAt: startedAtIso,
        submittedAt: new Date().toISOString(),
        timeTakenSeconds: timeTaken,
      });

      saveExamAttempt(attempt);
      setActiveAttempt(attempt);
      setReviewQuestionsSnapshot(examQuestions);
      setPhase('results');
      showToast(
        autoExpired
          ? 'Time expired. Examination submitted automatically.'
          : 'Examination submitted and graded.'
      );
    },
    [
      config,
      secondsLeft,
      selectedWeekObj,
      examQuestions,
      answers,
      startedAtIso,
      saveExamAttempt,
      showToast,
    ]
  );

  // Countdown timer tick
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0 && !hasSubmittedRef.current) {
      finalizeAndSubmit(true);
    }
  }, [phase, secondsLeft, finalizeAndSubmit]);

  const startExam = () => {
    const selected = selectExamQuestions(allQuestions, config);
    if (selected.length === 0) {
      showToast('No questions available for the selected configuration.');
      return;
    }
    const initAnswers: Record<string, ExamAnswerRecord> = {};
    selected.forEach((q, idx) => {
      initAnswers[q.id] = {
        questionId: q.id,
        markedForReview: false,
        visited: idx === 0,
      };
    });

    hasSubmittedRef.current = false;
    setExamQuestions(selected);
    setAnswers(initAnswers);
    setCurrentIdx(0);
    setSecondsLeft(config.durationMinutes * 60);
    setStartedAtIso(new Date().toISOString());
    setPhase('running');
  };

  const navigateQuestion = (nextIndex: number) => {
    const clamped = Math.min(Math.max(0, nextIndex), examQuestions.length - 1);
    const targetQ = examQuestions[clamped];
    if (targetQ) {
      setAnswers((prev) => ({
        ...prev,
        [targetQ.id]: {
          ...(prev[targetQ.id] ?? {
            questionId: targetQ.id,
            markedForReview: false,
            visited: true,
          }),
          visited: true,
        },
      }));
    }
    setCurrentIdx(clamped);
  };

  const updateAnswer = (qId: string, patch: Partial<ExamAnswerRecord>) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] ?? { questionId: qId, markedForReview: false, visited: true }),
        ...patch,
        visited: true,
      },
    }));
  };

  const clearResponse = (qId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        questionId: qId,
        markedForReview: prev[qId]?.markedForReview ?? false,
        visited: true,
      },
    }));
  };

  const viewPastAttempt = (attempt: ExamAttempt) => {
    const matchedQs = attempt.questionResults
      .map((r) => allQuestions.find((q) => q.id === r.questionId))
      .filter((q): q is Question => Boolean(q));
    setReviewQuestionsSnapshot(matchedQs);
    setActiveAttempt(attempt);
    setPhase('results');
  };

  // =========================================================
  // RENDER PHASE 1: LOBBY / CONFIGURATION
  // =========================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-8">
        <header className="pb-5 border-b border-[#30332E]/15">
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
            SUNDAY ASSESSMENT & TOPIC TEST ENGINE
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Weekly Examination</h1>
          <p className="text-sm text-[#30332E]/80 mt-1">
            60-minute weekly assessments strictly scoped to the active week’s topics, with GATE negative marking simulation and full post-exam analytics.
          </p>
        </header>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Exam Configuration Panel (7 cols) */}
          <section className="lg:col-span-7 bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setConfig((c) => ({
                    ...c,
                    mode: 'weekly_exam',
                    topicId: undefined,
                    durationMinutes: state.settings.defaultExamDurationMinutes,
                    questionCount: state.settings.defaultExamQuestionCount,
                    officialGateMarking: true,
                  }))
                }
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border ${
                  config.mode === 'weekly_exam'
                    ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                    : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/20'
                }`}
              >
                Sunday Weekly Exam
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfig((c) => ({
                    ...c,
                    mode: 'topic_practice',
                    topicId: c.topicId ?? selectedWeekObj.sessions[0].topicId,
                    durationMinutes: 20,
                    questionCount: 10,
                  }))
                }
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border ${
                  config.mode === 'topic_practice'
                    ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                    : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/20'
                }`}
              >
                Topic Practice Test
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Syllabus Week
                </label>
                <select
                  value={config.weekNumber}
                  onChange={(e) => {
                    const wn = Number(e.target.value);
                    const wk = syllabusWeeks.find((w) => w.weekNumber === wn);
                    setConfig((c) => ({
                      ...c,
                      weekNumber: wn,
                      topicId:
                        c.mode === 'topic_practice' ? wk?.sessions[0]?.topicId : undefined,
                    }));
                  }}
                  className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
                >
                  {syllabusWeeks.map((w) => (
                    <option key={w.weekNumber} value={w.weekNumber}>
                      Week {String(w.weekNumber).padStart(2, '0')}: {w.title}
                    </option>
                  ))}
                </select>
              </div>

              {config.mode === 'topic_practice' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                    Specific Topic
                  </label>
                  <select
                    value={config.topicId ?? ''}
                    onChange={(e) => setConfig((c) => ({ ...c, topicId: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
                  >
                    {selectedWeekObj.sessions.map((s) => (
                      <option key={s.topicId} value={s.topicId}>
                        {s.dayName}: {s.topicTitle}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={config.durationMinutes}
                  onChange={(e) =>
                    setConfig((c) => ({
                      ...c,
                      durationMinutes: Math.max(5, Number(e.target.value)),
                    }))
                  }
                  className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Target Question Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={65}
                  value={config.questionCount}
                  onChange={(e) =>
                    setConfig((c) => ({
                      ...c,
                      questionCount: Math.max(1, Number(e.target.value)),
                    }))
                  }
                  className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
                />
              </div>
            </div>

            {/* Difficulty distribution */}
            <div className="pt-2 border-t border-[#30332E]/10 space-y-2">
              <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/75">
                Target Difficulty Mix (Easy / Medium / Hard %)
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] mb-1">Easy %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={config.easyPercent}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, easyPercent: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-1.5 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] mb-1">Medium %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={config.mediumPercent}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, mediumPercent: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-1.5 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] mb-1">Hard %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={config.hardPercent}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, hardPercent: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-1.5 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            {/* Marking & Question Source Toggles */}
            <div className="space-y-2 pt-2 border-t border-[#30332E]/10 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.officialGateMarking}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, officialGateMarking: e.target.checked }))
                  }
                />
                <span>
                  Apply Official GATE Negative Marking (-1/3 on 1M MCQ, -2/3 on 2M MCQ; 0 on MSQ/NAT)
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.includeOriginalPractice}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, includeOriginalPractice: e.target.checked }))
                  }
                />
                <span>
                  Supplement Verified PYQs with clearly labelled Original Practice Questions
                </span>
              </label>
            </div>

            {/* Readiness summary & Launch */}
            <div className="p-4 bg-[#FAF8F2] border border-[#30332E]/15 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono-tabular text-xs font-semibold text-[#203C32]">
                  Ready: {candidatePreview.length} question{candidatePreview.length === 1 ? '' : 's'} matched
                </div>
                <div className="text-[11px] text-[#30332E]/70 mt-0.5">
                  {candidatePreview.length === 0
                    ? 'No questions matched. Enable Original Practice or import Verified PYQs.'
                    : `Covers Week ${String(config.weekNumber).padStart(2, '0')} (${selectedWeekObj.title})`}
                </div>
              </div>
              <button
                type="button"
                disabled={candidatePreview.length === 0}
                onClick={startExam}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#BC7356] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#A66045] disabled:opacity-40"
              >
                <Play className="w-3.5 h-3.5" />
                Begin Examination
              </button>
            </div>
          </section>

          {/* Past Attempts History (5 cols) */}
          <section className="lg:col-span-5 bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#203C32]" />
              <h2 className="text-xl text-[#203C32]">Examination History</h2>
            </div>

            {state.examAttempts.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-[#30332E]/20 p-4">
                <p className="text-sm text-[#30332E]/75">No examinations attempted yet.</p>
                <p className="text-xs text-[#30332E]/60 mt-1">
                  Complete your Week 01 topics and take your first 60-minute assessment to track accuracy over time.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {state.examAttempts.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => viewPastAttempt(att)}
                    className="w-full text-left p-3.5 bg-[#F5F2E9] border border-[#30332E]/15 hover:border-[#203C32] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tabular uppercase text-[#BC7356]">
                      <span>{att.mode === 'weekly_exam' ? 'WEEKLY EXAM' : 'TOPIC TEST'}</span>
                      <span>{new Date(att.submittedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-sm font-semibold text-[#203C32] mt-0.5">{att.title}</div>
                    <div className="mt-1.5 flex items-center justify-between font-mono-tabular text-xs text-[#30332E]/80">
                      <span>
                        Score: <strong>{att.score}</strong> / {att.maxMarks}
                      </span>
                      <span>Accuracy: {att.accuracyPercent}%</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // =========================================================
  // RENDER PHASE 2: ACTIVE EXAMINATION INTERFACE
  // =========================================================
  if (phase === 'running') {
    const currentQ = examQuestions[currentIdx];
    const currentAns = answers[currentQ.id];
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    const isLowTime = secondsLeft <= 300;

    const answeredCount = examQuestions.filter((q) => isAnswerAttempted(q, answers[q.id])).length;
    const markedCount = examQuestions.filter((q) => answers[q.id]?.markedForReview).length;
    const unansweredCount = examQuestions.length - answeredCount;

    return (
      <div className="space-y-5">
        {/* Sticky Top Exam Console (offset below mobile header on small screens) */}
        <div className="sticky top-[53px] lg:top-0 z-20 bg-[#203C32] text-[#F5F2E9] px-5 py-3.5 border border-[#203C32] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[#A5B49A]">
              {config.mode === 'weekly_exam'
                ? 'SUNDAY WEEKLY EXAMINATION · GATE SIMULATION'
                : 'TOPIC PRACTICE ASSESSMENT'}
            </div>
            <div className="text-sm font-medium mt-0.5">
              Question {currentIdx + 1} of {examQuestions.length} · Week {String(config.weekNumber).padStart(2, '0')}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 font-mono-tabular text-base font-semibold border ${
                isLowTime
                  ? 'bg-[#BC7356] border-[#F5F2E9]/30 text-[#F5F2E9]'
                  : 'bg-[#172C24] border-[#A5B49A]/35 text-[#F5F2E9]'
              }`}
              aria-live="polite"
            >
              <Clock className="w-4 h-4" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>

            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="px-4 py-2 bg-[#BC7356] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#A66045]"
            >
              Submit Examination
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Question Workspace (8 cols) */}
          <div className="lg:col-span-8 bg-[#FAF8F2] border border-[#30332E]/20 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#30332E]/12 font-mono-tabular text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#203C32] text-[#F5F2E9] font-semibold">
                  Q.{currentIdx + 1}
                </span>
                <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                  {currentQ.type}
                </span>
                <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                  {currentQ.difficulty}
                </span>
                <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15 text-[#BC7356] font-semibold">
                  +{currentQ.marks}M
                  {config.officialGateMarking && currentQ.type === 'MCQ'
                    ? ` / -${currentQ.marks === 1 ? '0.33' : '0.67'}M`
                    : ' / 0 neg'}
                </span>
              </div>
              <span className="text-[11px] text-[#30332E]/65">
                {currentQ.origin === 'verified_pyq'
                  ? `GATE ${currentQ.year}`
                  : 'ORIGINAL PRACTICE'}
              </span>
            </div>

            <p className="text-base text-[#30332E] leading-relaxed">{currentQ.statement}</p>

            {currentQ.codeSnippet && (
              <pre className="p-4 bg-[#203C32] text-[#F5F2E9] font-mono-tabular text-xs overflow-x-auto leading-relaxed">
                <code>{currentQ.codeSnippet}</code>
              </pre>
            )}

            {/* Answer Controls */}
            {currentQ.type === 'MCQ' && currentQ.options && (
              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const selected = currentAns?.selectedIndex === idx;
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-3 p-3.5 border text-sm cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#E7E1D5] border-[#203C32]'
                          : 'bg-[#F5F2E9] border-[#30332E]/20 hover:border-[#203C32]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`exam-q-${currentQ.id}`}
                        checked={selected}
                        onChange={() => updateAnswer(currentQ.id, { selectedIndex: idx })}
                        className="mt-1"
                      />
                      <span className="font-mono-tabular font-semibold text-xs mt-0.5 text-[#203C32]">
                        ({String.fromCharCode(65 + idx)})
                      </span>
                      <span className="flex-1">{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'MSQ' && currentQ.options && (
              <div className="space-y-2.5">
                <div className="font-mono-tabular text-[11px] text-[#30332E]/70">
                  Select ALL correct options (no partial marks, no negative marking):
                </div>
                {currentQ.options.map((opt, idx) => {
                  const list = currentAns?.selectedIndices ?? [];
                  const selected = list.includes(idx);
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-3 p-3.5 border text-sm cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#E7E1D5] border-[#203C32]'
                          : 'bg-[#F5F2E9] border-[#30332E]/20 hover:border-[#203C32]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...list, idx]
                            : list.filter((i) => i !== idx);
                          updateAnswer(currentQ.id, { selectedIndices: next });
                        }}
                        className="mt-1"
                      />
                      <span className="font-mono-tabular font-semibold text-xs mt-0.5 text-[#203C32]">
                        ({String.fromCharCode(65 + idx)})
                      </span>
                      <span className="flex-1">{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'NAT' && (
              <div className="max-w-xs space-y-1.5">
                <label
                  htmlFor="exam-nat-input"
                  className="block font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/75"
                >
                  Numerical Answer (NAT)
                </label>
                <input
                  id="exam-nat-input"
                  type="text"
                  inputMode="decimal"
                  value={currentAns?.numericInput ?? ''}
                  onChange={(e) => updateAnswer(currentQ.id, { numericInput: e.target.value })}
                  placeholder="Enter exact number or decimal"
                  className="w-full px-3.5 py-2.5 bg-[#F5F2E9] border border-[#30332E]/25 font-mono-tabular text-base"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#30332E]/12 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateAnswer(currentQ.id, {
                      markedForReview: !currentAns?.markedForReview,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border ${
                    currentAns?.markedForReview
                      ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
                      : 'bg-[#EFECE1] text-[#30332E] border-[#30332E]/20 hover:bg-[#E7E1D5]'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {currentAns?.markedForReview ? 'Marked for Review' : 'Mark for Review'}
                </button>
                <button
                  type="button"
                  onClick={() => clearResponse(currentQ.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#30332E]/20 bg-[#F5F2E9] hover:bg-[#E7E1D5]"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Clear Response
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => navigateQuestion(currentIdx - 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#203C32]/25 bg-[#EFECE1] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= examQuestions.length - 1}
                  onClick={() => navigateQuestion(currentIdx + 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider bg-[#203C32] text-[#F5F2E9] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Question Navigation Palette (4 cols) */}
          <aside className="lg:col-span-4 bg-[#EFECE1] border border-[#30332E]/15 p-5 space-y-4">
            <h2 className="font-mono-tabular text-xs uppercase tracking-wider font-semibold text-[#203C32]">
              Question Palette
            </h2>

            <div className="grid grid-cols-5 gap-2">
              {examQuestions.map((q, idx) => {
                const ans = answers[q.id];
                const attempted = isAnswerAttempted(q, ans);
                const marked = Boolean(ans?.markedForReview);
                const visited = Boolean(ans?.visited);
                const isCurrent = idx === currentIdx;

                let cls = 'bg-[#F5F2E9] text-[#30332E]/70 border-[#30332E]/20';
                if (attempted && marked) {
                  cls = 'bg-[#203C32] text-[#F5F2E9] border-[#BC7356] ring-2 ring-[#BC7356]';
                } else if (marked) {
                  cls = 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]';
                } else if (attempted) {
                  cls = 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]';
                } else if (visited) {
                  cls = 'bg-[#E7E1D5] text-[#30332E] border-[#30332E]/40';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => navigateQuestion(idx)}
                    aria-label={`Jump to question ${idx + 1}`}
                    className={`h-9 font-mono-tabular text-xs font-semibold border transition-colors ${cls} ${
                      isCurrent ? 'outline-2 outline-offset-2 outline-[#203C32]' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#30332E]/12 space-y-1.5 text-[11px] text-[#30332E]/80">
              <div className="flex justify-between">
                <span>Answered:</span>
                <span className="font-mono-tabular font-semibold">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Unanswered:</span>
                <span className="font-mono-tabular font-semibold">{unansweredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Marked for Review:</span>
                <span className="font-mono-tabular font-semibold text-[#BC7356]">{markedCount}</span>
              </div>
            </div>
          </aside>
        </div>

        <ConfirmDialog
          open={confirmSubmitOpen}
          title="Submit Examination?"
          description={`You have answered ${answeredCount} of ${examQuestions.length} questions (${unansweredCount} unanswered, ${markedCount} marked for review). Once submitted, answers are locked and graded immediately.`}
          confirmLabel="Submit Final Answers"
          cancelLabel="Return to Exam"
          onConfirm={() => finalizeAndSubmit(false)}
          onCancel={() => setConfirmSubmitOpen(false)}
        />
      </div>
    );
  }

  // =========================================================
  // RENDER PHASE 3: RESULTS & PERFORMANCE BREAKDOWN
  // =========================================================
  if (!activeAttempt) return null;

  const topicBreakdown = activeAttempt.questionResults.reduce<
    Record<string, { title: string; correct: number; total: number; marks: number; maxMarks: number }>
  >((acc, r) => {
    if (!acc[r.topicId]) {
      acc[r.topicId] = { title: r.topicTitle, correct: 0, total: 0, marks: 0, maxMarks: 0 };
    }
    acc[r.topicId].total += 1;
    acc[r.topicId].maxMarks += r.marks;
    acc[r.topicId].marks = Math.round((acc[r.topicId].marks + r.marksAwarded) * 100) / 100;
    if (r.status === 'correct') acc[r.topicId].correct += 1;
    return acc;
  }, {});

  const diffBreakdown = (['Easy', 'Medium', 'Hard'] as DifficultyLevel[]).map((diff) => {
    const items = activeAttempt.questionResults.filter((r) => r.difficulty === diff);
    const correct = items.filter((r) => r.status === 'correct').length;
    return { diff, total: items.length, correct };
  });

  const minsTaken = Math.floor(activeAttempt.timeTakenSeconds / 60);
  const secsTaken = activeAttempt.timeTakenSeconds % 60;

  return (
    <div className="space-y-7">
      <header className="pb-5 border-b border-[#30332E]/15 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] px-2.5 py-0.5 bg-[#203C32] text-[#F5F2E9]">
              {activeAttempt.officialGateMarking
                ? 'OFFICIAL GATE MARKING SIMULATION'
                : 'CUSTOM PRACTICE SCORING (NO NEGATIVE MARKING)'}
            </span>
            {activeAttempt.containsOriginalPractice && (
              <span className="font-mono-tabular text-[10px] px-2 py-0.5 bg-[#E7E1D5] border border-[#30332E]/20 text-[#30332E]">
                INCLUDES ORIGINAL PRACTICE ITEMS
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-2">{activeAttempt.title}</h1>
          <p className="font-mono-tabular text-xs text-[#30332E]/70 mt-1">
            Submitted {new Date(activeAttempt.submittedAt).toLocaleString()} · Time taken:{' '}
            {minsTaken}m {secsTaken}s
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPhase('lobby')}
          className="px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
        >
          Back to Exam Lobby
        </button>
      </header>

      {/* Score KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-[#203C32] text-[#F5F2E9] p-4">
          <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#A5B49A]">
            Total Score
          </div>
          <div className="font-mono-tabular text-2xl font-semibold mt-1">
            {activeAttempt.score} <span className="text-sm text-[#A5B49A]">/ {activeAttempt.maxMarks}</span>
          </div>
        </div>
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4">
          <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/70">
            Correct
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#203C32] mt-1">
            {activeAttempt.correctCount}
          </div>
        </div>
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4">
          <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/70">
            Incorrect
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#BC7356] mt-1">
            {activeAttempt.incorrectCount}
          </div>
        </div>
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4">
          <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/70">
            Unattempted
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#30332E] mt-1">
            {activeAttempt.unattemptedCount}
          </div>
        </div>
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4">
          <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/70">
            Accuracy
          </div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#203C32] mt-1">
            {activeAttempt.accuracyPercent}%
          </div>
        </div>
      </div>

      {/* Topic-wise & Difficulty-wise Analytics */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5">
          <h2 className="text-lg text-[#203C32] mb-3">Topic-Wise Performance</h2>
          <div className="space-y-2.5">
            {Object.values(topicBreakdown).map((tb) => (
              <div key={tb.title} className="p-3 bg-[#F5F2E9] border border-[#30332E]/10 text-xs">
                <div className="flex justify-between font-medium text-[#203C32]">
                  <span>{tb.title}</span>
                  <span className="font-mono-tabular">
                    {tb.correct}/{tb.total} · {tb.marks}/{tb.maxMarks}M
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5">
          <h2 className="text-lg text-[#203C32] mb-3">Difficulty-Wise Breakdown</h2>
          <div className="space-y-2.5">
            {diffBreakdown.map((db) => (
              <div
                key={db.diff}
                className="flex items-center justify-between p-3 bg-[#F5F2E9] border border-[#30332E]/10 text-xs"
              >
                <span className="font-medium text-[#203C32]">{db.diff}</span>
                <span className="font-mono-tabular">
                  {db.total === 0 ? 'No items' : `${db.correct} / ${db.total} correct`}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-[#E7E1D5]/70 text-[11px] text-[#30332E]/80 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#203C32] shrink-0 mt-0.5" />
            <span>
              {activeAttempt.officialGateMarking
                ? 'GATE marking applied: -1/3 for wrong 1-mark MCQ, -2/3 for wrong 2-mark MCQ, 0 penalty for MSQ and NAT.'
                : 'Practice test scoring applied: zero negative marking.'}
            </span>
          </div>
        </div>
      </div>

      {/* Detailed Solutions Review */}
      <section className="space-y-4">
        <h2 className="text-2xl text-[#203C32]">Detailed Answer Key & Explanations</h2>
        {activeAttempt.questionResults.map((res, idx) => {
          const fullQ = reviewQuestionsSnapshot.find((q) => q.id === res.questionId);
          return (
            <article
              key={res.questionId}
              className="bg-[#FAF8F2] border border-[#30332E]/15 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#30332E]/10 font-mono-tabular text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#203C32]">Q{idx + 1}</span>
                  <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                    {res.type} · {res.difficulty} · {res.marks}M
                  </span>
                  <span className="text-[#30332E]/70">{res.topicTitle}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    res.status === 'correct'
                      ? 'text-[#203C32]'
                      : res.status === 'incorrect'
                      ? 'text-[#BC7356]'
                      : 'text-[#30332E]/65'
                  }`}
                >
                  {res.status === 'correct' && <CheckCircle2 className="w-4 h-4" />}
                  {res.status === 'incorrect' && <XCircle className="w-4 h-4" />}
                  {res.status === 'unattempted' && <AlertCircle className="w-4 h-4" />}
                  {res.status.toUpperCase()} ({res.marksAwarded >= 0 ? `+${res.marksAwarded.toFixed(2)}` : res.marksAwarded.toFixed(2)}M)
                </span>
              </div>

              {fullQ && (
                <>
                  <p className="text-sm text-[#30332E]">{fullQ.statement}</p>
                  {fullQ.codeSnippet && (
                    <pre className="p-3 bg-[#203C32] text-[#F5F2E9] font-mono-tabular text-xs overflow-x-auto">
                      <code>{fullQ.codeSnippet}</code>
                    </pre>
                  )}
                </>
              )}

              <div className="grid sm:grid-cols-2 gap-3 font-mono-tabular text-xs">
                <div className="p-2.5 bg-[#EFECE1] border border-[#30332E]/10">
                  Your Response: <strong>{res.userAnswerDisplay}</strong>
                </div>
                <div className="p-2.5 bg-[#A5B49A]/25 border border-[#203C32]/20 text-[#203C32]">
                  Correct Answer: <strong>{res.correctAnswerDisplay}</strong>
                </div>
              </div>

              {fullQ && (
                <p className="text-xs sm:text-sm text-[#30332E]/85 bg-[#EFECE1]/60 p-3 border-l-2 border-[#203C32]">
                  {fullQ.explanation}
                </p>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
};
