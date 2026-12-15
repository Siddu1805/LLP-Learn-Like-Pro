import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { usePlacement } from '../context/PlacementContext';
import { PLACEMENT_PROBLEMS } from '../data/placementProblems';
import type { PlacementLesson, RevisionStatus } from '../types/placement';

interface LessonReaderPanelProps {
  lesson: PlacementLesson;
}

export const LessonReaderPanel: React.FC<LessonReaderPanelProps> = ({ lesson }) => {
  const {
    state,
    toggleLessonComplete,
    setLessonRevisionStatus,
    savePersonalNote,
    openProblemInCoding,
    showToast,
  } = usePlacement();

  const isCompleted = state.completedLessonIds.includes(lesson.id);
  const currentStatus: RevisionStatus =
    state.revisionStatuses[lesson.id] ?? (isCompleted ? 'Completed' : 'Not Started');

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});

  const relatedProblems = PLACEMENT_PROBLEMS.filter((p) => p.weekNumber === lesson.weekNumber);

  return (
    <article className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-8 space-y-7">
      {/* Header */}
      <div className="pb-5 border-b border-[#30332E]/15 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
            MONTH {lesson.monthNumber} · WEEK {String(lesson.weekNumber).padStart(2, '0')} · DAY {lesson.dayNumber} · {lesson.category.toUpperCase()}
          </div>
          <h2 className="text-2xl sm:text-3xl text-[#203C32] mt-1">{lesson.title}</h2>
          <p className="text-sm text-[#30332E]/80 mt-1.5">{lesson.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Revision status"
            value={currentStatus}
            onChange={(e) => setLessonRevisionStatus(lesson.id, e.target.value as RevisionStatus)}
            className="px-3 py-2 bg-[#EFECE1] border border-[#30332E]/20 text-xs font-medium"
          >
            <option value="Not Started">Not Started</option>
            <option value="Learning">Learning</option>
            <option value="Completed">Completed</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>

          <button
            type="button"
            onClick={() => toggleLessonComplete(lesson.id)}
            aria-pressed={isCompleted}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
              isCompleted
                ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                : 'bg-[#F5F2E9] text-[#203C32] border-[#203C32] hover:bg-[#E7E1D5]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {isCompleted ? 'Completed' : 'Mark as Completed'}
          </button>
        </div>
      </div>

      {/* 1. Simple Explanation */}
      <section className="space-y-2">
        <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
          1. Simple Concept Explanation
        </h3>
        <p className="text-sm sm:text-base text-[#30332E] leading-relaxed bg-[#EFECE1]/65 p-4 border-l-4 border-[#203C32]">
          {lesson.simpleExplanation}
        </p>
      </section>

      {/* 2. Important Definitions */}
      <section className="space-y-2">
        <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
          2. Important Definitions
        </h3>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {lesson.definitions.map((d) => (
            <div key={d.term} className="p-3.5 bg-[#EFECE1] border border-[#30332E]/12">
              <div className="font-semibold text-sm text-[#203C32]">{d.term}</div>
              <p className="text-xs text-[#30332E]/85 mt-1 leading-relaxed">{d.meaning}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Syntax & Python Code Example + 4. Step-by-step walkthrough */}
      <section className="space-y-3">
        <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
          3. Python Syntax & Code Example
        </h3>
        <pre className="p-4 bg-[#203C32] text-[#F5F2E9] font-mono-tabular text-xs overflow-x-auto leading-relaxed">
          <code>{lesson.codeExample}</code>
        </pre>

        <div className="bg-[#EFECE1]/70 border border-[#30332E]/12 p-4 space-y-1.5">
          <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#BC7356] font-semibold">
            4. Step-by-Step Code Walkthrough
          </div>
          <ol className="list-decimal list-inside space-y-1 text-sm text-[#30332E]/90">
            {lesson.codeWalkthrough.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Visual Diagram & 7. Complexity */}
      <div className="grid md:grid-cols-12 gap-4">
        <section className="md:col-span-7 space-y-2">
          <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
            5. Visual Trace / Diagram
          </h3>
          <pre className="p-4 bg-[#E7E1D5]/65 border border-[#30332E]/15 font-mono-tabular text-xs text-[#203C32] overflow-x-auto leading-relaxed">
            {lesson.visualDiagram}
          </pre>
        </section>

        <section className="md:col-span-5 space-y-2">
          <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
            6. Time & Space Complexity
          </h3>
          <div className="p-4 bg-[#EFECE1] border border-[#30332E]/15 space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-[#BC7356] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#203C32] block">Time Complexity</span>
                <span className="font-mono-tabular text-[#30332E]/85">{lesson.timeComplexity}</span>
              </div>
            </div>
            <div className="flex items-start gap-2 pt-2 border-t border-[#30332E]/10">
              <Code2 className="w-4 h-4 text-[#203C32] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#203C32] block">Space Complexity</span>
                <span className="font-mono-tabular text-[#30332E]/85">{lesson.spaceComplexity}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 7. Common Mistakes */}
      <section className="space-y-2">
        <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#BC7356] font-semibold flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" />
          7. Common Beginner Mistakes
        </h3>
        <ul className="space-y-1.5 text-sm text-[#30332E]/90 bg-[#BC7356]/10 border border-[#BC7356]/30 p-4">
          {lesson.commonMistakes.map((m, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono-tabular font-semibold text-[#BC7356]">!</span>
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 8. Quick Concept Check Practice Questions */}
      <section className="space-y-3">
        <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5" />
          8. Practice Questions
        </h3>
        <div className="space-y-3">
          {lesson.practiceQuestions.map((q) => {
            const chosen = selectedAnswers[q.id];
            const revealed = Boolean(checkedQuestions[q.id]);
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="p-4 bg-[#EFECE1] border border-[#30332E]/15 space-y-3">
                <p className="text-sm font-medium text-[#203C32]">{q.prompt}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => {
                    let cls = 'bg-[#F5F2E9] border-[#30332E]/20';
                    if (revealed) {
                      if (idx === q.correctIndex) cls = 'bg-[#A5B49A]/35 border-[#203C32]';
                      else if (chosen === idx) cls = 'bg-[#BC7356]/20 border-[#BC7356]';
                    } else if (chosen === idx) {
                      cls = 'bg-[#E7E1D5] border-[#203C32]';
                    }
                    return (
                      <label
                        key={idx}
                        className={`flex items-center gap-2.5 p-2.5 border text-xs cursor-pointer ${cls}`}
                      >
                        <input
                          type="radio"
                          name={`lesson-q-${q.id}`}
                          disabled={revealed}
                          checked={chosen === idx}
                          onChange={() => setSelectedAnswers((p) => ({ ...p, [q.id]: idx }))}
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
                {!revealed ? (
                  <button
                    type="button"
                    disabled={chosen === undefined}
                    onClick={() => setCheckedQuestions((p) => ({ ...p, [q.id]: true }))}
                    className="px-4 py-1.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
                  >
                    Check Answer
                  </button>
                ) : (
                  <div className="text-xs p-3 bg-[#F5F2E9] border-l-2 border-[#203C32] space-y-1">
                    <div className="font-semibold flex items-center gap-1.5">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-[#203C32]" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#BC7356]" />
                      )}
                      {isCorrect ? 'Correct!' : 'Review Explanation'}
                    </div>
                    <p className="text-[#30332E]/85">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Direct Jump to Coding Practice Problems for this Week */}
        {relatedProblems.length > 0 && (
          <div className="p-4 bg-[#E7E1D5]/60 border border-[#30332E]/15 space-y-2">
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32] font-semibold">
              Hands-On Coding Practice for Week {String(lesson.weekNumber).padStart(2, '0')}
            </div>
            <div className="flex flex-wrap gap-2">
              {relatedProblems.map((prob) => (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => openProblemInCoding(prob.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#203C32] text-[#F5F2E9] text-xs font-medium hover:bg-[#172B24]"
                >
                  <Code2 className="w-3.5 h-3.5 text-[#A5B49A]" />
                  {prob.title} ({prob.difficulty})
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Personal Notes (Auto-saving) */}
      <section className="pt-4 border-t border-[#30332E]/12 space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor={`lesson-note-${lesson.id}`}
            className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32] font-semibold"
          >
            Personal Lesson Notes (Auto-Saved)
          </label>
          <button
            type="button"
            onClick={() => showToast('Lesson note saved.')}
            className="text-[11px] underline text-[#203C32]"
          >
            Save
          </button>
        </div>
        <textarea
          id={`lesson-note-${lesson.id}`}
          rows={3}
          value={state.personalNotes[lesson.id] ?? ''}
          onChange={(e) => savePersonalNote(lesson.id, e.target.value)}
          placeholder="Write syntax reminders, dry-run notes, or edge cases..."
          className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-3 text-sm"
        />
      </section>
    </article>
  );
};
