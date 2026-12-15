export type PlacementNavSection =
  | 'dashboard'
  | 'roadmap'
  | 'python'
  | 'dsa'
  | 'coding'
  | 'company'
  | 'revision'
  | 'progress'
  | 'settings';

export type RevisionStatus = 'Not Started' | 'Learning' | 'Completed' | 'Needs Revision';

export type ProblemLearningStatus = 'Not Started' | 'Opened' | 'Learned' | 'Needs Revision';

export type LessonCategory = 'Python Fundamentals' | 'DSA' | 'Assessment';

export type CompanyName =
  | 'Amazon'
  | 'Microsoft'
  | 'Google'
  | 'Adobe'
  | 'Accenture'
  | 'TCS'
  | 'Infosys'
  | 'Wipro'
  | 'Cognizant'
  | 'Capgemini';

export interface LessonPracticeQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PlacementLesson {
  id: string;
  weekNumber: number;
  monthNumber: number;
  dayNumber: number;
  category: LessonCategory;
  title: string;
  summary: string;
  simpleExplanation: string;
  definitions: { term: string; meaning: string }[];
  codeExample: string;
  codeWalkthrough: string[];
  visualDiagram: string;
  commonMistakes: string[];
  timeComplexity: string;
  spaceComplexity: string;
  practiceQuestions: LessonPracticeQuestion[];
  revisionNotes: string[];
}

export interface PlacementWeek {
  weekNumber: number;
  monthNumber: number;
  monthTitle: string;
  title: string;
  objective: string;
  lessonIds: string[];
  isAssessmentWeek?: boolean;
}

export interface CodingProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  dsaCategory: string;
  topicTags: string[];
  weekNumber: number;
  description: string;
  inputOutputSpec: {
    inputFormat: string;
    outputFormat: string;
  };
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  understanding: {
    whatItAsks: string;
    patternName: string;
    howToApproach: string;
    howToIdentify: string;
  };
  approaches: {
    bruteForce: string;
    optimized: string;
    whyBetter: string;
  };
  dryRun: {
    sampleInput: string;
    steps: string[];
  };
  complexity: {
    time: string;
    timeWhy: string;
    space: string;
    spaceWhy: string;
  };
  hints: string[];
  solutionApproach: string;
  referenceSolutionPython: string;
  relatedProblemIds?: string[];
  companies: CompanyName[];
  companyOrigin: 'original_company_style' | 'verified_historical';
  sourceNote: string;
}

export interface PlacementStudyLogEntry {
  date: string; // YYYY-MM-DD
  minutesLogged: number;
  lessonsCompleted: string[];
  problemsSolved: number;
}

export interface PlacementSettings {
  dailyTargetMinutes: number;
  targetRole: string;
}

export interface PlacementPersistedState {
  version: number;
  currentWeek: number;
  completedLessonIds: string[];
  completedTopicIds: string[];
  revisionStatuses: Record<string, RevisionStatus>;
  bookmarkedProblemIds: string[];
  learnedProblemIds: string[];
  viewedProblemIds: string[];
  needsRevisionProblemIds: string[];
  recentlyViewedProblemIds: string[];
  personalNotes: Record<string, string>;
  studyLogs: Record<string, PlacementStudyLogEntry>;
  settings: PlacementSettings;
  lastAccessedAt: string | null;
}
