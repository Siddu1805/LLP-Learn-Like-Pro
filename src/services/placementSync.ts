import type {
  PlacementPersistedState,
  PlacementStudyLogEntry,
} from '../types/placement';
import { formatSupabaseError } from './cloudSync';
import { clearLocalStateByKey, saveLocalStateByKey } from './storage';
import { supabase } from './supabaseClient';

export const PYTHON_DSA_TRACK_ID = 'python-dsa';
export const PYTHON_DSA_GUEST_KEY = 'llp_track_python_dsa_guest_v1';

export function getPlacementUserStorageKey(userId: string): string {
  return `llp_track_python_dsa_user_${userId}_v1`;
}

export function getDefaultPlacementState(): PlacementPersistedState {
  return {
    version: 2,
    currentWeek: 1,
    completedLessonIds: [],
    completedTopicIds: [],
    revisionStatuses: {},
    bookmarkedProblemIds: [],
    learnedProblemIds: [],
    viewedProblemIds: [],
    needsRevisionProblemIds: [],
    recentlyViewedProblemIds: [],
    personalNotes: {},
    studyLogs: {},
    settings: {
      dailyTargetMinutes: 60,
      targetRole: 'Software Development Engineer (SDE)',
    },
    lastAccessedAt: null,
  };
}

type LegacyCompatiblePlacementRaw = Omit<
  Partial<PlacementPersistedState>,
  'settings'
> & {
  settings?: Partial<PlacementPersistedState['settings']> & {
    __recentlyViewedProblemIds?: unknown;
  };
  solvedProblemIds?: string[];
  attemptedProblemIds?: string[];
  incorrectProblemIds?: string[];
};

export function normalizePlacementState(
  raw: LegacyCompatiblePlacementRaw | null | undefined
): PlacementPersistedState {
  const fallback = getDefaultPlacementState();
  if (!raw || typeof raw !== 'object') return fallback;

  const learned = Array.isArray(raw.learnedProblemIds)
    ? raw.learnedProblemIds
    : Array.isArray(raw.solvedProblemIds)
    ? raw.solvedProblemIds
    : [];

  const viewed = Array.isArray(raw.viewedProblemIds)
    ? raw.viewedProblemIds
    : Array.isArray(raw.attemptedProblemIds)
    ? raw.attemptedProblemIds
    : [];

  const needsRevision = Array.isArray(raw.needsRevisionProblemIds)
    ? raw.needsRevisionProblemIds
    : Array.isArray(raw.incorrectProblemIds)
    ? raw.incorrectProblemIds
    : [];

  const rawSettings = raw.settings;

  const recentFromRaw = Array.isArray(raw.recentlyViewedProblemIds)
    ? raw.recentlyViewedProblemIds
    : Array.isArray(rawSettings?.__recentlyViewedProblemIds)
    ? (rawSettings.__recentlyViewedProblemIds.filter((x) => typeof x === 'string') as string[])
    : [];

  return {
    version: Math.max(2, Number(raw.version ?? 2)),
    currentWeek: Math.min(Math.max(1, Number(raw.currentWeek ?? 1)), 20),
    completedLessonIds: Array.isArray(raw.completedLessonIds) ? raw.completedLessonIds : [],
    completedTopicIds: Array.isArray(raw.completedTopicIds) ? raw.completedTopicIds : [],
    revisionStatuses: raw.revisionStatuses ?? {},
    bookmarkedProblemIds: Array.isArray(raw.bookmarkedProblemIds)
      ? raw.bookmarkedProblemIds
      : [],
    learnedProblemIds: Array.from(new Set(learned)),
    viewedProblemIds: Array.from(new Set([...viewed, ...learned, ...needsRevision])),
    needsRevisionProblemIds: needsRevision.filter((id) => !learned.includes(id)),
    recentlyViewedProblemIds: Array.from(new Set(recentFromRaw)).slice(0, 12),
    personalNotes: raw.personalNotes ?? {},
    studyLogs: raw.studyLogs ?? {},
    settings: {
      dailyTargetMinutes:
        typeof rawSettings?.dailyTargetMinutes === 'number'
          ? rawSettings.dailyTargetMinutes
          : fallback.settings.dailyTargetMinutes,
      targetRole:
        typeof rawSettings?.targetRole === 'string' && rawSettings.targetRole.trim()
          ? rawSettings.targetRole
          : fallback.settings.targetRole,
    },
    lastAccessedAt: raw.lastAccessedAt ?? null,
  };
}

