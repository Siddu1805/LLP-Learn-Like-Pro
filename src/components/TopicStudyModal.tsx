import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Clock, FileQuestion, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { DailySession } from '../types';

interface TopicStudyModalProps {
  session: DailySession;
  weekNumber: number;
  onClose: () => void;
}

const SEGMENTS = [
  { key: 'concepts', label: 'Concepts', minutes: 35, detail: 'Read core theory, definitions, and trace small dry-run examples.' },
  { key: 'practice', label: 'Practice', minutes: 15, detail: 'Solve targeted topic questions without peeking at solutions.' },
  { key: 'notes', label: 'Revision & Notes', minutes: 10, detail: 'Distill key traps and formulas into your personal journal.' },
] as const;

export const TopicStudyModal: React.FC<TopicStudyModalProps> = ({ session, weekNumber, onClose }) => {
  const {
    state,
    toggleSessionComplete,
    savePersonalTopicNote,
    navigateToTopicPyqs,
    navigateToTopicRevision,
    navigateToTopicPracticeTest,
    showToast,
  } = useApp();

  const [activeSegIdx, setActiveSegIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(SEGMENTS[0].minutes * 60);
  const [running, setRunning] = useState(false);
  const [noteDraft, setNoteDraft] = useState(() => state.personalTopicNotes[session.topicId] ?? '');

  const isCompleted = state.completedSessionIds.includes(session.id);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const selectSegment = (idx: number) => {
    setRunning(false);
    setActiveSegIdx(idx);
    setSecondsLeft(SEGMENTS[idx].minutes * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTimer = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#203C32]/45"
      role="dialog"
      aria-modal="true"
      aria-label={`Study studio for ${session.topicTitle}`}
    >
      <div className="min-h-full flex items-start sm:items-center justify-center p-3 sm:p-6">
        <div className="w-full max-w-3xl bg-[#F5F2E9] border border-[#203C32]/25 shadow-md my-auto">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 bg-[#203C32] text-[#F5F2E9]">
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#A5B49A]">
              WEEK {String(weekNumber).padStart(2, '0')} · {session.dayName.toUpperCase()} · 60-MINUTE BLOCK
            </div>
            <h2 className="text-2xl mt-1 leading-snug">{session.topicTitle}</h2>
            <p className="text-xs text-[#E7E1D5]/85 mt-1">{session.subject}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study studio"
            className="text-[#E7E1D5] hover:text-white p-1.5 border border-[#E7E1D5]/25"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 35 / 15 / 10 Cadence Timer */}
          <div className="border border-[#30332E]/15 bg-[#E7E1D5]/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/70">
                  Focused Session Cadence (35 / 15 / 10)
                </span>
                <p className="text-xs text-[#30332E]/80 mt-0.5">{SEGMENTS[activeSegIdx].detail}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="font-mono-tabular text-3xl font-semibold text-[#203C32] px-3 py-1 bg-[#F5F2E9] border border-[#203C32]/20">
                  {formattedTimer}
                </div>
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#192F27]"
                >
                  {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {running ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => selectSegment(activeSegIdx)}
                  aria-label="Reset segment timer"
                  className="p-2 border border-[#30332E]/20 text-[#30332E] hover:bg-[#E7E1D5]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4">
              {SEGMENTS.map((seg, idx) => (
                <button
                  key={seg.key}
                  type="button"
                  onClick={() => selectSegment(idx)}
                  className={`text-left px-3 py-2 border text-xs transition-colors ${
                    activeSegIdx === idx
                      ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                      : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/15 hover:border-[#203C32]/40'
                  }`}
                >
                  <div className="font-semibold">{seg.label}</div>
                  <div className={`font-mono-tabular text-[11px] ${activeSegIdx === idx ? 'text-[#A5B49A]' : 'text-[#30332E]/65'}`}>
                    {seg.minutes} min
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Learning Objective & Summary */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div>
                <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#BC7356] font-semibold">
                  Learning Objective
                </div>
                <p className="text-sm text-[#30332E] mt-1 leading-relaxed">{session.learningObjective}</p>
              </div>
              <div>
                <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32]/75 font-semibold">
                  Core Conceptual Brief
                </div>
                <p className="text-sm text-[#30332E]/85 mt-1 leading-relaxed">{session.conceptSummary}</p>
              </div>
              <div>
                <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32]/75 font-semibold mb-1.5">
                  Subtopics Covered
                </div>
                <ul className="space-y-1">
                  {session.keySubtopics.map((sub) => (
                    <li key={sub} className="text-xs text-[#30332E]/85 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#A5B49A] rounded-full shrink-0" />
                      {sub}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Personal Journal Notes */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="study-modal-notes"
                  className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32] font-semibold"
                >
                  Personal Study Notes (10-min Distillation)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    savePersonalTopicNote(session.topicId, noteDraft);
                    showToast('Topic notes saved.');
                  }}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#203C32] underline underline-offset-4 hover:text-[#BC7356]"
                >
                  Save Note
                </button>
              </div>
              <textarea
                id="study-modal-notes"
                rows={7}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onBlur={() => savePersonalTopicNote(session.topicId, noteDraft)}
                placeholder="Write key formulas, edge cases, or mistakes to avoid on Sunday's exam..."
                className="w-full flex-1 bg-white/60 border border-[#30332E]/20 p-3 text-sm text-[#30332E] placeholder:text-[#30332E]/40 resize-y focus:border-[#203C32]"
              />
            </div>
          </div>

          {/* Action links & Manual Completion */}
          <div className="pt-4 border-t border-[#30332E]/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigateToTopicPyqs(session.topicId, session.subject);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#30332E]/20 hover:bg-[#E7E1D5]"
              >
                <FileQuestion className="w-3.5 h-3.5" />
                Topic PYQs & Practice
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigateToTopicRevision(session.topicId);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#30332E]/20 hover:bg-[#E7E1D5]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Quick Revision
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigateToTopicPracticeTest(session.topicId, weekNumber);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#30332E]/20 hover:bg-[#E7E1D5]"
              >
                <Clock className="w-3.5 h-3.5" />
                Topic Test
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleSessionComplete(session.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                isCompleted
                  ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                  : 'bg-[#F5F2E9] text-[#203C32] border-[#203C32] hover:bg-[#E7E1D5]'
              }`}
            >
              {isCompleted ? <Check className="w-4 h-4 animate-check-settle" /> : <BookOpen className="w-4 h-4" />}
              {isCompleted ? 'Marked Complete (Click to Undo)' : 'Mark Session Complete'}
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
