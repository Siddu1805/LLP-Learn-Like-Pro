import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, Building2, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import { usePlacement } from '../../context/PlacementContext';
import { PLACEMENT_COMPANIES, PLACEMENT_PROBLEMS } from '../../data/placementProblems';
import type { CompanyName } from '../../types/placement';

export const PlacementCompanyPage: React.FC = () => {
  const {
    state,
    companyFilter,
    setCompanyFilter,
    toggleBookmarkProblem,
    openProblemInCoding,
    getProblemStatus,
  } = usePlacement();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'learned' | 'incomplete' | 'needs_revision'>('all');

  const categories = useMemo(
    () => Array.from(new Set(PLACEMENT_PROBLEMS.map((p) => p.dsaCategory))),
    []
  );

  const filtered = useMemo(() => {
    return PLACEMENT_PROBLEMS.filter((p) => {
      if (companyFilter !== 'All' && !p.companies.includes(companyFilter)) return false;
      if (categoryFilter !== 'All' && p.dsaCategory !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;

      const status = getProblemStatus(p.id);
      if (statusFilter === 'learned' && status !== 'Learned') return false;
      if (statusFilter === 'incomplete' && status === 'Learned') return false;
      if (statusFilter === 'needs_revision' && status !== 'Needs Revision') return false;
      return true;
    });
  }, [companyFilter, categoryFilter, difficultyFilter, statusFilter, getProblemStatus]);

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          TARGET COMPANY PRACTICE · 10 RECRUITERS
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Company-Based Practice</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Filter DSA questions by target company, topic, difficulty, and learning status, then study the complete Python explanation.
        </p>
      </header>

      {/* Transparency / Attribution Banner */}
      <div className="p-4 bg-[#EFECE1] border border-[#30332E]/15 flex items-start gap-3 text-xs">
        <Info className="w-4 h-4 text-[#BC7356] shrink-0 mt-0.5" />
        <p className="text-[#30332E]/85 leading-relaxed">
          <strong>Source Transparency:</strong> Verified historical company questions and{' '}
          <span className="font-mono-tabular px-1.5 py-0.5 bg-[#E7E1D5]">ORIGINAL COMPANY-STYLE PRACTICE</span>{' '}
          problems are explicitly distinguished on every question card—original problems modeled on common interview patterns are never falsely attributed as verbatim interview transcripts.
        </p>
      </div>

      {/* Company Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCompanyFilter('All')}
          className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border ${
            companyFilter === 'All'
              ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
              : 'bg-[#EFECE1] text-[#30332E] border-[#30332E]/20'
          }`}
        >
          All Companies
        </button>
        {PLACEMENT_COMPANIES.map((comp) => {
          const companyProblems = PLACEMENT_PROBLEMS.filter((p) => p.companies.includes(comp));
          const learnedCount = companyProblems.filter((p) =>
            state.learnedProblemIds.includes(p.id)
          ).length;
          const active = companyFilter === comp;
          return (
            <button
              key={comp}
              type="button"
              onClick={() => setCompanyFilter(comp as CompanyName)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors ${
                active
                  ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                  : 'bg-[#FAF8F2] text-[#30332E] border-[#30332E]/20 hover:border-[#203C32]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{comp}</span>
              <span className="font-mono-tabular text-[10px] opacity-80">
                ({learnedCount}/{companyProblems.length})
              </span>
            </button>
          );
        })}
      </div>

      {/* Topic, Difficulty & Learning Status Filters */}
      <div className="bg-[#EFECE1] border border-[#30332E]/15 p-4 grid sm:grid-cols-3 gap-3">
        <select
          aria-label="Filter by DSA topic"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
        >
          <option value="All">All DSA Topics</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by difficulty"
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as 'All' | 'Easy' | 'Medium' | 'Hard')}
          className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          aria-label="Filter by learning status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'learned' | 'incomplete' | 'needs_revision')
          }
          className="px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs"
        >
          <option value="all">All Learning Statuses</option>
          <option value="incomplete">Incomplete</option>
          <option value="learned">Learned</option>
          <option value="needs_revision">Needs Revision</option>
        </select>
      </div>

      {/* Problem Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 text-center bg-[#FAF8F2] border border-[#30332E]/15 text-sm text-[#30332E]/75">
            No company-style problems match these filters.
          </div>
        ) : (
          filtered.map((prob) => {
            const status = getProblemStatus(prob.id);
            const bookmarked = state.bookmarkedProblemIds.includes(prob.id);
            return (
              <article
                key={prob.id}
                className="bg-[#FAF8F2] border border-[#30332E]/15 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase">
                    <span className="px-2 py-0.5 bg-[#E7E1D5] text-[#30332E] border border-[#30332E]/15">
                      {prob.companyOrigin === 'verified_historical'
                        ? 'VERIFIED HISTORICAL INTERVIEW'
                        : 'ORIGINAL COMPANY-STYLE PRACTICE'}
                    </span>
                    <span className="px-2 py-0.5 bg-[#203C32] text-[#F5F2E9]">{prob.difficulty}</span>
                    <span className="text-[#BC7356] font-semibold">{prob.dsaCategory}</span>
                    {status === 'Learned' && (
                      <span className="inline-flex items-center gap-1 text-[#203C32] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> LEARNED
                      </span>
                    )}
                    {status === 'Needs Revision' && (
                      <span className="inline-flex items-center gap-1 text-[#BC7356] font-semibold">
                        <RotateCcw className="w-3.5 h-3.5" /> NEEDS REVISION
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl text-[#203C32]">{prob.title}</h2>
                  <p className="text-xs text-[#30332E]/80 max-w-2xl">{prob.understanding.patternName} — {prob.solutionApproach}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {prob.companies.map((c) => (
                      <span
                        key={c}
                        className="text-[11px] px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/10"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBookmarkProblem(prob.id)}
                    aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                    className={`p-2 border ${
                      bookmarked
                        ? 'bg-[#BC7356] text-[#F5F2E9] border-[#BC7356]'
                        : 'bg-[#F5F2E9] text-[#30332E] border-[#30332E]/20'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openProblemInCoding(prob.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Study Solution
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
