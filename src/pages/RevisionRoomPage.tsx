import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  FileQuestion,
  Search,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_REVISION_NOTES, getRevisionNoteByTopicId } from '../data/revisionNotes';
import { ALL_SUBJECTS } from '../data/syllabus';
import type { SubjectName } from '../types';

export const RevisionRoomPage: React.FC = () => {
  const {
    state,
    revisionTopicId,
    setRevisionTopicId,
    toggleTopicRevised,
    toggleRevisionBookmark,
    savePersonalTopicNote,
    navigateToTopicPyqs,
    showToast,
  } = useApp();

  const [noteSearch, setNoteSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectName | 'All'>('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [copiedFormulaKey, setCopiedFormulaKey] = useState<string | null>(null);
  const PAGE_SIZE = 18;

  const matchingNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    return ALL_REVISION_NOTES.filter((n) => {
      if (subjectFilter !== 'All' && n.subject !== subjectFilter) {
        return false;
      }
      if (bookmarkedOnly && !state.bookmarkedRevisionTopicIds.includes(n.topicId)) {
        return false;
      }
      if (!q) return true;
      return (
        n.topicTitle.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.definitions.some(
          (d) => d.term.toLowerCase().includes(q) || d.definition.toLowerCase().includes(q)
        ) ||
        n.formulas.some(
          (f) => f.label.toLowerCase().includes(q) || f.formula.toLowerCase().includes(q)
        ) ||
        n.shortcuts.some((s) => s.toLowerCase().includes(q)) ||
        n.importantConcepts.some((c) => c.toLowerCase().includes(q)) ||
        n.lastMinuteNotes.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [noteSearch, subjectFilter, bookmarkedOnly, state.bookmarkedRevisionTopicIds]);

  const totalPages = Math.max(1, Math.ceil(matchingNotes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedNotes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return matchingNotes.slice(start, start + PAGE_SIZE);
  }, [matchingNotes, safePage]);

  const activeNote =
    getRevisionNoteByTopicId(revisionTopicId) ?? matchingNotes[0] ?? ALL_REVISION_NOTES[0];

  const isRevised = state.revisedTopicIds.includes(activeNote.topicId);
  const isBookmarked = state.bookmarkedRevisionTopicIds.includes(activeNote.topicId);

  const handleCopyFormula = async (formula: string, key: string) => {
    try {
      await navigator.clipboard.writeText(formula);
      setCopiedFormulaKey(key);
      showToast('Formula copied to clipboard.');
      window.setTimeout(() => setCopiedFormulaKey(null), 1600);
    } catch {
      showToast('Clipboard permission unavailable.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-5 border-b border-[#30332E]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
            QUICK REVISION ROOM · {state.revisedTopicIds.length} / {ALL_REVISION_NOTES.length} REVISED
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Revision Room</h1>
          <p className="text-sm text-[#30332E]/80 mt-1">
            Concise, exam-oriented revision sheets: definitions, verified formulas, GATE traps, and last-minute recall notes.
          </p>
        </div>
      </header>

      {/* Search & Filter */}
      <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#30332E]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={noteSearch}
            onChange={(e) => {
              setNoteSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search across definitions, formulas, shortcuts, and concepts..."
            aria-label="Search within revision notes"
            className="w-full pl-9 pr-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
          />
        </div>
        <select
          aria-label="Filter revision notes by subject"
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value as SubjectName | 'All');
            setPage(1);
          }}
          className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
        >
          <option value="All">All Subjects</option>
          {ALL_SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 text-xs px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={bookmarkedOnly}
            onChange={(e) => {
              setBookmarkedOnly(e.target.checked);
              setPage(1);
            }}
          />
          <span>Bookmarked ({state.bookmarkedRevisionTopicIds.length})</span>
        </label>
      </div>

      {/* Layout: Topic Index + Reading Sheet (natural page scroll, no nested scrollbars) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Topic Index (4 cols) */}
        <aside className="lg:col-span-4 bg-[#EFECE1] border border-[#30332E]/15 divide-y divide-[#30332E]/10">
          {pagedNotes.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#30332E]/70">
              No revision notes match your search.
            </div>
          ) : (
            pagedNotes.map((note) => {
              const selected = note.topicId === activeNote.topicId;
              const revised = state.revisedTopicIds.includes(note.topicId);
              const bookmarked = state.bookmarkedRevisionTopicIds.includes(note.topicId);
              return (
                <button
                  key={note.topicId}
                  type="button"
                  onClick={() => setRevisionTopicId(note.topicId)}
                  className={`w-full text-left p-3.5 transition-colors ${
                    selected
                      ? 'bg-[#203C32] text-[#F5F2E9]'
                      : 'hover:bg-[#E7E1D5]/80 text-[#30332E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] uppercase tracking-wider">
                    <span className={selected ? 'text-[#A5B49A]' : 'text-[#BC7356]'}>
                      WK {String(note.weekNumber).padStart(2, '0')} · {note.subject}
                    </span>
                    <span className="flex items-center gap-1">
                      {bookmarked && <Bookmark className="w-3 h-3 fill-current" />}
                      {revised && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                  <div className="text-sm font-medium mt-0.5">{note.topicTitle}</div>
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
                {safePage} / {totalPages} ({matchingNotes.length})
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
        </aside>

        {/* Clean Reading Interface (8 cols) */}
        <article className="lg:col-span-8 bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-8 space-y-7">
          {/* Title & Controls */}
          <div className="pb-5 border-b border-[#30332E]/15 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
                WEEK {String(activeNote.weekNumber).padStart(2, '0')} · {activeNote.subject}
              </div>
              <h2 className="text-2xl sm:text-3xl text-[#203C32] mt-1">
                {activeNote.topicTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleRevisionBookmark(activeNote.topicId)}
                aria-pressed={isBookmarked}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors ${
                  isBookmarked
                    ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
                    : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/25 hover:bg-[#E7E1D5]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isBookmarked ? 'Bookmarked' : 'Bookmark Note'}
              </button>

              <button
                type="button"
                onClick={() => toggleTopicRevised(activeNote.topicId)}
                aria-pressed={isRevised}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  isRevised
                    ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                    : 'bg-[#F5F2E9] text-[#203C32] border-[#203C32] hover:bg-[#E7E1D5]'
                }`}
              >
                {isRevised ? (
                  <Check className="w-3.5 h-3.5 animate-check-settle" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {isRevised ? 'Marked Revised' : 'Mark as Revised'}
              </button>
            </div>
          </div>

          {/* 1. Important Definitions */}
          <section className="space-y-2.5">
            <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
              1. Important Definitions
            </h3>
            <div className="space-y-2">
              {activeNote.definitions.map((d) => (
                <div key={d.term} className="p-3.5 bg-[#EFECE1]/70 border border-[#30332E]/10">
                  <div className="font-semibold text-sm text-[#203C32]">{d.term}</div>
                  <p className="text-sm text-[#30332E]/85 mt-1 leading-relaxed">{d.definition}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Important Formulas (with Copy Formula) */}
          <section className="space-y-2.5">
            <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
              2. Important Formulas
            </h3>
            <div className="space-y-2.5">
              {activeNote.formulas.map((f, idx) => {
                const key = `${activeNote.topicId}-f-${idx}`;
                const copied = copiedFormulaKey === key;
                return (
                  <div
                    key={key}
                    className="p-3.5 bg-[#203C32] text-[#F5F2E9] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-wider text-[#A5B49A]">
                        {f.label}
                      </div>
                      <div className="font-mono-tabular text-sm mt-1 break-words">{f.formula}</div>
                      {f.note && <div className="text-xs text-[#E7E1D5]/80 mt-1">{f.note}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyFormula(f.formula, key)}
                      aria-label={`Copy formula: ${f.label}`}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#F5F2E9]/25 text-[11px] hover:bg-[#F5F2E9]/10"
                    >
                      {copied ? <Check className="w-3 h-3 text-[#A5B49A]" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Shortcuts and Tricks & 4. Important Concepts */}
          <div className="grid sm:grid-cols-2 gap-5">
            <section className="space-y-2">
              <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
                3. Shortcuts & Exam Tricks
              </h3>
              <ul className="space-y-2 text-sm text-[#30332E]/90">
                {activeNote.shortcuts.map((s, i) => (
                  <li key={i} className="p-3 bg-[#E7E1D5]/55 border-l-2 border-[#BC7356] leading-relaxed">
                    {s}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
                4. Important Concepts
              </h3>
              <ul className="space-y-2 text-sm text-[#30332E]/90">
                {activeNote.importantConcepts.map((c, i) => (
                  <li key={i} className="p-3 bg-[#EFECE1]/70 border-l-2 border-[#203C32] leading-relaxed">
                    {c}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* 5. Common GATE Question Patterns */}
          <section className="space-y-2">
            <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
              5. Common GATE Question Patterns
            </h3>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-[#30332E]/90 bg-[#EFECE1]/50 p-4 border border-[#30332E]/10">
              {activeNote.commonPatterns.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </section>

          {/* 6. Frequently Confused Concepts */}
          <section className="space-y-2">
            <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
              6. Frequently Confused Concepts
            </h3>
            <div className="space-y-2">
              {activeNote.frequentlyConfused.map((fc, i) => (
                <div key={i} className="p-3.5 bg-[#BC7356]/10 border border-[#BC7356]/30">
                  <div className="font-semibold text-sm text-[#203C32]">{fc.pair}</div>
                  <p className="text-sm text-[#30332E]/90 mt-1">{fc.distinction}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 7. Small Examples */}
          <section className="space-y-2">
            <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
              7. Worked Mini-Examples
            </h3>
            <div className="space-y-2">
              {activeNote.examples.map((ex, i) => (
                <div key={i} className="p-4 bg-[#EFECE1] border border-[#30332E]/15">
                  <div className="font-mono-tabular text-xs font-semibold text-[#203C32]">
                    {ex.prompt}
                  </div>
                  <p className="text-sm text-[#30332E]/90 mt-1.5">{ex.walkthrough}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 8. Last-Minute Revision Notes */}
          <section className="space-y-2">
            <h3 className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#203C32] font-semibold">
              8. Last-Minute Revision Notes
            </h3>
            <ul className="space-y-1.5 text-sm text-[#30332E] bg-[#A5B49A]/20 border border-[#203C32]/15 p-4">
              {activeNote.lastMinuteNotes.map((l, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#203C32] mt-0.5">
                    •
                  </span>
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Personal Revision Scratchpad + Jump to PYQs */}
          <div className="pt-5 border-t border-[#30332E]/15 space-y-3">
            <label
              htmlFor="revision-personal-note"
              className="block font-mono-tabular text-xs uppercase tracking-wider text-[#203C32] font-semibold"
            >
              Personal Revision Marginalia
            </label>
            <textarea
              id="revision-personal-note"
              rows={3}
              value={state.personalTopicNotes[activeNote.topicId] ?? ''}
              onChange={(e) => savePersonalTopicNote(activeNote.topicId, e.target.value)}
              placeholder="Your own quick-recall cues for this topic..."
              className="w-full bg-[#F5F2E9] border border-[#30332E]/20 p-3 text-sm"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => navigateToTopicPyqs(activeNote.topicId, activeNote.subject)}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#203C32]/30 text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:bg-[#E7E1D5]"
              >
                <FileQuestion className="w-3.5 h-3.5" />
                Practice Topic Questions
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
