import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Cpu,
  History,
  Layers,
  Lightbulb,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { PythonCodeBlock } from '../../components/PythonCodeBlock';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_COMPANIES, PLACEMENT_PROBLEMS } from '../../data/placementProblems';
import type { CodingProblem, CompanyName, ProblemLearningStatus } from '../../types/placement';

type CompletionFilter = 'all' | 'incomplete' | 'learned' | 'needs_revision' | 'opened';

function getStatusBadgeClasses(status: ProblemLearningStatus): string {
  switch (status) {
    case 'Learned':
      return 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]';
    case 'Needs Revision':
      return 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]';
    case 'Opened':
      return 'bg-[#E7E1D5] text-[#203C32] border-[#203C32]/25';
    default:
      return 'bg-[#F5F2E9] text-[#30332E]/70 border-[#30332E]/20';
  }
}

export const PlacementCodingPage: React.FC = () => {
  const {
    state,
    selectedProblemId,
    setSelectedProblemId,
    codingViewMode,
    setCodingViewMode,
    markProblemOpened,
    toggleProblemLearned,
    toggleProblemNeedsRevision,
    toggleBookmarkProblem,
    getProblemStatus,
    showToast,
  } = usePlacement();

  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [companyFilter, setCompanyFilter] = useState<CompanyName | 'All'>('All');
  const [completionFilter, setCompletionFilter] = useState<CompletionFilter>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(PLACEMENT_PROBLEMS.map((p) => p.dsaCategory))),
    []
  );

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PLACEMENT_PROBLEMS.filter((p) => {
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && p.dsaCategory !== topicFilter) return false;
      if (companyFilter !== 'All' && !p.companies.includes(companyFilter)) return false;

      const isLearned = state.learnedProblemIds.includes(p.id);
      const isRevision = state.needsRevisionProblemIds.includes(p.id);
      const isViewed = state.viewedProblemIds.includes(p.id);
      const isBookmarked = state.bookmarkedProblemIds.includes(p.id);

      if (bookmarkedOnly && !isBookmarked) return false;
      if (completionFilter === 'learned' && !isLearned) return false;
      if (completionFilter === 'incomplete' && isLearned) return false;
      if (completionFilter === 'needs_revision' && !isRevision) return false;
      if (completionFilter === 'opened' && (!isViewed || isLearned || isRevision)) return false;

      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.dsaCategory.toLowerCase().includes(q) ||
        p.understanding.patternName.toLowerCase().includes(q) ||
        p.topicTags.some((t) => t.toLowerCase().includes(q)) ||
        p.companies.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [
    search,
    difficultyFilter,
    topicFilter,
    companyFilter,
    completionFilter,
    bookmarkedOnly,
    state.learnedProblemIds,
    state.needsRevisionProblemIds,
    state.viewedProblemIds,
    state.bookmarkedProblemIds,
  ]);

  const activeProblem: CodingProblem =
    PLACEMENT_PROBLEMS.find((p) => p.id === selectedProblemId) ??
    filteredProblems[0] ??
    PLACEMENT_PROBLEMS[0];

  const recentlyViewedProblems = useMemo(
    () =>
      state.recentlyViewedProblemIds
        .map((id) => PLACEMENT_PROBLEMS.find((p) => p.id === id))
        .filter((p): p is CodingProblem => Boolean(p))
        .slice(0, 4),
    [state.recentlyViewedProblemIds]
  );

  const relatedProblems = useMemo(() => {
    const explicit = (activeProblem.relatedProblemIds ?? [])
      .map((id) => PLACEMENT_PROBLEMS.find((p) => p.id === id))
      .filter((p): p is CodingProblem => Boolean(p && p.id !== activeProblem.id));
    if (explicit.length >= 3) return explicit.slice(0, 3);

    const used = new Set([activeProblem.id, ...explicit.map((p) => p.id)]);
    const extra = PLACEMENT_PROBLEMS.filter((p) => {
      if (used.has(p.id)) return false;
      return (
        p.dsaCategory === activeProblem.dsaCategory ||
        p.topicTags.some((t) => activeProblem.topicTags.includes(t)) ||
        p.difficulty === activeProblem.difficulty
      );
    });
    return [...explicit, ...extra].slice(0, 3);
  }, [activeProblem]);

  // Reset UI helper state & ensure opened problem is recorded when viewing detail
  useEffect(() => {
    setShowHints(false);
    if (codingViewMode === 'detail') {
      markProblemOpened(activeProblem.id);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [codingViewMode, activeProblem.id, markProblemOpened]);

  const openQuestionDetail = (problemId: string) => {
    setSelectedProblemId(problemId);
    setCodingViewMode('detail');
    markProblemOpened(problemId);
  };

  const handleCopySolution = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast('Python solution copied to clipboard.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('Python solution copied to clipboard.');
    }
  };

  // ================= QUESTION DETAIL LEARNING PAGE =================
  if (codingViewMode === 'detail') {
    const status = getProblemStatus(activeProblem.id);
    const isLearned = status === 'Learned';
    const isNeedsRevision = status === 'Needs Revision';
    const isBookmarked = state.bookmarkedProblemIds.includes(activeProblem.id);

    const renderLearningActions = () => (
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            toggleProblemLearned(activeProblem.id);
            showToast(
              isLearned
                ? 'Removed Learned status.'
                : `Marked "${activeProblem.title}" as Learned.`
            );
          }}
          aria-pressed={isLearned}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
            isLearned
              ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
              : 'bg-[#F5F2E9] text-[#203C32] border-[#203C32] hover:bg-[#E7E1D5]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {isLearned ? 'Learned' : 'Mark as Learned'}
        </button>

        <button
          type="button"
          onClick={() => {
            toggleProblemNeedsRevision(activeProblem.id);
            showToast(
              isNeedsRevision
                ? 'Removed Needs Revision mark.'
                : `Added "${activeProblem.title}" to Revision Room.`
            );
          }}
          aria-pressed={isNeedsRevision}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
            isNeedsRevision
              ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
              : 'bg-[#F5F2E9] text-[#BC7356] border-[#BC7356]/55 hover:bg-[#BC7356]/10'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isNeedsRevision ? 'Marked for Revision' : 'Needs Revision'}
        </button>

        <button
          type="button"
          onClick={() => toggleBookmarkProblem(activeProblem.id)}
          aria-pressed={isBookmarked}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
            isBookmarked
              ? 'bg-[#203C32] text-[#A5B49A] border-[#203C32]'
              : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/25 hover:border-[#203C32]'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          {isBookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>

        <button
          type="button"
          onClick={() => void handleCopySolution(activeProblem.referenceSolutionPython)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EFECE1] border border-[#30332E]/25 text-[#203C32] text-xs font-semibold uppercase tracking-wider hover:bg-[#E7E1D5]"
        >
          <Copy className="w-3.5 h-3.5" />
          Copy Python Solution
        </button>
      </div>
    );

    return (
      <div className="space-y-7">
        {/* Top Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#30332E]/15">
          <button
            type="button"
            onClick={() => setCodingViewMode('list')}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#EFECE1] border border-[#30332E]/20 text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:bg-[#E7E1D5]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Coding Practice Library
          </button>

          <span className="font-mono-tabular text-[11px] text-[#30332E]/70">
            Practice coding this problem in VS Code, PyCharm, or your preferred IDE.
          </span>
        </div>

        {/* Question Header + Actions */}
        <header className="bg-[#EFECE1] border border-[#30332E]/15 p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase">
              <span className="px-2.5 py-0.5 bg-[#203C32] text-[#F5F2E9] font-semibold">
                {activeProblem.difficulty}
              </span>
              <span className="px-2.5 py-0.5 bg-[#FAF8F2] border border-[#30332E]/20 text-[#203C32]">
                Week {String(activeProblem.weekNumber).padStart(2, '0')} · {activeProblem.dsaCategory}
              </span>
              <span className="px-2.5 py-0.5 bg-[#E7E1D5] text-[#30332E]">
                Pattern: {activeProblem.understanding.patternName}
              </span>
            </div>

            <span
              className={`font-mono-tabular text-[10px] uppercase font-semibold px-2.5 py-1 border ${getStatusBadgeClasses(
                status
              )}`}
            >
              Status: {status}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl text-[#203C32] leading-tight">
            {activeProblem.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            {activeProblem.topicTags.map((tag) => (
              <span
                key={tag}
                className="font-mono-tabular text-[11px] px-2.5 py-0.5 bg-[#FAF8F2] border border-[#30332E]/12 text-[#30332E]"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* H. Learning Actions */}
          <div className="pt-3 border-t border-[#30332E]/12">{renderLearningActions()}</div>
        </header>

        {/* A. Problem Description */}
        <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-7 space-y-5">
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
            A · Problem Description
          </div>
          <p className="text-sm sm:text-base text-[#30332E] leading-relaxed">
            {activeProblem.description}
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#EFECE1] border border-[#30332E]/12 space-y-1">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#203C32] font-semibold">
                Input Requirement
              </div>
              <p className="text-xs text-[#30332E]/90 leading-relaxed">
                {activeProblem.inputOutputSpec.inputFormat}
              </p>
            </div>
            <div className="p-4 bg-[#EFECE1] border border-[#30332E]/12 space-y-1">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#203C32] font-semibold">
                Output Requirement
              </div>
              <p className="text-xs text-[#30332E]/90 leading-relaxed">
                {activeProblem.inputOutputSpec.outputFormat}
              </p>
            </div>
          </div>

          {/* Sample Inputs & Outputs */}
          <div className="space-y-3">
            <h2 className="font-mono-tabular text-xs uppercase tracking-wider text-[#203C32] font-semibold">
              Sample Examples
            </h2>
            {activeProblem.examples.map((ex, i) => (
              <div
                key={i}
                className="p-4 bg-[#EFECE1]/80 border border-[#30332E]/12 font-mono-tabular text-xs space-y-1.5"
              >
                <div className="text-[#BC7356] font-semibold">Sample {i + 1}</div>
                <div>
                  <strong>Input:</strong>
                  <pre className="mt-0.5 whitespace-pre-wrap text-[#203C32]">{ex.input}</pre>
                </div>
                <div>
                  <strong>Output:</strong>
                  <pre className="mt-0.5 whitespace-pre-wrap text-[#203C32]">{ex.output}</pre>
                </div>
                {ex.explanation && (
                  <p className="font-sans text-xs text-[#30332E]/85 pt-1 border-t border-[#30332E]/10">
                    <strong>Why:</strong> {ex.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Constraints */}
          <div>
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/70 font-semibold mb-1.5">
              Constraints
            </div>
            <ul className="list-disc list-inside font-mono-tabular text-xs space-y-1 text-[#30332E]/85">
              {activeProblem.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* B. Understanding the Problem */}
        <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              B · Understanding the Problem
            </span>
            <span className="font-mono-tabular text-[10px] uppercase px-2.5 py-0.5 bg-[#203C32] text-[#F5F2E9]">
              {activeProblem.understanding.patternName}
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="p-4 bg-[#EFECE1] border-l-2 border-[#203C32] space-y-1.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#203C32] font-semibold">
                What It Is Asking
              </div>
              <p className="text-[#30332E]/90 leading-relaxed">
                {activeProblem.understanding.whatItAsks}
              </p>
            </div>
            <div className="p-4 bg-[#EFECE1] border-l-2 border-[#BC7356] space-y-1.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#BC7356] font-semibold">
                How to Approach It
              </div>
              <p className="text-[#30332E]/90 leading-relaxed">
                {activeProblem.understanding.howToApproach}
              </p>
            </div>
            <div className="p-4 bg-[#EFECE1] border-l-2 border-[#A5B49A] space-y-1.5">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#203C32] font-semibold">
                Spot Similar Problems
              </div>
              <p className="text-[#30332E]/90 leading-relaxed">
                {activeProblem.understanding.howToIdentify}
              </p>
            </div>
          </div>

          {/* Optional Study Hints */}
          <div>
            <button
              type="button"
              onClick={() => setShowHints((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203C32] underline"
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#BC7356]" />
              {showHints ? 'Hide Think-First Hints' : 'Need a Nudge? Reveal Think-First Hints'}
            </button>
            {showHints && (
              <ul className="mt-2.5 space-y-1.5 text-xs bg-[#EFECE1] p-3.5 border border-[#BC7356]/35">
                {activeProblem.hints.map((h, i) => (
                  <li key={i}>• {h}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* C. Approach and Explanation */}
        <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-7 space-y-4">
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            C · Approach &amp; Step-by-Step Explanation
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-[#EFECE1]/70 border border-[#30332E]/15 space-y-1.5">
              <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#30332E]/75 font-semibold">
                1. Brute-Force Intuition
              </div>
              <p className="text-xs sm:text-sm text-[#30332E]/90 leading-relaxed">
                {activeProblem.approaches.bruteForce}
              </p>
            </div>

            <div className="p-4 bg-[#203C32] text-[#F5F2E9] space-y-1.5">
              <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#A5B49A] font-semibold">
                2. Optimized Approach
              </div>
              <p className="text-xs sm:text-sm text-[#F5F2E9]/90 leading-relaxed">
                {activeProblem.approaches.optimized}
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#EFECE1] border-l-4 border-[#BC7356] text-xs sm:text-sm">
            <strong className="text-[#203C32]">Why Optimized Wins: </strong>
            <span className="text-[#30332E]/90">{activeProblem.approaches.whyBetter}</span>
          </div>
        </section>

        {/* D. Actual Python Solution */}
        <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 sm:p-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
              D · Actual Python Solution
            </span>
            <span className="font-mono-tabular text-[11px] text-[#30332E]/70">
              Clean, commented Python 3 ready to study or test in your local IDE
            </span>
          </div>

          <PythonCodeBlock
            code={activeProblem.referenceSolutionPython}
            title={`${activeProblem.id.replace('cp-', '')}.py`}
            onCopy={() => showToast('Python solution copied to clipboard.')}
          />
        </section>

        {/* E. Dry Run & F. Complexity Analysis */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* E. Dry Run */}
          <section className="lg:col-span-7 bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-4">
            <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              E · Step-by-Step Dry Run
            </div>

            <div className="px-3.5 py-2 bg-[#EFECE1] border border-[#30332E]/12 font-mono-tabular text-xs text-[#203C32]">
              Trace Input: <strong>{activeProblem.dryRun.sampleInput}</strong>
            </div>

            <ol className="space-y-2 text-xs sm:text-sm">
              {activeProblem.dryRun.steps.map((step, i) => (
                <li
                  key={i}
                  className="p-3 bg-[#EFECE1]/65 border border-[#30332E]/10 flex items-start gap-2.5"
                >
                  <span className="font-mono-tabular text-[11px] font-semibold px-1.5 py-0.5 bg-[#203C32] text-[#F5F2E9] shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-[#30332E]/90 leading-relaxed font-mono-tabular text-xs">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* F. Complexity Analysis */}
          <section className="lg:col-span-5 bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
            <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
              F · Complexity Analysis
            </div>

            <div className="p-4 bg-[#FAF8F2] border border-[#30332E]/12 space-y-1.5">
              <div className="flex items-center gap-2 text-[#203C32] font-semibold text-xs uppercase tracking-wider">
                <Clock className="w-4 h-4 text-[#BC7356]" />
                Time Complexity
              </div>
              <div className="font-mono-tabular text-lg font-semibold text-[#203C32]">
                {activeProblem.complexity.time}
              </div>
              <p className="text-xs text-[#30332E]/85 leading-relaxed">
                {activeProblem.complexity.timeWhy}
              </p>
            </div>

            <div className="p-4 bg-[#FAF8F2] border border-[#30332E]/12 space-y-1.5">
              <div className="flex items-center gap-2 text-[#203C32] font-semibold text-xs uppercase tracking-wider">
                <Cpu className="w-4 h-4 text-[#203C32]" />
                Space Complexity
              </div>
              <div className="font-mono-tabular text-lg font-semibold text-[#203C32]">
                {activeProblem.complexity.space}
              </div>
              <p className="text-xs text-[#30332E]/85 leading-relaxed">
                {activeProblem.complexity.spaceWhy}
              </p>
            </div>

            {/* Company Context Transparency */}
            <div className="p-4 bg-[#FAF8F2] border border-[#30332E]/12 space-y-2">
              <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#30332E]/70 font-semibold flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#BC7356]" />
                {activeProblem.companyOrigin === 'verified_historical'
                  ? 'Verified Historical Company Tags'
                  : 'Original Company-Style Pattern Tags'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeProblem.companies.map((c) => (
                  <span
                    key={c}
                    className="text-[11px] px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/12"
                  >
                    {c}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-[#30332E]/70 leading-snug">
                {activeProblem.sourceNote}
              </p>
            </div>
          </section>
        </div>

        {/* G. Related Questions */}
        <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#BC7356] font-semibold">
            G · Related Questions to Study Next
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {relatedProblems.map((rel) => {
              const relStatus = getProblemStatus(rel.id);
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => openQuestionDetail(rel.id)}
                  className="text-left p-4 bg-[#FAF8F2] border border-[#30332E]/15 hover:border-[#203C32] transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono-tabular text-[10px] uppercase">
                      <span className="text-[#BC7356] font-semibold">{rel.difficulty}</span>
                      <span className="text-[#203C32]/75">{relStatus}</span>
                    </div>
                    <div className="text-base font-editorial text-[#203C32] mt-1">{rel.title}</div>
                    <div className="text-[11px] text-[#30332E]/75 mt-0.5">
                      {rel.understanding.patternName}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#203C32] uppercase tracking-wider">
                    Study Question <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom H. Learning Actions */}
        <section className="bg-[#FAF8F2] border border-[#30332E]/20 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#30332E]/80">
            Finished studying <strong>{activeProblem.title}</strong>? Update your learning status so LLP tracks your progress automatically.
          </div>
          {renderLearningActions()}
        </section>
      </div>
    );
  }

  // ================= MAIN CODING PRACTICE COLLECTION VIEW =================
  const resetFilters = () => {
    setSearch('');
    setDifficultyFilter('All');
    setTopicFilter('All');
    setCompanyFilter('All');
    setCompletionFilter('all');
    setBookmarkedOnly(false);
  };

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[#30332E]/15 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
            DSA PROBLEM-SOLVING LIBRARY · {state.learnedProblemIds.length} / {PLACEMENT_PROBLEMS.length} LEARNED
          </div>
          <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Coding Practice</h1>
          <p className="text-sm text-[#30332E]/80 mt-1">
            Understand problems deeply, study brute-force vs optimized patterns, read annotated Python solutions, and trace dry runs before coding in your own IDE.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs">
          <span className="px-3 py-1.5 bg-[#EFECE1] border border-[#30332E]/15">
            Opened: <strong>{state.viewedProblemIds.length}</strong>
          </span>
          <span className="px-3 py-1.5 bg-[#EFECE1] border border-[#30332E]/15">
            Needs Revision: <strong className="text-[#BC7356]">{state.needsRevisionProblemIds.length}</strong>
          </span>
          <span className="px-3 py-1.5 bg-[#203C32] text-[#F5F2E9]">
            Learned: <strong>{state.learnedProblemIds.length}</strong>
          </span>
        </div>
      </header>

      {/* Recently Viewed Strip */}
      {recentlyViewedProblems.length > 0 && (
        <section className="bg-[#EFECE1]/75 border border-[#30332E]/15 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 font-mono-tabular text-[10px] uppercase tracking-wider text-[#203C32] font-semibold">
            <History className="w-3.5 h-3.5 text-[#BC7356]" />
            Recently Viewed Questions
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {recentlyViewedProblems.map((prob) => (
              <button
                key={prob.id}
                type="button"
                onClick={() => openQuestionDetail(prob.id)}
                className="p-2.5 bg-[#FAF8F2] border border-[#30332E]/15 hover:border-[#203C32] text-left"
              >
                <div className="font-mono-tabular text-[10px] uppercase text-[#BC7356]">
                  {prob.difficulty} · {getProblemStatus(prob.id)}
                </div>
                <div className="text-xs font-semibold text-[#203C32] truncate mt-0.5">
                  {prob.title}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <section className="bg-[#EFECE1] border border-[#30332E]/15 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-[#30332E]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, pattern, tag, or company..."
              aria-label="Search coding questions"
              className="w-full pl-8 pr-2.5 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
            />
          </div>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as 'All' | 'Easy' | 'Medium' | 'Hard')
            }
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            aria-label="Filter by DSA topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
          >
            <option value="All">All Topics</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by company"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value as CompanyName | 'All')}
            className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
          >
            <option value="All">All Companies</option>
            {PLACEMENT_COMPANIES.map((comp) => (
              <option key={comp} value={comp}>
                {comp}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'incomplete', label: 'Incomplete' },
                { id: 'learned', label: 'Learned' },
                { id: 'needs_revision', label: 'Needs Revision' },
                { id: 'opened', label: 'Opened' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCompletionFilter(opt.id)}
                className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                  completionFilter === opt.id
                    ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                    : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/20'
                }`}
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setBookmarkedOnly((v) => !v)}
              aria-pressed={bookmarkedOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                bookmarkedOnly
                  ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
                  : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/20'
              }`}
            >
              <Bookmark className={`w-3 h-3 ${bookmarkedOnly ? 'fill-current' : ''}`} />
              Bookmarked ({state.bookmarkedProblemIds.length})
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#30332E]/70 font-mono-tabular">
            <span>Showing {filteredProblems.length} of {PLACEMENT_PROBLEMS.length}</span>
            {(search ||
              difficultyFilter !== 'All' ||
              topicFilter !== 'All' ||
              companyFilter !== 'All' ||
              completionFilter !== 'all' ||
              bookmarkedOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="underline text-[#203C32] font-sans font-semibold"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Problem Collection List */}
      {filteredProblems.length === 0 ? (
        <div className="p-10 text-center bg-[#FAF8F2] border border-dashed border-[#30332E]/25 space-y-2">
          <BookOpen className="w-6 h-6 mx-auto text-[#BC7356]" />
          <p className="text-sm text-[#203C32] font-medium">
            No coding questions match your active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs underline text-[#BC7356] font-semibold"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProblems.map((prob) => {
            const status = getProblemStatus(prob.id);
            const isBookmarked = state.bookmarkedProblemIds.includes(prob.id);
            const isVerifiedCompany = prob.companyOrigin === 'verified_historical';

            return (
              <article
                key={prob.id}
                className="bg-[#FAF8F2] border border-[#30332E]/15 hover:border-[#203C32] transition-colors p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase">
                    <span className="px-2 py-0.5 bg-[#203C32] text-[#F5F2E9] font-semibold">
                      {prob.difficulty}
                    </span>
                    <span className="px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15 text-[#30332E]">
                      WK {String(prob.weekNumber).padStart(2, '0')} · {prob.dsaCategory}
                    </span>
                    <span className={`px-2 py-0.5 border font-semibold ${getStatusBadgeClasses(status)}`}>
                      {status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openQuestionDetail(prob.id)}
                    className="block text-left text-xl text-[#203C32] hover:text-[#BC7356] transition-colors font-editorial"
                  >
                    {prob.title}
                  </button>

                  <p className="text-xs sm:text-sm text-[#30332E]/80 line-clamp-2 leading-relaxed">
                    {prob.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {prob.topicTags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-tabular text-[10px] px-2 py-0.5 bg-[#E7E1D5]/80 text-[#30332E]"
                      >
                        {tag}
                      </span>
                    ))}

                    <span className="text-[#30332E]/30 px-1">·</span>

                    <span className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">
                      {isVerifiedCompany ? 'Verified:' : 'Company-style:'}
                    </span>
                    {prob.companies.slice(0, 4).map((c) => (
                      <span
                        key={c}
                        className="text-[11px] px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/10 text-[#203C32]"
                      >
                        {c}
                      </span>
                    ))}
                    {prob.companies.length > 4 && (
                      <span className="font-mono-tabular text-[10px] text-[#30332E]/60">
                        +{prob.companies.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBookmarkProblem(prob.id)}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                    aria-pressed={isBookmarked}
                    className={`p-2.5 border transition-colors ${
                      isBookmarked
                        ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
                        : 'bg-[#F5F2E9] text-[#30332E]/70 border-[#30332E]/20 hover:border-[#203C32]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => openQuestionDetail(prob.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Study Solution
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
