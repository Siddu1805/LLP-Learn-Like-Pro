import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_PROBLEMS } from '../../data/placementProblems';
import { PLACEMENT_LESSONS } from '../../data/placementRoadmap';
import type { RevisionStatus } from '../../types/placement';

type RevisionTab =
  | 'needs_revision'
  | 'problems_revision'
  | 'bookmarked'
  | 'problems_learned'
  | 'completed'
  | 'all';

export const PlacementRevisionPage: React.FC = () => {
  const {
    state,
    setLessonRevisionStatus,
    openLesson,
    openProblemInCoding,
    toggleBookmarkProblem,
    toggleProblemLearned,
    toggleProblemNeedsRevision,
    getProblemStatus,
  } = usePlacement();

  const [tab, setTab] = useState<RevisionTab>('needs_revision');

  const getStatus = (lessonId: string): RevisionStatus =>
    state.revisionStatuses[lessonId] ??
    (state.completedLessonIds.includes(lessonId) ? 'Completed' : 'Not Started');

  const filteredLessons = useMemo(() => {
    return PLACEMENT_LESSONS.filter((l) => {
      const st = state.revisionStatuses[l.id] ??
        (state.completedLessonIds.includes(l.id) ? 'Completed' : 'Not Started');
      if (tab === 'needs_revision') return st === 'Needs Revision';
      if (tab === 'completed') return st === 'Completed';
      if (tab === 'all') return true;
      return false;
    });
  }, [tab, state.revisionStatuses, state.completedLessonIds]);

  const problemRevisionList = useMemo(
    () => PLACEMENT_PROBLEMS.filter((p) => state.needsRevisionProblemIds.includes(p.id)),
    [state.needsRevisionProblemIds]
  );

  const bookmarkedProblems = useMemo(
    () => PLACEMENT_PROBLEMS.filter((p) => state.bookmarkedProblemIds.includes(p.id)),
    [state.bookmarkedProblemIds]
  );

  const learnedProblems = useMemo(
    () => PLACEMENT_PROBLEMS.filter((p) => state.learnedProblemIds.includes(p.id)),
    [state.learnedProblemIds]
  );

  const counts = {
    needsRevisionTopics: PLACEMENT_LESSONS.filter((l) => getStatus(l.id) === 'Needs Revision').length,
    completedTopics: PLACEMENT_LESSONS.filter((l) => getStatus(l.id) === 'Completed').length,
    needsRevisionProblems: problemRevisionList.length,
    bookmarked: bookmarkedProblems.length,
    learnedProblems: learnedProblems.length,
  };

  const activeProblemList =
    tab === 'problems_revision'
      ? problemRevisionList
      : tab === 'bookmarked'
      ? bookmarkedProblems
      : tab === 'problems_learned'
      ? learnedProblems
      : null;

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          PYTHON + DSA CONSOLIDATION
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Revision Room</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Revisit topics and coding problems marked for revision, review bookmarked solutions, and consolidate key DSA patterns.
        </p>
      </header>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'needs_revision', label: `Topics: Needs Revision (${counts.needsRevisionTopics})` },
            { id: 'problems_revision', label: `Problems: Needs Revision (${counts.needsRevisionProblems})` },
            { id: 'bookmarked', label: `Bookmarked Problems (${counts.bookmarked})` },
            { id: 'problems_learned', label: `Learned Problems (${counts.learnedProblems})` },
            { id: 'completed', label: `Completed Topics (${counts.completedTopics})` },
            { id: 'all', label: `All Topics (${PLACEMENT_LESSONS.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
              tab === t.id
                ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                : 'bg-[#EFECE1] text-[#30332E] border-[#30332E]/20'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Problem-based Revision Tabs */}
      {activeProblemList !== null && (
        <div className="space-y-3">
          {activeProblemList.length === 0 ? (
            <div className="p-8 text-center bg-[#FAF8F2] border border-[#30332E]/15 text-sm text-[#30332E]/75">
              {tab === 'bookmarked'
                ? 'No bookmarked coding problems yet. Bookmark problems inside Coding Practice or Company Practice.'
                : tab === 'problems_revision'
                ? 'No coding problems marked as Needs Revision. Click "Needs Revision" inside any Question Detail page to collect items here.'
                : 'No problems marked as Learned yet. Open Coding Practice to study solutions and mark them Learned.'}
            </div>
          ) : (
            activeProblemList.map((prob) => {
              const pStatus = getProblemStatus(prob.id);
              const isBookmarked = state.bookmarkedProblemIds.includes(prob.id);
              return (
                <div
                  key={prob.id}
                  className="bg-[#FAF8F2] border border-[#30332E]/15 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase text-[#BC7356]">
                      {tab === 'bookmarked' ? (
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                      ) : tab === 'problems_learned' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#203C32]" />
                      ) : (
                        <RotateCcw className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {prob.difficulty} · {prob.dsaCategory} · {prob.understanding.patternName}
                      </span>
                    </div>
                    <h2 className="text-lg text-[#203C32]">{prob.title}</h2>
                    <p className="text-xs text-[#30332E]/80">{prob.solutionApproach}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {pStatus !== 'Learned' && (
                      <button
                        type="button"
                        onClick={() => toggleProblemLearned(prob.id)}
                        className="px-3 py-1.5 border border-[#203C32]/35 text-xs bg-[#EFECE1] text-[#203C32] font-semibold"
                      >
                        Mark Learned
                      </button>
                    )}
                    {pStatus === 'Learned' && (
                      <button
                        type="button"
                        onClick={() => toggleProblemNeedsRevision(prob.id)}
                        className="px-3 py-1.5 border border-[#BC7356]/50 text-xs bg-[#F5F2E9] text-[#BC7356]"
                      >
                        Needs Revision
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleBookmarkProblem(prob.id)}
                      className="px-3 py-1.5 border border-[#30332E]/25 text-xs bg-[#EFECE1]"
                    >
                      {isBookmarked ? 'Unbookmark' : 'Bookmark'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openProblemInCoding(prob.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Review Solution
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Topics / Revision Notes Views */}
      {activeProblemList === null && (
        <div className="space-y-3">
          {filteredLessons.length === 0 ? (
            <div className="p-8 text-center bg-[#FAF8F2] border border-[#30332E]/15 text-sm text-[#30332E]/75">
              <Sparkles className="w-5 h-5 mx-auto mb-2 text-[#BC7356]" />
              No topics currently in this status. Switch to &ldquo;All Topics&rdquo; to mark items for revision.
            </div>
          ) : (
            filteredLessons.map((lesson) => {
              const status = getStatus(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="bg-[#FAF8F2] border border-[#30332E]/15 p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-mono-tabular text-[10px] uppercase text-[#BC7356] font-semibold">
                        MONTH {lesson.monthNumber} · WEEK {String(lesson.weekNumber).padStart(2, '0')} · {lesson.category}
                      </div>
                      <h2 className="text-xl text-[#203C32] mt-0.5 flex items-center gap-2">
                        {lesson.title}
                        {status === 'Completed' && (
                          <CheckCircle2 className="w-4 h-4 text-[#203C32]" />
                        )}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Revision status for ${lesson.title}`}
                        value={status}
                        onChange={(e) =>
                          setLessonRevisionStatus(lesson.id, e.target.value as RevisionStatus)
                        }
                        className="px-3 py-1.5 bg-[#EFECE1] border border-[#30332E]/20 text-xs"
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="Learning">Learning</option>
                        <option value="Completed">Completed</option>
                        <option value="Needs Revision">Needs Revision</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => openLesson(lesson.id)}
                        className="px-3.5 py-1.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
                      >
                        Open Notes
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-1 text-xs text-[#30332E]/85 bg-[#EFECE1]/70 p-3 border-l-2 border-[#203C32]">
                    {lesson.revisionNotes.map((rn, i) => (
                      <li key={i}>• {rn}</li>
                    ))}
                  </ul>
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
