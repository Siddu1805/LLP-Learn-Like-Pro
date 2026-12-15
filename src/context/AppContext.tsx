import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ORIGINAL_PRACTICE_QUESTIONS, VERIFIED_GATE_PYQS } from '../data/questions';
import { DEFAULT_SYLLABUS_WEEKS } from '../data/syllabus';
import {
  clearUserCloudState,
  loadUserCloudState,
  saveUserCloudState,
} from '../services/cloudSync';
import {
  clearLocalStateByKey,
  getDefaultUserState,
  getUserMigrationMarkerKey,
  getUserStorageKey,
  hasMeaningfulLearningData,
  LEGACY_STORAGE_KEY,
  loadLocalStateByKey,
  mergeStatesNonDestructive,
  normalizePersistedState,
  saveLocalStateByKey,
} from '../services/storage';
import type {
  DailySession,
  ExamAttempt,
  NavSection,
  Question,
  SubjectName,
  SyllabusWeek,
  UserPersistedState,
  UserSettings,
  WeeklyReflection,
} from '../types';
import { calculateStreaks, toISODateLocal } from '../utils/dateUtils';
import { useAuth } from './AuthContext';

export type SyncStatus = 'local' | 'loading' | 'saving' | 'synced' | 'error';

export interface LegacyMigrationSummary {
  sessionsCount: number;
  revisedCount: number;
  examsCount: number;
  notesCount: number;
  legacyState: UserPersistedState;
}