export function loadPlacementLocalByKey(key: string): PlacementPersistedState | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return normalizePlacementState(JSON.parse(raw) as LegacyCompatiblePlacementRaw);
  } catch {
    return null;
  }
}

export function savePlacementLocalByKey(key: string, state: PlacementPersistedState): void {
  saveLocalStateByKey(key, state as unknown as never);
}

export function clearPlacementLocalByKey(key: string): void {
  clearLocalStateByKey(key);
}

export function mergePlacementNonDestructive(
  cloud: PlacementPersistedState,
  local: PlacementPersistedState
): PlacementPersistedState {
  const uniq = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));

  const studyLogs: Record<string, PlacementStudyLogEntry> = { ...local.studyLogs };
  for (const [dt, clog] of Object.entries(cloud.studyLogs)) {
    const llog = studyLogs[dt];
    if (!llog) {
      studyLogs[dt] = clog;
    } else {
      studyLogs[dt] = {
        date: dt,
        minutesLogged: Math.max(clog.minutesLogged, llog.minutesLogged),
        lessonsCompleted: uniq(clog.lessonsCompleted, llog.lessonsCompleted),
        problemsSolved: Math.max(clog.problemsSolved, llog.problemsSolved),
      };
    }
  }

  const mergedLearned = uniq(cloud.learnedProblemIds, local.learnedProblemIds);
  const mergedViewed = uniq(
    uniq(cloud.viewedProblemIds, local.viewedProblemIds),
    mergedLearned
  );

  return {
    version: Math.max(cloud.version, local.version),
    currentWeek: Math.max(cloud.currentWeek, local.currentWeek),
    completedLessonIds: uniq(cloud.completedLessonIds, local.completedLessonIds),
    completedTopicIds: uniq(cloud.completedTopicIds, local.completedTopicIds),
    revisionStatuses: { ...local.revisionStatuses, ...cloud.revisionStatuses },
    bookmarkedProblemIds: uniq(cloud.bookmarkedProblemIds, local.bookmarkedProblemIds),
    learnedProblemIds: mergedLearned,
    viewedProblemIds: mergedViewed,
    needsRevisionProblemIds: uniq(
      cloud.needsRevisionProblemIds,
      local.needsRevisionProblemIds
    ).filter((id) => !mergedLearned.includes(id)),
    recentlyViewedProblemIds: uniq(
      cloud.recentlyViewedProblemIds,
      local.recentlyViewedProblemIds
    ).slice(0, 12),
    personalNotes: { ...local.personalNotes, ...cloud.personalNotes },
    studyLogs,
    settings: cloud.settings,
    lastAccessedAt: cloud.lastAccessedAt ?? local.lastAccessedAt,
  };
}

export interface PlacementCloudLoadResult {
  ok: boolean;
  state: PlacementPersistedState;
  cloudExisted: boolean;
  missingSchema?: boolean;
  error?: string;
}

