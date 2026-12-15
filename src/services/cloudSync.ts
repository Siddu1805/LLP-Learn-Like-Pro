import type { ExamAttempt, UserPersistedState } from '../types';
import {
  getDefaultUserState,
  getUserStorageKey,
  loadLocalStateByKey,
  normalizePersistedState,
  saveLocalStateByKey,
} from './storage';
import { supabase } from './supabaseClient';

export interface CloudLoadResult {
  ok: boolean;
  state: UserPersistedState;
  cloudExisted: boolean;
  migratedFromLocalAt: string | null;
  error?: string;
}

interface SupabaseLikeError {
  message?: string;
  code?: string;
  details?: string | null;
  hint?: string | null;
}

export function formatSupabaseError(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (err && typeof err === 'object') {
    const e = err as SupabaseLikeError;
    if (typeof e.message === 'string' && e.message.trim()) {
      const codePrefix = e.code ? `[${e.code}] ` : '';
      const hintSuffix = e.hint ? ` (${e.hint})` : '';
      return `${codePrefix}${e.message}${hintSuffix}`;
    }
  }
  return fallback;
}

interface ProfileRow {
  id: string;
  email: string | null;
  learner_name: string;
  plan_start_date: string;
  gate_target_date: string;
  default_exam_duration_minutes: number;
  default_exam_question_count: number;
  difficulty_mix: { easy: number; medium: number; hard: number };
  active_week_number: number;
}

interface LearningStateRow {
  user_id: string;
  state_version: number;
  completed_session_ids: string[];
  session_completion_dates: Record<string, string>;
  revised_topic_ids: string[];
  bookmarked_question_ids: string[];
  bookmarked_revision_topic_ids: string[];
  solved_question_ids: UserPersistedState['solvedQuestionIds'];
  personal_topic_notes: UserPersistedState['personalTopicNotes'];
  weekly_reflections: UserPersistedState['weeklyReflections'];
  custom_verified_pyqs: UserPersistedState['customVerifiedPyqs'];
  custom_syllabus_weeks: UserPersistedState['customSyllabusWeeks'];
  study_logs: UserPersistedState['studyLogs'];
  migrated_from_local_at: string | null;
}

interface ExamAttemptRow {
  id: string;
  user_id: string;
  mode: ExamAttempt['mode'];
  title: string;
  week_number: number;
  topic_id: string | null;
  started_at: string;
  submitted_at: string;
  duration_seconds_configured: number;
  time_taken_seconds: number;
  total_questions: number;
  max_marks: number;
  score: number;
  correct_count: number;
  incorrect_count: number;
  unattempted_count: number;
  accuracy_percent: number;
  official_gate_marking: boolean;
  contains_original_practice: boolean;
  question_results: ExamAttempt['questionResults'];
  answers_snapshot: ExamAttempt['answersSnapshot'];
}

function examRowToModel(row: ExamAttemptRow): ExamAttempt {
  return {
    id: row.id,
    mode: row.mode,
    title: row.title,
    weekNumber: row.week_number,
    topicId: row.topic_id ?? undefined,
    startedAt: row.started_at,
    submittedAt: row.submitted_at,
    durationSecondsConfigured: row.duration_seconds_configured,
    timeTakenSeconds: row.time_taken_seconds,
    totalQuestions: row.total_questions,
    maxMarks: Number(row.max_marks),
    score: Number(row.score),
    correctCount: row.correct_count,
    incorrectCount: row.incorrect_count,
    unattemptedCount: row.unattempted_count,
    accuracyPercent: Number(row.accuracy_percent),
    officialGateMarking: row.official_gate_marking,
    containsOriginalPractice: row.contains_original_practice,
    questionResults: row.question_results ?? [],
    answersSnapshot: row.answers_snapshot ?? {},
  };
}

function examModelToRow(userId: string, attempt: ExamAttempt): ExamAttemptRow {
  return {
    id: attempt.id,
    user_id: userId,
    mode: attempt.mode,
    title: attempt.title,
    week_number: attempt.weekNumber,
    topic_id: attempt.topicId ?? null,
    started_at: attempt.startedAt,
    submitted_at: attempt.submittedAt,
    duration_seconds_configured: attempt.durationSecondsConfigured,
    time_taken_seconds: attempt.timeTakenSeconds,
    total_questions: attempt.totalQuestions,
    max_marks: attempt.maxMarks,
    score: attempt.score,
    correct_count: attempt.correctCount,
    incorrect_count: attempt.incorrectCount,
    unattempted_count: attempt.unattemptedCount,
    accuracy_percent: attempt.accuracyPercent,
    official_gate_marking: attempt.officialGateMarking,
    contains_original_practice: attempt.containsOriginalPractice,
    question_results: attempt.questionResults,
    answers_snapshot: attempt.answersSnapshot,
  };
}

