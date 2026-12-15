import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  FilterX,
  Info,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_GATE_PAPER_LINKS } from '../data/quotes';
import { ALL_SUBJECTS } from '../data/syllabus';
import type { DifficultyLevel, Question, QuestionOrigin, QuestionType, SubjectName } from '../types';

export const PyqPracticePage: React.FC = () => {
  const {
    state,
    syllabusWeeks,
    allQuestions,
    pyqSubjectFilter,
    setPyqSubjectFilter,
    pyqTopicFilter,
    setPyqTopicFilter,
    toggleQuestionBookmark,
    recordQuestionAttempt,
    addVerifiedPyq,
    removeVerifiedPyq,
    showToast,
  } = useApp();

  // Separate genuine Verified GATE PYQs vs Original Practice Questions strictly
  const [activeOriginTab, setActiveOriginTab] = useState<QuestionOrigin>('verified_pyq');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'All'>('All');
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'All'>('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Per-question draft responses & revealed status (never reveal before submission!)
  const [mcqDrafts, setMcqDrafts] = useState<Record<string, number>>({});
  const [msqDrafts, setMsqDrafts] = useState<Record<string, number[]>>({});
  const [natDrafts, setNatDrafts] = useState<Record<string, string>>({});
  const [submittedState, setSubmittedState] = useState<Record<string, boolean>>({});

  // Add Verified PYQ Modal/Drawer state
  const [showAddPyqForm, setShowAddPyqForm] = useState(false);
  const [newPyqSubject, setNewPyqSubject] = useState<SubjectName>('C Programming');
  const [newPyqTopicId, setNewPyqTopicId] = useState(syllabusWeeks[0].sessions[0].topicId);
  const [newPyqYear, setNewPyqYear] = useState<number>(2024);
  const [newPyqSession, setNewPyqSession] = useState('GATE 2024 CS Set 1');
  const [newPyqSourceName, setNewPyqSourceName] = useState('IISc GATE 2024 Official Paper');
  const [newPyqSourceUrl, setNewPyqSourceUrl] = useState('https://gate2024.iisc.ac.in/');
  const [newPyqType, setNewPyqType] = useState<QuestionType>('MCQ');
  const [newPyqDifficulty, setNewPyqDifficulty] = useState<DifficultyLevel>('Medium');
  const [newPyqMarks, setNewPyqMarks] = useState<1 | 2>(1);
  const [newPyqStatement, setNewPyqStatement] = useState('');
  const [newPyqOptions, setNewPyqOptions] = useState(['', '', '', '']);
  const [newPyqCorrectIdx, setNewPyqCorrectIdx] = useState(0);
  const [newPyqCorrectIndices, setNewPyqCorrectIndices] = useState<number[]>([0]);
  const [newPyqNumeric, setNewPyqNumeric] = useState('0');
  const [newPyqExplanation, setNewPyqExplanation] = useState('');

  const allSessions = useMemo(
    () =>
      syllabusWeeks.flatMap((w) =>
        w.sessions.map((s) => ({ ...s, weekNumber: w.weekNumber }))
      ),
    [syllabusWeeks]
  );

  const topicOptionsForSubject = useMemo(() => {
    if (pyqSubjectFilter === 'All') return allSessions;
    return allSessions.filter((s) => s.subject === pyqSubjectFilter);
  }, [allSessions, pyqSubjectFilter]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    allQuestions
      .filter((q) => q.origin === activeOriginTab && q.year)
      .forEach((q) => years.add(q.year!));
    return Array.from(years).sort((a, b) => b - a);
  }, [allQuestions, activeOriginTab]);

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (q.origin !== activeOriginTab) return false;
      if (pyqSubjectFilter !== 'All' && q.subject !== pyqSubjectFilter) return false;
      if (pyqTopicFilter !== 'All' && q.topicId !== pyqTopicFilter) return false;
      if (yearFilter !== 'All' && String(q.year ?? '') !== yearFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'All' && q.type !== typeFilter) return false;
      if (bookmarkedOnly && !state.bookmarkedQuestionIds.includes(q.id)) return false;
      return true;
    });
  }, [
    allQuestions,
    activeOriginTab,
    pyqSubjectFilter,
    pyqTopicFilter,
    yearFilter,
    difficultyFilter,
    typeFilter,
    bookmarkedOnly,
    state.bookmarkedQuestionIds,
  ]);

  const verifiedPyqCount = allQuestions.filter((q) => q.origin === 'verified_pyq').length;
  const originalPracticeCount = allQuestions.filter((q) => q.origin === 'original_practice').length;

  const checkQuestionCorrect = (q: Question): boolean => {
    if (q.type === 'MCQ') {
      return mcqDrafts[q.id] === q.correctOptionIndex;
    }
    if (q.type === 'MSQ') {
      const sel = [...(msqDrafts[q.id] ?? [])].sort((a, b) => a - b);
      const exp = [...(q.correctOptionIndices ?? [])].sort((a, b) => a - b);
      return sel.length === exp.length && sel.every((v, i) => v === exp[i]);
    }
    if (q.type === 'NAT') {
      const val = Number((natDrafts[q.id] ?? '').trim());
      if (Number.isNaN(val) || q.correctNumericValue === undefined) return false;
      return Math.abs(val - q.correctNumericValue) <= (q.numericTolerance ?? 0.01);
    }
    return false;
  };

  const canSubmitQuestion = (q: Question): boolean => {
    if (q.type === 'MCQ') return mcqDrafts[q.id] !== undefined;
    if (q.type === 'MSQ') return (msqDrafts[q.id]?.length ?? 0) > 0;
    if (q.type === 'NAT') return (natDrafts[q.id] ?? '').trim() !== '';
    return false;
  };

  const handleSubmitQuestion = (q: Question) => {
    if (!canSubmitQuestion(q)) return;
    const isCorrect = checkQuestionCorrect(q);
    setSubmittedState((prev) => ({ ...prev, [q.id]: true }));
    recordQuestionAttempt(q.id, isCorrect);
  };

  const handleResetFilters = () => {
    setPyqSubjectFilter('All');
    setPyqTopicFilter('All');
    setYearFilter('All');
    setDifficultyFilter('All');
    setTypeFilter('All');
    setBookmarkedOnly(false);
  };

  const handleCreateVerifiedPyq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPyqStatement.trim() || !newPyqSourceName.trim() || !newPyqExplanation.trim()) {
      showToast('Please provide statement, official source reference, and explanation.');
      return;
    }
    const matchedSession = allSessions.find((s) => s.topicId === newPyqTopicId);
    const created: Question = {
      id: `pyq-custom-${Date.now()}`,
      origin: 'verified_pyq',
      subject: newPyqSubject,
      topicId: newPyqTopicId,
      topicTitle: matchedSession?.topicTitle ?? newPyqSubject,
      weekNumber: matchedSession?.weekNumber ?? 1,
      type: newPyqType,
      difficulty: newPyqDifficulty,
      marks: newPyqMarks,
      statement: newPyqStatement.trim(),
      options: newPyqType !== 'NAT' ? newPyqOptions.map((o) => o.trim() || 'Option') : undefined,
      correctOptionIndex: newPyqType === 'MCQ' ? newPyqCorrectIdx : undefined,
      correctOptionIndices: newPyqType === 'MSQ' ? newPyqCorrectIndices : undefined,
      correctNumericValue: newPyqType === 'NAT' ? Number(newPyqNumeric) : undefined,
      numericTolerance: newPyqType === 'NAT' ? 0.01 : undefined,
      explanation: newPyqExplanation.trim(),
      year: newPyqYear,
      paperSession: newPyqSession.trim(),
      officialSourceName: newPyqSourceName.trim(),
      officialSourceUrl: newPyqSourceUrl.trim() || undefined,
    };
    addVerifiedPyq(created);
    setShowAddPyqForm(false);
    setNewPyqStatement('');
    setNewPyqExplanation('');
    setActiveOriginTab('verified_pyq');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-5 border-b border-[#30332E]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
            QUESTION BANK · PRACTICE MODE
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">
            PYQs & Structured Practice
          </h1>
          <p className="text-sm text-[#30332E]/80 mt-1">
            Verified GATE PYQs are kept strictly separate from original LLP practice questions. Answers stay hidden until you submit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddPyqForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24] shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          Add Verified GATE PYQ
        </button>
      </header>

      {/* Origin Tabs (Verified PYQs vs Original Practice) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30332E]/15 pb-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Question bank source">
          <button
            type="button"
            role="tab"
            aria-selected={activeOriginTab === 'verified_pyq'}
            onClick={() => setActiveOriginTab('verified_pyq')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
              activeOriginTab === 'verified_pyq'
                ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                : 'bg-[#EFECE1] text-[#30332E] border-[#30332E]/20 hover:bg-[#E7E1D5]'
            }`}
          >
            Verified GATE PYQs ({verifiedPyqCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeOriginTab === 'original_practice'}
            onClick={() => setActiveOriginTab('original_practice')}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
              activeOriginTab === 'original_practice'
                ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                : 'bg-[#EFECE1] text-[#30332E] border-[#30332E]/20 hover:bg-[#E7E1D5]'
            }`}
          >
            Original Practice Bank ({originalPracticeCount})
          </button>
        </div>

        {pyqTopicFilter !== 'All' && (
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#BC7356]">
            <span>Filtered to topic: {pyqTopicFilter}</span>
            <button
              type="button"
              onClick={() => setPyqTopicFilter('All')}
              className="underline text-[#203C32]"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Add Verified PYQ Form */}
      {showAddPyqForm && (
        <form
          onSubmit={handleCreateVerifiedPyq}
          className="bg-[#EFECE1] border-2 border-[#203C32] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl text-[#203C32]">Import a Verified Official GATE PYQ</h2>
              <p className="text-xs text-[#30332E]/75">
                Include the official examination year, paper session, and official IIT/IISc reference URL.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddPyqForm(false)}
              className="text-xs underline text-[#30332E]"
            >
              Close
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Subject</label>
              <select
                value={newPyqSubject}
                onChange={(e) => {
                  const s = e.target.value as SubjectName;
                  setNewPyqSubject(s);
                  const first = allSessions.find((sess) => sess.subject === s);
                  if (first) setNewPyqTopicId(first.topicId);
                }}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              >
                {ALL_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Topic Mapping</label>
              <select
                value={newPyqTopicId}
                onChange={(e) => setNewPyqTopicId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              >
                {allSessions
                  .filter((s) => s.subject === newPyqSubject)
                  .map((s) => (
                    <option key={s.topicId} value={s.topicId}>
                      Wk {s.weekNumber}: {s.topicTitle}
                    </option>
                  ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1">Exam Year</label>
                <input
                  type="number"
                  min={1990}
                  max={2027}
                  value={newPyqYear}
                  onChange={(e) => setNewPyqYear(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase mb-1">Marks</label>
                <select
                  value={newPyqMarks}
                  onChange={(e) => setNewPyqMarks(Number(e.target.value) as 1 | 2)}
                  className="w-full px-2.5 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
                >
                  <option value={1}>1 Mark</option>
                  <option value={2}>2 Marks</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Type</label>
              <select
                value={newPyqType}
                onChange={(e) => setNewPyqType(e.target.value as QuestionType)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              >
                <option value="MCQ">MCQ</option>
                <option value="MSQ">MSQ</option>
                <option value="NAT">NAT</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Difficulty</label>
              <select
                value={newPyqDifficulty}
                onChange={(e) => setNewPyqDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Paper / Session</label>
              <input
                type="text"
                value={newPyqSession}
                onChange={(e) => setNewPyqSession(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Official Source URL</label>
              <input
                type="url"
                value={newPyqSourceUrl}
                onChange={(e) => setNewPyqSourceUrl(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase mb-1">Official Source Reference</label>
            <input
              type="text"
              value={newPyqSourceName}
              onChange={(e) => setNewPyqSourceName(e.target.value)}
              placeholder="e.g., IISc GATE 2024 Official CS1 Question Paper"
              className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase mb-1">Verified Question Statement</label>
            <textarea
              rows={3}
              value={newPyqStatement}
              onChange={(e) => setNewPyqStatement(e.target.value)}
              className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
              required
            />
          </div>

          {newPyqType !== 'NAT' ? (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {newPyqOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  {newPyqType === 'MCQ' ? (
                    <input
                      type="radio"
                      name="newPyqCorrect"
                      checked={newPyqCorrectIdx === idx}
                      onChange={() => setNewPyqCorrectIdx(idx)}
                      aria-label={`Mark option ${String.fromCharCode(65 + idx)} correct`}
                    />
                  ) : (
                    <input
                      type="checkbox"
                      checked={newPyqCorrectIndices.includes(idx)}
                      onChange={(e) => {
                        setNewPyqCorrectIndices((prev) =>
                          e.target.checked ? [...prev, idx] : prev.filter((i) => i !== idx)
                        );
                      }}
                      aria-label={`Include option ${String.fromCharCode(65 + idx)} in correct answer`}
                    />
                  )}
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...newPyqOptions];
                      next[idx] = e.target.value;
                      setNewPyqOptions(next);
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="flex-1 px-2.5 py-1.5 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-xs">
              <label className="block text-[11px] font-semibold uppercase mb-1">Correct Numerical Answer</label>
              <input
                type="number"
                step="any"
                value={newPyqNumeric}
                onChange={(e) => setNewPyqNumeric(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm font-mono-tabular"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase mb-1">Official Solution / Explanation</label>
            <textarea
              rows={2}
              value={newPyqExplanation}
              onChange={(e) => setNewPyqExplanation(e.target.value)}
              className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="px-5 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
            >
              Save Verified PYQ
            </button>
          </div>
        </form>
      )}

      {/* Working Filters Bar */}
      <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            aria-label="Filter questions by subject"
            value={pyqSubjectFilter}
            onChange={(e) => {
              setPyqSubjectFilter(e.target.value as SubjectName | 'All');
              setPyqTopicFilter('All');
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

          <select
            aria-label="Filter questions by topic"
            value={pyqTopicFilter}
            onChange={(e) => setPyqTopicFilter(e.target.value)}
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
          >
            <option value="All">All Topics</option>
            {topicOptionsForSubject.map((s) => (
              <option key={s.topicId} value={s.topicId}>
                Wk {s.weekNumber}: {s.topicTitle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter questions by year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            disabled={activeOriginTab === 'original_practice'}
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs disabled:opacity-50"
          >
            <option value="All">
              {activeOriginTab === 'original_practice' ? 'N/A (Practice Bank)' : 'All Years'}
            </option>
            {availableYears.map((y) => (
              <option key={y} value={String(y)}>
                GATE {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter questions by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'All')}
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            aria-label="Filter questions by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as QuestionType | 'All')}
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
          >
            <option value="All">All Types (MCQ/MSQ/NAT)</option>
            <option value="MCQ">MCQ</option>
            <option value="MSQ">MSQ</option>
            <option value="NAT">NAT</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={bookmarkedOnly}
                onChange={(e) => setBookmarkedOnly(e.target.checked)}
              />
              <span>Bookmarked only ({state.bookmarkedQuestionIds.length})</span>
            </label>
            <span className="font-mono-tabular text-[#30332E]/70">
              Showing {filteredQuestions.length} question{filteredQuestions.length === 1 ? '' : 's'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-[#203C32] underline underline-offset-4 hover:text-[#BC7356]"
          >
            <FilterX className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Honest Empty State for Verified GATE PYQs + Official Archive Links */}
      {activeOriginTab === 'verified_pyq' && filteredQuestions.length === 0 && (
        <div className="bg-[#FAF8F2] border border-[#30332E]/20 p-7 space-y-5">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#BC7356] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-2xl text-[#203C32]">
                Verified GATE PYQ Bank Awaits Official Paper Imports
              </h2>
              <p className="text-sm text-[#30332E]/85 mt-1.5 leading-relaxed max-w-3xl">
                To uphold strict academic integrity, LLP never invents or paraphrases questions and labels them as past GATE questions. Every genuine PYQ entry requires verified question text, official key, exam year, and an official paper reference.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddPyqForm(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  Add a Verified PYQ
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOriginTab('original_practice')}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-[#203C32]/30 text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:bg-[#E7E1D5]"
                >
                  Switch to Original Practice Bank ({originalPracticeCount})
                </button>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#30332E]/12">
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/70 font-semibold mb-3">
              Official GATE Question Paper Archives
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {OFFICIAL_GATE_PAPER_LINKS.map((link) => (
                <a
                  key={link.year}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-4 py-3 bg-[#EFECE1] border border-[#30332E]/15 hover:border-[#203C32] text-xs transition-colors"
                >
                  <div>
                    <div className="font-semibold text-[#203C32]">{link.label}</div>
                    <div className="text-[11px] text-[#30332E]/65">Organized by {link.organizer}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#BC7356] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Original Practice Empty Filter State */}
      {activeOriginTab === 'original_practice' && filteredQuestions.length === 0 && (
        <div className="bg-[#FAF8F2] border border-[#30332E]/20 p-8 text-center space-y-3">
          <h2 className="text-xl text-[#203C32]">No Practice Questions Match These Filters</h2>
          <p className="text-sm text-[#30332E]/75">
            Try clearing the topic, difficulty, or question type filter to view available practice items.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
          >
            Show All Practice Questions
          </button>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-5">
        {filteredQuestions.map((q, qIdx) => {
          const isBookmarked = state.bookmarkedQuestionIds.includes(q.id);
          const isRevealed = Boolean(submittedState[q.id]);
          const isCorrect = isRevealed ? checkQuestionCorrect(q) : false;

          return (
            <article
              key={q.id}
              className="bg-[#FAF8F2] border border-[#30332E]/15 p-5 sm:p-6 space-y-4"
            >
              {/* Meta bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#30332E]/10">
                <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px]">
                  <span className="font-semibold text-[#203C32]">Q{qIdx + 1}</span>
                  <span
                    className={`px-2 py-0.5 border font-semibold ${
                      q.origin === 'verified_pyq'
                        ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                        : 'bg-[#E7E1D5] text-[#30332E] border-[#30332E]/20'
                    }`}
                  >
                    {q.origin === 'verified_pyq'
                      ? `VERIFIED GATE ${q.year}`
                      : 'ORIGINAL PRACTICE · LLP STUDIO'}
                  </span>
                  <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                    {q.type}
                  </span>
                  <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                    {q.difficulty}
                  </span>
                  <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15 text-[#BC7356] font-semibold">
                    {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}
                  </span>
                  <span className="text-[#30332E]/70">
                    {q.subject} · {q.topicTitle}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {q.origin === 'verified_pyq' && q.id.startsWith('pyq-custom-') && (
                    <button
                      type="button"
                      onClick={() => removeVerifiedPyq(q.id)}
                      aria-label="Delete custom PYQ"
                      className="p-1.5 text-[#30332E]/50 hover:text-[#BC7356]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleQuestionBookmark(q.id)}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                    aria-pressed={isBookmarked}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs border transition-colors ${
                      isBookmarked
                        ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
                        : 'bg-[#F5F2E9] text-[#30332E]/75 border-[#30332E]/20 hover:border-[#203C32]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {isBookmarked ? 'Saved' : 'Bookmark'}
                  </button>
                </div>
              </div>

              {/* Official reference line if verified PYQ */}
              {q.origin === 'verified_pyq' && q.officialSourceName && (
                <div className="text-[11px] font-mono-tabular text-[#203C32]/80 flex flex-wrap items-center gap-2">
                  <span>Paper: {q.paperSession} · Source: {q.officialSourceName}</span>
                  {q.officialSourceUrl && (
                    <a
                      href={q.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline text-[#BC7356]"
                    >
                      Official Paper <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {/* Question Statement & Code */}
              <p className="text-sm sm:text-base text-[#30332E] leading-relaxed">{q.statement}</p>

              {q.codeSnippet && (
                <pre className="p-4 bg-[#203C32] text-[#F5F2E9] font-mono-tabular text-xs overflow-x-auto leading-relaxed">
                  <code>{q.codeSnippet}</code>
                </pre>
              )}

              {/* Options or NAT input */}
              {q.type === 'MCQ' && q.options && (
                <div className="space-y-2">
                  {q.options.map((opt, idx) => {
                    const selected = mcqDrafts[q.id] === idx;
                    const isAnswer = q.correctOptionIndex === idx;
                    let borderCls = 'border-[#30332E]/20 bg-[#F5F2E9] hover:border-[#203C32]';
                    if (isRevealed) {
                      if (isAnswer) borderCls = 'border-[#203C32] bg-[#A5B49A]/35';
                      else if (selected) borderCls = 'border-[#BC7356] bg-[#BC7356]/15';
                    } else if (selected) {
                      borderCls = 'border-[#203C32] bg-[#E7E1D5]';
                    }

                    return (
                      <label
                        key={idx}
                        className={`flex items-start gap-3 p-3 border text-sm cursor-pointer transition-colors ${borderCls}`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          disabled={isRevealed}
                          checked={selected}
                          onChange={() => setMcqDrafts((p) => ({ ...p, [q.id]: idx }))}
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

              {q.type === 'MSQ' && q.options && (
                <div className="space-y-2">
                  <div className="font-mono-tabular text-[11px] text-[#30332E]/65">
                    Multiple Select Question — select all correct options
                  </div>
                  {q.options.map((opt, idx) => {
                    const current = msqDrafts[q.id] ?? [];
                    const selected = current.includes(idx);
                    const isAnswer = q.correctOptionIndices?.includes(idx) ?? false;
                    let borderCls = 'border-[#30332E]/20 bg-[#F5F2E9] hover:border-[#203C32]';
                    if (isRevealed) {
                      if (isAnswer) borderCls = 'border-[#203C32] bg-[#A5B49A]/35';
                      else if (selected) borderCls = 'border-[#BC7356] bg-[#BC7356]/15';
                    } else if (selected) {
                      borderCls = 'border-[#203C32] bg-[#E7E1D5]';
                    }

                    return (
                      <label
                        key={idx}
                        className={`flex items-start gap-3 p-3 border text-sm cursor-pointer transition-colors ${borderCls}`}
                      >
                        <input
                          type="checkbox"
                          disabled={isRevealed}
                          checked={selected}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...current, idx]
                              : current.filter((i) => i !== idx);
                            setMsqDrafts((p) => ({ ...p, [q.id]: next }));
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

              {q.type === 'NAT' && (
                <div className="max-w-xs space-y-1.5">
                  <label
                    htmlFor={`nat-${q.id}`}
                    className="block font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/70"
                  >
                    Enter Numerical Answer
                  </label>
                  <input
                    id={`nat-${q.id}`}
                    type="text"
                    inputMode="decimal"
                    disabled={isRevealed}
                    value={natDrafts[q.id] ?? ''}
                    onChange={(e) => setNatDrafts((p) => ({ ...p, [q.id]: e.target.value }))}
                    placeholder="e.g. 42 or -5.5"
                    className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/25 font-mono-tabular text-sm"
                  />
                </div>
              )}

              {/* Submit or Retry Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {!isRevealed ? (
                  <button
                    type="button"
                    disabled={!canSubmitQuestion(q)}
                    onClick={() => handleSubmitQuestion(q)}
                    className="px-5 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                        isCorrect ? 'text-[#203C32]' : 'text-[#BC7356]'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {isCorrect ? 'Correct!' : 'Incorrect'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubmittedState((p) => ({ ...p, [q.id]: false }))}
                      className="text-xs underline text-[#30332E]/75 hover:text-[#203C32]"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>

              {/* Revealed Answer + Explanation (NEVER shown before submission) */}
              {isRevealed && (
                <div className="mt-3 p-4 bg-[#EFECE1] border-l-4 border-[#203C32] space-y-1.5">
                  <div className="font-mono-tabular text-xs font-semibold text-[#203C32]">
                    Correct Answer:{' '}
                    {q.type === 'MCQ' && q.correctOptionIndex !== undefined
                      ? `Option (${String.fromCharCode(65 + q.correctOptionIndex)})`
                      : q.type === 'MSQ' && q.correctOptionIndices
                      ? q.correctOptionIndices.map((i) => `(${String.fromCharCode(65 + i)})`).join(', ')
                      : q.correctNumericValue}
                  </div>
                  <p className="text-xs sm:text-sm text-[#30332E]/90 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
