import type { DailySession, StudyLogEntry } from '../types';

export function parseISODateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function toISODateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatReadableDate(date: Date, includeYear = true): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
}

export function formatFullDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getWeekDateBounds(planStartDate: string, weekNumber: number) {
  const startBase = parseISODateLocal(planStartDate);
  const weekStart = addDays(startBase, (weekNumber - 1) * 7);
  const weekFriday = addDays(weekStart, 4);
  const weekSaturday = addDays(weekStart, 5);
  const weekSunday = addDays(weekStart, 6);

  const sameMonth = weekStart.getMonth() === weekSunday.getMonth();
  const sameYear = weekStart.getFullYear() === weekSunday.getFullYear();

  let rangeLabel = '';
  if (sameMonth && sameYear) {
    const month = weekStart.toLocaleDateString('en-US', { month: 'long' });
    rangeLabel = `${month} ${weekStart.getDate()} – ${weekSunday.getDate()}, ${weekSunday.getFullYear()}`;
  } else if (sameYear) {
    const startStr = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = weekSunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    rangeLabel = `${startStr} – ${endStr}, ${weekSunday.getFullYear()}`;
  } else {
    rangeLabel = `${formatReadableDate(weekStart)} – ${formatReadableDate(weekSunday)}`;
  }

  return {
    weekStart,
    weekFriday,
    weekSaturday,
    weekSunday,
    rangeLabel,
  };
}

export function getSessionDate(planStartDate: string, weekNumber: number, dayIndex: number): Date {
  const { weekStart } = getWeekDateBounds(planStartDate, weekNumber);
  return addDays(weekStart, dayIndex);
}

export function getDaysRemaining(targetDateIso: string, fromDate: Date = new Date()): number {
  const target = parseISODateLocal(targetDateIso);
  const today = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function getSuggestedCurrentWeek(planStartDate: string, totalWeeks: number, today: Date = new Date()): number {
  const start = parseISODateLocal(planStartDate);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffDays = Math.floor((todayMidnight.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 1;
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(Math.max(1, week), totalWeeks);
}

export function getTodaysMissionSession(
  planStartDate: string,
  weeks: { weekNumber: number; sessions: DailySession[] }[],
  completedSessionIds: string[],
  today: Date = new Date()
): {
  weekNumber: number;
  session: DailySession;
  isRestDay: boolean;
  isExamDay: boolean;
} {
  const dayOfWeek = today.getDay(); // 0 Sun, 1 Mon .. 5 Fri, 6 Sat
  const suggestedWeekNum = getSuggestedCurrentWeek(planStartDate, weeks.length, today);
  const week = weeks.find((w) => w.weekNumber === suggestedWeekNum) ?? weeks[0];

  if (dayOfWeek === 6) {
    // Saturday: Cheat/Rest day, still expose next pending session as preview
    const fallbackSession =
      week.sessions.find((s) => !completedSessionIds.includes(s.id)) ?? week.sessions[0];
    return {
      weekNumber: week.weekNumber,
      session: fallbackSession,
      isRestDay: true,
      isExamDay: false,
    };
  }

  if (dayOfWeek === 0) {
    const fallbackSession =
      week.sessions.find((s) => !completedSessionIds.includes(s.id)) ?? week.sessions[week.sessions.length - 1];
    return {
      weekNumber: week.weekNumber,
      session: fallbackSession,
      isRestDay: false,
      isExamDay: true,
    };
  }

  // Mon (1) -> index 0, Tue (2) -> 1, ..., Fri (5) -> 4
  const targetDayIdx = Math.min(4, Math.max(0, dayOfWeek - 1));
  const session = week.sessions[targetDayIdx] ?? week.sessions[0];
  return {
    weekNumber: week.weekNumber,
    session,
    isRestDay: false,
    isExamDay: false,
  };
}

/**
 * Calculates current streak and best streak from studyLogs & completed dates.
 * Saturdays (rest days) do not break an active streak if Friday was logged!
 */
export function calculateStreaks(
  studyLogs: Record<string, StudyLogEntry>,
  today: Date = new Date()
): { currentStreak: number; bestStreak: number; activeDaysTotal: number } {
  const activeDateSet = new Set<string>();
  Object.entries(studyLogs).forEach(([date, entry]) => {
    if (
      entry.minutesLogged > 0 ||
      entry.sessionsCompleted.length > 0 ||
      entry.questionsSolved > 0 ||
      entry.revisionsCompleted > 0
    ) {
      activeDateSet.add(date);
    }
  });

  const activeDaysTotal = activeDateSet.size;
  if (activeDaysTotal === 0) {
    return { currentStreak: 0, bestStreak: 0, activeDaysTotal: 0 };
  }

  // Compute current streak walking backwards from today
  let currentStreak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayIso = toISODateLocal(cursor);

  // If today isn't logged yet, allow checking from yesterday so streak isn't zeroed at 8 AM
  if (!activeDateSet.has(todayIso)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 400; i++) {
    const iso = toISODateLocal(cursor);
    if (activeDateSet.has(iso)) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (cursor.getDay() === 6) {
      // Saturday is designated rest day — preserves streak without breaking
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Compute best streak across sorted dates
  const sortedDates = Array.from(activeDateSet).sort();
  let bestStreak = 0;
  let running = 0;
  let prevDate: Date | null = null;

  for (const iso of sortedDates) {
    const d = parseISODateLocal(iso);
    if (!prevDate) {
      running = 1;
    } else {
      const diff = Math.round((d.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 1) {
        running += 1;
      } else if (diff === 2 && addDays(prevDate, 1).getDay() === 6) {
        // Gap was Saturday rest day
        running += 1;
      } else {
        running = 1;
      }
    }
    if (running > bestStreak) bestStreak = running;
    prevDate = d;
  }

  bestStreak = Math.max(bestStreak, currentStreak);
  return { currentStreak, bestStreak, activeDaysTotal };
}