async function ensureActiveUserSession(userId: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase client is not configured.' };
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return { ok: false, error: formatSupabaseError(error, 'Failed to read auth session.') };
  }
  if (!data.session || data.session.user.id !== userId) {
    return { ok: false, error: 'No active authenticated session for this user.' };
  }
  return { ok: true };
}

export async function loadUserCloudState(
  userId: string,
  email: string | undefined,
  displayName?: string
): Promise<CloudLoadResult> {
  const defaultName = displayName?.trim() || email?.split('@')[0] || 'Aspirant';
  const userCacheKey = getUserStorageKey(userId);
  const cachedUserState = loadLocalStateByKey(userCacheKey, defaultName);

  if (!supabase) {
    return {
      ok: false,
      state: cachedUserState ?? getDefaultUserState(defaultName),
      cloudExisted: false,
      migratedFromLocalAt: null,
      error: 'Supabase client is not configured.',
    };
  }

  try {
    const sessionCheck = await ensureActiveUserSession(userId);
    if (!sessionCheck.ok) {
      return {
        ok: false,
        state: cachedUserState ?? getDefaultUserState(defaultName),
        cloudExisted: Boolean(cachedUserState),
        migratedFromLocalAt: null,
        error: sessionCheck.error,
      };
    }

    const [profileRes, learningRes, examsRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_learning_state').select('*').eq('user_id', userId).maybeSingle(),
      supabase
        .from('user_exam_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('submitted_at', { ascending: false }),
    ]);

    if (profileRes.error) throw profileRes.error;
    if (learningRes.error) throw learningRes.error;
    if (examsRes.error) throw examsRes.error;

    const profile = profileRes.data as ProfileRow | null;
    const learning = learningRes.data as LearningStateRow | null;
    const examRows = (examsRes.data as ExamAttemptRow[] | null) ?? [];

    if (!profile && !learning) {
      // Brand new cloud user: initialize clean rows (do NOT inject legacy guest data silently)
      const initialState = cachedUserState ?? getDefaultUserState(defaultName);
      saveLocalStateByKey(userCacheKey, initialState);
      const initSave = await saveUserCloudState(userId, email, initialState);
      if (!initSave.ok) {
        return {
          ok: false,
          state: initialState,
          cloudExisted: false,
          migratedFromLocalAt: null,
          error: initSave.error ?? 'Failed to initialize user profile in Supabase.',
        };
      }
      return {
        ok: true,
        state: initialState,
        cloudExisted: false,
        migratedFromLocalAt: null,
      };
    }

    const fallback = getDefaultUserState(defaultName);
    const hydrated = normalizePersistedState(
      {
        version: learning?.state_version ?? 1,
        activeWeekNumber: profile?.active_week_number ?? 1,
        completedSessionIds: learning?.completed_session_ids ?? [],
        sessionCompletionDates: learning?.session_completion_dates ?? {},
        revisedTopicIds: learning?.revised_topic_ids ?? [],
        bookmarkedQuestionIds: learning?.bookmarked_question_ids ?? [],
        bookmarkedRevisionTopicIds: learning?.bookmarked_revision_topic_ids ?? [],
        solvedQuestionIds: learning?.solved_question_ids ?? {},
        personalTopicNotes: learning?.personal_topic_notes ?? {},
        weeklyReflections: learning?.weekly_reflections ?? {},
        customVerifiedPyqs: learning?.custom_verified_pyqs ?? [],
        customSyllabusWeeks: learning?.custom_syllabus_weeks ?? {},
        studyLogs: learning?.study_logs ?? {},
        examAttempts: examRows.map(examRowToModel),
        settings: {
          learnerName: profile?.learner_name ?? defaultName,
          planStartDate: profile?.plan_start_date ?? fallback.settings.planStartDate,
          gateTargetDate: profile?.gate_target_date ?? fallback.settings.gateTargetDate,
          defaultExamDurationMinutes:
            profile?.default_exam_duration_minutes ?? fallback.settings.defaultExamDurationMinutes,
          defaultExamQuestionCount:
            profile?.default_exam_question_count ?? fallback.settings.defaultExamQuestionCount,
          difficultyMix: profile?.difficulty_mix ?? fallback.settings.difficultyMix,
        },
      },
      defaultName
    );

    saveLocalStateByKey(userCacheKey, hydrated);
    return {
      ok: true,
      state: hydrated,
      cloudExisted: true,
      migratedFromLocalAt: learning?.migrated_from_local_at ?? null,
    };
  } catch (err) {
    const message = formatSupabaseError(err, 'Unable to reach Supabase cloud storage.');
    console.error('Supabase loadUserCloudState failed:', err);
    return {
      ok: false,
      state: cachedUserState ?? getDefaultUserState(defaultName),
      cloudExisted: Boolean(cachedUserState),
      migratedFromLocalAt: null,
      error: message,
    };
  }
}

