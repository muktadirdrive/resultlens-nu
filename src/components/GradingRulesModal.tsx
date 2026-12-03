import React from 'react';
import { ClassRule, GradeRule, Language } from '../types/result';
import { DEFAULT_CLASS_RULES, DEFAULT_GRADING_SCALE } from '../config/grading';
import { X, RotateCcw, AlertCircle } from 'lucide-react';

interface GradingRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  gradingScale: GradeRule[];
  classRules: ClassRule[];
  onChangeScale: (scale: GradeRule[]) => void;
  onChangeClassRules: (rules: ClassRule[]) => void;
}

export const GradingRulesModal: React.FC<GradingRulesModalProps> = ({
  isOpen,
  onClose,
  language,
  gradingScale,
  classRules,
  onChangeScale,
  onChangeClassRules,
}) => {
  if (!isOpen) return null;

  const isBn = language === 'bn';

  const handleScaleChange = (index: number, point: number) => {
    const next = [...gradingScale];
    next[index] = { ...next[index], point: Math.min(4.0, Math.max(0, point)) };
    onChangeScale(next);
  };

  const handleClassChange = (id: ClassRule['id'], field: 'minGpa' | 'maxGpa', value: number) => {
    onChangeClassRules(
      classRules.map((r) => (r.id === id ? { ...r, [field]: Math.min(4.0, Math.max(0, value)) } : r))
    );
  };

  const resetDefaults = () => {
    onChangeScale(DEFAULT_GRADING_SCALE);
    onChangeClassRules(DEFAULT_CLASS_RULES);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
        <div className="sticky top-0 z-10 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md flex items-center justify-between gap-4">
          <h2 id="rules-modal-title" className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isBn ? 'জাতীয় বিশ্ববিদ্যালয় (NU) গ্রেডিং ও শ্রেণি নিয়ম' : 'NU Grading Scale & Class Rules'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/40 p-3.5 flex items-start gap-2.5 text-xs text-indigo-900 dark:text-indigo-200">
            <AlertCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <span>
              {isBn
                ? 'সতর্কতা: যেকোনো পরিবর্তনের পর সর্বদা জাতীয় বিশ্ববিদ্যালয়ের অফিশিয়াল নিয়মাবলির সাথে মিলিয়ে যাচাই করুন।'
                : 'Note: Always verify with the official National University (NU) rules before making academic decisions.'}
            </span>
          </div>

          {/* Grading Scale Table */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {isBn ? '৪.০০ স্কেল গ্রেড পয়েন্ট কনফিগ' : '4.00 Grading Scale Configuration'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {gradingScale.map((rule, idx) => (
                <div
                  key={rule.grade}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{rule.grade}</span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">{rule.marksRange}</span>
                  </div>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    max="4"
                    aria-label={`Grade point for ${rule.grade}`}
                    value={rule.point}
                    onChange={(e) => handleScaleChange(idx, Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Class Rules */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {isBn ? 'শ্রেণি বিভাজন (Class Classification)' : 'Class Classification Thresholds'}
            </h3>
            <div className="space-y-2.5">
              {classRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/60 dark:bg-slate-950/40"
                >
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {isBn ? rule.labelBn : rule.labelEn}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <label className="flex items-center gap-1.5">
                      <span className="text-slate-500">Min</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={rule.minGpa}
                        onChange={(e) => handleClassChange(rule.id, 'minGpa', Number(e.target.value) || 0)}
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </label>
                    <span className="text-slate-400">–</span>
                    <label className="flex items-center gap-1.5">
                      <span className="text-slate-500">Max</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={rule.maxGpa}
                        onChange={(e) => handleClassChange(rule.id, 'maxGpa', Number(e.target.value) || 0)}
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isBn ? 'অফিশিয়াল ডিফল্ট ফিরিয়ে আনুন' : 'Reset NU Defaults'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 min-h-[40px] rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
          >
            {isBn ? 'সম্পন্ন' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
