export type Language = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export type LetterGrade = 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'D' | 'F';

export interface GradeRule {
  grade: LetterGrade;
  point: number;
  marksRange: string;
}

export interface ClassRule {
  id: 'first' | 'second' | 'third' | 'fail';
  labelEn: string;
  labelBn: string;
  minGpa: number;
  maxGpa: number;
}

export type YearLevel = '1st Year' | '2nd Year' | '3rd Year' | '4th Year' | 'Masters' | 'Other';

export interface StudentExamInfo {
  studentName: string;
  roll: string;
  registration: string;
  examYear: string;
  examName: string;
  yearLevel: YearLevel;
  resultStatus: string;
}

export interface CourseItem {
  id: string;
  courseCode: string;
  courseName: string;
  letterGrade: LetterGrade;
  credit: number;
}

export interface GradeDistributionItem {
  grade: LetterGrade;
  count: number;
  percentage: number;
  point: number;
}

export interface CoursePerformanceItem extends CourseItem {
  gradePoint: number;
  weightedPoints: number;
  isWeak: boolean;
  isFail: boolean;
  isBest: boolean;
  isWeakest: boolean;
}

export interface BilingualInsight {
  type: 'strength' | 'weakness';
  en: string;
  bn: string;
}

export interface NextClassDistance {
  hasNextClass: boolean;
  targetClassLabelEn: string;
  targetClassLabelBn: string;
  targetMinGpa: number;
  deltaNeeded: number;
  blockedByFail: boolean;
  failCount: number;
  marginAboveCurrentClass: number;
}

export interface ResultAnalysis {
  weightedGpa: number;
  exactWeightedGpa: number;
  simpleGpa: number;
  totalCredits: number;
  passedCredits: number;
  totalCourses: number;
  passedCourses: number;
  failCourses: CoursePerformanceItem[];
  lowGradeCourses: CoursePerformanceItem[];
  bestCourses: CoursePerformanceItem[];
  weakestCourses: CoursePerformanceItem[];
  classRule: ClassRule;
  isProvisional: boolean;
  nextClassDistance: NextClassDistance;
  gradeDistribution: GradeDistributionItem[];
  coursePerformance: CoursePerformanceItem[];
  insights: BilingualInsight[];
}

export interface YearRecord {
  id: string;
  yearLabel: string;
  examYear: string;
  gpa: number;
  credits: number;
  status: string;
}

export interface MultiYearPoint {
  id: string;
  yearLabel: string;
  examYear: string;
  yearGpa: number;
  credits: number;
  cumulativeCredits: number;
  runningCgpa: number;
  status: string;
}

export interface TargetPlanResult {
  feasibleStatus: 'achieved' | 'achievable' | 'challenging' | 'unrealistic';
  requiredGpa: number;
  remainingCredits: number;
  projectedFinalCredits: number;
  currentQualityPoints: number;
  targetTotalPoints: number;
}

export interface StudyTip {
  title: string;
  advice: string;
  focusCourse?: string;
}

export interface StudyAdvisorResponse {
  summary: string;
  tips: StudyTip[];
}
