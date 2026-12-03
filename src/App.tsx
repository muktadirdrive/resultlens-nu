import React, { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_CLASS_RULES,
  DEFAULT_GRADING_SCALE,
  SAMPLE_MULTI_YEAR_RECORDS,
  SAMPLE_NU_COURSES,
  SAMPLE_NU_EXAM_INFO,
} from './config/grading';
import { TRANSLATIONS } from './i18n/translations';
import {
  ClassRule,
  CourseItem,
  GradeRule,
  Language,
  StudentExamInfo,
  ThemeMode,
  YearRecord,
} from './types/result';
import { calculateAnalysis, inferYearLevel, normalizeGrade } from './utils/gpa';
import { TopBar, AppScreen } from './components/TopBar';
import { UploadScreen } from './components/UploadScreen';
import { EditableResultTable } from './components/EditableResultTable';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { TargetPlanner } from './components/TargetPlanner';
import { MultiYearTracker } from './components/MultiYearTracker';
import { GradingRulesModal } from './components/GradingRulesModal';
import { prepareFilePayloadForUpload } from './utils/imageCompress';

const STORAGE_KEYS = {
  examInfo: 'resultlens_exam_info',
  courses: 'resultlens_courses',
  years: 'resultlens_years',
  scale: 'resultlens_scale',
  classRules: 'resultlens_class_rules',
  language: 'resultlens_lang',
  theme: 'resultlens_theme',
  confirmed: 'resultlens_confirmed',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'bn';
    const saved = window.localStorage.getItem(STORAGE_KEYS.language);
    return saved === 'en' ? 'en' : 'bn';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [gradingScale, setGradingScale] = useState<GradeRule[]>(() =>
    readJsonStorage(STORAGE_KEYS.scale, DEFAULT_GRADING_SCALE)
  );
  const [classRules, setClassRules] = useState<ClassRule[]>(() =>
    readJsonStorage(STORAGE_KEYS.classRules, DEFAULT_CLASS_RULES)
  );

  const [examInfo, setExamInfo] = useState<StudentExamInfo | null>(() =>
    readJsonStorage<StudentExamInfo | null>(STORAGE_KEYS.examInfo, null)
  );
  const [courses, setCourses] = useState<CourseItem[]>(() =>
    readJsonStorage<CourseItem[]>(STORAGE_KEYS.courses, [])
  );
  const [years, setYears] = useState<YearRecord[]>(() =>
    readJsonStorage<YearRecord[]>(STORAGE_KEYS.years, SAMPLE_MULTI_YEAR_RECORDS)
  );
  const [hasConfirmed, setHasConfirmed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_KEYS.confirmed) === 'true';
  });

  const [activeScreen, setActiveScreen] = useState<AppScreen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'dashboard';
      }
      const savedConfirmed = window.localStorage.getItem(STORAGE_KEYS.confirmed) === 'true';
      const savedCourses = readJsonStorage<CourseItem[]>(STORAGE_KEYS.courses, []);
      if (savedConfirmed && savedCourses.length > 0) {
        return 'dashboard';
      }
    }
    return 'upload';
  });

  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);

  // ?autostart=1 deterministic shortcut
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && courses.length === 0) {
      setExamInfo(SAMPLE_NU_EXAM_INFO);
      setCourses(SAMPLE_NU_COURSES);
      setHasConfirmed(true);
      setActiveScreen('dashboard');
    }
  }, [courses.length]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  // Sync language & configs to localStorage
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.language, language);
  }, [language]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.scale, JSON.stringify(gradingScale));
  }, [gradingScale]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.classRules, JSON.stringify(classRules));
  }, [classRules]);

  useEffect(() => {
    if (examInfo) {
      window.localStorage.setItem(STORAGE_KEYS.examInfo, JSON.stringify(examInfo));
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.examInfo);
    }
  }, [examInfo]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.years, JSON.stringify(years));
  }, [years]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.confirmed, hasConfirmed ? 'true' : 'false');
  }, [hasConfirmed]);

  const analysis = useMemo(() => {
    if (!examInfo || courses.length === 0) return null;
    return calculateAnalysis(courses, examInfo, gradingScale, classRules);
  }, [courses, examInfo, gradingScale, classRules]);

  const t = TRANSLATIONS[language];

  const handleExtractFile = async (file: File) => {
    setIsExtracting(true);
    setExtractError(null);

    try {
      const { base64Data, mimeType } = await prepareFilePayloadForUpload(file);

      const response = await fetch('/api/extract-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data,
          mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to read the result sheet.');
      }

      const extractedExam: StudentExamInfo = {
        studentName: data.studentName || '',
        roll: data.roll || '',
        registration: data.registration || '',
        examYear: data.examYear || '',
        examName: data.examName || 'Bachelor Degree (Honours) 1st Year',
        yearLevel: inferYearLevel(data.examName || '', data.yearLevel),
        resultStatus: data.resultStatus || 'Promoted',
      };

      const extractedCourses: CourseItem[] = (data.courses || []).map(
        (c: { courseCode?: string; courseName?: string; letterGrade?: string }, idx: number) => ({
          id: `ext-${Date.now()}-${idx}`,
          courseCode: (c.courseCode || '').trim(),
          courseName: (c.courseName || '').trim(),
          letterGrade: normalizeGrade(c.letterGrade || 'B'),
          credit: 4,
        })
      );

      if (extractedCourses.length === 0) {
        throw new Error(
          language === 'bn'
            ? 'ছবিতে কোনো কোর্স গ্রেড পাওয়া যায়নি। দয়া করে পরিষ্কার ছবি দিন অথবা নিজে লিখে যোগ করুন।'
            : 'No courses were detected in this image. Please try a clearer image or enter manually.'
        );
      }

      setExamInfo(extractedExam);
      setCourses(extractedCourses);
      setHasConfirmed(false);
      setActiveScreen('edit');
    } catch (err) {
      setExtractError(
        err instanceof Error
          ? err.message
          : language === 'bn'
          ? 'রেজাল্ট পড়তে সমস্যা হয়েছে। নিজে লিখে তথ্য দিতে পারেন।'
          : 'Failed to analyze file. Please try entering manually.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleLoadSample = () => {
    setExtractError(null);
    setExamInfo(SAMPLE_NU_EXAM_INFO);
    setCourses(SAMPLE_NU_COURSES);
    setHasConfirmed(false);
    setActiveScreen('edit');
  };

  const handleEnterManual = () => {
    setExtractError(null);
    setExamInfo({
      studentName: '',
      roll: '',
      registration: '',
      examYear: '2023',
      examName: 'Bachelor Degree (Honours) 1st Year',
      yearLevel: '1st Year',
      resultStatus: 'Promoted',
    });
    setCourses([
      { id: 'm1', courseCode: '212001', courseName: '', letterGrade: 'A-', credit: 4 },
      { id: 'm2', courseCode: '212201', courseName: '', letterGrade: 'B+', credit: 4 },
      { id: 'm3', courseCode: '212203', courseName: '', letterGrade: 'B', credit: 4 },
      { id: 'm4', courseCode: '212205', courseName: '', letterGrade: 'B-', credit: 4 },
    ]);
    setHasConfirmed(false);
    setActiveScreen('edit');
  };

  const handleConfirmResult = () => {
    setHasConfirmed(true);
    setCelebrationTrigger((c) => c + 1);
    setActiveScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const executeClearData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    setExamInfo(null);
    setCourses([]);
    setYears(SAMPLE_MULTI_YEAR_RECORDS);
    setGradingScale(DEFAULT_GRADING_SCALE);
    setClassRules(DEFAULT_CLASS_RULES);
    setHasConfirmed(false);
    setExtractError(null);
    setClearConfirmOpen(false);
    setActiveScreen('upload');
  };

  const hasResult = Boolean(examInfo && courses.length > 0);
  const hasSavedData = hasResult || years.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative overflow-x-hidden">
      {/* Subtle Ambient Indigo -> Teal Gradient Wash */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-gradient-to-br from-indigo-500/10 via-teal-400/10 to-transparent dark:from-indigo-600/15 dark:via-teal-500/10 -z-0"
        aria-hidden="true"
      />

      <TopBar
        activeScreen={activeScreen}
        onNavigate={(screen) => {
          setActiveScreen(screen);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNewResult={() => {
          setExtractError(null);
          setActiveScreen('upload');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
        onToggleLanguage={() => setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'))}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenRules={() => setRulesModalOpen(true)}
        onClearData={() => setClearConfirmOpen(true)}
        hasSavedData={hasSavedData}
        hasResult={hasResult}
      />

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12">
        {activeScreen === 'upload' && (
          <UploadScreen
            language={language}
            isExtracting={isExtracting}
            errorMessage={extractError}
            onDismissError={() => setExtractError(null)}
            onExtractFile={handleExtractFile}
            onLoadSample={handleLoadSample}
            onEnterManual={handleEnterManual}
          />
        )}

        {activeScreen === 'edit' && examInfo && (
          <EditableResultTable
            language={language}
            examInfo={examInfo}
            courses={courses}
            gradingScale={gradingScale}
            onChangeExamInfo={setExamInfo}
            onChangeCourses={setCourses}
            onOpenRules={() => setRulesModalOpen(true)}
            onConfirm={handleConfirmResult}
          />
        )}

        {activeScreen === 'dashboard' && (
          <>
            {examInfo && analysis && hasConfirmed ? (
              <AnalysisDashboard
                language={language}
                examInfo={examInfo}
                analysis={analysis}
                celebrationTrigger={celebrationTrigger}
                onEditResult={() => setActiveScreen('edit')}
                onOpenWhatIf={() => setActiveScreen('tools')}
              />
            ) : (
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-10 text-center space-y-4">
                <p className="text-base font-medium text-slate-700 dark:text-slate-200">
                  {t.noDataDashboard}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveScreen(hasResult ? 'edit' : 'upload')}
                  className="px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                >
                  {hasResult ? t.confirmAnalyze : t.goUpload}
                </button>
              </div>
            )}
          </>
        )}

        {activeScreen === 'tools' && (
          <div className="space-y-8">
            {examInfo && courses.length > 0 && (
              <WhatIfSimulator
                language={language}
                examInfo={examInfo}
                originalCourses={courses}
                gradingScale={gradingScale}
                classRules={classRules}
                onApplyCourses={(updated) => {
                  setCourses(updated);
                  setHasConfirmed(true);
                }}
              />
            )}

            <TargetPlanner
              language={language}
              defaultCurrentCredits={analysis?.totalCredits ?? 24}
              defaultCurrentCgpa={analysis?.weightedGpa ?? 3.0}
            />

            <MultiYearTracker
              language={language}
              years={years}
              onChangeYears={setYears}
              currentExamInfo={examInfo}
              currentAnalysis={analysis}
            />
          </div>
        )}
      </main>

      {/* Clean Disclaimer Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/60 py-5 px-4 mb-16 md:mb-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <span>{t.disclaimer}</span>
          <span>ResultLens · Bangladesh National University (NU)</span>
        </div>
      </footer>

      {/* Editable Grading Rules Modal */}
      <GradingRulesModal
        isOpen={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        language={language}
        gradingScale={gradingScale}
        classRules={classRules}
        onChangeScale={setGradingScale}
        onChangeClassRules={setClassRules}
      />

      {/* Clear Data Confirmation Dialog */}
      {clearConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.clearData}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.clearConfirm}</p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setClearConfirmOpen(false)}
                className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={executeClearData}
                className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
              >
                {t.clearData}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
