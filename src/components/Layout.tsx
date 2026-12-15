import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Compass,
  FileQuestion,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import type { NavSection } from '../types';
import { TopicStudyModal } from './TopicStudyModal';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home / Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'weekly', label: 'Weekly Plan', shortLabel: 'Weekly', icon: CalendarDays },
  { id: 'library', label: 'Topic Library', shortLabel: 'Topics', icon: BookOpen },
  { id: 'pyq', label: 'PYQ Practice', shortLabel: 'PYQs', icon: FileQuestion },
  { id: 'revision', label: 'Revision Room', shortLabel: 'Revise', icon: Sparkles },
  { id: 'exam', label: 'Weekly Exam', shortLabel: 'Exam', icon: ClipboardCheck },
  { id: 'progress', label: 'My Progress', shortLabel: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode; onSwitchTrack?: () => void }> = ({
  children,
  onSwitchTrack,
}) => {
  const {
    activeSection,
    setActiveSection,
    state,
    syncStatus,
    syncError,
    syncNow,
    pendingLegacyMigration,
    acceptLegacyMigration,
    skipLegacyMigration,
    completedSessionsCount,
    totalSessionsCount,
    streaks,
    activeStudyModalSession,
    closeStudyModal,
    toastMessage,
  } = useApp();

  const { user, signOut, exitGuestMode, isConfigured } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const overallPercent =
    totalSessionsCount > 0 ? Math.round((completedSessionsCount / totalSessionsCount) * 100) : 0;

  // Always land cleanly at the top when switching between major sections
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSection]);

  // Prevent background page scroll only while the fullscreen mobile nav drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const handleSelectSection = (id: NavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  const renderSyncBadge = () => {
    if (!user) {
      return (
        <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] text-[#30332E]/70">
          <CloudOff className="w-3 h-3" />
          Local Only
        </span>
      );
    }
    if (syncStatus === 'saving' || syncStatus === 'loading') {
      return (
        <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] text-[#203C32]">
          <Loader2 className="w-3 h-3 animate-spin" />
          Syncing...
        </span>
      );
    }
    if (syncStatus === 'error') {
      return (
        <button
          type="button"
          onClick={() => void syncNow()}
          title={syncError ?? 'Click to retry cloud sync'}
          className="inline-flex items-center gap-1 font-mono-tabular text-[10px] text-[#BC7356] underline"
        >
          <AlertCircle className="w-3 h-3" />
          Retry Sync
        </button>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] text-[#203C32]">
        <Cloud className="w-3 h-3 text-[#6D8263]" />
        Cloud Synced
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row items-stretch bg-[#F5F2E9] text-[#30332E]">
      {/* Desktop Editorial Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:self-start lg:h-screen border-r border-[#30332E]/15 bg-[#EFECE1]">
        <div className="px-6 pt-5 pb-5 border-b border-[#30332E]/12 space-y-3">
          {onSwitchTrack && (
            <button
              type="button"
              onClick={onSwitchTrack}
              className="w-full inline-flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider bg-[#E7E1D5] border border-[#30332E]/20 text-[#203C32] hover:bg-[#DFD7C8] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#BC7356]" />
                Switch Track
              </span>
              <ArrowLeftRight className="w-3 h-3" />
            </button>
          )}
          <div>
            <div className="font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[#BC7356] font-semibold">
              GATE 2028 CSE STUDIO
            </div>
            <div className="font-editorial text-2xl text-[#203C32] mt-1">LLP</div>
            <p className="text-[11px] text-[#30332E]/75 mt-0.5 leading-snug">
              Small Steps. Strong Concepts.
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors border-l-2 ${
                  isActive
                    ? 'bg-[#203C32] text-[#F5F2E9] border-[#BC7356]'
                    : 'text-[#30332E]/85 border-transparent hover:bg-[#E7E1D5]/80 hover:text-[#203C32]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#A5B49A]' : 'text-[#203C32]/70'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Status ledger & Account panel */}
        <div className="px-5 py-4 border-t border-[#30332E]/12 bg-[#E7E1D5]/55 space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#30332E]/70">Active Week</span>
              <span className="font-mono-tabular font-semibold text-[#203C32]">
                WK {String(state.activeWeekNumber).padStart(2, '0')} / 52
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#30332E]/70">Syllabus</span>
              <span className="font-mono-tabular font-semibold text-[#203C32]">
                {completedSessionsCount}/{totalSessionsCount} ({overallPercent}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#D8D1C2]">
              <div
                className="h-full bg-[#203C32] transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#30332E]/70">
              <span>Streak: <strong className="text-[#BC7356] font-mono-tabular">{streaks.currentStreak}d</strong></span>
              {renderSyncBadge()}
            </div>
          </div>

          <div className="pt-2.5 border-t border-[#30332E]/12">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#203C32] truncate">
                    {state.settings.learnerName}
                  </div>
                  <div className="font-mono-tabular text-[10px] text-[#30332E]/65 truncate">
                    {user.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  title="Sign out"
                  aria-label="Sign out"
                  className="shrink-0 p-1.5 border border-[#30332E]/20 bg-[#F5F2E9] text-[#30332E] hover:border-[#BC7356] hover:text-[#BC7356]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={exitGuestMode}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#203C32] text-[#F5F2E9] text-[11px] font-semibold uppercase tracking-wider hover:bg-[#172B24]"
              >
                <LogIn className="w-3.5 h-3.5" />
                {isConfigured ? 'Sign In / Sync Account' : 'Account Setup'}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#EFECE1] border-b border-[#30332E]/15">
        <div className="flex items-baseline gap-2.5 min-w-0">
          {onSwitchTrack && (
            <button
              type="button"
              onClick={onSwitchTrack}
              className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider bg-[#E7E1D5] border border-[#30332E]/20 text-[#203C32]"
            >
              Tracks
            </button>
          )}
          <span className="font-editorial text-xl text-[#203C32]">LLP</span>
          <span className="font-mono-tabular text-[10px] uppercase tracking-widest text-[#BC7356]">
            WK {String(state.activeWeekNumber).padStart(2, '0')}
          </span>
          <span className="hidden sm:inline">{renderSyncBadge()}</span>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              className="p-2 border border-[#30332E]/20 text-[#30332E] bg-[#F5F2E9]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={exitGuestMode}
              className="px-2.5 py-1.5 border border-[#203C32] text-[10px] font-semibold uppercase tracking-wider text-[#203C32] bg-[#F5F2E9]"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 border border-[#30332E]/20 text-[#203C32] bg-[#F5F2E9]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[53px] z-40 bg-[#F5F2E9] border-t border-[#30332E]/15 p-4 pb-20 overflow-y-auto">
          {onSwitchTrack && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSwitchTrack();
              }}
              className="mb-3 w-full flex items-center justify-between px-4 py-3 bg-[#E7E1D5] border border-[#203C32]/25 text-xs font-semibold uppercase tracking-wider text-[#203C32]"
            >
              <span>All Learning Journeys (Switch Track)</span>
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          )}
          <div className="mb-3 p-3 bg-[#EFECE1] border border-[#30332E]/15 flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#203C32] truncate">
                {user ? user.email : 'Offline Local Mode'}
              </div>
              <div className="mt-0.5">{renderSyncBadge()}</div>
            </div>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOut();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#BC7356] text-[#BC7356] text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  exitGuestMode();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>

          <nav className="space-y-1.5" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium border ${
                    isActive
                      ? 'bg-[#203C32] text-[#F5F2E9] border-[#203C32]'
                      : 'bg-[#E7E1D5]/45 text-[#30332E] border-[#30332E]/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content Area (naturally expands and scrolls with document) */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
          {/* Safe Existing Local Data Migration Banner */}
          {pendingLegacyMigration && (
            <div className="mb-6 bg-[#EFECE1] border-2 border-[#203C32] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <UploadCloud className="w-5 h-5 text-[#BC7356] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-lg text-[#203C32]">
                    Existing Local Progress Found on This Browser
                  </h2>
                  <p className="text-xs text-[#30332E]/85 mt-1 leading-relaxed">
                    Found <strong>{pendingLegacyMigration.sessionsCount}</strong> completed sessions,{' '}
                    <strong>{pendingLegacyMigration.revisedCount}</strong> revised sheets,{' '}
                    <strong>{pendingLegacyMigration.examsCount}</strong> exam attempts, and{' '}
                    <strong>{pendingLegacyMigration.notesCount}</strong> topic notes. Merge them safely into your{' '}
                    <span className="font-mono-tabular">{user?.email}</span> account without overwriting existing cloud data?
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void acceptLegacyMigration()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Merge into Account
                </button>
                <button
                  type="button"
                  onClick={skipLegacyMigration}
                  className="px-3.5 py-2 border border-[#30332E]/25 bg-[#F5F2E9] text-xs font-semibold uppercase tracking-wider text-[#30332E]"
                >
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* Cloud sync error banner with one-click retry */}
          {user && syncStatus === 'error' && syncError && (
            <div className="mb-6 p-3.5 bg-[#BC7356]/12 border border-[#BC7356] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#30332E]">
                <AlertCircle className="w-4 h-4 text-[#BC7356] shrink-0" />
                <span>Cloud sync paused ({syncError}). Changes are saved in your local cache.</span>
              </div>
              <button
                type="button"
                onClick={() => void syncNow()}
                className="inline-flex items-center gap-1 px-3 py-1 bg-[#203C32] text-[#F5F2E9] font-semibold uppercase tracking-wider text-[11px]"
              >
                <RefreshCw className="w-3 h-3" />
                Sync Now
              </button>
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Quick Bottom Bar (5 core sections) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 grid grid-cols-5 bg-[#EFECE1] border-t border-[#30332E]/15"
        aria-label="Quick Bottom Navigation"
      >
        {(['dashboard', 'weekly', 'pyq', 'revision', 'exam'] as NavSection[]).map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectSection(id)}
              className={`flex flex-col items-center justify-center py-2 text-[10px] font-medium ${
                isActive ? 'text-[#203C32] bg-[#E7E1D5]/80 font-semibold' : 'text-[#30332E]/70'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-[#BC7356]' : ''}`} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Focused 60-Min Study Modal */}
      {activeStudyModalSession && (
        <TopicStudyModal
          session={activeStudyModalSession.session}
          weekNumber={activeStudyModalSession.weekNumber}
          onClose={closeStudyModal}
        />
      )}

      {/* Subtle Editorial Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-16 lg:bottom-6 right-4 sm:right-6 z-50 bg-[#203C32] text-[#F5F2E9] border border-[#A5B49A]/40 px-4 py-2.5 text-xs font-medium shadow-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
