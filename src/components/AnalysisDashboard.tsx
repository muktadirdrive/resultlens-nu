import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  CartesianGrid,
} from 'recharts';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  TrendingUp,
  Edit3,
  ArrowRight,
} from 'lucide-react';
import { Language, ResultAnalysis, StudentExamInfo, StudyAdvisorResponse } from '../types/result';
import { TRANSLATIONS } from '../i18n/translations';
import { GpaRing } from './GpaRing';
import { ShareableSummaryCard } from './ShareableSummaryCard';
import { downloadSummaryPdf, downloadSummaryPng } from '../utils/exportResult';

interface AnalysisDashboardProps {
  language: Language;
  examInfo: StudentExamInfo;
  analysis: ResultAnalysis;
  celebrationTrigger: number;
  onEditResult: () => void;
  onOpenWhatIf: () => void;
}

const DIST_COLORS = ['#4338CA', '#4F46E5', '#0284C7', '#0D9488', '#14B8A6', '#0EA5E9', '#D97706', '#EA580C', '#F97316', '#E11D48'];

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  language,
  examInfo,
  analysis,
  celebrationTrigger,
  onEditResult,
  onOpenWhatIf,
}) => {
  const t = TRANSLATIONS[language];
  const isBn = language === 'bn';
  const shareCardRef = useRef<HTMLDivElement | null>(null);

  const [chartType, setChartType] = useState<'bar' | 'donut'>('bar');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const [advisorData, setAdvisorData] = useState<StudyAdvisorResponse | null>(null);
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);

  // Trigger confetti when GPA >= 3.00 or Promoted
  useEffect(() => {
    if (celebrationTrigger <= 0) return;
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isPromoted = examInfo.resultStatus.toLowerCase().includes('promoted') && !examInfo.resultStatus.toLowerCase().includes('not');
    if (analysis.weightedGpa >= 3.0 || isPromoted) {
      try {
        confetti({
          particleCount: 70,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#4338CA', '#0D9488', '#F59E0B', '#10B981'],
        });
      } catch {
        // Ignore confetti errors in headless environments
      }
    }
  }, [celebrationTrigger, analysis.weightedGpa, examInfo.resultStatus]);

  const handlePngExport = async () => {
    if (!shareCardRef.current) return;
    setIsExporting(true);
    setExportMessage(null);
    try {
      await downloadSummaryPng(shareCardRef.current, examInfo);
      setExportMessage(isBn ? 'PNG কার্ড ডাউনলোড হয়েছে' : 'PNG card downloaded');
    } catch {
      setExportMessage(isBn ? 'PNG তৈরি করতে সমস্যা হয়েছে' : 'Could not export PNG');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePdfExport = () => {
    setExportMessage(null);
    try {
      downloadSummaryPdf(examInfo, analysis);
      setExportMessage(isBn ? 'PDF রিপোর্ট ডাউনলোড হয়েছে' : 'PDF report downloaded');
    } catch {
      setExportMessage(isBn ? 'PDF তৈরি করতে সমস্যা হয়েছে' : 'Could not export PDF');
    }
  };

  const fetchStudyAdvice = async () => {
    setAdvisorLoading(true);
    setAdvisorError(null);
    try {
      const res = await fetch('/api/study-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examName: examInfo.examName,
          gpa: analysis.weightedGpa,
          classLabel: analysis.classRule.labelEn,
          resultStatus: examInfo.resultStatus,
          courses: analysis.coursePerformance.map((c) => ({
            courseCode: c.courseCode,
            courseName: c.courseName,
            letterGrade: c.letterGrade,
            credit: c.credit,
          })),
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Advisor request failed');
      }
      setAdvisorData(data);
    } catch (err) {
      setAdvisorError(
        err instanceof Error
          ? err.message
          : isBn
          ? 'পরামর্শ লোড করা যায়নি।'
          : 'Unable to load study tips right now.'
      );
    } finally {
      setAdvisorLoading(false);
    }
  };

  const nonZeroDist = analysis.gradeDistribution.filter((d) => d.count > 0);
  const strengthInsights = analysis.insights.filter((i) => i.type === 'strength');
  const weaknessInsights = analysis.insights.filter((i) => i.type === 'weakness');

  const courseChartData = analysis.coursePerformance.map((c) => ({
    code: c.courseCode || 'Course',
    name: c.courseName || c.courseCode,
    grade: c.letterGrade,
    point: c.gradePoint,
    isBest: c.isBest,
    isWeakest: c.isWeakest,
    isFail: c.isFail,
  }));

  return (
    <div className="space-y-6 pb-8">
      {/* Offscreen hex-only summary card for PNG capture */}
      <ShareableSummaryCard cardRef={shareCardRef} examInfo={examInfo} analysis={analysis} language={language} />

      {/* Top Student Context & Action Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {examInfo.studentName || (isBn ? 'শিক্ষার্থীর ফলাফল বিশ্লেষণ' : 'Result Analysis')}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span>{examInfo.examName}</span>
            {examInfo.examYear && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{examInfo.examYear}</span>
              </>
            )}
            {examInfo.roll && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Roll {examInfo.roll}</span>
              </>
            )}
            {examInfo.registration && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Reg {examInfo.registration}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onEditResult}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isBn ? 'তথ্য সম্পাদনা' : 'Edit Grades / Credits'}</span>
          </button>

          <button
            type="button"
            onClick={handlePngExport}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <ImageIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{isExporting ? t.exporting : t.exportPng}</span>
          </button>

          <button
            type="button"
            onClick={handlePdfExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportPdf}</span>
          </button>
        </div>
      </div>

      {exportMessage && (
        <p className="text-xs font-medium text-teal-700 dark:text-teal-300">{exportMessage}</p>
      )}

      {/* Hero Bento Overview */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        {/* Left: Big Animated GPA Ring + Standing */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-50/80 via-white to-teal-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/30 p-6 flex flex-col items-center text-center justify-center space-y-4">
          <GpaRing gpa={analysis.weightedGpa} label={t.gpaLabel} classId={analysis.classRule.id} />

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Award
                className={`w-5 h-5 ${
                  analysis.classRule.id === 'fail'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-teal-600 dark:text-teal-400'
                }`}
              />
              <span>{isBn ? analysis.classRule.labelBn : analysis.classRule.labelEn}</span>
            </div>

            <p className="text-xs font-medium text-indigo-700 dark:text-teal-300">
              {analysis.isProvisional ? t.provisionalBadge : t.finalBadge}
            </p>

            {examInfo.resultStatus && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.officialStatus}: <strong className="text-slate-900 dark:text-slate-100">{examInfo.resultStatus}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Right: Metrics & Next-Class Distance */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Credit-weighted vs Simple Average */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t.weightedVsSimple}</span>
              <FileSpreadsheet className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.weightedLabel}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-indigo-700 dark:text-teal-300 mt-0.5">
                  {analysis.weightedGpa.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.simpleLabel}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-slate-700 dark:text-slate-200 mt-0.5">
                  {analysis.simpleGpa.toFixed(2)}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isBn
                ? 'NU-তে প্রতিটি কোর্সের ক্রেডিট দিয়ে গুণ করে প্রকৃত GPA নির্ধারিত হয়।'
                : 'NU calculates GPA by weighting each grade point by course credits.'}
            </p>
          </div>

          {/* Credits & Passed Courses */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{t.totalCredits} · {t.passedCourses}</span>
              <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalCredits}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {analysis.totalCredits}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.passedCourses}</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {analysis.passedCourses} / {analysis.totalCourses}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {isBn
                ? `অর্জিত/উত্তীর্ণ ক্রেডিট: ${analysis.passedCredits}`
                : `Earned credits: ${analysis.passedCredits}`}
            </p>
          </div>

          {/* Distance to Next Class */}
          <div className="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-teal-300">
                <TrendingUp className="w-4 h-4" />
                <span>{t.nextClassTitle}</span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                {analysis.nextClassDistance.blockedByFail
                  ? t.blockedByFailMsg
                  : analysis.nextClassDistance.hasNextClass
                  ? t.distanceMsg(
                      analysis.nextClassDistance.deltaNeeded.toFixed(2),
                      isBn
                        ? analysis.nextClassDistance.targetClassLabelBn
                        : analysis.nextClassDistance.targetClassLabelEn
                    )
                  : t.firstClassAchieved}
              </p>
              {!analysis.nextClassDistance.hasNextClass && !analysis.nextClassDistance.blockedByFail && (
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {isBn
                    ? `ফার্স্ট ক্লাস সীমার (+3.00) চেয়ে +${analysis.nextClassDistance.marginAboveCurrentClass.toFixed(2)} এগিয়ে আছেন।`
                    : `You have a +${analysis.nextClassDistance.marginAboveCurrentClass.toFixed(2)} margin above the 3.00 First Class threshold.`}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenWhatIf}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/50 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{isBn ? 'What-If দিয়ে দেখুন' : 'Simulate Boost'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.section>

      {/* Warning Cards for F or C+/C/D Courses */}
      {(analysis.failCourses.length > 0 || analysis.lowGradeCourses.length > 0) && (
        <section
          className={`grid grid-cols-1 gap-4 ${
            analysis.failCourses.length > 0 && analysis.lowGradeCourses.length > 0 ? 'md:grid-cols-2' : ''
          }`}
        >
          {analysis.failCourses.length > 0 && (
            <div className="rounded-2xl border border-rose-300 dark:border-rose-900 bg-rose-50/90 dark:bg-rose-950/40 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{isBn ? 'F গ্রেড সতর্কতা (Retake প্রয়োজন)' : 'F Grade Alert (Retake Required)'}</span>
              </div>
              <p className="text-xs text-rose-800/90 dark:text-rose-200/90 leading-relaxed">
                {t.failWarningDesc}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs font-mono font-semibold text-rose-900 dark:text-rose-100">
                {analysis.failCourses.map((c) => (
                  <span key={c.id}>
                    {c.courseCode} ({c.letterGrade} · {c.credit}cr)
                  </span>
                ))}
              </div>
            </div>
          )}

          {analysis.lowGradeCourses.length > 0 && (
            <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/40 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{t.warningTitle}</span>
              </div>
              <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                {t.lowGradeWarningDesc}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs font-mono font-semibold text-amber-950 dark:text-amber-100">
                {analysis.lowGradeCourses.map((c) => (
                  <span key={c.id}>
                    {c.courseCode} ({c.letterGrade} · {c.credit}cr)
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Course-wise Performance Bar Chart */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.coursePerfTitle}
            </h2>
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              {analysis.bestCourses[0] && (
                <span>
                  <strong className="text-teal-700 dark:text-teal-300">{t.bestCourseLabel}:</strong>{' '}
                  <span className="font-mono">{analysis.bestCourses[0].courseCode}</span>
                </span>
              )}
              {analysis.weakestCourses[0] && (
                <span>
                  <strong className="text-amber-700 dark:text-amber-300">{t.weakestCourseLabel}:</strong>{' '}
                  <span className="font-mono">{analysis.weakestCourses[0].courseCode}</span>
                </span>
              )}
            </div>
          </div>

          <div className="h-64 w-full" data-testid="course-performance-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.2} />
                <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  formatter={(value, _name, item) => [
                    `${Number(value ?? 0).toFixed(2)} (${item?.payload?.grade ?? ''})`,
                    String(item?.payload?.name ?? ''),
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="point" radius={[8, 8, 0, 0]} maxBarSize={44}>
                  {courseChartData.map((entry, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={
                        entry.isFail
                          ? '#E11D48'
                          : entry.isBest
                          ? '#0D9488'
                          : entry.isWeakest
                          ? '#D97706'
                          : '#4F46E5'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution Chart */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.gradeDistTitle}
            </h2>
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  chartType === 'bar'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Bar
              </button>
              <button
                type="button"
                onClick={() => setChartType('donut')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  chartType === 'donut'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Donut
              </button>
            </div>
          </div>

          <div className="h-64 w-full" data-testid="grade-distribution-chart">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={nonZeroDist} margin={{ top: 10, right: 10, left: -24, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.2} />
                  <XAxis dataKey="grade" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    formatter={(val) => [`${val ?? 0} course(s)`, 'Count']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={38}>
                    {nonZeroDist.map((_, idx) => (
                      <Cell key={idx} fill={DIST_COLORS[idx % DIST_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <PieChart>
                  <Pie
                    data={nonZeroDist}
                    dataKey="count"
                    nameKey="grade"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={3}
                    label={({ name, value }) => `${name ?? ''} (${value ?? 0})`}
                  >
                    {nonZeroDist.map((_, idx) => (
                      <Cell key={idx} fill={DIST_COLORS[idx % DIST_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val ?? 0} course(s)`, `Grade ${name ?? ''}`]}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bilingual Strengths & Weaknesses Summary */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {t.insightsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.strengthsLabel}</span>
            </h3>
            {strengthInsights.length > 0 ? (
              <ul className="space-y-3">
                {strengthInsights.map((item, idx) => (
                  <li key={idx} className="text-sm space-y-0.5 text-slate-700 dark:text-slate-200">
                    <p className="font-medium">{item.bn}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.en}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn ? 'আরও ভালো ফলাফলের জন্য আপনার শক্তিশালী কোর্সগুলোর ধারাবাহিকতা বজায় রাখুন।' : 'Keep building consistency across your core courses.'}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>{t.weaknessesLabel}</span>
            </h3>
            {weaknessInsights.length > 0 ? (
              <ul className="space-y-3">
                {weaknessInsights.map((item, idx) => (
                  <li key={idx} className="text-sm space-y-0.5 text-slate-700 dark:text-slate-200">
                    <p className="font-medium">{item.bn}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.en}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn ? 'এই রেজাল্টে বড় কোনো দুর্বল কোর্স ধরা পড়েনি। অভিনন্দন!' : 'No major weak courses detected in this result sheet.'}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Optional AI Study Advisor Card */}
      <section className="rounded-3xl border border-indigo-200/80 dark:border-indigo-900/70 bg-gradient-to-br from-indigo-50/60 via-white to-teal-50/50 dark:from-indigo-950/30 dark:via-slate-900 dark:to-teal-950/20 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-teal-400" />
              <span>{t.advisorTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{t.advisorDesc}</p>
          </div>

          <button
            type="button"
            onClick={fetchStudyAdvice}
            disabled={advisorLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white whitespace-nowrap shrink-0 transition-all disabled:opacity-60"
          >
            {advisorLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.advisorLoading}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t.advisorBtn}</span>
              </>
            )}
          </button>
        </div>

        {advisorError && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{advisorError}</p>
        )}

        {advisorData && (
          <div className="space-y-4 pt-2 border-t border-indigo-200/60 dark:border-indigo-900/50">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{advisorData.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {advisorData.tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-indigo-700 dark:text-teal-300">{tip.title}</h3>
                    {tip.focusCourse && (
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {tip.focusCourse}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tip.advice}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
