import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAnalysis,
  calculateMultiYearCgpa,
  calculateTargetPlan,
  isProvisionalYear,
  normalizeGrade,
} from './gpa';
import { DEFAULT_CLASS_RULES, DEFAULT_GRADING_SCALE, SAMPLE_NU_COURSES, SAMPLE_NU_EXAM_INFO } from '../config/grading';
import { CourseItem, StudentExamInfo } from '../types/result';

test('normalizeGrade maps NU grades and absent/fail variants accurately', () => {
  assert.equal(normalizeGrade('a+'), 'A+');
  assert.equal(normalizeGrade(' B- '), 'B-');
  assert.equal(normalizeGrade('AB'), 'F');
  assert.equal(normalizeGrade('Absent'), 'F');
  assert.equal(normalizeGrade('C+'), 'C+');
});

test('calculateAnalysis computes credit-weighted and simple-average GPA with rounding', () => {
  const analysis = calculateAnalysis(SAMPLE_NU_COURSES, SAMPLE_NU_EXAM_INFO, DEFAULT_GRADING_SCALE, DEFAULT_CLASS_RULES);
  // Sample points: B(3.00) + C+(2.50) + B-(2.75) + B(3.00) + B-(2.75) + B-(2.75) + B(3.00) + A+(4.00) = 23.75 / 8 = 2.96875 -> 2.97
  assert.equal(analysis.weightedGpa, 2.97);
  assert.equal(analysis.simpleGpa, 2.97);
  assert.equal(analysis.totalCredits, 32);
  assert.equal(analysis.classRule.id, 'second');
  assert.equal(analysis.isProvisional, true);
  assert.equal(analysis.nextClassDistance.deltaNeeded, 0.03);
  assert.equal(analysis.bestCourses[0].courseCode, '8216652');
  assert.equal(analysis.weakestCourses[0].courseCode, '8212151');
  assert.equal(analysis.lowGradeCourses.length, 1);
});

test('credit weighting diverges from simple average when credits differ', () => {
  const courses: CourseItem[] = [
    { id: '1', courseCode: '101', courseName: 'Major', letterGrade: 'A+', credit: 4 },
    { id: '2', courseCode: '102', courseName: 'Lab', letterGrade: 'C', credit: 2 },
  ];
  const exam: StudentExamInfo = { ...SAMPLE_NU_EXAM_INFO, yearLevel: '4th Year', examName: 'Honours 4th Year' };
  const analysis = calculateAnalysis(courses, exam);
  // Weighted: (4*4 + 2.25*2) / 6 = 20.5 / 6 = 3.42
  // Simple: (4 + 2.25) / 2 = 3.125 -> 3.13
  assert.equal(analysis.weightedGpa, 3.42);
  assert.equal(analysis.simpleGpa, 3.13);
  assert.equal(analysis.isProvisional, false);
});

test('any F course marks class as Fail / Not Qualified and blocks next class', () => {
  const courses: CourseItem[] = [
    { id: '1', courseCode: '101', courseName: 'Course A', letterGrade: 'A+', credit: 4 },
    { id: '2', courseCode: '102', courseName: 'Course B', letterGrade: 'F', credit: 4 },
  ];
  const analysis = calculateAnalysis(courses, SAMPLE_NU_EXAM_INFO);
  assert.equal(analysis.weightedGpa, 2.0);
  assert.equal(analysis.classRule.id, 'fail');
  assert.equal(analysis.failCourses.length, 1);
  assert.equal(analysis.nextClassDistance.blockedByFail, true);
});

test('distance to next class calculates exact delta (e.g. 2.97 -> 0.03 to First Class)', () => {
  const courses: CourseItem[] = [
    { id: '1', courseCode: '101', courseName: 'C1', letterGrade: 'B', credit: 4 },
    { id: '2', courseCode: '102', courseName: 'C2', letterGrade: 'B', credit: 4 },
    { id: '3', courseCode: '103', courseName: 'C3', letterGrade: 'B', credit: 4 },
    { id: '4', courseCode: '104', courseName: 'C4', letterGrade: 'B', credit: 4 },
    { id: '5', courseCode: '105', courseName: 'C5', letterGrade: 'B', credit: 4 },
    { id: '6', courseCode: '106', courseName: 'C6', letterGrade: 'B', credit: 4 },
    { id: '7', courseCode: '107', courseName: 'C7', letterGrade: 'B-', credit: 4 },
  ];
  // (6*3.0 + 2.75)/7 = 20.75/7 = 2.964 -> 2.96
  const analysis = calculateAnalysis(courses, SAMPLE_NU_EXAM_INFO);
  assert.equal(analysis.weightedGpa, 2.96);
  assert.equal(analysis.classRule.id, 'second');
  assert.equal(analysis.nextClassDistance.targetClassLabelEn, 'First Class');
  assert.equal(analysis.nextClassDistance.deltaNeeded, 0.04);
});

test('isProvisionalYear detects 1st/2nd/3rd year vs 4th year', () => {
  assert.equal(isProvisionalYear({ examName: 'Honours 1st Year', yearLevel: '1st Year' }), true);
  assert.equal(isProvisionalYear({ examName: 'Honours 2nd Year', yearLevel: '2nd Year' }), true);
  assert.equal(isProvisionalYear({ examName: 'Honours 3rd Year', yearLevel: '3rd Year' }), true);
  assert.equal(isProvisionalYear({ examName: 'Honours 4th Year', yearLevel: '4th Year' }), false);
});

test('calculateTargetPlan calculates required remaining GPA and feasibility', () => {
  const achievable = calculateTargetPlan({
    currentCredits: 24,
    currentCgpa: 2.8,
    targetCgpa: 3.1,
    remainingYears: 3,
    creditsPerYear: 24,
  });
  // Total credits = 96. Target pts = 96*3.1 = 297.6. Current pts = 24*2.8 = 67.2.
  // Remaining pts = 230.4 / 72 = 3.20
  assert.equal(achievable.requiredGpa, 3.2);
  assert.equal(achievable.feasibleStatus, 'achievable');

  const unrealistic = calculateTargetPlan({
    currentCredits: 72,
    currentCgpa: 2.2,
    targetCgpa: 3.5,
    remainingYears: 1,
    creditsPerYear: 24,
  });
  assert.equal(unrealistic.feasibleStatus, 'unrealistic');
});

test('calculateMultiYearCgpa computes cumulative running CGPA', () => {
  const res = calculateMultiYearCgpa([
    { id: '1', yearLabel: '1st Year', examYear: '2021', gpa: 3.0, credits: 24, status: 'Promoted' },
    { id: '2', yearLabel: '2nd Year', examYear: '2022', gpa: 3.5, credits: 24, status: 'Promoted' },
  ]);
  assert.equal(res.overallCgpa, 3.25);
  assert.equal(res.totalCredits, 48);
  assert.equal(res.points[0].runningCgpa, 3.0);
  assert.equal(res.points[1].runningCgpa, 3.25);
});
