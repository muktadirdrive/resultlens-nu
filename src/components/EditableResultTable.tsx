import React from 'react';
import { CourseItem, GradeRule, Language, LetterGrade, StudentExamInfo, YearLevel } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { LETTER_GRADE_ORDER } from '../config/grading';
import { getGradePoint } from '../utils/gpa';
import { Info, Plus, Trash2, CheckCircle2, SlidersHorizontal } from 'lucide-react';

interface EditableResultTableProps {
  language: Language;
  examInfo: StudentExamInfo;
  courses: CourseItem[];
  gradingScale: GradeRule[];
  onChangeExamInfo: (updated: StudentExamInfo) => void;
  onChangeCourses: (updated: CourseItem[]) => void;
  onOpenRules: () => void;
  onConfirm: () => void;
}

const YEAR_LEVELS: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Masters', 'Other'];

export const EditableResultTable: React.FC<EditableResultTableProps> = ({
  language,
  examInfo,
  courses,
  gradingScale,
  onChangeExamInfo,
  onChangeCourses,
  onOpenRules,
  onConfirm,
}) => {
  const t = TRANSLATIONS[language];

  const updateCourse = (id: string, patch: Partial<CourseItem>) => {
    onChangeCourses(courses.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const removeCourse = (id: string) => {
    if (courses.length <= 1) return;
    onChangeCourses(courses.filter((c) => c.id !== id));
  };

  const addCourse = () => {
    const newCourse: CourseItem = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      courseCode: '',
      courseName: '',
      letterGrade: 'B',
      credit: 4,
    };
    onChangeCourses([...courses, newCourse]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.editTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.editSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenRules}
          className="inline-flex items-center gap-2 self-start px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>{t.rulesBtn}</span>
        </button>
      </div>

      {/* Credit Verification Reminder */}
      <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/40 p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed font-medium">{t.creditNotice}</p>
      </div>

      {/* Student Metadata Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.studentName}</span>
            <input
              type="text"
              value={examInfo.studentName}
              onChange={(e) => onChangeExamInfo({ ...examInfo, studentName: e.target.value })}
              placeholder="e.g. Ayesha Akter"
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.rollNo}</span>
            <input
              type="text"
              value={examInfo.roll}
              onChange={(e) => onChangeExamInfo({ ...examInfo, roll: e.target.value })}
              placeholder="e.g. 2204891"
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.regNo}</span>
            <input
              type="text"
              value={examInfo.registration}
              onChange={(e) => onChangeExamInfo({ ...examInfo, registration: e.target.value })}
              placeholder="e.g. 21209451832"
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.examYear}</span>
            <input
              type="text"
              value={examInfo.examYear}
              onChange={(e) => onChangeExamInfo({ ...examInfo, examYear: e.target.value })}
              placeholder="e.g. 2023"
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.examName}</span>
            <input
              type="text"
              value={examInfo.examName}
              onChange={(e) => onChangeExamInfo({ ...examInfo, examName: e.target.value })}
              placeholder="Bachelor Degree (Honours) 1st Year"
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.yearLevel}</span>
            <select
              value={examInfo.yearLevel}
              onChange={(e) => onChangeExamInfo({ ...examInfo, yearLevel: e.target.value as YearLevel })}
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {YEAR_LEVELS.map((yl) => (
                <option key={yl} value={yl}>
                  {yl}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{t.resultStatus}</span>
            <input
              type="text"
              value={examInfo.resultStatus}
              onChange={(e) => onChangeExamInfo({ ...examInfo, resultStatus: e.target.value })}
              placeholder="Promoted / Passed"
              className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </label>
        </div>
      </div>

      {/* Editable Courses Table (Desktop) + Card Rows (Mobile) */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 overflow-hidden shadow-xs">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-3.5 px-4 w-36">{t.courseCode}</th>
                <th className="py-3.5 px-4">{t.courseNameOpt}</th>
                <th className="py-3.5 px-4 w-32">{t.letterGrade}</th>
                <th className="py-3.5 px-4 w-28">{t.credit}</th>
                <th className="py-3.5 px-4 w-24 text-right">{t.gradePoint}</th>
                <th className="py-3.5 px-4 w-16 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {courses.map((course, idx) => {
                const pt = getGradePoint(course.letterGrade, gradingScale);
                return (
                  <tr key={course.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        required
                        aria-label={`${t.courseCode} row ${idx + 1}`}
                        value={course.courseCode}
                        onChange={(e) => updateCourse(course.id, { courseCode: e.target.value })}
                        placeholder="212201"
                        className="w-full px-2.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        aria-label={`${t.courseNameOpt} row ${idx + 1}`}
                        value={course.courseName}
                        onChange={(e) => updateCourse(course.id, { courseName: e.target.value })}
                        placeholder="Subject title"
                        className="w-full px-2.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        aria-label={`${t.letterGrade} for ${course.courseCode || idx + 1}`}
                        value={course.letterGrade}
                        onChange={(e) => updateCourse(course.id, { letterGrade: e.target.value as LetterGrade })}
                        className="w-full px-2.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        {LETTER_GRADE_ORDER.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="16"
                        required
                        aria-label={`${t.credit} for ${course.courseCode || idx + 1}`}
                        value={course.credit}
                        onChange={(e) => updateCourse(course.id, { credit: Math.max(0.5, Number(e.target.value) || 0) })}
                        className="w-full px-2.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {pt.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        disabled={courses.length <= 1}
                        onClick={() => removeCourse(course.id)}
                        aria-label={`Remove course ${course.courseCode || idx + 1}`}
                        className="p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {courses.map((course, idx) => {
            const pt = getGradePoint(course.letterGrade, gradingScale);
            return (
              <div key={course.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    #{idx + 1} · {pt.toFixed(2)} GP
                  </span>
                  <button
                    type="button"
                    disabled={courses.length <= 1}
                    onClick={() => removeCourse(course.id)}
                    aria-label={`Remove course ${course.courseCode || idx + 1}`}
                    className="p-2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.courseCode}</span>
                    <input
                      type="text"
                      required
                      value={course.courseCode}
                      onChange={(e) => updateCourse(course.id, { courseCode: e.target.value })}
                      placeholder="212201"
                      className="w-full px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.letterGrade}</span>
                    <select
                      value={course.letterGrade}
                      onChange={(e) => updateCourse(course.id, { letterGrade: e.target.value as LetterGrade })}
                      className="w-full px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100"
                    >
                      {LETTER_GRADE_ORDER.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <label className="block col-span-2 space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.courseNameOpt}</span>
                    <input
                      type="text"
                      value={course.courseName}
                      onChange={(e) => updateCourse(course.id, { courseName: e.target.value })}
                      placeholder="Subject title"
                      className="w-full px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t.credit}</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="16"
                      required
                      value={course.credit}
                      onChange={(e) => updateCourse(course.id, { credit: Math.max(0.5, Number(e.target.value) || 0) })}
                      className="w-full px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions inside Table Card */}
        <div className="p-4 sm:px-6 bg-slate-50/70 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={addCourse}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addCourse.replace('+ ', '')}</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 shadow-sm active:scale-[0.99] transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.confirmAnalyze}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