export async function saveUserCloudState(
  userId: string,
  email: string | undefined,
  state: UserPersistedState,
  options?: { migratedFromLocalAt?: string }
): Promise<{ ok: boolean; error?: string }> {
  saveLocalStateByKey(getUserStorageKey(userId), state);

  if (!supabase) {
    return { ok: false, error: 'Supabase not configured.' };
  }

  try {
    const sessionCheck = await ensureActiveUserSession(userId);
    if (!sessionCheck.ok) {
      return { ok: false, error: sessionCheck.error };
    }

    const profilePayload: ProfileRow = {
      id: userId,
      email: email ?? null,
      learner_name: state.settings.learnerName,
      plan_start_date: state.settings.planStartDate,
      gate_target_date: state.settings.gateTargetDate,
      default_exam_duration_minutes: state.settings.defaultExamDurationMinutes,
      default_exam_question_count: state.settings.defaultExamQuestionCount,
      difficulty_mix: state.settings.difficultyMix,
      active_week_number: state.activeWeekNumber,
    };

    const learningPayload: Record<string, unknown> = {
      user_id: userId,
      state_version: state.version,
      completed_session_ids: state.completedSessionIds,
      session_completion_dates: state.sessionCompletionDates,
      revised_topic_ids: state.revisedTopicIds,
      bookmarked_question_ids: state.bookmarkedQuestionIds,
      bookmarked_revision_topic_ids: state.bookmarkedRevisionTopicIds,
      solved_question_ids: state.solvedQuestionIds,
      personal_topic_notes: state.personalTopicNotes,
      weekly_reflections: state.weeklyReflections,
      custom_verified_pyqs: state.customVerifiedPyqs,
      custom_syllabus_weeks: state.customSyllabusWeeks,
      study_logs: state.studyLogs,
    };

    if (options?.migratedFromLocalAt) {
      learningPayload.migrated_from_local_at = options.migratedFromLocalAt;
    }

    const [pRes, lRes] = await Promise.all([
      supabase.from('user_profiles').upsert(profilePayload, { onConflict: 'id' }),
      supabase.from('user_learning_state').upsert(learningPayload, { onConflict: 'user_id' }),
    ]);

    if (pRes.error) throw pRes.error;
    if (lRes.error) throw lRes.error;

    if (state.examAttempts.length > 0) {
      const examRows = state.examAttempts.map((a) => examModelToRow(userId, a));
      const eRes = await supabase
        .from('user_exam_attempts')
        .upsert(examRows, { onConflict: 'user_id,id' });
      if (eRes.error) throw eRes.error;
    }

    return { ok: true };
  } catch (err) {
    const message = formatSupabaseError(err, 'Cloud sync failed.');
    console.error('Supabase saveUserCloudState failed:', err);
    return {
      ok: false,
      error: message,
    };
  }
}

export async function clearUserCloudState(userId: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured.' };
  try {
    const sessionCheck = await ensureActiveUserSession(userId);
    if (!sessionCheck.ok) return { ok: false, error: sessionCheck.error };

    const [eRes, lRes, pRes] = await Promise.all([
      supabase.from('user_exam_attempts').delete().eq('user_id', userId),
      supabase.from('user_learning_state').delete().eq('user_id', userId),
      supabase.from('user_profiles').delete().eq('id', userId),
    ]);
    if (eRes.error) throw eRes.error;
    if (lRes.error) throw lRes.error;
    if (pRes.error) throw pRes.error;
    return { ok: true };
  } catch (err) {
    return { ok: false, error: formatSupabaseError(err, 'Failed to reset cloud data.') };
  }
}
