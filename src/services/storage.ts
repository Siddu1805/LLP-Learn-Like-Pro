import type { ExamAttempt, StudyLogEntry, UserPersistedState } from '../types';
import { isSupabaseConfigured } from './supabaseClient';

export const LEGACY_STORAGE_KEY = 'llp_gate_2028_state_v1';

export function getUserStorageKey(userId: string): string {
  return `llp_gate_2028_user_${userId}_v1`;
}

export function getUserMigrationMarkerKey(userId: string): string {
  return `llp_gate_2028_migrated_${userId}_v1`;
}

export function getDefaultUserState(learnerName = 'Aspirant'): UserPersistedState {
  return {
    version: 1,
    activeWeekNumber: 1,
    completedSessionIds: [],
    sessionCompletionDates: {},
    revisedTopicIds: [],
    bookmarkedQuestionIds: [],
    bookmarkedRevisionTopicIds: [],
    solvedQuestionIds: {},
    personalTopicNotes: {},
    weeklyReflections: {},
    examAttempts: [],
    customVerifiedPyqs: [],
    customSyllabusWeeks: {},
    studyLogs: {},
    settings: {
      learnerName,
      planStartDate: '2026-12-14', // Monday of Dec 14 - Dec 20, 2026
      gateTargetDate: '2028-02-05', // Provisional configurable target date
      defaultExamDurationMinutes: 60,
      defaultExamQuestionCount: 20,
      difficultyMix: {
        easy: 35,
        medium: 45,
        hard: 20,
      },
    },
  };
}

export function normalizePersistedState(
  raw: Partial<UserPersistedState> | null | undefined,
  defaultName = 'Aspirant'
): UserPersistedState {
  const fallback = getDefaultUserState(defaultName);
  if (!raw || typeof raw !== 'object') return fallback;

  return {
    ...fallback,
    ...raw,
    completedSessionIds: Array.isArray(raw.completedSessionIds) ? raw.completedSessionIds : [],
    sessionCompletionDates: raw.sessionCompletionDates ?? {},
    revisedTopicIds: Array.isArray(raw.revisedTopicIds) ? raw.revisedTopicIds : [],
    bookmarkedQuestionIds: Array.isArray(raw.bookmarkedQuestionIds) ? raw.bookmarkedQuestionIds : [],
    bookmarkedRevisionTopicIds: Array.isArray(raw.bookmarkedRevisionTopicIds)
      ? raw.bookmarkedRevisionTopicIds
      : [],
    solvedQuestionIds: raw.solvedQuestionIds ?? {},
    personalTopicNotes: raw.personalTopicNotes ?? {},
    weeklyReflections: raw.weeklyReflections ?? {},
    examAttempts: Array.isArray(raw.examAttempts) ? raw.examAttempts : [],
    customVerifiedPyqs: Array.isArray(raw.customVerifiedPyqs) ? raw.customVerifiedPyqs : [],
    customSyllabusWeeks: raw.customSyllabusWeeks ?? {},
    studyLogs: raw.studyLogs ?? {},
    settings: {
      ...fallback.settings,
      ...(raw.settings ?? {}),
      difficultyMix: {
        ...fallback.settings.difficultyMix,
        ...(raw.settings?.difficultyMix ?? {}),
      },
    },
  };
}

export function loadLocalStateByKey(key: string, defaultName = 'Aspirant'): UserPersistedState | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserPersistedState>;
    return normalizePersistedState(parsed, defaultName);
  } catch {
    return null;
  }
}

export function saveLocalStateByKey(key: string, state: UserPersistedState): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist LLP state to localStorage:', err);
  }
}

export function clearLocalStateByKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.error('Failed to clear LLP state from localStorage:', err);
  }
}

export function hasMeaningfulLearningData(state: UserPersistedState | null | undefined): boolean {
  if (!state) return false;
  return (
    state.completedSessionIds.length > 0 ||
    state.revisedTopicIds.length > 0 ||
    state.bookmarkedQuestionIds.length > 0 ||
    state.bookmarkedRevisionTopicIds.length > 0 ||
    state.examAttempts.length > 0 ||
    state.customVerifiedPyqs.length > 0 ||
    Object.keys(state.solvedQuestionIds).length > 0 ||
    Object.keys(state.personalTopicNotes).length > 0 ||
    Object.keys(state.weeklyReflections).length > 0 ||
    Object.keys(state.customSyllabusWeeks).length > 0 ||
    Object.keys(state.studyLogs).length > 0
  );
}

/**
 * Non-destructive union merge: preserves existing cloud data and adds
 * any local progress without overwriting newer cloud records.
 */
