import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileQuestion,
  Home,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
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

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeSection,
    setActiveSection,
    state,
    completedSessionsCount,
    totalSessionsCount,
    streaks,
    activeStudyModalSession,
    closeStudyModal,
    toastMessage,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const overallPercent =
    totalSessionsCount > 0 ? Math.round((completedSessionsCount / totalSessionsCount) * 100) : 0;

  const handleSelectSection = (id: NavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F2E9] text-[#30332E]">
      {/* Desktop Editorial Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[#30332E]/15 bg-[#EFECE1]">
        <div className="px-6 pt-7 pb-5 border-b border-[#30332E]/12">
          <div className="font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[#BC7356] font-semibold">
            GATE 2028 CSE STUDIO
          </div>
          <div className="font-editorial text-2xl text-[#203C32] mt-1">LLP</div>
          <p className="text-[11px] text-[#30332E]/75 mt-0.5 leading-snug">
            Small Steps. Strong Concepts.
          </p>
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

        {/* Quiet status ledger at sidebar footer */}
        <div className="px-5 py-4 border-t border-[#30332E]/12 bg-[#E7E1D5]/55 space-y-2.5">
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
          <div className="flex items-center justify-between text-[11px] text-[#30332E]/70 pt-0.5">
            <span>Streak</span>
            <span className="font-mono-tabular text-[#BC7356] font-medium">
              {streaks.currentStreak}d active
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#EFECE1] border-b border-[#30332E]/15">
        <div className="flex items-baseline gap-2">
          <span className="font-editorial text-xl text-[#203C32]">LLP</span>
          <span className="font-mono-tabular text-[10px] uppercase tracking-widest text-[#BC7356]">
            WK {String(state.activeWeekNumber).padStart(2, '0')}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="p-2 border border-[#30332E]/20 text-[#203C32] bg-[#F5F2E9]"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </header>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[53px] z-20 bg-[#F5F2E9] border-t border-[#30332E]/15 p-4 overflow-y-auto">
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

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-20 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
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
