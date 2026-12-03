import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ResultAnalysis, StudentExamInfo } from '../types/result';

export async function downloadSummaryPng(element: HTMLElement, examInfo: StudentExamInfo): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: null,
    useCORS: true,
  });
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const safeRoll = (examInfo.roll || 'nu-result').replace(/[^a-zA-Z0-9_-]/g, '');
  link.download = `ResultLens-${safeRoll}.png`;
  link.href = dataUrl;
  link.click();
}

export function downloadSummaryPdf(examInfo: StudentExamInfo, analysis: ResultAnalysis): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 18;

  // Header Banner
  doc.setFillColor(30, 27, 75);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('ResultLens - NU Result Summary Report', 16, 16);
  doc.setFontSize(10);
  doc.setTextColor(153, 246, 228);
  doc.text(examInfo.examName || 'Bangladesh National University Examination', 16, 24);

  y = 44;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Student Name: ${examInfo.studentName || 'N/A'}`, 16, y);
  doc.text(`Roll: ${examInfo.roll || 'N/A'}   |   Registration: ${examInfo.registration || 'N/A'}`, 16, y + 7);
  doc.text(`Exam Year: ${examInfo.examYear || 'N/A'}   |   Status: ${examInfo.resultStatus || 'N/A'}`, 16, y + 14);

  y += 24;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(16, y, 178, 26, 3, 3, 'FD');

  doc.setFontSize(16);
  doc.setTextColor(67, 56, 202);
  doc.text(`GPA: ${analysis.weightedGpa.toFixed(2)} / 4.00`, 22, y + 11);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  const standingText = `${analysis.classRule.labelEn}${analysis.isProvisional ? ' (Provisional)' : ''}`;
  doc.text(`Standing: ${standingText}`, 22, y + 19);
  doc.text(`Total Credits: ${analysis.totalCredits}  |  Simple Avg: ${analysis.simpleGpa.toFixed(2)}`, 110, y + 15);

  y += 36;
  doc.setFontSize(12);
  doc.text('Course Breakdown', 16, y);
  y += 6;

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(16, y, 178, 8, 'F');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Code', 20, y + 5.5);
  doc.text('Course Name', 48, y + 5.5);
  doc.text('Grade', 142, y + 5.5);
  doc.text('Credit', 162, y + 5.5);
  doc.text('Points', 180, y + 5.5);
  y += 10;

  doc.setTextColor(15, 23, 42);
  for (const c of analysis.coursePerformance) {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(c.courseCode || '-', 20, y + 4);
    const title = (c.courseName || '-').slice(0, 44);
    doc.text(title, 48, y + 4);
    doc.text(c.letterGrade, 144, y + 4);
    doc.text(String(c.credit), 165, y + 4);
    doc.text(c.gradePoint.toFixed(2), 181, y + 4);
    doc.setDrawColor(226, 232, 240);
    doc.line(16, y + 6.5, 194, y + 6.5);
    y += 8;
  }

  y += 8;
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Disclaimer: Unofficial tool. Always verify with your official Bangladesh National University result.', 16, Math.min(285, y));

  const safeRoll = (examInfo.roll || 'nu-result').replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`ResultLens-${safeRoll}.pdf`);
}
