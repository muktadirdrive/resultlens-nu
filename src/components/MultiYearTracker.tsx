import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Language, ResultAnalysis, StudentExamInfo, YearRecord } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { calculateMultiYearCgpa } from '../utils/gpa';
import { Plus, Trash2, DownloadCloud } from 'lucide-react';

interface MultiYearTrackerProps {
  language: Language;
  years: YearRecord[];
  onChangeYears: (years: YearRecord[]) => void;
  currentExamInfo: StudentExamInfo | null;
  currentAnalysis: ResultAnalysis | null;
}

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Masters'];

export const MultiYearTracker: React.FC<MultiYearTrackerProps> = ({
  language,
  years,
  onChangeYears,
  currentExamInfo,
  currentAnalysis,
}) => {
  const t = TRANSLATIONS[language];
  const isBn = language === 'bn';

  const summary = useMemo(() => calculateMultiYearCgpa(years), [years]);

  const addEmptyYear = () => {
    const nextIdx = years.length + 1;
    const defaultLabel = YEAR_OPTIONS[Math.min(nextIdx - 1, YEAR_OPTIONS.length - 1)];
    const lastExamYear = Number(years[years.length - 1]?.examYear) || 2021;
    onChangeYears([
      ...years,
      {
        id: `yr-${Date.now()}`,
        yearLabel: defaultLabel,
        examYear: String(lastExamYear + 1),
        gpa: 3.0,
        credits: 24,
        status: 'Promoted',
      },
    ]);
  };

  const importCurrentResult = () => {
    if (!currentExamInfo || !currentAnalysis) return;
    const label = currentExamInfo.yearLevel || '1st Year';
    const existingIdx = years.findIndex((y) => y.yearLabel === label);
    const entry: YearRecord = {
      id: existingIdx >= 0 ? years[existingIdx].id : `yr-${Date.now()}`,
      yearLabel: label,
      examYear: currentExamInfo.examYear || '2023',
      gpa: currentAnalysis.weightedGpa,
      credits: currentAnalysis.totalCredits,
      status: currentExamInfo.resultStatus || 'Promoted',
    };

    if (existingIdx >= 0) {
      const updated = [...years];
      updated[existingIdx] = entry;
      onChangeYears(updated);
    } else {
      onChangeYears([...years, entry]);
    }
  };

  const updateYear = (id: string, patch: Partial<YearRecord>) => {
    onChangeYears(years.map((y) => (y.id === id ? { ...y, ...patch } : y)));
  };

  const removeYear = (id: string) => {
    onChangeYears(years.filter((y) => y.id !== id));
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t.multiYearTitle}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.multiYearDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentExamInfo && currentAnalysis && (
            <button
              type="button"
              onClick={importCurrentResult}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
            >
              <DownloadCloud className="w-3.5 h-3.5" />
              <span>{t.importCurrentYear}</span>
            </button>
          )}
          <button
            type="button"
            onClick={addEmptyYear}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addYearRecord.replace('+ ', '')}</span>
          </button>
        </div>
      </div>

      {/* Cumulative KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.cumulativeCgpa}</p>
          <p className="font-mono text-3xl font-extrabold tabular-nums text-indigo-700 dark:text-teal-300 mt-1">
            {summary.overallCgpa.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalCredits}</p>
          <p className="font-mono text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-1">
            {summary.totalCredits}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'সম্পন্ন বর্ষ' : 'Years Recorded'}
          </p>
          <p className="font-mono text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-1">
            {years.length}
          </p>
        </div>
      </div>

      {/* Multi-Year Table + Progress Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          {years.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {isBn
                ? 'এখনো কোনো বর্ষ যোগ করা হয়নি। "+ বছর যোগ করুন" চাপুন।'
                : 'No academic years added yet. Click "Add Year" to begin tracking.'}
            </div>
          ) : (
            years.map((yr) => (
              <div
                key={yr.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-950/40 grid grid-cols-2 sm:grid-cols-12 gap-3 items-end"
              >
                <label className="col-span-1 sm:col-span-3 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{t.yearLevel}</span>
                  <select
                    value={yr.yearLabel}
                    onChange={(e) => updateYear(yr.id, { yearLabel: e.target.value })}
                    className="w-full px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {YEAR_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="col-span-1 sm:col-span-2 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{t.examYear}</span>
                  <input
                    type="text"
                    value={yr.examYear}
                    onChange={(e) => updateYear(yr.id, { examYear: e.target.value })}
                    className="w-full px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                  />
                </label>

                <label className="col-span-1 sm:col-span-3 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">GPA</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={yr.gpa}
                    onChange={(e) => updateYear(yr.id, { gpa: Math.min(4, Math.max(0, Number(e.target.value) || 0)) })}
                    className="w-full px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white"
                  />
                </label>

                <label className="col-span-1 sm:col-span-3 space-y-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{t.credit}</span>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={yr.credits}
                    onChange={(e) => updateYear(yr.id, { credits: Math.max(1, Number(e.target.value) || 1) })}
                    className="w-full px-2.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                  />
                </label>

                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeYear(yr.id)}
                    aria-label={`Remove ${yr.yearLabel}`}
                    className="p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Progress Line Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {isBn ? 'বর্ষভিত্তিক GPA বনাম চলমান CGPA' : 'Yearly GPA vs Running CGPA'}
            </p>
            {years.length < 2 && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'গ্রাফ লাইনের জন্য ২+ বছর যোগ করুন' : 'Add 2+ years to plot trend'}
              </span>
            )}
          </div>
          <div className="h-56 w-full" data-testid="multi-year-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.points} margin={{ top: 10, right: 12, left: -22, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.2} />
                <XAxis dataKey="yearLabel" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[1.5, 4.0]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="yearGpa"
                  name="Year GPA"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="runningCgpa"
                  name="Running CGPA"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
