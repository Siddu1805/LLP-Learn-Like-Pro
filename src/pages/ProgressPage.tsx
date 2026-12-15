import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, BookOpen, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { CircularProgress } from '../components/CircularProgress';
import { useApp } from '../context/AppContext';
import { ALL_SUBJECTS } from '../data/syllabus';

export const ProgressPage: React.FC = () => {
  const {
    state,
    syllabusWeeks,
    allQuestions,
    streaks,
    totalSessionsCount,
    completedSessionsCount,
  } = useApp();

  const learningPct =
    totalSessionsCount > 0 ? Math.round((completedSessionsCount / totalSessionsCount) * 100) : 0;

  const solvedCount = Object.keys(state.solvedQuestionIds).length;
  const solvedCorrectCount = Object.values(state.solvedQuestionIds).filter((v) => v.isCorrect).length;
  const practicePct =
    allQuestions.length > 0 ? Math.round((solvedCount / allQuestions.length) * 100) : 0;

  const revisionPct =
    totalSessionsCount > 0
      ? Math.round((state.revisedTopicIds.length / totalSessionsCount) * 100)
      : 0;

  const totalMinutesLogged = useMemo(
    () => Object.values(state.studyLogs).reduce((acc, e) => acc + e.minutesLogged, 0),
    [state.studyLogs]
  );

  const examTrendData = useMemo(() => {
    return [...state.examAttempts]
      .reverse()
      .map((a, idx) => ({
        name: a.mode === 'weekly_exam' ? `Wk ${a.weekNumber}` : `Test ${idx + 1}`,
        scorePct: a.maxMarks > 0 ? Math.max(0, Math.round((a.score / a.maxMarks) * 100)) : 0,
        accuracy: a.accuracyPercent,
      }));
  }, [state.examAttempts]);

  const subjectAnalytics = useMemo(() => {
    return ALL_SUBJECTS.filter((s) => s !== 'Comprehensive Revision').map((subj) => {
      const sessions = syllabusWeeks.flatMap((w) => w.sessions).filter((s) => s.subject === subj);
      const learned = sessions.filter((s) => state.completedSessionIds.includes(s.id)).length;
      const revised = sessions.filter((s) => state.revisedTopicIds.includes(s.topicId)).length;
      const subjQs = allQuestions.filter((q) => q.subject === subj);
      const solvedQs = subjQs.filter((q) => Boolean(state.solvedQuestionIds[q.id])).length;
      return {
        shortName: subj
          .replace('Computer Organization & Architecture', 'COA')
          .replace('Database Management Systems', 'DBMS')
          .replace('Engineering Mathematics', 'Engg Math')
          .replace('Discrete Mathematics', 'Discrete')
          .replace('Theory of Computation', 'TOC')
          .replace('Computer Networks', 'Networks')
          .replace('Operating Systems', 'OS')
          .replace('C Programming', 'C Prog')
          .replace('Data Structures', 'DS')
          .replace('Digital Logic', 'Digital')
          .replace('Compiler Design', 'Compiler')
          .replace('General Aptitude', 'Aptitude'),
        subject: subj,
        total: sessions.length,
        learnedPct: sessions.length > 0 ? Math.round((learned / sessions.length) * 100) : 0,
        revisedPct: sessions.length > 0 ? Math.round((revised / sessions.length) * 100) : 0,
        learned,
        revised,
        solvedQs,
        totalQs: subjQs.length,
      };
    });
  }, [syllabusWeeks, state.completedSessionIds, state.revisedTopicIds, allQuestions, state.solvedQuestionIds]);

  const reflectionsList = useMemo(
    () =>
      Object.values(state.weeklyReflections).sort((a, b) => b.weekNumber - a.weekNumber),
    [state.weeklyReflections]
  );

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#30332E]/15">
        <div className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#BC7356] font-semibold">
          ANALYTICS & PREPARATION LEDGER
        </div>
        <h1 className="text-3xl sm:text-4xl text-[#203C32] mt-1">My Progress</h1>
        <p className="text-sm text-[#30332E]/80 mt-1">
          True preparation combines four separate pillars: learning completion, question practice, revision sheets, and examination scores.
        </p>
      </header>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
          <CircularProgress percentage={learningPct} size={76} strokeWidth={6} />
          <div>
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">
              1. Learning
            </div>
            <div className="text-base font-semibold text-[#203C32]">
              {completedSessionsCount}/{totalSessionsCount}
            </div>
            <div className="text-[11px] text-[#30332E]/70">Topics completed</div>
          </div>
        </div>

        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
          <CircularProgress percentage={practicePct} size={76} strokeWidth={6} color="#BC7356" />
          <div>
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">
              2. Practice
            </div>
            <div className="text-base font-semibold text-[#203C32]">
              {solvedCount}/{allQuestions.length}
            </div>
            <div className="text-[11px] text-[#30332E]/70">
              {solvedCorrectCount} correct
            </div>
          </div>
        </div>

        <div className="bg-[#EFECE1] border border-[#30332E]/15 p-5 flex items-center gap-4">
          <CircularProgress percentage={revisionPct} size={76} strokeWidth={6} color="#6D8263" />
          <div>
            <div className="font-mono-tabular text-[10px] uppercase text-[#30332E]/65">
              3. Revision
            </div>
            <div className="text-base font-semibold text-[#203C32]">
              {state.revisedTopicIds.length}/{totalSessionsCount}
            </div>
            <div className="text-[11px] text-[#30332E]/70">Sheets revised</div>
          </div>
        </div>

        <div className="bg-[#203C32] text-[#F5F2E9] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#A5B49A]">
              Study Endurance
            </span>
            <Flame className="w-4 h-4 text-[#BC7356]" />
          </div>
          <div className="mt-2 font-mono-tabular text-2xl font-semibold">
            {(totalMinutesLogged / 60).toFixed(1)} hrs
          </div>
          <div className="font-mono-tabular text-[11px] text-[#E7E1D5]/80 mt-1">
            Streak: {streaks.currentStreak}d · Best: {streaks.bestStreak}d
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-xl text-[#203C32]">16-Week Study Activity Heatmap</h2>
          <span className="font-mono-tabular text-xs text-[#30332E]/75">
            {streaks.activeDaysTotal} active study day{streaks.activeDaysTotal === 1 ? '' : 's'} recorded
          </span>
        </div>
        <ActivityHeatmap
          studyLogs={state.studyLogs}
          planStartDate={state.settings.planStartDate}
          weeksToShow={16}
        />
      </section>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Subject Learning vs Revision Bar Chart */}
        <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-4 h-4 text-[#203C32]" />
            <h2 className="text-xl text-[#203C32]">Subject Learning vs Revision (%)</h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectAnalytics} margin={{ top: 10, right: 10, left: -18, bottom: 24 }}>
                <CartesianGrid stroke="#D8D1C2" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 10, fill: '#30332E' }}
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#30332E' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F5F2E9',
                    borderColor: '#203C32',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="learnedPct" name="Learned %" fill="#203C32" />
                <Bar dataKey="revisedPct" name="Revised %" fill="#A5B49A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Exam Score History Chart */}
        <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#BC7356]" />
            <h2 className="text-xl text-[#203C32]">Examination Score & Accuracy History</h2>
          </div>
          {examTrendData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-center border border-dashed border-[#30332E]/20 p-6">
              <Sparkles className="w-6 h-6 text-[#BC7356] mb-2" />
              <p className="text-sm text-[#30332E]/80">No examination scores recorded yet.</p>
              <p className="text-xs text-[#30332E]/65 mt-1">
                Take your first Weekly Exam or Topic Practice Test to plot your score and accuracy trend here.
              </p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={examTrendData} margin={{ top: 10, right: 16, left: -18, bottom: 10 }}>
                  <CartesianGrid stroke="#D8D1C2" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#30332E' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#30332E' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F5F2E9',
                      borderColor: '#203C32',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="scorePct"
                    name="Score %"
                    stroke="#203C32"
                    strokeWidth={2}
                    dot={{ fill: '#203C32', r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy %"
                    stroke="#BC7356"
                    strokeWidth={2}
                    dot={{ fill: '#BC7356', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Subject Detailed Ledger */}
      <section className="bg-[#FAF8F2] border border-[#30332E]/15 p-6 overflow-x-auto">
        <h2 className="text-xl text-[#203C32] mb-4">Subject-Wise Readiness Matrix</h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#30332E]/20 font-mono-tabular uppercase text-[10px] text-[#30332E]/70">
              <th className="py-2.5 pr-4">Subject</th>
              <th className="py-2.5 px-3">Learned</th>
              <th className="py-2.5 px-3">Revised</th>
              <th className="py-2.5 px-3">Questions Practiced</th>
              <th className="py-2.5 pl-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#30332E]/10">
            {subjectAnalytics.map((row) => {
              const fullyPrepared = row.learnedPct === 100 && row.revisedPct === 100;
              return (
                <tr key={row.subject}>
                  <td className="py-2.5 pr-4 font-medium text-[#203C32]">{row.subject}</td>
                  <td className="py-2.5 px-3 font-mono-tabular">
                    {row.learned}/{row.total} ({row.learnedPct}%)
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular">
                    {row.revised}/{row.total} ({row.revisedPct}%)
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular">
                    {row.solvedQs}/{row.totalQs}
                  </td>
                  <td className="py-2.5 pl-3">
                    {fullyPrepared ? (
                      <span className="inline-flex items-center gap-1 text-[#203C32] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Consolidated
                      </span>
                    ) : row.learned > 0 ? (
                      <span className="text-[#BC7356] font-medium">In Progress</span>
                    ) : (
                      <span className="text-[#30332E]/50">Not Started</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Saved Reflections Archive */}
      {reflectionsList.length > 0 && (
        <section className="bg-[#EFECE1] border border-[#30332E]/15 p-6 space-y-4">
          <h2 className="text-xl text-[#203C32]">Saved Weekly Reflections</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {reflectionsList.map((ref) => (
              <div key={ref.weekNumber} className="bg-[#F5F2E9] border border-[#30332E]/15 p-4 space-y-2 text-xs">
                <div className="font-mono-tabular text-[11px] font-semibold text-[#BC7356]">
                  WEEK {String(ref.weekNumber).padStart(2, '0')}
                </div>
                {ref.learned && (
                  <p>
                    <strong className="text-[#203C32]">Learned:</strong> {ref.learned}
                  </p>
                )}
                {ref.difficult && (
                  <p>
                    <strong className="text-[#203C32]">Difficult:</strong> {ref.difficult}
                  </p>
                )}
                {ref.toRevise && (
                  <p>
                    <strong className="text-[#203C32]">Revise:</strong> {ref.toRevise}
                  </p>
                )}
                {ref.improveNextWeek && (
                  <p>
                    <strong className="text-[#203C32]">Next Week:</strong> {ref.improveNextWeek}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
