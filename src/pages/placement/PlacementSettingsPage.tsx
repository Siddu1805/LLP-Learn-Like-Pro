import React, { useEffect, useState } from 'react';
import { Cloud, Download, LogOut, RefreshCw, RotateCcw, Save, Upload } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import { usePlacement } from '../../context/PlacementContext';

export const PlacementSettingsPage: React.FC = () => {
  const {
    state,
    syncStatus,
    syncError,
    syncNow,
    updatePlacementSettings,
    exportPlacementJson,
    importPlacementJson,
    resetPlacementProgress,
    showToast,
  } = usePlacement();

  const { user, signOut } = useAuth();

  const [targetRole, setTargetRole] = useState(state.settings.targetRole);
  const [dailyMins, setDailyMins] = useState(state.settings.dailyTargetMinutes);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setTargetRole(state.settings.targetRole);
    setDailyMins(state.settings.dailyTargetMinutes);
  }, [state.settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlacementSettings({
      targetRole: targetRole.trim() || 'Software Development Engineer (SDE)',
      dailyTargetMinutes: Math.max(15, dailyMins),
    });
  };

  const handleDownload = () => {
    const blob = new Blob([exportPlacementJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `llp-python-dsa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Python + DSA backup exported.');
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importPlacementJson(String(reader.result ?? ''));
      setImportError(res.ok ? null : res.error ?? 'Import failed.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          PYTHON + DSA TRACK CONFIGURATION
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">Placement Settings</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          Configure your placement learning targets, inspect cloud sync status, and manage track-isolated backups.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-5"
        >
          <h2 className="text-2xl text-[#203C32]">Placement Learning Goals</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1">
                Daily Practice Target (min)
              </label>
              <input
                type="number"
                min={15}
                max={360}
                value={dailyMins}
                onChange={(e) => setDailyMins(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F5F2E9] border border-[#30332E]/20 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <p className="text-xs text-[#30332E]/75 leading-relaxed">
            LLP serves as your structured problem-understanding and Python solution reference companion. Write and run your own implementations in VS Code, PyCharm, or any IDE you prefer.
          </p>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase tracking-wider"
            >
              <Save className="w-3.5 h-3.5" />
              Save Goals
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 space-y-5">
          <section className="bg-[#FAF8F2] border border-[#30332E]/20 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#203C32]">
                <Cloud className="w-4 h-4" />
                <h2 className="text-xl">Track Sync Status</h2>
              </div>
              <span className="font-mono-tabular text-[10px] uppercase px-2 py-0.5 bg-[#EFECE1] border border-[#30332E]/15">
                {user ? syncStatus.toUpperCase() : 'LOCAL MODE'}
              </span>
            </div>
            {user && (
              <div className="text-xs text-[#30332E]/80">
                Account: <strong className="text-[#203C32]">{user.email}</strong> (Track: <code className="font-mono-tabular">python-dsa</code>)
              </div>
            )}
            {syncError && <p className="text-xs text-[#BC7356]">{syncError}</p>}
            {user && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void syncNow()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Now
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#BC7356] text-[#BC7356] text-xs font-semibold uppercase"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Log Out
                </button>
              </div>
            )}
          </section>

          <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
            <h2 className="text-xl text-[#203C32]">Python + DSA Backup &amp; Reset</h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#203C32] text-[#F5F2E9] text-xs font-semibold uppercase"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#203C32]/30 bg-[#F5F2E9] text-xs font-semibold uppercase cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Import JSON
                <input type="file" accept=".json" onChange={handleUpload} className="sr-only" />
              </label>
            </div>
            {importError && <p className="text-xs text-[#BC7356]">{importError}</p>}

            <div className="pt-4 border-t border-[#30332E]/12">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#BC7356] text-[#BC7356] text-xs font-semibold uppercase"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Python + DSA Only
              </button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Python + DSA Progress Only?"
        description="This clears your Python + DSA lessons, opened/learned questions, bookmarks, and revision states. Your GATE 2028 progress and records will remain completely untouched."
        confirmLabel="Reset Python + DSA"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => {
          void resetPlacementProgress();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
