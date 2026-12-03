import React, { useEffect, useMemo, useState } from 'react';
import { Language } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { calculateTargetPlan } from '../utils/gpa';
import { Target, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface TargetPlannerProps {
  language: Language;
  defaultCurrentCredits: number;
  defaultCurrentCgpa: number;
}

export const TargetPlanner: React.FC<TargetPlannerProps> = ({
  language,
  defaultCurrentCredits,
  defaultCurrentCgpa,
}) => {
  const t = TRANSLATIONS[language];
  const isBn = language === 'bn';

  const [currentCredits, setCurrentCredits] = useState(defaultCurrentCredits || 24);
  const [currentCgpa, setCurrentCgpa] = useState(defaultCurrentCgpa || 3.0);
  const [targetCgpa, setTargetCgpa] = useState(3.25);
  const [remainingYears, setRemainingYears] = useState(3);
  const [creditsPerYear, setCreditsPerYear] = useState(24);

  useEffect(() => {
    if (defaultCurrentCredits > 0) setCurrentCredits(defaultCurrentCredits);
    if (defaultCurrentCgpa > 0) setCurrentCgpa(defaultCurrentCgpa);
  }, [defaultCurrentCredits, defaultCurrentCgpa]);

  const plan = useMemo(
    () =>
      calculateTargetPlan({
        currentCredits,
        currentCgpa,
        targetCgpa,
        remainingYears,
        creditsPerYear,
      }),
    [currentCredits, currentCgpa, targetCgpa, remainingYears, creditsPerYear]
  );

  const statusMeta = {
    achieved: {
      Icon: CheckCircle2,
      color: 'text-teal-700 dark:text-teal-300',
      border: 'border-teal-300 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/40',
      label: isBn ? 'সহজেই অর্জনযোগ্য (আপনি লক্ষ্যের কাছাকাছি বা এগিয়ে আছেন)' : 'Comfortably Achievable',
    },
    achievable: {
      Icon: Target,
      color: 'text-indigo-700 dark:text-indigo-300',
      border: 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40',
      label: isBn ? 'বাস্তবসম্মত লক্ষ্য (নিয়মিত অনুশীলনে অর্জন সম্ভব)' : 'Realistic & Achievable',
    },
    challenging: {
      Icon: AlertTriangle,
      color: 'text-amber-700 dark:text-amber-300',
      border: 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40',
      label: isBn ? 'চ্যালেঞ্জিং (প্রায় প্রতি বিষয়ে A বা A+ লাগবে)' : 'Challenging (Requires consistent A/A+ grades)',
    },
    unrealistic: {
      Icon: XCircle,
      color: 'text-rose-700 dark:text-rose-300',
      border: 'border-rose-300 dark:border-rose-900 bg-rose-50/80 dark:bg-rose-950/40',
      label: isBn ? '৪.০০ স্কেলে সরাসরি সম্ভব নয় (ইমপ্রুভমেন্ট বা লক্ষ্য সমন্বয় করুন)' : 'Exceeds 4.00 scale (Adjust target or retake courses)',
    },
  }[plan.feasibleStatus];

  const StatusIcon = statusMeta.Icon;

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-7 space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t.targetTitle}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.targetDesc}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.currentCreditsLabel}</span>
          <input
            type="number"
            min="0"
            max="200"
            value={currentCredits}
            onChange={(e) => setCurrentCredits(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.currentCgpaLabel}</span>
          <input
            type="number"
            step="0.01"
            min="0"
            max="4"
            value={currentCgpa}
            onChange={(e) => setCurrentCgpa(Math.min(4, Math.max(0, Number(e.target.value) || 0)))}
            className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.targetCgpaLabel}</span>
          <input
            type="number"
            step="0.05"
            min="2.0"
            max="4.0"
            value={targetCgpa}
            onChange={(e) => setTargetCgpa(Math.min(4, Math.max(0, Number(e.target.value) || 0)))}
            className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-indigo-300 dark:border-teal-700 bg-white dark:bg-slate-950 font-mono text-sm font-bold tabular-nums text-indigo-700 dark:text-teal-300"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.remainingYearsLabel}</span>
          <input
            type="number"
            min="1"
            max="4"
            value={remainingYears}
            onChange={(e) => setRemainingYears(Math.min(4, Math.max(1, Number(e.target.value) || 1)))}
            className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.creditsPerYearLabel}</span>
          <input
            type="number"
            min="4"
            max="48"
            value={creditsPerYear}
            onChange={(e) => setCreditsPerYear(Math.max(4, Number(e.target.value) || 24))}
            className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
          />
        </label>
      </div>

      {/* Result Summary Box */}
      <div className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${statusMeta.border}`}>
        <div className="space-y-1.5">
          <div className={`flex items-center gap-2 text-sm font-bold ${statusMeta.color}`}>
            <StatusIcon className="w-4 h-4 shrink-0" />
            <span>{statusMeta.label}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            {isBn
              ? `বাকি ${plan.remainingCredits} ক্রেডিট (মোট ${plan.projectedFinalCredits} ক্রেডিট)`
              : `Across ${plan.remainingCredits} remaining credits (${plan.projectedFinalCredits} total credits)`}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.requiredGpaLabel}</p>
          <p className={`font-mono text-3xl font-extrabold tabular-nums ${statusMeta.color}`}>
            {plan.requiredGpa.toFixed(2)}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / 4.00</span>
          </p>
        </div>
      </div>
    </div>
  );
};
