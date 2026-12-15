import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ClipboardCheck,
  FileQuestion,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_SUBJECTS } from '../data/syllabus';
import type { DailySession, SubjectName } from '../types';

export const TopicLibraryPage: React.FC = () => {
  const {
    state,
    syllabusWeeks,
    librarySubjectFilter,
    setLibrarySubjectFilter,
    libraryTopicId,
    setLibraryTopicId,
    toggleSessionComplete,
    openStudyModal,
    navigateToTopicPyqs,
    navigateToTopicRevision,
    navigateToTopicPracticeTest,
    savePersonalTopicNote,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'revised'>('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 18;

  const allEntries = useMemo(() => {
    return syllabusWeeks.flatMap((w) =>
      w.sessions.map((s) => ({
        weekNumber: w.weekNumber,
        phaseTitle: w.phaseTitle,
        session: s,
      }))
    );
  }, [syllabusWeeks]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEntries.filter(({ session }) => {
      if (librarySubjectFilter !== 'All' && session.subject !== librarySubjectFilter) {
        return false;
      }
      const isCompleted = state.completedSessionIds.includes(session.id);
      const isRevised = state.revisedTopicIds.includes(session.topicId);
      if (statusFilter === 'completed' && !isCompleted) return false;
      if (statusFilter === 'pending' && isCompleted) return false;
      if (statusFilter === 'revised' && !isRevised) return false;

      if (!q) return true;
      return (
        session.topicTitle.toLowerCase().includes(q) ||
        session.learningObjective.toLowerCase().includes(q) ||
        session.keySubtopics.some((sub) => sub.toLowerCase().includes(q)) ||
        session.subject.toLowerCase().includes(q)
      );
    });
  }, [allEntries, librarySubjectFilter, statusFilter, searchQuery, state.completedSessionIds, state.revisedTopicIds]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, safePage]);

  const selectedEntry = useMemo(() => {
    if (libraryTopicId) {
      const exact = allEntries.find((e) => e.session.topicId === libraryTopicId);
      if (exact) return exact;
    }
    return filteredEntries[0] ?? null;
  }, [libraryTopicId, allEntries, filteredEntries]);

  const handleSelectSession = (session: DailySession) => {
    setLibraryTopicId(session.topicId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          CURATED SYLLABUS ARCHIVE · {allEntries.length} TOPICS
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Topic Library</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Explore every GATE CSE topic by subject, study conceptual briefs, record personal notes, and jump straight to practice or revision.
        </p>
      </header>

      {/* Filters */}
      <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4 grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-[#30332E]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search topics, algorithms, subtopics..."
            aria-label="Search topic library"
            className="w-full pl-9 pr-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            aria-label="Filter by subject"
            value={librarySubjectFilter}
            onChange={(e) => {
              setLibrarySubjectFilter(e.target.value as SubjectName | 'All');
              setPage(1);
            }}
            className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
          >
            <option value="All">All Subjects ({allEntries.length})</option>
            {ALL_SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            aria-label="Filter by completion status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setPage(1);
            }}
            className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Learning</option>
            <option value="completed">Learned</option>
            <option value="revised">Revised</option>
          </select>
        </div>
      </div>

      {/* Master-Detail Workspace (natural page scrolling, no nested scroll traps) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Topic Index (5 cols) */}
        <div className="lg:col-span-5 bg-[#EFECE1] border border-[#30332E]/15 divide-y divide-[#30332E]/10">
          {pagedEntries.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#30332E]/70">
              No topics match your current filter. Try clearing the search query.
            </div>
          ) : (
            pagedEntries.map(({ weekNumber, session }) => {
              const isSelected = selectedEntry?.session.topicId === session.topicId;
              const isDone = state.completedSessionIds.includes(session.id);
              const isRevised = state.revisedTopicIds.includes(session.topicId);
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => handleSelectSession(session)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected
                      ? 'bg-[#203C32] text-[#F5F2E9]'
                      : 'hover:bg-[#E7E1D5]/80 text-[#30332E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tabular uppercase tracking-wider">
                    <span className={isSelected ? 'text-[#A5B49A]' : 'text-[#BC7356]'}>
                      WK {String(weekNumber).padStart(2, '0')} · {session.subject}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isDone && (
                        <span
                          className={`px-1.5 py-0.5 ${
                            isSelected ? 'bg-[#A5B49A] text-[#203C32]' : 'bg-[#203C32]/10 text-[#203C32]'
                          }`}
                        >
                          LEARNED
                        </span>
                      )}
                      {isRevised && (
                        <span
                          className={`px-1.5 py-0.5 ${
                            isSelected ? 'bg-[#F5F2E9]/20 text-[#F5F2E9]' : 'bg-[#A5B49A]/30 text-[#203C32]'
                          }`}
                        >
                          REVISED
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="font-medium text-sm mt-1">{session.topicTitle}</div>
                </button>
              );
            })
          )}
          {totalPages > 1 && (
            <div className="p-3 bg-[#E7E1D5]/60 flex items-center justify-between text-xs font-mono-tabular">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 border border-[#30332E]/20 bg-[#F5F2E9] disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-[#30332E]/75">
                Page {safePage} / {totalPages} ({filteredEntries.length} topics)
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 border border-[#30332E]/20 bg-[#F5F2E9] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Right Topic Study Sheet (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-7">
          {!selectedEntry ? (
            <div className="py-12 text-center text-sm text-[#30332E]/70">
              Select a topic from the index to inspect its conceptual summary and study tools.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#30332E]/12 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
                    WEEK {String(selectedEntry.weekNumber).padStart(2, '0')} · {selectedEntry.session.dayName.toUpperCase()} · {selectedEntry.session.subject}
                  </div>
                  <h2 className="text-2xl sm:text-3xl text-[#203C32] mt-1">
                    {selectedEntry.session.topicTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSessionComplete(selectedEntry.session.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border ${
                    state.completedSessionIds.includes(selectedEntry.session.id)
                      ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                      : 'bg-[#F5F2E9] text-[#203C32] border-[#203C32]/30 hover:bg-[#E7E1D5]'
                  }`}
                >
                  {state.completedSessionIds.includes(selectedEntry.session.id) ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <BookOpen className="w-3.5 h-3.5" />
                  )}
                  {state.completedSessionIds.includes(selectedEntry.session.id)
                    ? 'Learned'
                    : 'Mark Learned'}
                </button>
              </div>

              <div>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/70 font-semibold">
                  Learning Objective
                </h3>
                <p className="text-sm text-[#30332E] mt-1.5 leading-relaxed">
                  {selectedEntry.session.learningObjective}
                </p>
              </div>

              <div className="bg-[#EFECE1] border border-[#30332E]/12 p-4">
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32] font-semibold">
                  Core Concept Summary
                </h3>
                <p className="text-sm text-[#30332E]/90 mt-1.5 leading-relaxed">
                  {selectedEntry.session.conceptSummary}
                </p>
              </div>

              <div>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/70 font-semibold mb-2">
                  Subtopics Breakdown
                </h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  {selectedEntry.session.keySubtopics.map((sub) => (
                    <div
                      key={sub}
                      className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/12 text-xs text-[#30332E]"
                    >
                      {sub}
                    </div>
                  ))}
                </div>
              </div>

              {/* Personal Topic Notes */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="library-personal-note"
                    className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#203C32] font-semibold"
                  >
                    Personal Topic Notes
                  </label>
                  <button
                    type="button"
                    onClick={() => showToast('Topic note saved.')}
                    className="text-[11px] underline text-[#203C32]"
                  >
                    Save
                  </button>
                </div>
                <textarea
                  id="library-personal-note"
                  rows={4}
                  value={state.personalTopicNotes[selectedEntry.session.topicId] ?? ''}
                  onChange={(e) =>
                    savePersonalTopicNote(selectedEntry.session.topicId, e.target.value)
                  }
                  placeholder="Record insights, tricky derivations, or textbook references..."
                  className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-3 text-sm text-[#30332E]"
                />
              </div>

              {/* Topic Action Buttons */}
              <div className="pt-4 border-t border-[#30332E]/15 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    openStudyModal(selectedEntry.session, selectedEntry.weekNumber)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#182E26]"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start 60m Session
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateToTopicPyqs(
                      selectedEntry.session.topicId,
                      selectedEntry.session.subject
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#30332E]/25 bg-[#F5F2E9] text-xs font-medium hover:bg-[#E7E1D5]"
                >
                  <FileQuestion className="w-3.5 h-3.5" />
                  PYQs & Practice
                </button>
                <button
                  type="button"
                  onClick={() => navigateToTopicRevision(selectedEntry.session.topicId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#30332E]/25 bg-[#F5F2E9] text-xs font-medium hover:bg-[#E7E1D5]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Quick Revision
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateToTopicPracticeTest(
                      selectedEntry.session.topicId,
                      selectedEntry.weekNumber
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#30332E]/25 bg-[#F5F2E9] text-xs font-medium hover:bg-[#E7E1D5]"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  Practice Test
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
