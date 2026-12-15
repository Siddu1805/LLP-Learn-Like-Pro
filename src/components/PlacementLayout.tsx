import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Building2,
  Cloud,
  CloudOff,
  Code2,
  Compass,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Map,
  Menu,
  RefreshCw,
  Settings,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlacement } from '../context/PlacementContext';
import type { PlacementNavSection } from '../types/placement';

interface PlacementNavItem {
  id: PlacementNavSection;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

const PLACEMENT_NAV_ITEMS: PlacementNavItem[] = [
  { id: 'dashboard', label: 'Placement Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'roadmap', label: '5-Month Learning Roadmap', shortLabel: 'Roadmap', icon: Map },
  { id: 'python', label: 'Python Fundamentals', shortLabel: 'Python', icon: Terminal },
  { id: 'dsa', label: 'DSA Topic Library', shortLabel: 'DSA', icon: BookOpen },
  { id: 'coding', label: 'Coding Practice', shortLabel: 'Practice', icon: Code2 },
  { id: 'company', label: 'Company-Based Practice', shortLabel: 'Company', icon: Building2 },
  { id: 'revision', label: 'Revision Room', shortLabel: 'Revise', icon: Sparkles },
  { id: 'progress', label: 'Placement Progress', shortLabel: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

interface PlacementLayoutProps {
  onSwitchTrack: () => void;
  children: React.ReactNode;
}

export const PlacementLayout: React.FC<PlacementLayoutProps> = ({ onSwitchTrack, children }) => {
  const {
    activeSection,
    setActiveSection,
    setCodingViewMode,
    state,
    syncStatus,
    syncError,
    missingSchema,
    syncNow,
    completedLessonsCount,
    totalLessonsCount,
    completionPercent,
    currentMonthNumber,
    streaks,
    toastMessage,
  } = usePlacement();

  const { user, signOut, exitGuestMode, isConfigured } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSection]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const handleSelectSection = (id: PlacementNavSection) => {
    if (id === 'coding') {
      setCodingViewMode('list');
    }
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
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:self-start lg:h-screen border-r border-[#30332E]/15 bg-[#EFECE1]">
        <div className="px-5 pt-5 pb-4 border-b border-[#30332E]/12 space-y-3">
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

          <div>
            <div className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
              PLACEMENT PREP · PYTHON + DSA
            </div>
            <div className="font-editorial text-2xl text-[#203C32] mt-0.5">LLP</div>
            <p className="text-[11px] text-[#30332E]/75 leading-snug">
              5-Month Coding & Interview Studio
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto" aria-label="Placement Navigation">
          {PLACEMENT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2 text-left text-[13px] font-medium transition-colors border-l-2 ${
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

        {/* Independent Placement Status Ledger */}
        <div className="px-5 py-4 border-t border-[#30332E]/12 bg-[#E7E1D5]/55 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#30332E]/70">Roadmap</span>
            <span className="font-mono-tabular font-semibold text-[#203C32]">
              M{currentMonthNumber} · WK {String(state.currentWeek).padStart(2, '0')}/20
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#30332E]/70">Lessons</span>
            <span className="font-mono-tabular font-semibold text-[#203C32]">
              {completedLessonsCount}/{totalLessonsCount} ({completionPercent}%)
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#D8D1C2]">
            <div
              className="h-full bg-[#BC7356] transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#30332E]/70">
            <span>
              Learned: <strong className="font-mono-tabular text-[#203C32]">{state.learnedProblemIds.length}</strong> ·{' '}
              <strong className="font-mono-tabular text-[#BC7356]">{streaks.currentStreak}d</strong>
            </span>
            {renderSyncBadge()}
          </div>

          <div className="pt-2 border-t border-[#30332E]/12">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[10px] text-[#30332E]/70 truncate">
                  {user.email}
                </span>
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
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#203C32] text-[#F5F2E9] text-[11px] font-semibold uppercase tracking-wider"
              >
                <LogIn className="w-3.5 h-3.5" />
                {isConfigured ? 'Sign In / Sync Account' : 'Account Setup'}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#EFECE1] border-b border-[#30332E]/15">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onSwitchTrack}
            title="Switch Track"
            className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider bg-[#E7E1D5] border border-[#30332E]/20 text-[#203C32]"
          >
            Tracks
          </button>
          <span className="font-editorial text-lg text-[#203C32] truncate">Python + DSA</span>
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
              className="px-2.5 py-1.5 border border-[#203C32] text-[10px] font-semibold uppercase text-[#203C32] bg-[#F5F2E9]"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="p-2 border border-[#30332E]/20 text-[#203C32] bg-[#F5F2E9]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[53px] z-40 bg-[#F5F2E9] border-t border-[#30332E]/15 p-4 pb-20 overflow-y-auto space-y-3">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSwitchTrack();
            }}
            className="w-full flex items-center justify-between px-4 py-3 bg-[#E7E1D5] border border-[#203C32]/25 text-xs font-semibold uppercase tracking-wider text-[#203C32]"
          >
            <span>All Learning Journeys (Switch Track)</span>
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <nav className="space-y-1.5" aria-label="Mobile Placement Navigation">
            {PLACEMENT_NAV_ITEMS.map((item) => {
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

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
          {user && syncStatus === 'error' && syncError && (
            <div className="mb-6 p-3.5 bg-[#BC7356]/12 border border-[#BC7356] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#30332E]">
                <AlertCircle className="w-4 h-4 text-[#BC7356] shrink-0" />
                <span>
                  {missingSchema
                    ? 'Multi-track Supabase tables not installed yet. Run supabase/migrations/20261215_add_learning_tracks.sql in Supabase SQL Editor. Your Python + DSA progress is cached locally.'
                    : `Cloud sync paused (${syncError}). Saved locally.`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void syncNow()}
                className="inline-flex items-center gap-1 px-3 py-1 bg-[#203C32] text-[#F5F2E9] font-semibold uppercase tracking-wider text-[11px]"
              >
                <RefreshCw className="w-3 h-3" />
                Retry Sync
              </button>
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 grid grid-cols-5 bg-[#EFECE1] border-t border-[#30332E]/15"
        aria-label="Mobile Placement Quick Nav"
      >
        {(['dashboard', 'roadmap', 'coding', 'company', 'revision'] as PlacementNavSection[]).map(
          (id) => {
            const item = PLACEMENT_NAV_ITEMS.find((n) => n.id === id)!;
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
          }
        )}
      </nav>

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
