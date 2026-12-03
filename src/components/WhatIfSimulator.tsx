import React, { useEffect, useMemo, useState } from 'react';
import { ClassRule, CourseItem, GradeRule, Language, LetterGrade, StudentExamInfo } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { LETTER_GRADE_ORDER } from '../config/grading';
import { calculateAnalysis } from '../utils/gpa';
import { GpaRing } from './GpaRing';
import { RotateCcw, Check } from 'lucide-react';

interface WhatIfSimulatorProps {
  language: Language;
  examInfo: StudentExamInfo;
  originalCourses: CourseItem[];
  gradingScale: GradeRule[];
  classRules: ClassRule[];
  onApplyCourses: (courses: CourseItem[]) => void;
}

const SLIDER_GRADES: LetterGrade[] = [...LETTER_GRADE_ORDER].reverse(); // F -> A+

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  language,
  examInfo,
  originalCourses,
  gradingScale,
  classRules,
  onApplyCourses,
}) => {
  const t = TRANSLATIONS[language];
  const isBn = language === 'bn';
  const [simCourses, setSimCourses] = useState<CourseItem[]>(originalCourses);
  const [appliedToast, setAppliedToast] = useState(false);

  useEffect(() => {
    setSimCourses(originalCourses);
  }, [originalCourses]);

  const originalAnalysis = useMemo(
    () => calculateAnalysis(originalCourses, examInfo, gradingScale, classRules),
    [originalCourses, examInfo, gradingScale, classRules]
  );

  const simAnalysis = useMemo(
    () => calculateAnalysis(simCourses, examInfo, gradingScale, classRules),
    [simCourses, examInfo, gradingScale, classRules]
  );

  const delta = simAnalysis.weightedGpa - originalAnalysis.weightedGpa;

  const updateGrade = (id: string, grade: LetterGrade) => {
    setSimCourses((prev) => prev.map((c) => (c.id === id ? { ...c, letterGrade: grade } : c)));
    setAppliedToast(false);
  };

  const resetAll = () => {
    setSimCourses(originalCourses);
    setAppliedToast(false);
  };

  const applyChanges = () => {
    onApplyCourses(simCourses);
    setAppliedToast(true);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t.whatIfTitle}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.whatIfDesc}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetSim}</span>
          </button>

          <button
            type="button"
            onClick={applyChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t.applySim}</span>
          </button>
        </div>
      </div>

      {appliedToast && (
        <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
          {isBn ? 'পরিবর্তিত গ্রেডগুলো সংরক্ষণ করা হয়েছে।' : 'Simulated grades applied to your saved result.'}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Projected Ring */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 flex flex-col items-center text-center space-y-3">
          <GpaRing gpa={simAnalysis.weightedGpa} label={t.projectedGpa} size={160} classId={simAnalysis.classRule.id} />

          <div className="space-y-1">
            <p className="text-base font-bold text-slate-900 dark:text-white">
              {isBn ? simAnalysis.classRule.labelBn : simAnalysis.classRule.labelEn}
            </p>
            <p
              className={`font-mono text-sm font-semibold tabular-nums ${
                delta > 0
                  ? 'text-teal-600 dark:text-teal-400'
                  : delta < 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {delta >= 0 ? '+' : ''}
              {delta.toFixed(2)} vs {originalAnalysis.weightedGpa.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Sliders & Dropdowns */}
        <div className="lg:col-span-8 space-y-3">
          {simCourses.map((course) => {
            const sliderIdx = Math.max(0, SLIDER_GRADES.indexOf(course.letterGrade));
            return (
              <div
                key={course.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-950/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {course.courseCode}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      · {course.credit} cr
                    </span>
                  </div>
                  {course.courseName && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">{course.courseName}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <input
                    type="range"
                    min={0}
                    max={SLIDER_GRADES.length - 1}
                    step={1}
                    aria-label={`Simulate grade slider for ${course.courseCode}`}
                    value={sliderIdx}
                    onChange={(e) => updateGrade(course.id, SLIDER_GRADES[Number(e.target.value)])}
                    className="flex-1 sm:w-36 h-10 accent-teal-600 cursor-pointer"
                  />
                  <select
                    aria-label={`Simulate grade select for ${course.courseCode}`}
                    value={course.letterGrade}
                    onChange={(e) => updateGrade(course.id, e.target.value as LetterGrade)}
                    className="w-20 px-2.5 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm font-bold text-slate-900 dark:text-white"
                  >
                    {LETTER_GRADE_ORDER.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
