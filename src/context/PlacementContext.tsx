import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PLACEMENT_PROBLEMS } from '../data/placementProblems';
import { PLACEMENT_LESSONS, PLACEMENT_WEEKS } from '../data/placementRoadmap';
import {
  clearPlacementCloudState,
  clearPlacementLocalByKey,
  getDefaultPlacementState,
  getPlacementUserStorageKey,
  loadPlacementCloudState,
  loadPlacementLocalByKey,
  mergePlacementNonDestructive,
  normalizePlacementState,
  PYTHON_DSA_GUEST_KEY,
  savePlacementCloudState,
  savePlacementLocalByKey,
} from '../services/placementSync';
import type {
  CompanyName,
  PlacementNavSection,
  PlacementPersistedState,
  PlacementSettings,
  ProblemLearningStatus,
  RevisionStatus,
} from '../types/placement';
import { calculateStreaks, toISODateLocal } from '../utils/dateUtils';
import type { SyncStatus } from './AppContext';
import { useAuth } from './AuthContext';

interface PlacementContextValue {
  state: PlacementPersistedState;
  dataLoading: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  missingSchema: boolean;
  syncNow: () => Promise<void>;
  activeSection: PlacementNavSection;
  setActiveSection: (section: PlacementNavSection) => void;
  selectedLessonId: string;
  setSelectedLessonId: (lessonId: string) => void;
  selectedProblemId: string;
  setSelectedProblemId: (problemId: string) => void;
  codingViewMode: 'list' | 'detail';
  setCodingViewMode: (mode: 'list' | 'detail') => void;
  companyFilter: CompanyName | 'All';
  setCompanyFilter: (company: CompanyName | 'All') => void;
  // Navigation helpers
  openLesson: (lessonId: string) => void;
  openProblemInCoding: (problemId: string) => void;
  // Actions (auto-saving)
  touchTrackAccess: () => void;
  setCurrentWeek: (weekNumber: number) => void;
  toggleLessonComplete: (lessonId: string) => void;
  setLessonRevisionStatus: (lessonId: string, status: RevisionStatus) => void;
  toggleBookmarkProblem: (problemId: string) => void;
  markProblemOpened: (problemId: string) => void;
  toggleProblemLearned: (problemId: string) => void;
  toggleProblemNeedsRevision: (problemId: string) => void;
  getProblemStatus: (problemId: string) => ProblemLearningStatus;
  savePersonalNote: (lessonId: string, note: string) => void;
  updatePlacementSettings: (partial: Partial<PlacementSettings>) => void;
  exportPlacementJson: () => string;
  importPlacementJson: (raw: string) => { ok: boolean; error?: string };
  resetPlacementProgress: () => Promise<void>;
  // Derived metrics
  totalLessonsCount: number;
  completedLessonsCount: number;
  completionPercent: number;
  currentMonthNumber: number;
  streaks: { currentStreak: number; bestStreak: number; activeDaysTotal: number };
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const PlacementContext = createContext<PlacementContextValue | undefined>(undefined);

export const PlacementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, guestMode } = useAuth();

  const [state, setState] = useState<PlacementPersistedState>(() => getDefaultPlacementState());
  const [dataLoading, setDataLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [missingSchema, setMissingSchema] = useState(false);

  const hydratedOwnerRef = useRef<string | null>(null);
  const cloudHydratedRef = useRef<boolean>(false);
  const debounceRef = useRef<number | null>(null);
  const latestRef = useRef<PlacementPersistedState>(state);
  latestRef.current = state;

  const [activeSection, setActiveSection] = useState<PlacementNavSection>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(PLACEMENT_LESSONS[0].id);
  const [selectedProblemId, setSelectedProblemId] = useState<string>(PLACEMENT_PROBLEMS[0].id);
  const [codingViewMode, setCodingViewMode] = useState<'list' | 'detail'>('list');
  const [companyFilter, setCompanyFilter] = useState<CompanyName | 'All'>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => setToastMessage(msg), []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    let cancelled = false;
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }

    if (!user) {
      hydratedOwnerRef.current = null;
      cloudHydratedRef.current = false;
      setSyncError(null);
      setMissingSchema(false);
      if (guestMode) {
        const local = loadPlacementLocalByKey(PYTHON_DSA_GUEST_KEY) ?? getDefaultPlacementState();
        setState(local);
        hydratedOwnerRef.current = 'guest';
        setSyncStatus('local');
      } else {
        setState(getDefaultPlacementState());
        setSyncStatus('local');
      }
      setDataLoading(false);
      return;
    }

    const uid = user.id;
    setDataLoading(true);
    setSyncStatus('loading');
    setSyncError(null);
    setMissingSchema(false);
    hydratedOwnerRef.current = null;
    cloudHydratedRef.current = false;

    loadPlacementCloudState(uid).then((res) => {
      if (cancelled) return;
      setState(res.state);
      hydratedOwnerRef.current = uid;
      cloudHydratedRef.current = res.ok;
      setDataLoading(false);
      setMissingSchema(Boolean(res.missingSchema));

      if (res.ok) {
        setSyncStatus('synced');
        setSyncError(null);
      } else {
        setSyncStatus('error');
        setSyncError(res.error ?? 'Cloud sync paused for Python + DSA.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user, guestMode]);

  const performSafeCloudSave = useCallback(
    async (
      uid: string,
      snapshot: PlacementPersistedState
    ): Promise<{
      ok: boolean;
      stateToApply?: PlacementPersistedState;
      missingSchema?: boolean;
      error?: string;
    }> => {
      if (!cloudHydratedRef.current) {
        const loadRes = await loadPlacementCloudState(uid);
        if (!loadRes.ok) {
          return { ok: false, missingSchema: loadRes.missingSchema, error: loadRes.error };
        }
        cloudHydratedRef.current = true;
        const merged = loadRes.cloudExisted
          ? mergePlacementNonDestructive(loadRes.state, snapshot)
          : snapshot;
        const saveRes = await savePlacementCloudState(uid, merged);
        return saveRes.ok
          ? { ok: true, stateToApply: merged }
          : { ok: false, missingSchema: saveRes.missingSchema, error: saveRes.error };
      }
      return savePlacementCloudState(uid, snapshot);
    },
    []
  );

  const commitState = useCallback(
    (updater: (prev: PlacementPersistedState) => PlacementPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        latestRef.current = next;

        const owner = hydratedOwnerRef.current;
        if (owner === 'guest') {
          savePlacementLocalByKey(PYTHON_DSA_GUEST_KEY, next);
          setSyncStatus('local');
        } else if (owner && user && owner === user.id) {
          savePlacementLocalByKey(getPlacementUserStorageKey(user.id), next);
          setSyncStatus('saving');
          if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
          }
          const uid = user.id;
          debounceRef.current = window.setTimeout(async () => {
            const res = await performSafeCloudSave(uid, latestRef.current);
            if (hydratedOwnerRef.current !== uid) return;
            if (res.ok) {
              if (res.stateToApply) {
                setState(res.stateToApply);
                latestRef.current = res.stateToApply;
              }
              setSyncStatus('synced');
              setSyncError(null);
              setMissingSchema(false);
            } else {
              setSyncStatus('error');
              setMissingSchema(Boolean(res.missingSchema));
              setSyncError(res.error ?? 'Cloud sync failed.');
            }
          }, 550);
        }

        return next;
      });
    },
    [user, performSafeCloudSave]
  );

  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === 'hidden' &&
        user &&
        hydratedOwnerRef.current === user.id &&
        debounceRef.current
      ) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
        void performSafeCloudSave(user.id, latestRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [user, performSafeCloudSave]);

  const syncNow = useCallback(async () => {
    if (!user || hydratedOwnerRef.current !== user.id) return;
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    setSyncStatus('saving');
    const res = await performSafeCloudSave(user.id, latestRef.current);
    if (res.ok) {
      if (res.stateToApply) {
        setState(res.stateToApply);
        latestRef.current = res.stateToApply;
      }
      setSyncStatus('synced');
      setSyncError(null);
      setMissingSchema(false);
      showToast('Python + DSA progress synced to cloud.');
    } else {
      setSyncStatus('error');
      setMissingSchema(Boolean(res.missingSchema));
      setSyncError(res.error ?? 'Cloud sync failed.');
      showToast('Cloud sync failed; saved in local cache.');
    }
  }, [user, showToast, performSafeCloudSave]);

  const touchTrackAccess = useCallback(() => {
    const now = new Date().toISOString();
    commitState((prev) => ({ ...prev, lastAccessedAt: now }));
  }, [commitState]);

  const setCurrentWeek = useCallback(
    (weekNumber: number) => {
      const clamped = Math.min(Math.max(1, weekNumber), PLACEMENT_WEEKS.length);
      commitState((prev) => ({
        ...prev,
        currentWeek: clamped,
        lastAccessedAt: new Date().toISOString(),
      }));
    },
    [commitState]
  );

  const toggleLessonComplete = useCallback(
    (lessonId: string) => {
      const todayIso = toISODateLocal(new Date());
      const nowIso = new Date().toISOString();
      commitState((prev) => {
        const exists = prev.completedLessonIds.includes(lessonId);
        const nextLessons = exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId];
        const nextTopics = exists
          ? prev.completedTopicIds.filter((id) => id !== lessonId)
          : Array.from(new Set([...prev.completedTopicIds, lessonId]));
        const nextStatuses: Record<string, RevisionStatus> = {
          ...prev.revisionStatuses,
          [lessonId]: exists
            ? prev.revisionStatuses[lessonId] === 'Completed'
              ? 'Learning'
              : prev.revisionStatuses[lessonId] ?? 'Not Started'
            : 'Completed',
        };

        const nextLogs = { ...prev.studyLogs };
        const log = nextLogs[todayIso] ?? {
          date: todayIso,
          minutesLogged: 0,
          lessonsCompleted: [],
          problemsSolved: 0,
        };
        nextLogs[todayIso] = {
          ...log,
          minutesLogged: Math.max(0, log.minutesLogged + (exists ? -45 : 45)),
          lessonsCompleted: exists
            ? log.lessonsCompleted.filter((id) => id !== lessonId)
            : Array.from(new Set([...log.lessonsCompleted, lessonId])),
        };

        return {
          ...prev,
          completedLessonIds: nextLessons,
          completedTopicIds: nextTopics,
          revisionStatuses: nextStatuses,
          studyLogs: nextLogs,
          lastAccessedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const setLessonRevisionStatus = useCallback(
    (lessonId: string, status: RevisionStatus) => {
      commitState((prev) => {
        const nextLessons =
          status === 'Completed'
            ? Array.from(new Set([...prev.completedLessonIds, lessonId]))
            : prev.completedLessonIds.filter((id) => id !== lessonId);
        return {
          ...prev,
          completedLessonIds: nextLessons,
          completedTopicIds: nextLessons,
          revisionStatuses: {
            ...prev.revisionStatuses,
            [lessonId]: status,
          },
          lastAccessedAt: new Date().toISOString(),
        };
      });
    },
    [commitState]
  );

  const toggleBookmarkProblem = useCallback(
    (problemId: string) => {
      commitState((prev) => {
        const exists = prev.bookmarkedProblemIds.includes(problemId);
        return {
          ...prev,
          bookmarkedProblemIds: exists
            ? prev.bookmarkedProblemIds.filter((id) => id !== problemId)
            : [...prev.bookmarkedProblemIds, problemId],
          lastAccessedAt: new Date().toISOString(),
        };
      });
    },
    [commitState]
  );

  const markProblemOpened = useCallback(
    (problemId: string) => {
      const nowIso = new Date().toISOString();
      commitState((prev) => {
        const alreadyViewed = prev.viewedProblemIds.includes(problemId);
        const alreadyTop = prev.recentlyViewedProblemIds[0] === problemId;
        if (alreadyViewed && alreadyTop) {
          return prev;
        }
        return {
          ...prev,
          viewedProblemIds: alreadyViewed
            ? prev.viewedProblemIds
            : [...prev.viewedProblemIds, problemId],
          recentlyViewedProblemIds: [
            problemId,
            ...prev.recentlyViewedProblemIds.filter((id) => id !== problemId),
          ].slice(0, 12),
          lastAccessedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const toggleProblemLearned = useCallback(
    (problemId: string) => {
      const todayIso = toISODateLocal(new Date());
      const nowIso = new Date().toISOString();
      commitState((prev) => {
        const wasLearned = prev.learnedProblemIds.includes(problemId);
        const nextLearned = wasLearned
          ? prev.learnedProblemIds.filter((id) => id !== problemId)
          : [...prev.learnedProblemIds, problemId];

        const nextNeedsRevision = wasLearned
          ? prev.needsRevisionProblemIds
          : prev.needsRevisionProblemIds.filter((id) => id !== problemId);

        const nextViewed = prev.viewedProblemIds.includes(problemId)
          ? prev.viewedProblemIds
          : [...prev.viewedProblemIds, problemId];

        const nextLogs = { ...prev.studyLogs };
        const log = nextLogs[todayIso] ?? {
          date: todayIso,
          minutesLogged: 0,
          lessonsCompleted: [],
          problemsSolved: 0,
        };
        nextLogs[todayIso] = {
          ...log,
          minutesLogged: Math.max(0, log.minutesLogged + (wasLearned ? -20 : 20)),
          problemsSolved: Math.max(0, log.problemsSolved + (wasLearned ? -1 : 1)),
        };

        return {
          ...prev,
          learnedProblemIds: nextLearned,
          needsRevisionProblemIds: nextNeedsRevision,
          viewedProblemIds: nextViewed,
          studyLogs: nextLogs,
          lastAccessedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const toggleProblemNeedsRevision = useCallback(
    (problemId: string) => {
      const nowIso = new Date().toISOString();
      commitState((prev) => {
        const wasMarked = prev.needsRevisionProblemIds.includes(problemId);
        const nextNeedsRevision = wasMarked
          ? prev.needsRevisionProblemIds.filter((id) => id !== problemId)
          : [...prev.needsRevisionProblemIds, problemId];
        const nextLearned = wasMarked
          ? prev.learnedProblemIds
          : prev.learnedProblemIds.filter((id) => id !== problemId);
        const nextViewed = prev.viewedProblemIds.includes(problemId)
          ? prev.viewedProblemIds
          : [...prev.viewedProblemIds, problemId];

        return {
          ...prev,
          needsRevisionProblemIds: nextNeedsRevision,
          learnedProblemIds: nextLearned,
          viewedProblemIds: nextViewed,
          lastAccessedAt: nowIso,
        };
      });
    },
    [commitState]
  );

  const getProblemStatus = useCallback(
    (problemId: string): ProblemLearningStatus => {
      if (state.learnedProblemIds.includes(problemId)) return 'Learned';
      if (state.needsRevisionProblemIds.includes(problemId)) return 'Needs Revision';
      if (state.viewedProblemIds.includes(problemId)) return 'Opened';
      return 'Not Started';
    },
    [state.learnedProblemIds, state.needsRevisionProblemIds, state.viewedProblemIds]
  );

  const savePersonalNote = useCallback(
    (lessonId: string, note: string) => {
      commitState((prev) => ({
        ...prev,
        personalNotes: {
          ...prev.personalNotes,
          [lessonId]: note,
        },
      }));
    },
    [commitState]
  );

  const updatePlacementSettings = useCallback(
    (partial: Partial<PlacementSettings>) => {
      commitState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
        },
      }));
      showToast('Python + DSA settings saved.');
    },
    [commitState, showToast]
  );

  const exportPlacementJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importPlacementJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<PlacementPersistedState>;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.completedLessonIds)) {
          return { ok: false, error: 'Invalid Python + DSA backup JSON.' };
        }
        commitState(() => normalizePlacementState(parsed));
        showToast('Python + DSA backup imported.');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [commitState, showToast]
  );

  const resetPlacementProgress = useCallback(async () => {
    const fresh = getDefaultPlacementState();
    if (user) {
      await clearPlacementCloudState(user.id);
      clearPlacementLocalByKey(getPlacementUserStorageKey(user.id));
      await savePlacementCloudState(user.id, fresh);
      setSyncStatus('synced');
    } else {
      clearPlacementLocalByKey(PYTHON_DSA_GUEST_KEY);
      setSyncStatus('local');
    }
    setState(fresh);
    showToast('Python + DSA progress reset (GATE 2028 progress untouched).');
  }, [user, showToast]);

  const openLesson = useCallback((lessonId: string) => {
    const lesson = PLACEMENT_LESSONS.find((l) => l.id === lessonId);
    setSelectedLessonId(lessonId);
    if (lesson?.category === 'Python Fundamentals') {
      setActiveSection('python');
    } else {
      setActiveSection('dsa');
    }
  }, []);

  const openProblemInCoding = useCallback(
    (problemId: string) => {
      setSelectedProblemId(problemId);
      setCodingViewMode('detail');
      setActiveSection('coding');
      markProblemOpened(problemId);
    },
    [markProblemOpened]
  );

  const totalLessonsCount = PLACEMENT_LESSONS.length;
  const completedLessonsCount = useMemo(() => {
    const valid = new Set(PLACEMENT_LESSONS.map((l) => l.id));
    return state.completedLessonIds.filter((id) => valid.has(id)).length;
  }, [state.completedLessonIds]);
  const completionPercent =
    totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;

  const currentMonthNumber = useMemo(() => {
    const wk = PLACEMENT_WEEKS.find((w) => w.weekNumber === state.currentWeek);
    return wk?.monthNumber ?? 1;
  }, [state.currentWeek]);

  const streaks = useMemo(() => {
    const adapted: Record<
      string,
      {
        date: string;
        minutesLogged: number;
        sessionsCompleted: string[];
        questionsSolved: number;
        revisionsCompleted: number;
      }
    > = {};
    Object.entries(state.studyLogs).forEach(([k, v]) => {
      adapted[k] = {
        date: v.date,
        minutesLogged: v.minutesLogged,
        sessionsCompleted: v.lessonsCompleted,
        questionsSolved: v.problemsSolved,
        revisionsCompleted: 0,
      };
    });
    return calculateStreaks(adapted);
  }, [state.studyLogs]);

  return (
    <PlacementContext.Provider
      value={{
        state,
        dataLoading,
        syncStatus,
        syncError,
        missingSchema,
        syncNow,
        activeSection,
        setActiveSection,
        selectedLessonId,
        setSelectedLessonId,
        selectedProblemId,
        setSelectedProblemId,
        codingViewMode,
        setCodingViewMode,
        companyFilter,
        setCompanyFilter,
        openLesson,
        openProblemInCoding,
        touchTrackAccess,
        setCurrentWeek,
        toggleLessonComplete,
        setLessonRevisionStatus,
        toggleBookmarkProblem,
        markProblemOpened,
        toggleProblemLearned,
        toggleProblemNeedsRevision,
        getProblemStatus,
        savePersonalNote,
        updatePlacementSettings,
        exportPlacementJson,
        importPlacementJson,
        resetPlacementProgress,
        totalLessonsCount,
        completedLessonsCount,
        completionPercent,
        currentMonthNumber,
        streaks,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </PlacementContext.Provider>
  );
};

export function usePlacement(): PlacementContextValue {
  const ctx = useContext(PlacementContext);
  if (!ctx) throw new Error('usePlacement must be used inside PlacementProvider');
  return ctx;
}
