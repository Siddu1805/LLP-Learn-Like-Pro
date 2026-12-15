import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ORIGINAL_PRACTICE_QUESTIONS, VERIFIED_GATE_PYQS } from '../data/questions';
import { DEFAULT_SYLLABUS_WEEKS } from '../data/syllabus';
import { getDefaultUserState, storageService } from '../services/storage';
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

interface AppContextValue {
  state: UserPersistedState;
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
  resetAllProgress: () => void;
  // Computed stats
  streaks: { currentStreak: number; bestStreak: number; activeDaysTotal: number };
  totalSessionsCount: number;
  completedSessionsCount: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<UserPersistedState>(() => storageService.load());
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
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    storageService.save(state);
  }, [state]);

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
      setState((prev) => ({ ...prev, activeWeekNumber: clamped }));
    },
    [syllabusWeeks.length]
  );

  const toggleSessionComplete = useCallback(
    (sessionId: string) => {
      const todayIso = toISODateLocal(new Date());
      setState((prev) => {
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
    []
  );

  const toggleTopicRevised = useCallback((topicId: string) => {
    const todayIso = toISODateLocal(new Date());
    setState((prev) => {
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
  }, []);

  const toggleQuestionBookmark = useCallback((questionId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedQuestionIds.includes(questionId);
      return {
        ...prev,
        bookmarkedQuestionIds: exists
          ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedQuestionIds, questionId],
      };
    });
  }, []);

  const toggleRevisionBookmark = useCallback((topicId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedRevisionTopicIds.includes(topicId);
      return {
        ...prev,
        bookmarkedRevisionTopicIds: exists
          ? prev.bookmarkedRevisionTopicIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedRevisionTopicIds, topicId],
      };
    });
  }, []);

  const recordQuestionAttempt = useCallback((questionId: string, isCorrect: boolean) => {
    const nowIso = new Date().toISOString();
    const todayIso = toISODateLocal(new Date());
    setState((prev) => {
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
  }, []);

  const savePersonalTopicNote = useCallback((topicId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      personalTopicNotes: {
        ...prev.personalTopicNotes,
        [topicId]: note,
      },
    }));
  }, []);

  const saveWeeklyReflection = useCallback(
    (reflection: Omit<WeeklyReflection, 'updatedAt'>) => {
      setState((prev) => ({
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
    [showToast]
  );

  const saveExamAttempt = useCallback((attempt: ExamAttempt) => {
    const todayIso = toISODateLocal(new Date());
    setState((prev) => {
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
  }, []);

  const addVerifiedPyq = useCallback(
    (question: Question) => {
      setState((prev) => ({
        ...prev,
        customVerifiedPyqs: [question, ...prev.customVerifiedPyqs],
      }));
      showToast('Verified PYQ added to your question bank.');
    },
    [showToast]
  );

  const removeVerifiedPyq = useCallback(
    (questionId: string) => {
      setState((prev) => ({
        ...prev,
        customVerifiedPyqs: prev.customVerifiedPyqs.filter((q) => q.id !== questionId),
      }));
      showToast('Removed custom PYQ entry.');
    },
    [showToast]
  );

  const saveCustomWeek = useCallback(
    (week: SyllabusWeek) => {
      setState((prev) => ({
        ...prev,
        customSyllabusWeeks: {
          ...prev.customSyllabusWeeks,
          [week.weekNumber]: { ...week, isCustomEdited: true },
        },
      }));
      showToast(`Updated Week ${String(week.weekNumber).padStart(2, '0')} syllabus.`);
    },
    [showToast]
  );

  const resetCustomWeek = useCallback(
    (weekNumber: number) => {
      setState((prev) => {
        const next = { ...prev.customSyllabusWeeks };
        delete next[weekNumber];
        return { ...prev, customSyllabusWeeks: next };
      });
      showToast(`Restored default syllabus for Week ${String(weekNumber).padStart(2, '0')}.`);
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      setState((prev) => ({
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
    [showToast]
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
        const defaults = getDefaultUserState();
        setState({
          ...defaults,
          ...parsed,
          settings: {
            ...defaults.settings,
            ...(parsed.settings ?? {}),
            difficultyMix: {
              ...defaults.settings.difficultyMix,
              ...(parsed.settings?.difficultyMix ?? {}),
            },
          },
        });
        showToast('Backup imported successfully.');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [showToast]
  );

  const resetAllProgress = useCallback(() => {
    storageService.clear();
    setState(getDefaultUserState());
    showToast('All progress reset to fresh start.');
  }, [showToast]);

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
      // Also allow opening focused study studio on click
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
