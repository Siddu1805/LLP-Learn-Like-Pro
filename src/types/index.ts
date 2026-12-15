export type NavSection =
  | 'dashboard'
  | 'weekly'
  | 'library'
  | 'pyq'
  | 'revision'
  | 'exam'
  | 'progress'
  | 'settings';

export type SubjectName =
  | 'C Programming'
  | 'Data Structures'
  | 'Algorithms'
  | 'Discrete Mathematics'
  | 'Engineering Mathematics'
  | 'Digital Logic'
  | 'Computer Organization & Architecture'
  | 'Operating Systems'
  | 'Database Management Systems'
  | 'Computer Networks'
  | 'Theory of Computation'
  | 'Compiler Design'
  | 'General Aptitude'
  | 'Comprehensive Revision';

export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type QuestionOrigin = 'verified_pyq' | 'original_practice';

export interface DailySession {
  id: string;
  dayIndex: number; // 0 = Mon, 1 = Tue, 2 = Wed, 3 = Thu, 4 = Fri
  dayName: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  topicId: string;
  topicTitle: string;
  subject: SubjectName;
  learningObjective: string;
  keySubtopics: string[];
  conceptSummary: string;
  studyMinutes: number; // Default 60 (35 concepts + 15 practice + 10 revision/notes)
}

export interface SyllabusWeek {
  weekNumber: number;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  primarySubject: SubjectName;
  weeklyObjective: string;
  sessions: DailySession[]; // 5 Mon-Fri sessions
  isCustomEdited?: boolean;
}

export interface Question {
  id: string;
  origin: QuestionOrigin;
  subject: SubjectName;
  topicId: string;
  topicTitle: string;
  weekNumber: number;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: 1 | 2;
  statement: string;
  codeSnippet?: string;
  options?: string[]; // For MCQ & MSQ
  correctOptionIndex?: number; // For MCQ
  correctOptionIndices?: number[]; // For MSQ
  correctNumericValue?: number; // For NAT
  numericTolerance?: number; // For NAT
  explanation: string;
  // Verified PYQ metadata (required when origin === 'verified_pyq')
  year?: number;
  paperSession?: string;
  officialSourceName?: string;
  officialSourceUrl?: string;
}

export interface RevisionNote {
  topicId: string;
  topicTitle: string;
  subject: SubjectName;
  weekNumber: number;
  definitions: { term: string; definition: string }[];
  formulas: { label: string; formula: string; note?: string }[];
  shortcuts: string[];
  importantConcepts: string[];
  commonPatterns: string[];
  frequentlyConfused: { pair: string; distinction: string }[];
  examples: { prompt: string; walkthrough: string }[];
  lastMinuteNotes: string[];
}

export interface WeeklyReflection {
  weekNumber: number;
  learned: string;
  difficult: string;
  toRevise: string;
  improveNextWeek: string;
  updatedAt: string;
}

export interface ExamConfig {
  mode: 'weekly_exam' | 'topic_practice';
  weekNumber: number;
  topicId?: string;
  durationMinutes: number;
  questionCount: number;
  easyPercent: number;
  mediumPercent: number;
  hardPercent: number;
  includeOriginalPractice: boolean;
  officialGateMarking: boolean;
}

export interface ExamAnswerRecord {
  questionId: string;
  selectedIndex?: number; // MCQ
  selectedIndices?: number[]; // MSQ
  numericInput?: string; // NAT
  markedForReview: boolean;
  visited: boolean;
}

export interface ExamQuestionResult {
  questionId: string;
  topicId: string;
  topicTitle: string;
  subject: SubjectName;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: number;
  status: 'correct' | 'incorrect' | 'unattempted';
  marksAwarded: number;
  userAnswerDisplay: string;
  correctAnswerDisplay: string;
}

export interface ExamAttempt {
  id: string;
  mode: 'weekly_exam' | 'topic_practice';
  title: string;
  weekNumber: number;
  topicId?: string;
  startedAt: string;
  submittedAt: string;
  durationSecondsConfigured: number;
  timeTakenSeconds: number;
  totalQuestions: number;
  maxMarks: number;
  score: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPercent: number;
  officialGateMarking: boolean;
  containsOriginalPractice: boolean;
  questionResults: ExamQuestionResult[];
  answersSnapshot: Record<string, ExamAnswerRecord>;
}

export interface UserSettings {
  learnerName: string;
  planStartDate: string; // ISO YYYY-MM-DD (Monday of Week 1)
  gateTargetDate: string; // ISO YYYY-MM-DD (Provisional / user-configurable)
  defaultExamDurationMinutes: number;
  defaultExamQuestionCount: number;
  difficultyMix: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface StudyLogEntry {
  date: string; // YYYY-MM-DD
  minutesLogged: number;
  sessionsCompleted: string[];
  questionsSolved: number;
  revisionsCompleted: number;
}

export interface UserPersistedState {
  version: number;
  activeWeekNumber: number;
  completedSessionIds: string[];
  sessionCompletionDates: Record<string, string>; // sessionId -> YYYY-MM-DD
  revisedTopicIds: string[];
  bookmarkedQuestionIds: string[];
  bookmarkedRevisionTopicIds: string[];
  solvedQuestionIds: Record<string, { isCorrect: boolean; attempts: number; lastAttemptAt: string }>;
  personalTopicNotes: Record<string, string>; // topicId -> markdown/plain note
  weeklyReflections: Record<number, WeeklyReflection>;
  examAttempts: ExamAttempt[];
  customVerifiedPyqs: Question[];
  customSyllabusWeeks: Record<number, SyllabusWeek>;
  studyLogs: Record<string, StudyLogEntry>; // YYYY-MM-DD -> log
  settings: UserSettings;
}

export interface NavigationIntent {
  section: NavSection;
  subjectFilter?: SubjectName | 'All';
  topicId?: string;
  weekNumber?: number;
  autoOpenStudySessionId?: string;
}