export async function loadPlacementCloudState(
  userId: string
): Promise<PlacementCloudLoadResult> {
  const cacheKey = getPlacementUserStorageKey(userId);
  const cached = loadPlacementLocalByKey(cacheKey);

  if (!supabase) {
    return {
      ok: false,
      state: cached ?? getDefaultPlacementState(),
      cloudExisted: false,
      error: 'Supabase client is not configured.',
    };
  }

  try {
    const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
    if (sessionErr || !sessionData.session || sessionData.session.user.id !== userId) {
      return {
        ok: false,
        state: cached ?? getDefaultPlacementState(),
        cloudExisted: Boolean(cached),
        error: 'No active authenticated session for this user.',
      };
    }

    const stateRes = await supabase
      .from('user_track_states')
      .select('*')
      .eq('user_id', userId)
      .eq('track_id', PYTHON_DSA_TRACK_ID)
      .maybeSingle();

    if (stateRes.error) throw stateRes.error;

    if (!stateRes.data) {
      const initial = cached ?? getDefaultPlacementState();
      savePlacementLocalByKey(cacheKey, initial);
      const saveRes = await savePlacementCloudState(userId, initial);
      if (!saveRes.ok) {
        return {
          ok: false,
          state: initial,
          cloudExisted: false,
          missingSchema: saveRes.missingSchema,
          error: saveRes.error,
        };
      }
      return { ok: true, state: initial, cloudExisted: false };
    }

    const row = stateRes.data as Record<string, unknown>;
    const rawSettings = (row.settings as Record<string, unknown> | null) ?? {};
    const recentIds = Array.isArray(rawSettings.__recentlyViewedProblemIds)
      ? (rawSettings.__recentlyViewedProblemIds.filter((x) => typeof x === 'string') as string[])
      : [];

    const hydrated = normalizePlacementState({
      version: Number(row.state_version ?? 2),
      currentWeek: Number(row.current_week ?? 1),
      completedLessonIds: row.completed_lesson_ids as string[],
      completedTopicIds: row.completed_topic_ids as string[],
      revisionStatuses: row.revision_statuses as PlacementPersistedState['revisionStatuses'],
      bookmarkedProblemIds: row.bookmarked_problem_ids as string[],
      learnedProblemIds: row.solved_problem_ids as string[],
      viewedProblemIds: row.attempted_problem_ids as string[],
      needsRevisionProblemIds: row.incorrect_problem_ids as string[],
      recentlyViewedProblemIds: recentIds,
      personalNotes: row.personal_notes as Record<string, string>,
      studyLogs: row.study_logs as PlacementPersistedState['studyLogs'],
      settings: rawSettings as Partial<PlacementPersistedState['settings']>,
      lastAccessedAt: (row.last_accessed_at as string | null) ?? null,
    });

    savePlacementLocalByKey(cacheKey, hydrated);
    return { ok: true, state: hydrated, cloudExisted: true };
  } catch (err) {
    const msg = formatSupabaseError(err, 'Unable to load Python + DSA cloud state.');
    const missingSchema =
      msg.includes('PGRST205') || msg.includes('42P01') || msg.includes('user_track_states');
    return {
      ok: false,
      state: cached ?? getDefaultPlacementState(),
      cloudExisted: Boolean(cached),
      missingSchema,
      error: missingSchema
        ? 'Multi-track tables not created yet. Run supabase/migrations/20261215_add_learning_tracks.sql in Supabase SQL Editor.'
        : msg,
    };
  }
}

export async function savePlacementCloudState(
  userId: string,
  state: PlacementPersistedState
): Promise<{ ok: boolean; missingSchema?: boolean; error?: string }> {
  savePlacementLocalByKey(getPlacementUserStorageKey(userId), state);

  if (!supabase) {
    return { ok: false, error: 'Supabase client not configured.' };
  }

  try {
    const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
    if (sessionErr || !sessionData.session || sessionData.session.user.id !== userId) {
      return { ok: false, error: 'No active authenticated session for this user.' };
    }

    // Store problem learning sets in the existing user_track_states columns non-destructively
    // so zero SQL migration changes are required and all progress syncs immediately.
    const payload = {
      user_id: userId,
      track_id: PYTHON_DSA_TRACK_ID,
      state_version: state.version,
      current_week: state.currentWeek,
      completed_lesson_ids: state.completedLessonIds,
      completed_topic_ids: state.completedTopicIds,
      revision_statuses: state.revisionStatuses,
      bookmarked_problem_ids: state.bookmarkedProblemIds,
      solved_problem_ids: state.learnedProblemIds,
      attempted_problem_ids: state.viewedProblemIds,
      incorrect_problem_ids: state.needsRevisionProblemIds,
      personal_notes: state.personalNotes,
      study_logs: state.studyLogs,
      settings: {
        ...state.settings,
        __recentlyViewedProblemIds: state.recentlyViewedProblemIds,
      },
      last_accessed_at: state.lastAccessedAt,
    };

    const sRes = await supabase
      .from('user_track_states')
      .upsert(payload, { onConflict: 'user_id,track_id' });
    if (sRes.error) throw sRes.error;

    return { ok: true };
  } catch (err) {
    const msg = formatSupabaseError(err, 'Cloud sync failed for Python + DSA track.');
    const missingSchema =
      msg.includes('PGRST205') || msg.includes('42P01') || msg.includes('user_track_states');
    return {
      ok: false,
      missingSchema,
      error: missingSchema
        ? 'Run supabase/migrations/20261215_add_learning_tracks.sql in Supabase SQL Editor to sync Python + DSA.'
        : msg,
    };
  }
}

export async function clearPlacementCloudState(
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client not configured.' };
  try {
    const sRes = await supabase
      .from('user_track_states')
      .delete()
      .eq('user_id', userId)
      .eq('track_id', PYTHON_DSA_TRACK_ID);
    if (sRes.error) throw sRes.error;
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: formatSupabaseError(err, 'Unable to clear Python + DSA cloud state.'),
    };
  }
}
