import { DEFAULT_CLASS_RULES, DEFAULT_GRADING_SCALE, LETTER_GRADE_ORDER } from '../config/grading';
import {
  BilingualInsight,
  ClassRule,
  CourseItem,
  CoursePerformanceItem,
  GradeDistributionItem,
  GradeRule,
  LetterGrade,
  MultiYearPoint,
  NextClassDistance,
  ResultAnalysis,
  StudentExamInfo,
  TargetPlanResult,
  YearLevel,
  YearRecord,
} from '../types/result';

const VALID_GRADES = new Set<string>(LETTER_GRADE_ORDER);

/**
 * Normalizes OCR/manual grade strings into official NU letter grades.
 */
export function normalizeGrade(raw: string): LetterGrade {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (VALID_GRADES.has(cleaned)) {
    return cleaned as LetterGrade;
  }
  if (cleaned === 'AB' || cleaned === 'ABSENT' || cleaned === 'FAIL' || cleaned === 'I' || cleaned === 'INC') {
    return 'F';
  }
  if (cleaned.startsWith('A+')) return 'A+';
  if (cleaned.startsWith('A-')) return 'A-';
  if (cleaned.startsWith('A')) return 'A';
  if (cleaned.startsWith('B+')) return 'B+';
  if (cleaned.startsWith('B-')) return 'B-';
  if (cleaned.startsWith('B')) return 'B';
  if (cleaned.startsWith('C+')) return 'C+';
  if (cleaned.startsWith('C')) return 'C';
  if (cleaned.startsWith('D')) return 'D';
  return 'F';
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getGradePoint(grade: LetterGrade, scale: GradeRule[] = DEFAULT_GRADING_SCALE): number {
  const found = scale.find((rule) => rule.grade === grade);
  return found ? found.point : 0;
}

export function inferYearLevel(examName: string, explicitYear?: string): YearLevel {
  if (explicitYear) {
    const lower = explicitYear.toLowerCase();
    if (lower.includes('1st') || lower.includes('first')) return '1st Year';
    if (lower.includes('2nd') || lower.includes('second')) return '2nd Year';
    if (lower.includes('3rd') || lower.includes('third')) return '3rd Year';
    if (lower.includes('4th') || lower.includes('fourth') || lower.includes('final')) return '4th Year';
    if (lower.includes('master')) return 'Masters';
  }
  const lowerExam = (examName || '').toLowerCase();
  if (lowerExam.includes('1st') || lowerExam.includes('first')) return '1st Year';
  if (lowerExam.includes('2nd') || lowerExam.includes('second')) return '2nd Year';
  if (lowerExam.includes('3rd') || lowerExam.includes('third')) return '3rd Year';
  if (lowerExam.includes('4th') || lowerExam.includes('fourth') || lowerExam.includes('final')) return '4th Year';
  if (lowerExam.includes('master')) return 'Masters';
  return '1st Year';
}

export function isProvisionalYear(examInfo: Pick<StudentExamInfo, 'examName' | 'yearLevel'>): boolean {
  const level = examInfo.yearLevel || inferYearLevel(examInfo.examName);
  return level === '1st Year' || level === '2nd Year' || level === '3rd Year';
}

export function classifyGpa(
  gpa: number,
  hasFail: boolean,
  classRules: ClassRule[] = DEFAULT_CLASS_RULES
): ClassRule {
  const sorted = [...classRules].sort((a, b) => b.minGpa - a.minGpa);
  const failRule = sorted.find((r) => r.id === 'fail') ?? sorted[sorted.length - 1];

  if (hasFail) {
    return failRule;
  }

  for (const rule of sorted) {
    if (rule.id !== 'fail' && gpa >= rule.minGpa) {
      return rule;
    }
  }
  return failRule;
}

export function computeNextClassDistance(
  weightedGpa: number,
  currentClass: ClassRule,
  failCount: number,
  classRules: ClassRule[] = DEFAULT_CLASS_RULES
): NextClassDistance {
  const sortedAsc = [...classRules]
    .filter((r) => r.id !== 'fail')
    .sort((a, b) => a.minGpa - b.minGpa);

  const third = sortedAsc[0];
  const first = sortedAsc[sortedAsc.length - 1];

  if (failCount > 0) {
    const target = third ?? first;
    return {
      hasNextClass: true,
      targetClassLabelEn: target.labelEn,
      targetClassLabelBn: target.labelBn,
      targetMinGpa: target.minGpa,
      deltaNeeded: Math.max(0, round2(target.minGpa - weightedGpa)),
      blockedByFail: true,
      failCount,
      marginAboveCurrentClass: 0,
    };
  }

  const nextHigher = sortedAsc.find((r) => r.minGpa > currentClass.minGpa && weightedGpa < r.minGpa);
  if (nextHigher) {
    return {
      hasNextClass: true,
      targetClassLabelEn: nextHigher.labelEn,
      targetClassLabelBn: nextHigher.labelBn,
      targetMinGpa: nextHigher.minGpa,
      deltaNeeded: round2(nextHigher.minGpa - weightedGpa),
      blockedByFail: false,
      failCount: 0,
      marginAboveCurrentClass: round2(Math.max(0, weightedGpa - currentClass.minGpa)),
    };
  }

  return {
    hasNextClass: false,
    targetClassLabelEn: first.labelEn,
    targetClassLabelBn: first.labelBn,
    targetMinGpa: first.minGpa,
    deltaNeeded: 0,
    blockedByFail: false,
    failCount: 0,
    marginAboveCurrentClass: round2(Math.max(0, weightedGpa - currentClass.minGpa)),
  };
}

export function calculateAnalysis(
  courses: CourseItem[],
  examInfo: StudentExamInfo,
  scale: GradeRule[] = DEFAULT_GRADING_SCALE,
  classRules: ClassRule[] = DEFAULT_CLASS_RULES
): ResultAnalysis {
  const validCourses = courses.filter((c) => c.courseCode.trim() !== '' || c.courseName.trim() !== '');
  const list = validCourses.length > 0 ? validCourses : courses;

  let totalCredits = 0;
  let passedCredits = 0;
  let totalWeightedPoints = 0;
  let totalSimplePoints = 0;

  const basePerf = list.map((course) => {
    const credit = Math.max(0, Number(course.credit) || 0);
    const gradePoint = getGradePoint(course.letterGrade, scale);
    const weightedPoints = gradePoint * credit;
    const isFail = course.letterGrade === 'F' || gradePoint === 0;
    const isWeak = !isFail && (course.letterGrade === 'C+' || course.letterGrade === 'C' || course.letterGrade === 'D');

    totalCredits += credit;
    if (!isFail) {
      passedCredits += credit;
    }
    totalWeightedPoints += weightedPoints;
    totalSimplePoints += gradePoint;

    return {
      ...course,
      credit,
      gradePoint,
      weightedPoints,
      isFail,
      isWeak,
      isBest: false,
      isWeakest: false,
    };
  });

  const exactWeightedGpa = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;
  const weightedGpa = round2(exactWeightedGpa);
  const simpleGpa = list.length > 0 ? round2(totalSimplePoints / list.length) : 0;

  const failCourses = basePerf.filter((c) => c.isFail);
  const lowGradeCourses = basePerf.filter((c) => c.isWeak);
  const passedCourses = basePerf.length - failCourses.length;

  const maxPoint = basePerf.length > 0 ? Math.max(...basePerf.map((c) => c.gradePoint)) : 0;
  const minPoint = basePerf.length > 0 ? Math.min(...basePerf.map((c) => c.gradePoint)) : 0;

  const coursePerformance: CoursePerformanceItem[] = basePerf.map((c) => ({
    ...c,
    isBest: basePerf.length > 0 && c.gradePoint === maxPoint && maxPoint > 0,
    isWeakest: basePerf.length > 1 && c.gradePoint === minPoint && minPoint < maxPoint,
  }));

  const bestCourses = coursePerformance.filter((c) => c.isBest);
  const weakestCourses = coursePerformance.filter((c) => c.isWeakest);

  const classRule = classifyGpa(weightedGpa, failCourses.length > 0, classRules);
  const isProvisional = isProvisionalYear(examInfo);
  const nextClassDistance = computeNextClassDistance(weightedGpa, classRule, failCourses.length, classRules);

  const counts = new Map<LetterGrade, number>();
  for (const g of LETTER_GRADE_ORDER) counts.set(g, 0);
  for (const c of coursePerformance) {
    counts.set(c.letterGrade, (counts.get(c.letterGrade) ?? 0) + 1);
  }

  const gradeDistribution: GradeDistributionItem[] = LETTER_GRADE_ORDER.map((grade) => {
    const count = counts.get(grade) ?? 0;
    return {
      grade,
      count,
      percentage: coursePerformance.length > 0 ? round2((count / coursePerformance.length) * 100) : 0,
      point: getGradePoint(grade, scale),
    };
  });

  const insights = buildBilingualInsights({
    weightedGpa,
    simpleGpa,
    classRule,
    bestCourses,
    weakestCourses,
    failCourses,
    lowGradeCourses,
    totalCourses: coursePerformance.length,
    nextClassDistance,
  });

  return {
    weightedGpa,
    exactWeightedGpa,
    simpleGpa,
    totalCredits,
    passedCredits,
    totalCourses: coursePerformance.length,
    passedCourses,
    failCourses,
    lowGradeCourses,
    bestCourses,
    weakestCourses,
    classRule,
    isProvisional,
    nextClassDistance,
    gradeDistribution,
    coursePerformance,
    insights,
  };
}

function buildBilingualInsights(params: {
  weightedGpa: number;
  simpleGpa: number;
  classRule: ClassRule;
  bestCourses: CoursePerformanceItem[];
  weakestCourses: CoursePerformanceItem[];
  failCourses: CoursePerformanceItem[];
  lowGradeCourses: CoursePerformanceItem[];
  totalCourses: number;
  nextClassDistance: NextClassDistance;
}): BilingualInsight[] {
  const insights: BilingualInsight[] = [];
  const {
    weightedGpa,
    simpleGpa,
    bestCourses,
    weakestCourses,
    failCourses,
    lowGradeCourses,
    totalCourses,
    nextClassDistance,
  } = params;

  if (totalCourses === 0) return insights;

  // Strength: top performance
  if (bestCourses.length > 0) {
    const codes = bestCourses.map((c) => `${c.courseCode} (${c.letterGrade})`).join(', ');
    insights.push({
      type: 'strength',
      en: `Top performance in ${codes}, anchoring your overall GPA.`,
      bn: `${codes}-এ আপনার সর্বোচ্চ ফলাফল হয়েছে, যা মোট GPA বাড়াতে সাহায্য করেছে।`,
    });
  }

  // Strength: First class standing or high-grade count
  if (weightedGpa >= 3.0 && failCourses.length === 0) {
    insights.push({
      type: 'strength',
      en: `Strong GPA (${weightedGpa.toFixed(2)}) places you comfortably in First Class standing.`,
      bn: `দারুণ ফলাফল! ${weightedGpa.toFixed(2)} GPA নিয়ে আপনি ফার্স্ট ক্লাস অবস্থানে আছেন।`,
    });
  } else if (Math.abs(weightedGpa - simpleGpa) >= 0.03) {
    const higher = weightedGpa > simpleGpa;
    insights.push({
      type: higher ? 'strength' : 'weakness',
      en: higher
        ? `Credit-weighted GPA (${weightedGpa.toFixed(2)}) beats your simple average (${simpleGpa.toFixed(2)}) because higher-credit courses scored better.`
        : `Credit-weighted GPA (${weightedGpa.toFixed(2)}) is lower than simple average (${simpleGpa.toFixed(2)}) due to lower grades in higher-credit courses.`,
      bn: higher
        ? `বেশি ক্রেডিটের কোর্সে ভালো নম্বর পাওয়ায় ক্রেডিট-ওয়েটেড GPA (${weightedGpa.toFixed(2)}) সাধারণ গড় (${simpleGpa.toFixed(2)}) থেকে বেশি হয়েছে।`
        : `বেশি ক্রেডিটের কোর্সে তুলনামূলক কম গ্রেড আসায় ক্রেডিট-ওয়েটেড GPA (${weightedGpa.toFixed(2)}) সাধারণ গড় (${simpleGpa.toFixed(2)}) থেকে কিছুটা কম হয়েছে।`,
    });
  }

  // Weakness: F courses
  if (failCourses.length > 0) {
    const codes = failCourses.map((c) => c.courseCode).join(', ');
    insights.push({
      type: 'weakness',
      en: `${failCourses.length} course(s) (${codes}) received an F grade. Prioritize clearing improvement/retake exams to unlock class qualification.`,
      bn: `${codes} কোর্সে F এসেছে। শ্রেণিযোগ্যতা ফিরে পেতে পরবর্তী ইমপ্রুভমেন্ট/রিটেক পরীক্ষায় এই কোর্সগুলো পাশ করা সবচেয়ে জরুরি।`,
    });
  }

  // Weakness: C+/C/D courses
  if (lowGradeCourses.length > 0) {
    const codes = lowGradeCourses.map((c) => `${c.courseCode} (${c.letterGrade})`).join(', ');
    insights.push({
      type: 'weakness',
      en: `Low grades in ${codes} are pulling down your average. Consider NU improvement rules if eligible.`,
      bn: `${codes}-এ তুলনামূলক কম গ্রেড এসেছে। সুযোগ থাকলে এই কোর্সগুলোতে ইমপ্রুভমেন্ট দিয়ে GPA বেশ খানিকটা বাড়ানো সম্ভব।`,
    });
  } else if (weakestCourses.length > 0 && failCourses.length === 0) {
    const codes = weakestCourses.map((c) => `${c.courseCode} (${c.letterGrade})`).join(', ');
    insights.push({
      type: 'weakness',
      en: `Your lowest score was in ${codes}. Extra practice in similar topics next year can lift your CGPA further.`,
      bn: `তুলনামূলক কম নম্বর এসেছে ${codes}-এ। পরের বর্ষে এই ধরনের বিষয়ে একটু বেশি সময় দিলে CGPA আরও ভালো হবে।`,
    });
  }

  // Next class distance insight
  if (nextClassDistance.hasNextClass && !nextClassDistance.blockedByFail && nextClassDistance.deltaNeeded > 0) {
    insights.push({
      type: 'weakness',
      en: `You are only ${nextClassDistance.deltaNeeded.toFixed(2)} GPA away from ${nextClassDistance.targetClassLabelEn}.`,
      bn: `${nextClassDistance.targetClassLabelBn} পেতে আর মাত্র ${nextClassDistance.deltaNeeded.toFixed(2)} GPA প্রয়োজন।`,
    });
  }

  return insights;
}

export function calculateTargetPlan(params: {
  currentCredits: number;
  currentCgpa: number;
  targetCgpa: number;
  remainingYears: number;
  creditsPerYear: number;
  maxScale?: number;
}): TargetPlanResult {
  const {
    currentCredits,
    currentCgpa,
    targetCgpa,
    remainingYears,
    creditsPerYear,
    maxScale = 4.0,
  } = params;

  const safeCurrentCredits = Math.max(0, currentCredits);
  const safeRemainingCredits = Math.max(0, remainingYears * creditsPerYear);
  const projectedFinalCredits = safeCurrentCredits + safeRemainingCredits;
  const currentQualityPoints = safeCurrentCredits * currentCgpa;
  const targetTotalPoints = projectedFinalCredits * targetCgpa;

  if (safeRemainingCredits <= 0) {
    const achieved = currentCgpa >= targetCgpa;
    return {
      feasibleStatus: achieved ? 'achieved' : 'unrealistic',
      requiredGpa: round2(targetCgpa),
      remainingCredits: 0,
      projectedFinalCredits,
      currentQualityPoints: round2(currentQualityPoints),
      targetTotalPoints: round2(targetTotalPoints),
    };
  }

  const requiredPoints = targetTotalPoints - currentQualityPoints;
  const requiredGpaRaw = requiredPoints / safeRemainingCredits;
  const requiredGpa = round2(Math.max(0, requiredGpaRaw));

  let feasibleStatus: TargetPlanResult['feasibleStatus'] = 'achievable';
  if (requiredGpaRaw <= 0 || (currentCgpa >= targetCgpa && requiredGpaRaw <= currentCgpa)) {
    feasibleStatus = requiredGpaRaw <= 2.5 ? 'achieved' : 'achievable';
  }
  if (requiredGpaRaw > maxScale) {
    feasibleStatus = 'unrealistic';
  } else if (requiredGpaRaw > 3.6) {
    feasibleStatus = 'challenging';
  } else if (requiredGpaRaw <= 0) {
    feasibleStatus = 'achieved';
  } else {
    feasibleStatus = 'achievable';
  }

  return {
    feasibleStatus,
    requiredGpa,
    remainingCredits: safeRemainingCredits,
    projectedFinalCredits,
    currentQualityPoints: round2(currentQualityPoints),
    targetTotalPoints: round2(targetTotalPoints),
  };
}

export function calculateMultiYearCgpa(years: YearRecord[]): {
  points: MultiYearPoint[];
  overallCgpa: number;
  totalCredits: number;
} {
  let cumulativeCredits = 0;
  let cumulativeQualityPoints = 0;

  const points: MultiYearPoint[] = years.map((yr) => {
    const credits = Math.max(0, Number(yr.credits) || 0);
    const gpa = Math.min(4.0, Math.max(0, Number(yr.gpa) || 0));
    cumulativeCredits += credits;
    cumulativeQualityPoints += credits * gpa;
    const runningCgpa = cumulativeCredits > 0 ? round2(cumulativeQualityPoints / cumulativeCredits) : 0;

    return {
      id: yr.id,
      yearLabel: yr.yearLabel,
      examYear: yr.examYear,
      yearGpa: round2(gpa),
      credits,
      cumulativeCredits,
      runningCgpa,
      status: yr.status,
    };
  });

  const overallCgpa = cumulativeCredits > 0 ? round2(cumulativeQualityPoints / cumulativeCredits) : 0;
  return {
    points,
    overallCgpa,
    totalCredits: cumulativeCredits,
  };
}
