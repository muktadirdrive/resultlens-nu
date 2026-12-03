import { ClassRule, CourseItem, GradeRule, LetterGrade, StudentExamInfo, YearRecord } from '../types/result';

export const LETTER_GRADE_ORDER: LetterGrade[] = [
  'A+',
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'D',
  'F',
];

export const DEFAULT_GRADING_SCALE: GradeRule[] = [
  { grade: 'A+', point: 4.0, marksRange: '80–100' },
  { grade: 'A', point: 3.75, marksRange: '75–79' },
  { grade: 'A-', point: 3.5, marksRange: '70–74' },
  { grade: 'B+', point: 3.25, marksRange: '65–69' },
  { grade: 'B', point: 3.0, marksRange: '60–64' },
  { grade: 'B-', point: 2.75, marksRange: '55–59' },
  { grade: 'C+', point: 2.5, marksRange: '50–54' },
  { grade: 'C', point: 2.25, marksRange: '45–49' },
  { grade: 'D', point: 2.0, marksRange: '40–44' },
  { grade: 'F', point: 0.0, marksRange: 'Below 40' },
];

export const DEFAULT_CLASS_RULES: ClassRule[] = [
  {
    id: 'first',
    labelEn: 'First Class',
    labelBn: 'প্রথম শ্রেণি (First Class)',
    minGpa: 3.0,
    maxGpa: 4.0,
  },
  {
    id: 'second',
    labelEn: 'Second Class',
    labelBn: 'দ্বিতীয় শ্রেণি (Second Class)',
    minGpa: 2.25,
    maxGpa: 2.99,
  },
  {
    id: 'third',
    labelEn: 'Third Class',
    labelBn: 'তৃতীয় শ্রেণি (Third Class)',
    minGpa: 2.0,
    maxGpa: 2.24,
  },
  {
    id: 'fail',
    labelEn: 'Fail / Not Qualified',
    labelBn: 'অকৃতকার্য / অনুত্তীর্ণ',
    minGpa: 0.0,
    maxGpa: 1.99,
  },
];

export const SAMPLE_NU_EXAM_INFO: StudentExamInfo = {
  studentName: 'Nusrat Jahan Mim',
  roll: '2204891',
  registration: '21209451832',
  examYear: '2022',
  examName: 'Bachelor Degree (Honours) 1st Year',
  yearLevel: '1st Year',
  resultStatus: 'Promoted',
};

export const SAMPLE_NU_COURSES: CourseItem[] = [
  { id: 'c1', courseCode: '212001', courseName: 'History of the Emergence of Independent Bangladesh', letterGrade: 'A', credit: 4 },
  { id: 'c2', courseCode: '212201', courseName: 'Microeconomics', letterGrade: 'B+', credit: 4 },
  { id: 'c3', courseCode: '212203', courseName: 'Macroeconomics', letterGrade: 'A-', credit: 4 },
  { id: 'c4', courseCode: '212205', courseName: 'Basic Mathematics for Economics', letterGrade: 'B', credit: 4 },
  { id: 'c5', courseCode: '212207', courseName: 'Basic Statistics', letterGrade: 'C+', credit: 4 },
  { id: 'c6', courseCode: '212209', courseName: 'Bangladesh Economy', letterGrade: 'B+', credit: 4 },
];

export const SAMPLE_MULTI_YEAR_RECORDS: YearRecord[] = [
  { id: 'y1', yearLabel: '1st Year', examYear: '2022', gpa: 3.17, credits: 24, status: 'Promoted' },
];