export function mergeStatesNonDestructive(
  cloudState: UserPersistedState,
  localState: UserPersistedState
): UserPersistedState {
  const uniq = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));

  const mergedSolved = { ...localState.solvedQuestionIds };
  for (const [qid, cloudEntry] of Object.entries(cloudState.solvedQuestionIds)) {
    const localEntry = mergedSolved[qid];
    if (!localEntry) {
      mergedSolved[qid] = cloudEntry;
    } else {
      const cloudNewer = cloudEntry.lastAttemptAt >= localEntry.lastAttemptAt;
      mergedSolved[qid] = {
        isCorrect: cloudNewer ? cloudEntry.isCorrect : localEntry.isCorrect,
        attempts: Math.max(cloudEntry.attempts, localEntry.attempts),
        lastAttemptAt: cloudNewer ? cloudEntry.lastAttemptAt : localEntry.lastAttemptAt,
      };
    }
  }

  const mergedNotes = { ...localState.personalTopicNotes };
  for (const [tid, cloudNote] of Object.entries(cloudState.personalTopicNotes)) {
    const localNote = mergedNotes[tid];
    if (!localNote || localNote.trim() === '') {
      mergedNotes[tid] = cloudNote;
    } else if (cloudNote && cloudNote.trim() !== '' && cloudNote !== localNote) {
      mergedNotes[tid] = cloudNote;
    }
  }

  const mergedReflections = { ...localState.weeklyReflections };
  for (const [wkStr, cloudRef] of Object.entries(cloudState.weeklyReflections)) {
    const wk = Number(wkStr);
    const localRef = mergedReflections[wk];
    if (!localRef || cloudRef.updatedAt >= localRef.updatedAt) {
      mergedReflections[wk] = cloudRef;
    }
  }

  const examMap = new Map<string, ExamAttempt>();
  for (const att of localState.examAttempts) examMap.set(att.id, att);
  for (const att of cloudState.examAttempts) examMap.set(att.id, att);
  const mergedExams = Array.from(examMap.values()).sort((a, b) =>
    b.submittedAt.localeCompare(a.submittedAt)
  );

  const pyqMap = new Map(localState.customVerifiedPyqs.map((q) => [q.id, q]));
  for (const q of cloudState.customVerifiedPyqs) pyqMap.set(q.id, q);

  const mergedStudyLogs: Record<string, StudyLogEntry> = { ...localState.studyLogs };
  for (const [dt, cloudLog] of Object.entries(cloudState.studyLogs)) {
    const localLog = mergedStudyLogs[dt];
    if (!localLog) {
      mergedStudyLogs[dt] = cloudLog;
    } else {
      mergedStudyLogs[dt] = {
        date: dt,
        minutesLogged: Math.max(cloudLog.minutesLogged, localLog.minutesLogged),
        sessionsCompleted: uniq(cloudLog.sessionsCompleted, localLog.sessionsCompleted),
        questionsSolved: Math.max(cloudLog.questionsSolved, localLog.questionsSolved),
        revisionsCompleted: Math.max(cloudLog.revisionsCompleted, localLog.revisionsCompleted),
      };
    }
  }

  const cloudHasProgress = hasMeaningfulLearningData(cloudState);

  return {
    version: Math.max(cloudState.version, localState.version),
    activeWeekNumber: cloudHasProgress ? cloudState.activeWeekNumber : localState.activeWeekNumber,
    completedSessionIds: uniq(cloudState.completedSessionIds, localState.completedSessionIds),
    sessionCompletionDates: {
      ...localState.sessionCompletionDates,
      ...cloudState.sessionCompletionDates,
    },
    revisedTopicIds: uniq(cloudState.revisedTopicIds, localState.revisedTopicIds),
    bookmarkedQuestionIds: uniq(cloudState.bookmarkedQuestionIds, localState.bookmarkedQuestionIds),
    bookmarkedRevisionTopicIds: uniq(
      cloudState.bookmarkedRevisionTopicIds,
      localState.bookmarkedRevisionTopicIds
    ),
    solvedQuestionIds: mergedSolved,
    personalTopicNotes: mergedNotes,
    weeklyReflections: mergedReflections,
    examAttempts: mergedExams,
    customVerifiedPyqs: Array.from(pyqMap.values()),
    customSyllabusWeeks: {
      ...localState.customSyllabusWeeks,
      ...cloudState.customSyllabusWeeks,
    },
    studyLogs: mergedStudyLogs,
    settings: cloudHasProgress ? cloudState.settings : localState.settings,
  };
}

export interface StorageAdapter {
  load(): UserPersistedState;
  save(state: UserPersistedState): void;
  clear(): void;
  getProviderMeta(): {
    id: 'localStorage' | 'supabase';
    label: string;
    syncStatus: 'local-only' | 'synced';
  };
}

class LocalStorageAdapter implements StorageAdapter {
  load(): UserPersistedState {
    return loadLocalStateByKey(LEGACY_STORAGE_KEY) ?? getDefaultUserState();
  }

  save(state: UserPersistedState): void {
    saveLocalStateByKey(LEGACY_STORAGE_KEY, state);
  }

  clear(): void {
    clearLocalStateByKey(LEGACY_STORAGE_KEY);
  }

  getProviderMeta() {
    return {
      id: isSupabaseConfigured ? ('supabase' as const) : ('localStorage' as const),
      label: isSupabaseConfigured
        ? 'Supabase Cloud + Per-User Offline Cache'
        : 'Browser LocalStorage (Supabase Not Configured)',
      syncStatus: isSupabaseConfigured ? ('synced' as const) : ('local-only' as const),
    };
  }
}

export const storageService: StorageAdapter = new LocalStorageAdapter();
