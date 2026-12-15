import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  GraduationCap,
  LogIn,
  LogOut,
  Terminal,
} from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { usePlacement } from '../context/PlacementContext';
import { LEARNING_TRACKS, TRACK_CATEGORIES } from '../tracks/trackRegistry';
import type { LearningTrackId } from '../types/tracks';

interface TrackSelectionPageProps {
  onSelectTrack: (trackId: LearningTrackId) => void;
}

export const TrackSelectionPage: React.FC<TrackSelectionPageProps> = ({ onSelectTrack }) => {
  const { user, signOut, exitGuestMode } = useAuth();
  const {
    state: gateState,
    completedSessionsCount: gateCompleted,
    totalSessionsCount: gateTotal,
    syncStatus: gateSync,
  } = useApp();
  const {
    state: placementState,
    completedLessonsCount: placementCompleted,
    totalLessonsCount: placementTotal,
    completionPercent: placementPct,
  } = usePlacement();

  const gatePct = gateTotal > 0 ? Math.round((gateCompleted / gateTotal) * 100) : 0;

  const formatLastAccessed = (iso: string | null | undefined) => {
    if (!iso) return 'Not started yet';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently active';
    }
  };

  // Derive GATE last accessed from latest study log or exam or completion date
  const gateLastAccessed = (() => {
    const dates = [
      ...Object.keys(gateState.studyLogs),
      ...gateState.examAttempts.map((a) => a.submittedAt),
    ].sort();
    return dates.length > 0 ? dates[dates.length - 1] : null;
  })();

  const getTrackStats = (trackId: LearningTrackId) => {
    if (trackId === 'gate-2028') {
      return {
        pct: gatePct,
        metricLabel: `${gateCompleted} / ${gateTotal} topics`,
        subMetric: `Week ${String(gateState.activeWeekNumber).padStart(2, '0')} · ${gateState.examAttempts.length} exams`,
        lastAccessed: formatLastAccessed(gateLastAccessed),
        cta: gateCompleted > 0 || gateState.examAttempts.length > 0 ? 'Continue Learning' : 'Continue Learning',
      };
    }
    return {
      pct: placementPct,
      metricLabel: `${placementCompleted} / ${placementTotal} lessons`,
      subMetric: `${placementState.learnedProblemIds.length} DSA problems learned`,
      lastAccessed: formatLastAccessed(placementState.lastAccessedAt),
      cta: placementCompleted > 0 || placementState.learnedProblemIds.length > 0 ? 'Continue Learning' : 'Start Learning',
    };
  };

  return (
    <div className="min-h-screen bg-[#F5F2E9] text-[#30332E]">
      {/* Editorial Top Bar */}
      <header className="border-b border-[#30332E]/15 bg-[#EFECE1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="font-editorial text-2xl text-[#203C32]">LLP</span>
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
              LEARN LIKE PRO
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {user ? (
              <>
                <div className="hidden sm:block text-right">
                  <div className="font-semibold text-[#203C32]">{gateState.settings.learnerName}</div>
                  <div className="font-mono-tabular text-[10px] text-[#30332E]/65">{user.email}</div>
                </div>
                <span className="font-mono-tabular text-[10px] uppercase px-2.5 py-1 bg-[#F5F2E9] border border-[#30332E]/15">
                  {gateSync === 'synced' ? 'Cloud Account' : gateSync}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#30332E]/25 bg-[#F5F2E9] hover:border-[#BC7356] hover:text-[#BC7356] font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Log Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={exitGuestMode}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In / Sync Account
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-12">
        {/* Hero Intro */}
        <section className="max-w-3xl pb-8 border-b border-[#30332E]/15">
          <div className="font-mono-tabular text-[11px] uppercase tracking-[0.22em] text-[#BC7356] font-semibold">
            PERSONAL LEARNING STUDIO · MULTI-TRACK PLATFORM
          </div>
          <h1 className="text-4xl sm:text-5xl text-[#203C32] mt-2 leading-tight">
            Choose Your Learning Journey
          </h1>
          <p className="text-sm sm:text-base text-[#30332E]/80 mt-3 leading-relaxed">
            Your personal space to learn, practice, revise and track your progress. Each learning journey maintains its own independent roadmap, practice records, and progress analytics under your account.
          </p>
        </section>

        {/* Two Organized Track Categories */}
        <div className="space-y-10">
          {TRACK_CATEGORIES.map((category) => {
            const tracksInCat = LEARNING_TRACKS.filter((t) => t.category === category);
            const isExam = category === 'Exam Preparation';

            return (
              <section key={category} className="space-y-4">
                <div className="flex items-center gap-2.5">
                  {isExam ? (
                    <GraduationCap className="w-4 h-4 text-[#BC7356]" />
                  ) : (
                    <Terminal className="w-4 h-4 text-[#203C32]" />
                  )}
                  <h2 className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#30332E]/80 font-semibold">
                    {category}
                  </h2>
                </div>

                <div className="grid md:grid-cols-1 gap-5">
                  {tracksInCat.map((track) => {
                    const stats = getTrackStats(track.id);
                    const isGate = track.id === 'gate-2028';

                    return (
                      <article
                        key={track.id}
                        className="bg-[#FAF8F2] border border-[#30332E]/20 hover:border-[#203C32] transition-colors p-6 sm:p-8 grid md:grid-cols-12 gap-6 items-center"
                      >
                        {/* Left Editorial Info */}
                        <div className="md:col-span-8 space-y-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              className={`font-mono-tabular text-[10px] uppercase tracking-wider px-2.5 py-0.5 font-semibold ${
                                isGate
                                  ? 'bg-[#203C32] text-[#F5F2E9]'
                                  : 'bg-[#BC7356] text-[#F5F2E9]'
                              }`}
                            >
                              {track.category}
                            </span>
                            <span className="font-mono-tabular text-xs text-[#30332E]/70">
                              {track.subtitle}
                            </span>
                          </div>

                          <h3 className="text-3xl sm:text-4xl text-[#203C32]">{track.name}</h3>
                          <p className="text-sm text-[#30332E]/85 leading-relaxed max-w-2xl">
                            {track.description}
                          </p>

                          <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-[#30332E]/75">
                            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                              {isGate ? (
                                <BookOpen className="w-3.5 h-3.5 text-[#203C32]" />
                              ) : (
                                <Code2 className="w-3.5 h-3.5 text-[#BC7356]" />
                              )}
                              {stats.metricLabel}
                            </span>
                            <span className="font-mono-tabular">{stats.subMetric}</span>
                            <span className="font-mono-tabular text-[#30332E]/60">
                              Last accessed: {stats.lastAccessed}
                            </span>
                          </div>
                        </div>

                        {/* Right Progress Ring + CTA */}
                        <div className="md:col-span-4 flex sm:flex-row md:flex-col lg:flex-row items-center md:items-end lg:items-center justify-between md:justify-end gap-5 pt-4 md:pt-0 border-t md:border-t-0 border-[#30332E]/10">
                          <CircularProgress
                            percentage={stats.pct}
                            size={88}
                            strokeWidth={7}
                            color={isGate ? '#203C32' : '#BC7356'}
                            sublabel="Done"
                          />
                          <button
                            type="button"
                            onClick={() => onSelectTrack(track.id)}
                            className="inline-flex items-center gap-2 px-5 py-3 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24] transition-colors shrink-0"
                          >
                            {stats.cta}
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
};
