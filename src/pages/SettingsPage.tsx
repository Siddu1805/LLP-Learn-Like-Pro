import React, { useState } from 'react';
import { Database, Download, RotateCcw, Save, Upload } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { storageService } from '../services/storage';

export const SettingsPage: React.FC = () => {
  const {
    state,
    updateSettings,
    exportUserDataJson,
    importUserDataJson,
    resetAllProgress,
    showToast,
  } = useApp();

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
          CONFIGURATION & DATA PORTABILITY
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Settings</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Configure your provisional GATE 2028 target date, plan start date, examination defaults, and local backup archive.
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

        {/* Data Backup & Storage Adapter Info (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
            <h2 className="text-xl text-[#203C32]">Data Export, Restore & Reset</h2>
            <p className="text-xs text-[#30332E]/80 leading-relaxed">
              Your progress, notes, reflections, custom syllabus edits, verified PYQ imports, and exam attempts are stored locally in your browser. Export a JSON snapshot periodically.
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
                Reset All Progress
              </button>
            </div>
          </section>

          <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[#203C32]">
              <Database className="w-4 h-4" />
              <h3 className="text-lg">Storage & Cloud Sync Readiness</h3>
            </div>
            <div className="font-mono-tabular text-xs text-[#30332E]/80 space-y-1">
              <div>Provider: {providerMeta.label}</div>
              <div>Mode: {providerMeta.syncStatus}</div>
            </div>
            <p className="text-xs text-[#30332E]/75 leading-relaxed">
              State persistence is abstracted behind a modular <code className="font-mono-tabular">StorageAdapter</code> interface in <code className="font-mono-tabular">src/services/storage.ts</code>, ready for future Supabase authentication and multi-device synchronization without rewriting UI components.
            </p>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All LLP Progress?"
        description="This permanently erases your completed sessions, study streaks, exam attempts, personal topic notes, reflections, and imported PYQs from this browser. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Yes, Reset Everything"
        cancelLabel="Keep My Progress"
        destructive
        onConfirm={() => {
          resetAllProgress();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
