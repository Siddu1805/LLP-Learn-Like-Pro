import type { UserPersistedState } from '../types';

/**
 * StorageAdapter interface designed for seamless future migration
 * to Supabase (auth + Postgres/JSONB sync + offline fallback).
 */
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

const STORAGE_KEY = 'llp_gate_2028_state_v1';

export function getDefaultUserState(): UserPersistedState {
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
      learnerName: 'Aspirant',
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

class LocalStorageAdapter implements StorageAdapter {
  load(): UserPersistedState {
    const fallback = getDefaultUserState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<UserPersistedState>;
      return {
        ...fallback,
        ...parsed,
        settings: {
          ...fallback.settings,
          ...(parsed.settings ?? {}),
          difficultyMix: {
            ...fallback.settings.difficultyMix,
            ...(parsed.settings?.difficultyMix ?? {}),
          },
        },
      };
    } catch {
      return fallback;
    }
  }

  save(state: UserPersistedState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist LLP state to localStorage:', err);
    }
  }

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error('Failed to clear LLP state from localStorage:', err);
    }
  }

  getProviderMeta() {
    return {
      id: 'localStorage' as const,
      label: 'Browser LocalStorage (Offline-First)',
      syncStatus: 'local-only' as const,
    };
  }
}

export const storageService: StorageAdapter = new LocalStorageAdapter();
