import React, { useEffect, useState } from 'react';
import {
  Cloud,
  Database,
  Download,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { storageService } from '../services/storage';

export const SettingsPage: React.FC = () => {
  const {
    state,
    syncStatus,
    syncError,
    syncNow,
    updateSettings,
    exportUserDataJson,
    importUserDataJson,
    resetAllProgress,
    showToast,
  } = useApp();

  const { user, isConfigured, signOut, exitGuestMode } = useAuth();

  const [learnerName, setLearnerName] = useState(state.settings.learnerName);
  const [planStartDate, setPlanStartDate] = useState(state.settings.planStartDate);
  const [gateTargetDate, setGateTargetDate] = useState(state.settings.gateTargetDate);
  const [defaultDuration, setDefaultDuration] = useState(state.settings.defaultExamDurationMinutes);
  const [defaultQCount, setDefaultQCount] = useState(state.settings.defaultExamQuestionCount);
  const [easyPct, setEasyPct] = useState(state.settings.difficultyMix.easy);
  const [medPct, setMedPct] = useState(state.settings.difficultyMix.medium);
  const [hardPct, setHardPct] = useState(state.settings.difficultyMix.hard);

  const [importError, setImportError] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setLearnerName(state.settings.learnerName);
    setPlanStartDate(state.settings.planStartDate);
    setGateTargetDate(state.settings.gateTargetDate);
    setDefaultDuration(state.settings.defaultExamDurationMinutes);
    setDefaultQCount(state.settings.defaultExamQuestionCount);
    setEasyPct(state.settings.difficultyMix.easy);
    setMedPct(state.settings.difficultyMix.medium);
    setHardPct(state.settings.difficultyMix.hard);
  }, [state.settings]);

  const providerMeta = storageService.getProviderMeta();

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      learnerName: learnerName.trim() || 'Aspirant',
      planStartDate,
      gateTargetDate,
      defaultExamDurationMinutes: Math.max(5, defaultDuration),
      defaultExamQuestionCount: Math.max(1, defaultQCount),
      difficultyMix: {
        easy: easyPct,
        medium: medPct,
        hard: hardPct,
      },
    });
  };

  const handleDownloadBackup = () => {
    const json = exportUserDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `llp-gate2028-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importUserDataJson(String(reader.result ?? ''));
      if (!result.ok) {
        setImportError(result.error ?? 'Import failed.');
      } else {
        setImportError(null);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          ACCOUNT, SCHEDULE & DATA PORTABILITY
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Settings</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Manage your authenticated account, provisional GATE 2028 target date, plan start date, examination defaults, and JSON backups.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Core Preferences Form (7 cols) */}
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-7 bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-5"
        >
          <h2 className="text-2xl text-[#203C32]">Preparation Schedule & Exam Defaults</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-name" className="block text-[11px] font-semibold uppercase mb-1">
                Aspirant Name
              </label>
              <input
                id="set-name"
                type="text"
                value={learnerName}
                onChange={(e) => setLearnerName(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
              />
            </div>

            <div>
              <label htmlFor="set-start" className="block text-[11px] font-semibold uppercase mb-1">
                Week 01 Start Date (Monday)
              </label>
              <input
                id="set-start"
                type="date"
                value={planStartDate}
                onChange={(e) => setPlanStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm font-mono-tabular"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="set-target" className="block text-[11px] font-semibold uppercase mb-1">
                Provisional GATE 2028 Target Date
              </label>
              <input
                id="set-target"
                type="date"
                value={gateTargetDate}
                onChange={(e) => setGateTargetDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm font-mono-tabular"
              />
              <p className="text-[11px] text-[#30332E]/70 mt-1">
                This is a personal countdown placeholder. Update it once the official GATE 2028 organizing institute announces the CSE exam schedule.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#30332E]/12 grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-dur" className="block text-[11px] font-semibold uppercase mb-1">
                Default Weekly Exam Duration (min)
              </label>
              <input
                id="set-dur"
                type="number"
                min={5}
                max={180}
                value={defaultDuration}
                onChange={(e) => setDefaultDuration(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label htmlFor="set-qcount" className="block text-[11px] font-semibold uppercase mb-1">
                Default Question Count
              </label>
              <input
                id="set-qcount"
                type="number"
                min={1}
                max={65}
                value={defaultQCount}
                onChange={(e) => setDefaultQCount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Easy %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={easyPct}
                onChange={(e) => setEasyPct(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Medium %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={medPct}
                onChange={(e) => setMedPct(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">Hard %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={hardPct}
                onChange={(e) => setHardPct(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-xs font-mono-tabular"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider hover:bg-[#172B24]"
            >
              <Save className="w-3.5 h-3.5" />
              Save Preferences
            </button>
          </div>
        </form>

        {/* Right Column: Account, Cloud Sync & Data Backup (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Account & Sync Card */}
          <section className="bg-[#FAF8F2] border border-[#30332E]/20 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#203C32]">
                <Cloud className="w-4 h-4" />
                <h2 className="text-xl">Account & Cloud Sync</h2>
              </div>
              <span className="font-mono-tabular text-[10px] uppercase px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                {user ? syncStatus.toUpperCase() : 'LOCAL MODE'}
              </span>
            </div>

            {user ? (
              <div className="space-y-3">
                <div className="p-3 bg-[#EFECE1] border border-[#30332E]/12 text-xs space-y-1">
                  <div>
                    <span className="text-[#30332E]/65">Signed in as: </span>
                    <strong className="text-[#203C32]">{user.email}</strong>
                  </div>
                  <div className="font-mono-tabular text-[10px] text-[#30332E]/65">
                    User ID: {user.id}
                  </div>
                </div>
                {syncError && <p className="text-xs text-[#BC7356]">{syncError}</p>}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => void syncNow()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#BC7356] text-[#BC7356] text-xs font-semibold uppercase tracking-wider hover:bg-[#BC7356]/10"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#30332E]/80 leading-relaxed">
                  {isConfigured
                    ? 'You are currently in Offline Local Mode. Sign in or create a Supabase account to persist your study progress securely across browsers and devices.'
                    : 'Supabase credentials are not configured in .env.local yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and run supabase/schema.sql to enable user accounts.'}
                </p>
                <button
                  type="button"
                  onClick={exitGuestMode}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {isConfigured ? 'Sign In / Create Account' : 'View Supabase Setup'}
                </button>
              </div>
            )}
          </section>

          {/* Data Export, Restore & Reset */}
          <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
            <h2 className="text-xl text-[#203C32]">Data Export, Restore & Reset</h2>
            <p className="text-xs text-[#30332E]/80 leading-relaxed">
              Export a portable JSON snapshot of your completed topics, notes, reflections, verified PYQs, and exam attempts at any time.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON Backup
              </button>

              <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#203C32]/30 bg-[#F5F2E9] text-xs font-semibold uppercase tracking-wider text-[#203C32] hover:bg-[#E7E1D5] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Import JSON
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileImport}
                  className="sr-only"
                />
              </label>
            </div>

            {importError && <p className="text-xs text-[#BC7356]">{importError}</p>}

            <div className="pt-4 border-t border-[#30332E]/12">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#BC7356] text-[#BC7356] text-xs font-semibold uppercase tracking-wider hover:bg-[#BC7356]/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset {user ? 'Account' : 'Local'} Progress
              </button>
            </div>
          </section>

          <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#203C32]">
              <Database className="w-4 h-4" />
              <h3 className="text-lg">Storage Architecture</h3>
            </div>
            <div className="font-mono-tabular text-xs text-[#30332E]/80 space-y-1">
              <div>Provider: {providerMeta.label}</div>
              <div>Isolation: Scoped by authenticated user ID + RLS</div>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All Progress?"
        description={
          user
            ? `This permanently clears your learning progress, reflections, exam attempts, and notes from your ${user.email} Supabase account and local cache.`
            : 'This permanently erases your completed sessions, study streaks, exam attempts, personal topic notes, reflections, and imported PYQs from this browser.'
        }
        confirmLabel="Yes, Reset Everything"
        cancelLabel="Keep My Progress"
        destructive
        onConfirm={() => {
          void resetAllProgress();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
