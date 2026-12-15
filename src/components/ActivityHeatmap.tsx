import React, { useMemo } from 'react';
import type { StudyLogEntry } from '../types';
import { addDays, formatReadableDate, parseISODateLocal, toISODateLocal } from '../utils/dateUtils';

interface ActivityHeatmapProps {
  studyLogs: Record<string, StudyLogEntry>;
  planStartDate: string;
  weeksToShow?: number;
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  studyLogs,
  planStartDate,
  weeksToShow = 12,
}) => {
  const cells = useMemo(() => {
    // Anchor on the current week or planStartDate if planStartDate is in the future
    const today = new Date();
    const start = parseISODateLocal(planStartDate);
    const anchor = today < start ? start : today;

    // Find Monday of anchor's week
    const day = anchor.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const currentMon = addDays(new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate()), diffToMon);
    const firstMon = addDays(currentMon, -(weeksToShow - 1) * 7);

    const grid: {
      dateIso: string;
      label: string;
      minutes: number;
      sessions: number;
      questions: number;
      isSaturday: boolean;
      isToday: boolean;
    }[][] = [];

    const todayIso = toISODateLocal(today);

    for (let w = 0; w < weeksToShow; w++) {
      const col: typeof grid[number] = [];
      for (let d = 0; d < 7; d++) {
        const dt = addDays(firstMon, w * 7 + d);
        const iso = toISODateLocal(dt);
        const log = studyLogs[iso];
        col.push({
          dateIso: iso,
          label: formatReadableDate(dt),
          minutes: log?.minutesLogged ?? 0,
          sessions: log?.sessionsCompleted.length ?? 0,
          questions: log?.questionsSolved ?? 0,
          isSaturday: dt.getDay() === 6,
          isToday: iso === todayIso,
        });
      }
      grid.push(col);
    }
    return grid;
  }, [studyLogs, planStartDate, weeksToShow]);

  const getCellColor = (minutes: number, questions: number, isSaturday: boolean) => {
    const score = minutes + questions * 3;
    if (score === 0) {
      return isSaturday ? 'bg-[#EFEBE0] border-[#E0DACD]' : 'bg-[#E7E1D5]/60 border-[#D8D1C2]';
    }
    if (score < 30) return 'bg-[#D2DEC8] border-[#BAC8AF]';
    if (score < 60) return 'bg-[#A5B49A] border-[#8EA181]';
    return 'bg-[#203C32] border-[#203C32]';
  };

  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="w-full">
      <div className="flex items-start gap-2 overflow-x-auto pb-1">
        <div className="grid grid-rows-7 gap-1.5 pt-0.5 shrink-0">
          {dayLabels.map((lbl, idx) => (
            <span
              key={lbl}
              className={`font-mono-tabular text-[10px] h-3.5 leading-3.5 text-[#30332E]/60 ${
                idx % 2 === 1 ? 'opacity-0 sm:opacity-100' : ''
              }`}
            >
              {lbl}
            </span>
          ))}
        </div>
        <div className="flex gap-1.5">
          {cells.map((weekCol, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-1.5">
              {weekCol.map((cell) => (
                <div
                  key={cell.dateIso}
                  title={`${cell.label}: ${cell.minutes}m studied · ${cell.sessions} sessions · ${cell.questions} Qs${
                    cell.isSaturday ? ' (Rest Day)' : ''
                  }`}
                  className={`w-3.5 h-3.5 rounded-[2px] border transition-colors ${getCellColor(
                    cell.minutes,
                    cell.questions,
                    cell.isSaturday
                  )} ${cell.isToday ? 'ring-1 ring-[#BC7356] ring-offset-1 ring-offset-[#F5F2E9]' : ''}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#30332E]/70">
        <span>Last {weeksToShow} weeks · Saturdays marked as restorative rest days</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[2px] bg-[#E7E1D5]/60 border border-[#D8D1C2]" />
          <span className="w-3 h-3 rounded-[2px] bg-[#D2DEC8] border border-[#BAC8AF]" />
          <span className="w-3 h-3 rounded-[2px] bg-[#A5B49A] border border-[#8EA181]" />
          <span className="w-3 h-3 rounded-[2px] bg-[#203C32] border border-[#203C32]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};