interface AppContextValue {
  state: UserPersistedState;
  dataLoading: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  syncNow: () => Promise<void>;
  pendingLegacyMigration: LegacyMigrationSummary | null;
  acceptLegacyMigration: () => Promise<void>;
  skipLegacyMigration: () => void;
  syllabusWeeks: SyllabusWeek[];
  allQuestions: Question[];
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  // Contextual cross-navigation filters
  pyqTopicFilter: string;
  setPyqTopicFilter: (topicId: string) => void;
  pyqSubjectFilter: SubjectName | 'All';
  setPyqSubjectFilter: (subject: SubjectName | 'All') => void;
  revisionTopicId: string;
  setRevisionTopicId: (topicId: string) => void;
  libraryTopicId: string | null;
  setLibraryTopicId: (topicId: string | null) => void;
  librarySubjectFilter: SubjectName | 'All';
  setLibrarySubjectFilter: (subject: SubjectName | 'All') => void;
  examLaunchIntent: { mode: 'weekly_exam' | 'topic_practice'; weekNumber: number; topicId?: string } | null;
  setExamLaunchIntent: (
    intent: { mode: 'weekly_exam' | 'topic_practice'; weekNumber: number; topicId?: string } | null
  ) => void;
  // Study session modal
  activeStudyModalSession: { session: DailySession; weekNumber: number } | null;
  openStudyModal: (session: DailySession, weekNumber: number) => void;
  closeStudyModal: () => void;
  // Cross-section navigation helpers
  navigateToTopicLearn: (session: DailySession, weekNumber: number) => void;
  navigateToTopicPyqs: (topicId: string, subject: SubjectName) => void;
  navigateToTopicRevision: (topicId: string) => void;
  navigateToTopicPracticeTest: (topicId: string, weekNumber: number) => void;
  // Actions
  setActiveWeekNumber: (weekNumber: number) => void;
  toggleSessionComplete: (sessionId: string) => void;
  toggleTopicRevised: (topicId: string) => void;
  toggleQuestionBookmark: (questionId: string) => void;
  toggleRevisionBookmark: (topicId: string) => void;
  recordQuestionAttempt: (questionId: string, isCorrect: boolean) => void;
  savePersonalTopicNote: (topicId: string, note: string) => void;
  saveWeeklyReflection: (reflection: Omit<WeeklyReflection, 'updatedAt'>) => void;
  saveExamAttempt: (attempt: ExamAttempt) => void;
  addVerifiedPyq: (question: Question) => void;
  removeVerifiedPyq: (questionId: string) => void;
  saveCustomWeek: (week: SyllabusWeek) => void;
  resetCustomWeek: (weekNumber: number) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  exportUserDataJson: () => string;
  importUserDataJson: (rawJson: string) => { ok: boolean; error?: string };
  resetAllProgress: () => Promise<void>;
  // Computed stats
  streaks: { currentStreak: number; bestStreak: number; activeDaysTotal: number };
  totalSessionsCount: number;
  completedSessionsCount: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, guestMode } = useAuth();

  const [state, setState] = useState<UserPersistedState>(() => getDefaultUserState());
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingLegacyMigration, setPendingLegacyMigration] =
    useState<LegacyMigrationSummary | null>(null);

  // Track which userId the current `state` belongs to, preventing cross-user writes
  const hydratedOwnerRef = useRef<string | null>(null);
  const cloudHydratedRef = useRef<boolean>(false);
  const debounceTimerRef = useRef<number | null>(null);
  const latestStateRef = useRef<UserPersistedState>(state);
  latestStateRef.current = state;

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [pyqTopicFilter, setPyqTopicFilter] = useState<string>('All');
  const [pyqSubjectFilter, setPyqSubjectFilter] = useState<SubjectName | 'All'>('All');
  const [revisionTopicId, setRevisionTopicId] = useState<string>(
    DEFAULT_SYLLABUS_WEEKS[0].sessions[0].topicId
  );
  const [libraryTopicId, setLibraryTopicId] = useState<string | null>(null);
  const [librarySubjectFilter, setLibrarySubjectFilter] = useState<SubjectName | 'All'>('All');
  const [examLaunchIntent, setExamLaunchIntent] = useState<{
    mode: 'weekly_exam' | 'topic_practice';
    weekNumber: number;
    topicId?: string;
  } | null>(null);
  const [activeStudyModalSession, setActiveStudyModalSession] = useState<{
    session: DailySession;
    weekNumber: number;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Hydrate data exclusively for the active user (or guest local mode)
  useEffect(() => {
    let cancelled = false;

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (!user) {
      hydratedOwnerRef.current = null;
      cloudHydratedRef.current = false;
      setPendingLegacyMigration(null);
      setSyncError(null);
      if (guestMode) {
        const local = loadLocalStateByKey(LEGACY_STORAGE_KEY) ?? getDefaultUserState();
        setState(local);
        hydratedOwnerRef.current = 'guest';
        setSyncStatus('local');
      } else {
        setState(getDefaultUserState());
        setSyncStatus('local');
      }
      setDataLoading(false);
      return;
    }

    const uid = user.id;
    const email = user.email;
    const displayName =
      typeof user.user_metadata?.learner_name === 'string'
        ? user.user_metadata.learner_name
        : undefined;

    setDataLoading(true);
    setSyncStatus('loading');
    setSyncError(null);
    hydratedOwnerRef.current = null;
    cloudHydratedRef.current = false;

    loadUserCloudState(uid, email, displayName).then((res) => {
      if (cancelled) return;
      setState(res.state);
      hydratedOwnerRef.current = uid;
      cloudHydratedRef.current = res.ok;
      setDataLoading(false);

      if (res.ok) {
        setSyncStatus('synced');
        setSyncError(null);
      } else {
        setSyncStatus('error');
        setSyncError(res.error ?? 'Loaded offline cache; cloud sync paused.');
      }

      // Check safe legacy localStorage migration (only once per user, never overwrite cloud)
      try {
        const marker = window.localStorage.getItem(getUserMigrationMarkerKey(uid));
        if (!marker && !res.migratedFromLocalAt) {
          const legacyState = loadLocalStateByKey(LEGACY_STORAGE_KEY);
          if (legacyState && hasMeaningfulLearningData(legacyState)) {
            setPendingLegacyMigration({
              sessionsCount: legacyState.completedSessionIds.length,
              revisedCount: legacyState.revisedTopicIds.length,
              examsCount: legacyState.examAttempts.length,
              notesCount: Object.keys(legacyState.personalTopicNotes).filter(
                (k) => legacyState.personalTopicNotes[k]?.trim()
              ).length,
              legacyState,
            });
          }
        }
      } catch {
        // ignore storage inspection error
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user, guestMode]);

  const performSafeCloudSave = useCallback(
    async (
      targetUid: string,
      targetEmail: string | undefined,
      localSnapshot: UserPersistedState
    ): Promise<{ ok: boolean; stateToApply?: UserPersistedState; error?: string }> => {
      // If initial cloud download hasn't succeeded yet, read & merge first so we never overwrite cloud data
      if (!cloudHydratedRef.current) {
        const loadRes = await loadUserCloudState(targetUid, targetEmail);
        if (!loadRes.ok) {
          return { ok: false, error: loadRes.error };
        }
        cloudHydratedRef.current = true;
        const merged = loadRes.cloudExisted
          ? mergeStatesNonDestructive(loadRes.state, localSnapshot)
          : localSnapshot;
        const saveRes = await saveUserCloudState(targetUid, targetEmail, merged);
        return saveRes.ok
          ? { ok: true, stateToApply: merged }
          : { ok: false, error: saveRes.error };
      }
      return saveUserCloudState(targetUid, targetEmail, localSnapshot);
    },
    []
  );

  // Persist changes automatically when state mutates for the hydrated owner
  const commitState = useCallback(
    (updater: (prev: UserPersistedState) => UserPersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        latestStateRef.current = next;

        const owner = hydratedOwnerRef.current;
        if (owner === 'guest') {
          saveLocalStateByKey(LEGACY_STORAGE_KEY, next);
          setSyncStatus('local');
        } else if (owner && user && owner === user.id) {
          saveLocalStateByKey(getUserStorageKey(user.id), next);
          setSyncStatus('saving');
          if (debounceTimerRef.current) {
            window.clearTimeout(debounceTimerRef.current);
          }
          const targetUid = user.id;
          const targetEmail = user.email;
          debounceTimerRef.current = window.setTimeout(async () => {
            const res = await performSafeCloudSave(
              targetUid,
              targetEmail,
              latestStateRef.current
            );
            if (hydratedOwnerRef.current !== targetUid) return;
            if (res.ok) {
              if (res.stateToApply) {
                setState(res.stateToApply);
                latestStateRef.current = res.stateToApply;
              }
              setSyncStatus('synced');
              setSyncError(null);
            } else {
              setSyncStatus('error');
              setSyncError(res.error ?? 'Cloud sync failed; saved in local cache.');
            }
          }, 550);
        }

        return next;
      });
    },
    [user, performSafeCloudSave]
  );

  // Flush pending cloud sync if user switches tab / closes browser
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === 'hidden' &&
        user &&
        hydratedOwnerRef.current === user.id &&
        debounceTimerRef.current
      ) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
        void performSafeCloudSave(user.id, user.email, latestStateRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [user, performSafeCloudSave]);

  const syncNow = useCallback(async () => {
    if (!user || hydratedOwnerRef.current !== user.id) return;
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setSyncStatus('saving');
    const res = await performSafeCloudSave(user.id, user.email, latestStateRef.current);
    if (res.ok) {
      if (res.stateToApply) {
        setState(res.stateToApply);
        latestStateRef.current = res.stateToApply;
      }
      setSyncStatus('synced');
      setSyncError(null);
      showToast('All study progress synced to cloud.');
    } else {
      setSyncStatus('error');
      setSyncError(res.error ?? 'Unable to sync right now.');
      showToast('Cloud sync failed; your changes remain saved locally.');
    }
  }, [user, showToast, performSafeCloudSave]);

  const acceptLegacyMigration = useCallback(async () => {
    if (!user || !pendingLegacyMigration) return;
    const merged = mergeStatesNonDestructive(
      latestStateRef.current,
      pendingLegacyMigration.legacyState
    );
    const migratedAt = new Date().toISOString();
    setState(merged);
    latestStateRef.current = merged;
    setSyncStatus('saving');
    const res = await saveUserCloudState(user.id, user.email, merged, {
      migratedFromLocalAt: migratedAt,
    });
    try {
      window.localStorage.setItem(getUserMigrationMarkerKey(user.id), migratedAt);
    } catch {
      // ignore
    }
    setPendingLegacyMigration(null);
    if (res.ok) {
      setSyncStatus('synced');
      setSyncError(null);
      showToast('Existing local progress safely merged into your account.');
    } else {
      setSyncStatus('error');
      setSyncError(res.error ?? 'Merged locally; cloud sync will retry.');
      showToast('Merged into your account cache; retry cloud sync when online.');
    }
  }, [user, pendingLegacyMigration, showToast]);

  const skipLegacyMigration = useCallback(() => {
    if (!user) return;
    try {
      window.localStorage.setItem(
        getUserMigrationMarkerKey(user.id),
        `skipped:${new Date().toISOString()}`
      );
    } catch {
      // ignore
    }
    setPendingLegacyMigration(null);
    showToast('Skipped local migration. Your local backup remains untouched.');
  }, [user, showToast]);

  const syllabusWeeks = useMemo(() => {
    return DEFAULT_SYLLABUS_WEEKS.map((w) => state.customSyllabusWeeks[w.weekNumber] ?? w);
  }, [state.customSyllabusWeeks]);

  const allQuestions = useMemo(() => {
    return [...VERIFIED_GATE_PYQS, ...state.customVerifiedPyqs, ...ORIGINAL_PRACTICE_QUESTIONS];
  }, [state.customVerifiedPyqs]);

  const streaks = useMemo(() => calculateStreaks(state.studyLogs), [state.studyLogs]);

  const totalSessionsCount = useMemo(
    () => syllabusWeeks.reduce((acc, w) => acc + w.sessions.length, 0),
    [syllabusWeeks]
  );

  const completedSessionsCount = useMemo(() => {
    const validIds = new Set(syllabusWeeks.flatMap((w) => w.sessions.map((s) => s.id)));
    return state.completedSessionIds.filter((id) => validIds.has(id)).length;
  }, [syllabusWeeks, state.completedSessionIds]);

  const setActiveWeekNumber = useCallback(
    (weekNumber: number) => {
      const clamped = Math.min(Math.max(1, weekNumber), syllabusWeeks.length);
      commitState((prev) => ({ ...prev, activeWeekNumber: clamped }));
    },
    [syllabusWeeks.length, commitState]
  );

  const toggleSessionComplete = useCallback(
    (sessionId: string) => {
      const todayIso = toISODateLocal(new Date());
      commitState((prev) => {
        const exists = prev.completedSessionIds.includes(sessionId);
        const nextCompleted = exists
          ? prev.completedSessionIds.filter((id) => id !== sessionId)
          : [...prev.completedSessionIds, sessionId];

        const nextDates = { ...prev.sessionCompletionDates };
        const nextLogs = { ...prev.studyLogs };
        const todayLog = nextLogs[todayIso] ?? {
          date: todayIso,
          minutesLogged: 0,
          sessionsCompleted: [],
          questionsSolved: 0,
          revisionsCompleted: 0,
        };

        if (exists) {
          const loggedDate = nextDates[sessionId];
          delete nextDates[sessionId];
          if (loggedDate && nextLogs[loggedDate]) {
            const log = nextLogs[loggedDate];
            nextLogs[loggedDate] = {
              ...log,
              minutesLogged: Math.max(0, log.minutesLogged - 60),
              sessionsCompleted: log.sessionsCompleted.filter((id) => id !== sessionId),
            };
          }
        } else {
          nextDates[sessionId] = todayIso;
          nextLogs[todayIso] = {
            ...todayLog,
            minutesLogged: todayLog.minutesLogged + 60,
            sessionsCompleted: Array.from(new Set([...todayLog.sessionsCompleted, sessionId])),
          };
        }

        return {
          ...prev,
          completedSessionIds: nextCompleted,
          sessionCompletionDates: nextDates,
          studyLogs: nextLogs,
        };
      });
    },
    [commitState]
  );

  const toggleTopicRevised = useCallback(
    (topicId: string) => {
      const todayIso = toISODateLocal(new Date());
      commitState((prev) => {
        const exists = prev.revisedTopicIds.includes(topicId);
        const nextRevised = exists
          ? prev.revisedTopicIds.filter((id) => id !== topicId)
          : [...prev.revisedTopicIds, topicId];

        const nextLogs = { ...prev.studyLogs };
        const log = nextLogs[todayIso] ?? {
          date: todayIso,
          minutesLogged: 0,
          sessionsCompleted: [],
          questionsSolved: 0,
          revisionsCompleted: 0,
        };
        nextLogs[todayIso] = {
          ...log,
          revisionsCompleted: Math.max(0, log.revisionsCompleted + (exists ? -1 : 1)),
        };

        return {
          ...prev,
          revisedTopicIds: nextRevised,
          studyLogs: nextLogs,
        };
      });
    },
    [commitState]
  );

  const toggleQuestionBookmark = useCallback(
    (questionId: string) => {
      commitState((prev) => {
        const exists = prev.bookmarkedQuestionIds.includes(questionId);
        return {
          ...prev,
          bookmarkedQuestionIds: exists
            ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
            : [...prev.bookmarkedQuestionIds, questionId],
        };
      });
    },
    [commitState]
  );

  const toggleRevisionBookmark = useCallback(
    (topicId: string) => {
      commitState((prev) => {
        const exists = prev.bookmarkedRevisionTopicIds.includes(topicId);
        return {
          ...prev,
          bookmarkedRevisionTopicIds: exists
            ? prev.bookmarkedRevisionTopicIds.filter((id) => id !== topicId)
            : [...prev.bookmarkedRevisionTopicIds, topicId],
        };
      });
    },
    [commitState]
  );

  const recordQuestionAttempt = useCallback(
    (questionId: string, isCorrect: boolean) => {
      const nowIso = new Date().toISOString();
      const todayIso = toISODateLocal(new Date());
      commitState((prev) => {
        const existing = prev.solvedQuestionIds[questionId];
        const nextLogs = { ...prev.studyLogs };
        const log = nextLogs[todayIso] ?? {
          date: todayIso,
          minutesLogged: 0,
          sessionsCompleted: [],
          questionsSolved: 0,
          revisionsCompleted: 0,
        };
        nextLogs[todayIso] = {
          ...log,
          questionsSolved: log.questionsSolved + 1,
        };

        return {
          ...prev,
          solvedQuestionIds: {
            ...prev.solvedQuestionIds,
            [questionId]: {
              isCorrect,
              attempts: (existing?.attempts ?? 0) + 1,
              lastAttemptAt: nowIso,
            },
          },
          studyLogs: nextLogs,
        };
      });
    },
    [commitState]
  );

  const savePersonalTopicNote = useCallback(
    (topicId: string, note: string) => {
      commitState((prev) => ({
        ...prev,
        personalTopicNotes: {
          ...prev.personalTopicNotes,
          [topicId]: note,
        },
      }));
    },
    [commitState]
  );

  const saveWeeklyReflection = useCallback(
    (reflection: Omit<WeeklyReflection, 'updatedAt'>) => {
      commitState((prev) => ({
        ...prev,
        weeklyReflections: {
          ...prev.weeklyReflections,
          [reflection.weekNumber]: {
            ...reflection,
            updatedAt: new Date().toISOString(),
          },
        },
      }));
      showToast(`Saved Week ${String(reflection.weekNumber).padStart(2, '0')} reflection.`);
    },
    [commitState, showToast]
  );

  const saveExamAttempt = useCallback(
    (attempt: ExamAttempt) => {
      const todayIso = toISODateLocal(new Date());
      commitState((prev) => {
        const nextLogs = { ...prev.studyLogs };
        const log = nextLogs[todayIso] ?? {
          date: todayIso,
          minutesLogged: 0,
          sessionsCompleted: [],
          questionsSolved: 0,
          revisionsCompleted: 0,
        };
        nextLogs[todayIso] = {
          ...log,
          minutesLogged: log.minutesLogged + Math.max(1, Math.round(attempt.timeTakenSeconds / 60)),
          questionsSolved: log.questionsSolved + (attempt.correctCount + attempt.incorrectCount),
        };

        return {
          ...prev,
          examAttempts: [attempt, ...prev.examAttempts],
          studyLogs: nextLogs,
        };
      });
    },
    [commitState]
  );

  const addVerifiedPyq = useCallback(
    (question: Question) => {
      commitState((prev) => ({
        ...prev,
        customVerifiedPyqs: [question, ...prev.customVerifiedPyqs],
      }));
      showToast('Verified PYQ added to your question bank.');
    },
    [commitState, showToast]
  );

  const removeVerifiedPyq = useCallback(
    (questionId: string) => {
      commitState((prev) => ({
        ...prev,
        customVerifiedPyqs: prev.customVerifiedPyqs.filter((q) => q.id !== questionId),
      }));
      showToast('Removed custom PYQ entry.');
    },
    [commitState, showToast]
  );

  const saveCustomWeek = useCallback(
    (week: SyllabusWeek) => {
      commitState((prev) => ({
        ...prev,
        customSyllabusWeeks: {
          ...prev.customSyllabusWeeks,
          [week.weekNumber]: { ...week, isCustomEdited: true },
        },
      }));
      showToast(`Updated Week ${String(week.weekNumber).padStart(2, '0')} syllabus.`);
    },
    [commitState, showToast]
  );

  const resetCustomWeek = useCallback(
    (weekNumber: number) => {
      commitState((prev) => {
        const next = { ...prev.customSyllabusWeeks };
        delete next[weekNumber];
        return { ...prev, customSyllabusWeeks: next };
      });
      showToast(`Restored default syllabus for Week ${String(weekNumber).padStart(2, '0')}.`);
    },
    [commitState, showToast]
  );

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      commitState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          difficultyMix: {
            ...prev.settings.difficultyMix,
            ...(partial.difficultyMix ?? {}),
          },
        },
      }));
      showToast('Preferences saved.');
    },
    [commitState, showToast]
  );

  const exportUserDataJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importUserDataJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<UserPersistedState>;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.completedSessionIds)) {
          return { ok: false, error: 'Invalid LLP backup JSON format.' };
        }
        const normalized = normalizePersistedState(parsed);
        commitState(() => normalized);
        showToast('Backup imported successfully.');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [commitState, showToast]
  );

  const resetAllProgress = useCallback(async () => {
    const fresh = getDefaultUserState(
      user?.user_metadata?.learner_name || user?.email?.split('@')[0] || 'Aspirant'
    );
    if (user) {
      await clearUserCloudState(user.id);
      clearLocalStateByKey(getUserStorageKey(user.id));
      await saveUserCloudState(user.id, user.email, fresh);
      setSyncStatus('synced');
    } else {
      clearLocalStateByKey(LEGACY_STORAGE_KEY);
      setSyncStatus('local');
    }
    setState(fresh);
    showToast('All progress reset to fresh start.');
  }, [user, showToast]);

  const openStudyModal = useCallback((session: DailySession, weekNumber: number) => {
    setActiveStudyModalSession({ session, weekNumber });
  }, []);

  const closeStudyModal = useCallback(() => {
    setActiveStudyModalSession(null);
  }, []);

  const navigateToTopicLearn = useCallback(
    (session: DailySession, weekNumber: number) => {
      setLibrarySubjectFilter(session.subject);
      setLibraryTopicId(session.topicId);
      setActiveSection('library');
      setActiveStudyModalSession({ session, weekNumber });
    },
    []
  );

  const navigateToTopicPyqs = useCallback((topicId: string, subject: SubjectName) => {
    setPyqSubjectFilter(subject);
    setPyqTopicFilter(topicId);
    setActiveSection('pyq');
  }, []);

  const navigateToTopicRevision = useCallback((topicId: string) => {
    setRevisionTopicId(topicId);
    setActiveSection('revision');
  }, []);

  const navigateToTopicPracticeTest = useCallback((topicId: string, weekNumber: number) => {
    setExamLaunchIntent({ mode: 'topic_practice', weekNumber, topicId });
    setActiveSection('exam');
  }, []);

  const value: AppContextValue = {
    state,
    dataLoading,
    syncStatus,
    syncError,
    syncNow,
    pendingLegacyMigration,
    acceptLegacyMigration,
    skipLegacyMigration,
    syllabusWeeks,
    allQuestions,
    activeSection,
    setActiveSection,
    pyqTopicFilter,
    setPyqTopicFilter,
    pyqSubjectFilter,
    setPyqSubjectFilter,
    revisionTopicId,
    setRevisionTopicId,
    libraryTopicId,
    setLibraryTopicId,
    librarySubjectFilter,
    setLibrarySubjectFilter,
    examLaunchIntent,
    setExamLaunchIntent,
    activeStudyModalSession,
    openStudyModal,
    closeStudyModal,
    navigateToTopicLearn,
    navigateToTopicPyqs,
    navigateToTopicRevision,
    navigateToTopicPracticeTest,
    setActiveWeekNumber,
    toggleSessionComplete,
    toggleTopicRevised,
    toggleQuestionBookmark,
    toggleRevisionBookmark,
    recordQuestionAttempt,
    savePersonalTopicNote,
    saveWeeklyReflection,
    saveExamAttempt,
    addVerifiedPyq,
    removeVerifiedPyq,
    saveCustomWeek,
    resetCustomWeek,
    updateSettings,
    exportUserDataJson,
    importUserDataJson,
    resetAllProgress,
    streaks,
    totalSessionsCount,
    completedSessionsCount,
    toastMessage,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
