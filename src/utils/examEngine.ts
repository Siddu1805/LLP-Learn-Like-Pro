import type {
  DifficultyLevel,
  ExamAnswerRecord,
  ExamAttempt,
  ExamConfig,
  ExamQuestionResult,
  Question,
} from '../types';

export function selectExamQuestions(
  pool: Question[],
  config: ExamConfig
): Question[] {
  let candidates = pool.filter((q) => {
    if (!config.includeOriginalPractice && q.origin === 'original_practice') {
      return false;
    }
    if (config.mode === 'topic_practice' && config.topicId) {
      return q.topicId === config.topicId;
    }
    return q.weekNumber === config.weekNumber;
  });

  // If a topic or week has fewer than requested, also check same subject in nearby weeks only when requested in practice mode?
  // Requirement says: "Questions only from topics covered that week."
  // So for weekly_exam, keep strictly within config.weekNumber!
  if (candidates.length === 0) return [];

  const targetCount = Math.min(config.questionCount, candidates.length);
  const easyTarget = Math.round((config.easyPercent / 100) * targetCount);
  const mediumTarget = Math.round((config.mediumPercent / 100) * targetCount);
  const hardTarget = Math.max(0, targetCount - easyTarget - mediumTarget);

  // Prefer verified PYQs first within each difficulty bucket, then original practice
  const sortByOriginThenId = (arr: Question[]) =>
    [...arr].sort((a, b) => {
      if (a.origin !== b.origin) {
        return a.origin === 'verified_pyq' ? -1 : 1;
      }
      return a.id.localeCompare(b.id);
    });

  const byDiff: Record<DifficultyLevel, Question[]> = {
    Easy: sortByOriginThenId(candidates.filter((q) => q.difficulty === 'Easy')),
    Medium: sortByOriginThenId(candidates.filter((q) => q.difficulty === 'Medium')),
    Hard: sortByOriginThenId(candidates.filter((q) => q.difficulty === 'Hard')),
  };

  const selected: Question[] = [];
  const usedIds = new Set<string>();

  const take = (list: Question[], count: number) => {
    for (const q of list) {
      if (selected.length >= targetCount || count <= 0) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
        count--;
      }
    }
  };

  take(byDiff.Easy, easyTarget);
  take(byDiff.Medium, mediumTarget);
  take(byDiff.Hard, hardTarget);

  // Fill remainder from any available difficulty
  if (selected.length < targetCount) {
    take(sortByOriginThenId(candidates), targetCount - selected.length);
  }

  return selected;
}

export function isAnswerAttempted(q: Question, ans?: ExamAnswerRecord): boolean {
  if (!ans) return false;
  if (q.type === 'MCQ') return ans.selectedIndex !== undefined;
  if (q.type === 'MSQ') return (ans.selectedIndices?.length ?? 0) > 0;
  if (q.type === 'NAT') return (ans.numericInput ?? '').trim() !== '';
  return false;
}

export function evaluateQuestion(
  q: Question,
  ans: ExamAnswerRecord | undefined,
  officialGateMarking: boolean
): ExamQuestionResult {
  const attempted = isAnswerAttempted(q, ans);

  const formatOptionLabel = (idx: number) => String.fromCharCode(65 + idx);

  let correctAnswerDisplay = '';
  if (q.type === 'MCQ' && q.correctOptionIndex !== undefined) {
    correctAnswerDisplay = formatOptionLabel(q.correctOptionIndex);
  } else if (q.type === 'MSQ' && q.correctOptionIndices) {
    correctAnswerDisplay = q.correctOptionIndices.map(formatOptionLabel).join(', ');
  } else if (q.type === 'NAT' && q.correctNumericValue !== undefined) {
    correctAnswerDisplay = String(q.correctNumericValue);
  }

  if (!attempted || !ans) {
    return {
      questionId: q.id,
      topicId: q.topicId,
      topicTitle: q.topicTitle,
      subject: q.subject,
      type: q.type,
      difficulty: q.difficulty,
      marks: q.marks,
      status: 'unattempted',
      marksAwarded: 0,
      userAnswerDisplay: 'Unattempted',
      correctAnswerDisplay,
    };
  }

  let isCorrect = false;
  let userAnswerDisplay = '';

  if (q.type === 'MCQ') {
    const idx = ans.selectedIndex!;
    userAnswerDisplay = formatOptionLabel(idx);
    isCorrect = idx === q.correctOptionIndex;
  } else if (q.type === 'MSQ') {
    const selected = [...(ans.selectedIndices ?? [])].sort((a, b) => a - b);
    const expected = [...(q.correctOptionIndices ?? [])].sort((a, b) => a - b);
    userAnswerDisplay = selected.map(formatOptionLabel).join(', ');
    isCorrect =
      selected.length === expected.length &&
      selected.every((v, i) => v === expected[i]);
  } else if (q.type === 'NAT') {
    const raw = (ans.numericInput ?? '').trim();
    userAnswerDisplay = raw;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && q.correctNumericValue !== undefined) {
      const tol = q.numericTolerance ?? 0.01;
      isCorrect = Math.abs(parsed - q.correctNumericValue) <= tol;
    }
  }

  let marksAwarded = 0;
  if (isCorrect) {
    marksAwarded = q.marks;
  } else if (officialGateMarking && q.type === 'MCQ') {
    // Official GATE negative marking: 1/3 for 1-mark MCQ, 2/3 for 2-mark MCQ; 0 for MSQ & NAT
    marksAwarded = q.marks === 1 ? -(1 / 3) : -(2 / 3);
  }

  return {
    questionId: q.id,
    topicId: q.topicId,
    topicTitle: q.topicTitle,
    subject: q.subject,
    type: q.type,
    difficulty: q.difficulty,
    marks: q.marks,
    status: isCorrect ? 'correct' : 'incorrect',
    marksAwarded,
    userAnswerDisplay,
    correctAnswerDisplay,
  };
}

export function buildExamAttempt(params: {
  id: string;
  config: ExamConfig;
  title: string;
  questions: Question[];
  answers: Record<string, ExamAnswerRecord>;
  startedAt: string;
  submittedAt: string;
  timeTakenSeconds: number;
}): ExamAttempt {
  const { id, config, title, questions, answers, startedAt, submittedAt, timeTakenSeconds } = params;
  const questionResults = questions.map((q) =>
    evaluateQuestion(q, answers[q.id], config.officialGateMarking)
  );

  const maxMarks = questions.reduce((acc, q) => acc + q.marks, 0);
  const rawScore = questionResults.reduce((acc, r) => acc + r.marksAwarded, 0);
  const score = Math.round(rawScore * 100) / 100;
  const correctCount = questionResults.filter((r) => r.status === 'correct').length;
  const incorrectCount = questionResults.filter((r) => r.status === 'incorrect').length;
  const unattemptedCount = questionResults.filter((r) => r.status === 'unattempted').length;
  const attempted = correctCount + incorrectCount;
  const accuracyPercent = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;

  return {
    id,
    mode: config.mode,
    title,
    weekNumber: config.weekNumber,
    topicId: config.topicId,
    startedAt,
    submittedAt,
    durationSecondsConfigured: config.durationMinutes * 60,
    timeTakenSeconds,
    totalQuestions: questions.length,
    maxMarks,
    score,
    correctCount,
    incorrectCount,
    unattemptedCount,
    accuracyPercent,
    officialGateMarking: config.officialGateMarking,
    containsOriginalPractice: questions.some((q) => q.origin === 'original_practice'),
    questionResults,
    answersSnapshot: answers,
  };
}
