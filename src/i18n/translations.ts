import { Language } from '../types/result';

export const TRANSLATIONS: Record<
  Language,
  {
    brand: string;
    navUpload: string;
    navEdit: string;
    navDashboard: string;
    navTools: string;
    newScan: string;
    clearData: string;
    clearConfirm: string;
    rulesBtn: string;
    privacyNote: string;
    disclaimer: string;
    heroTag: string;
    heroTitle: string;
    heroSubtitle: string;
    dropTitle: string;
    dropSub: string;
    selectFile: string;
    analyzeWithAi: string;
    scanningAi: string;
    trySample: string;
    enterManual: string;
    howItWorksTitle: string;
    steps: Array<{ title: string; desc: string }>;
    errorTitle: string;
    editTitle: string;
    editSubtitle: string;
    creditNotice: string;
    studentName: string;
    rollNo: string;
    regNo: string;
    examYear: string;
    examName: string;
    yearLevel: string;
    resultStatus: string;
    courseCode: string;
    courseNameOpt: string;
    letterGrade: string;
    credit: string;
    gradePoint: string;
    addCourse: string;
    confirmAnalyze: string;
    gpaLabel: string;
    provisionalBadge: string;
    finalBadge: string;
    officialStatus: string;
    weightedVsSimple: string;
    weightedLabel: string;
    simpleLabel: string;
    totalCredits: string;
    passedCourses: string;
    nextClassTitle: string;
    firstClassAchieved: string;
    blockedByFailMsg: string;
    distanceMsg: (delta: string, target: string) => string;
    warningTitle: string;
    failWarningDesc: string;
    lowGradeWarningDesc: string;
    gradeDistTitle: string;
    coursePerfTitle: string;
    bestCourseLabel: string;
    weakestCourseLabel: string;
    insightsTitle: string;
    strengthsLabel: string;
    weaknessesLabel: string;
    exportPng: string;
    exportPdf: string;
    exporting: string;
    advisorTitle: string;
    advisorDesc: string;
    advisorBtn: string;
    advisorLoading: string;
    whatIfTitle: string;
    whatIfDesc: string;
    resetSim: string;
    applySim: string;
    projectedGpa: string;
    targetTitle: string;
    targetDesc: string;
    currentCreditsLabel: string;
    currentCgpaLabel: string;
    targetCgpaLabel: string;
    remainingYearsLabel: string;
    creditsPerYearLabel: string;
    requiredGpaLabel: string;
    multiYearTitle: string;
    multiYearDesc: string;
    importCurrentYear: string;
    addYearRecord: string;
    cumulativeCgpa: string;
    noDataDashboard: string;
    goUpload: string;
  }
> = {
  bn: {
    brand: 'ResultLens',
    navUpload: 'আপলোড',
    navEdit: 'তথ্য যাচাই',
    navDashboard: 'বিশ্লেষণ',
    navTools: 'টুলস ও ট্র্যাকার',
    newScan: 'নতুন রেজাল্ট',
    clearData: 'ডেটা মুছুন',
    clearConfirm: 'সংরক্ষিত সব রেজাল্ট ডেটা মুছে ফেলতে চান?',
    rulesBtn: 'গ্রেডিং নিয়ম',
    privacyNote: 'গোপনীয়তা: আপনার ছবি শুধু রেজাল্ট পড়ার জন্য ব্যবহৃত হয় এবং কোথাও সংরক্ষণ করা হয় না।',
    disclaimer: 'অনানুষ্ঠানিক সহায়ক টুল। সর্বদা জাতীয় বিশ্ববিদ্যালয়ের (NU) মূল রেজাল্ট শিট ও নিয়মের সাথে মিলিয়ে যাচাই করুন।',
    heroTag: 'বাংলাদেশ জাতীয় বিশ্ববিদ্যালয় (NU) শিক্ষার্থীদের জন্য',
    heroTitle: 'রেজাল্ট শিটের ছবি দিন, মুহূর্তেই পান পূর্ণাঙ্গ GPA বিশ্লেষণ',
    heroSubtitle:
      'আপনার NU রেজাল্ট শিটের স্ক্রিনশট, ছবি বা PDF আপলোড করুন। AI স্বয়ংক্রিয়ভাবে কোর্স কোড ও গ্রেড পড়ে নেবে, আপনি ক্রেডিট যাচাই করলেই পাবেন গভীর বিশ্লেষণ, What-If সিমুলেটর ও মাল্টি-ইয়ার CGPA ট্র্যাকার।',
    dropTitle: 'রেজাল্ট শিটের ছবি বা PDF এখানে টেনে আনুন অথবা ট্যাপ করুন',
    dropSub: 'PNG, JPG, WEBP বা PDF (সর্বোচ্চ ১০ MB)',
    selectFile: 'ফাইল বেছে নিন',
    analyzeWithAi: 'AI দিয়ে রেজাল্ট পড়ুন',
    scanningAi: 'রেজাল্ট শিট স্ক্যান করা হচ্ছে...',
    trySample: 'স্যাম্পল রেজাল্ট লোড করুন',
    enterManual: 'নিজে লিখে তথ্য দিন',
    howItWorksTitle: 'কীভাবে কাজ করে',
    steps: [
      {
        title: '১. ছবি বা PDF আপলোড',
        desc: 'NU ওয়েবসাইটের রেজাল্টের স্ক্রিনশট বা প্রিন্টেড কপির পরিষ্কার ছবি আপলোড করুন।',
      },
      {
        title: '২. ক্রেডিট ও গ্রেড যাচাই',
        desc: 'AI থেকে পাওয়া কোর্স কোড ও গ্রেড দেখে প্রয়োজনে ঠিক করুন এবং সিলেবাস অনুযায়ী ক্রেডিট দিন।',
      },
      {
        title: '৩. GPA ও গভীর বিশ্লেষণ',
        desc: 'তাৎক্ষণিক GPA, শ্রেণি অবস্থান, দুর্বল কোর্স সতর্কতা এবং ভবিষ্যৎ CGPA পরিকল্পনা দেখুন।',
      },
    ],
    errorTitle: 'রেজাল্ট পড়তে সমস্যা হয়েছে',
    editTitle: 'প্রাপ্ত তথ্য যাচাই ও সম্পাদনা করুন',
    editSubtitle: 'AI দ্বারা পড়া তথ্য ঠিক আছে কিনা দেখে নিন। যেকোনো ঘর সরাসরি পরিবর্তন করা যাবে।',
    creditNotice:
      'গুরুত্বপূর্ণ: জাতীয় বিশ্ববিদ্যালয়ের রেজাল্ট শিটে কোর্সের ক্রেডিট লেখা থাকে না। অনুগ্রহ করে আপনার সিলেবাস দেখে প্রতিটি কোর্সের সঠিক ক্রেডিট (সাধারণত ৪) বসিয়ে নিন।',
    studentName: 'শিক্ষার্থীর নাম',
    rollNo: 'রোল নম্বর',
    regNo: 'রেজিস্ট্রেশন নম্বর',
    examYear: 'পরীক্ষার সাল',
    examName: 'পরীক্ষার নাম',
    yearLevel: 'বর্ষ (Year)',
    resultStatus: 'ফলাফলের অবস্থা (Status)',
    courseCode: 'কোর্স কোড',
    courseNameOpt: 'কোর্সের নাম (ঐচ্ছিক)',
    letterGrade: 'লেটার গ্রেড',
    credit: 'ক্রেডিট',
    gradePoint: 'পয়েন্ট',
    addCourse: '+ নতুন কোর্স যোগ করুন',
    confirmAnalyze: 'নিশ্চিত করুন ও বিশ্লেষণ দেখুন',
    gpaLabel: 'অর্জিত GPA',
    provisionalBadge: 'বর্তমান অবস্থান (সাময়িক / Provisional)',
    finalBadge: 'চূড়ান্ত শ্রেণি (৪ বছরের সমন্বিত)',
    officialStatus: 'অফিশিয়াল স্ট্যাটাস',
    weightedVsSimple: 'ক্রেডিট-ওয়েটেড বনাম সাধারণ গড়',
    weightedLabel: 'ক্রেডিট-ওয়েটেড GPA',
    simpleLabel: 'সাধারণ গড় GPA',
    totalCredits: 'মোট ক্রেডিট',
    passedCourses: 'উত্তীর্ণ কোর্স',
    nextClassTitle: 'পরবর্তী শ্রেণির দূরত্ব',
    firstClassAchieved: 'আপনি ইতিমধ্যেই ফার্স্ট ক্লাস সীমায় রয়েছেন',
    blockedByFailMsg: 'এক বা একাধিক F গ্রেড থাকায় আগে ইমপ্রুভমেন্ট/রিটেক দিয়ে পাশ করতে হবে।',
    distanceMsg: (delta, target) => `${target} পেতে আর মাত্র ${delta} GPA প্রয়োজন।`,
    warningTitle: 'মনোযোগ দিন: উন্নতির সুযোগ রয়েছে',
    failWarningDesc: 'নিচের কোর্সগুলোতে F গ্রেড এসেছে। চূড়ান্ত ফলাফলের জন্য পরবর্তী পরীক্ষায় এগুলো ক্লিয়ার করা জরুরি।',
    lowGradeWarningDesc: 'নিচের কোর্সগুলোতে C+, C বা D এসেছে। NU নিয়ম অনুযায়ী সুযোগ থাকলে ইমপ্রুভমেন্ট পরীক্ষার কথা ভাবতে পারেন।',
    gradeDistTitle: 'গ্রেড বণ্টন (Grade Distribution)',
    coursePerfTitle: 'কোর্সভিত্তিক পারফরম্যান্স (Grade Point)',
    bestCourseLabel: 'সেরা কোর্স',
    weakestCourseLabel: 'সবচেয়ে দুর্বল কোর্স',
    insightsTitle: 'শক্তি ও দুর্বলতার সারসংক্ষেপ (বাংলা + English)',
    strengthsLabel: 'শক্তিশালী দিক',
    weaknessesLabel: 'উন্নতির ক্ষেত্র',
    exportPng: 'PNG কার্ড ডাউনলোড',
    exportPdf: 'PDF রিপোর্ট ডাউনলোড',
    exporting: 'তৈরি হচ্ছে...',
    advisorTitle: 'AI স্টাডি অ্যাডভাইজর',
    advisorDesc: 'আপনার কোর্স ও গ্রেড বিশ্লেষণ করে আগামী বছরের জন্য ৩–৫টি ব্যক্তিগত ও উৎসাহব্যঞ্জক পরামর্শ পান।',
    advisorBtn: 'পরামর্শ তৈরি করুন',
    advisorLoading: 'আপনার জন্য পরামর্শ লেখা হচ্ছে...',
    whatIfTitle: 'What-If গ্রেড সিমুলেটর',
    whatIfDesc: 'যেকোনো কোর্সের গ্রেড পরিবর্তন করে দেখুন ইমপ্রুভমেন্ট দিলে আপনার GPA ও শ্রেণি কতটা বদলাবে।',
    resetSim: 'আগের অবস্থায় ফিরুন',
    applySim: 'এই গ্রেডগুলো সংরক্ষণ করুন',
    projectedGpa: 'সিমুলেটেড GPA',
    targetTitle: 'টার্গেট CGPA প্ল্যানার',
    targetDesc: 'চূড়ান্ত লক্ষ্য নির্ধারণ করুন এবং বাকি বছরগুলোতে গড়ে কত GPA লাগবে তা হিসাব করুন।',
    currentCreditsLabel: 'সম্পন্ন ক্রেডিট',
    currentCgpaLabel: 'বর্তমান GPA/CGPA',
    targetCgpaLabel: 'লক্ষ্য চূড়ান্ত CGPA',
    remainingYearsLabel: 'বাকি বছর সংখ্যা',
    creditsPerYearLabel: 'প্রতি বছরে ক্রেডিট',
    requiredGpaLabel: 'বাকি বছরগুলোতে প্রয়োজনীয় গড় GPA',
    multiYearTitle: 'মাল্টি-ইয়ার CGPA ট্র্যাকার',
    multiYearDesc: '১ম, ২য়, ৩য় ও ৪র্থ বর্ষের GPA ও ক্রেডিট যোগ করে আপনার চলমান CGPA এবং অগ্রগতি গ্রাফ দেখুন।',
    importCurrentYear: 'বর্তমান রেজাল্ট যোগ করুন',
    addYearRecord: '+ বছর যোগ করুন',
    cumulativeCgpa: 'সর্বমোট চলমান CGPA',
    noDataDashboard: 'এখনো কোনো রেজাল্ট বিশ্লেষণ করা হয়নি।',
    goUpload: 'রেজাল্ট আপলোড করুন',
  },
  en: {
    brand: 'ResultLens',
    navUpload: 'Upload',
    navEdit: 'Review',
    navDashboard: 'Dashboard',
    navTools: 'Tools & Tracker',
    newScan: 'New Result',
    clearData: 'Clear my data',
    clearConfirm: 'Clear all saved result data and multi-year records?',
    rulesBtn: 'Grading Rules',
    privacyNote: 'Privacy: Uploaded images are used strictly for AI extraction and are never stored.',
    disclaimer: 'Unofficial tool. Always verify with your official Bangladesh National University (NU) result and rules.',
    heroTag: 'Built for Bangladesh National University (NU) Students',
    heroTitle: 'Scan your NU result sheet, unlock instant GPA insights',
    heroSubtitle:
      'Upload a screenshot, photo, or PDF of your National University result. AI extracts your course codes and grades—verify your syllabus credits and explore deep analytics, What-If simulations, and multi-year CGPA tracking.',
    dropTitle: 'Drag & drop your result sheet image or PDF, or tap to choose',
    dropSub: 'Supports PNG, JPG, WEBP, or PDF (up to 10 MB)',
    selectFile: 'Choose File',
    analyzeWithAi: 'Extract Result with AI',
    scanningAi: 'Reading your result sheet...',
    trySample: 'Load sample result',
    enterManual: 'Enter Manually',
    howItWorksTitle: 'How it works',
    steps: [
      {
        title: '1. Upload Screenshot or PDF',
        desc: 'Drop a clear NU portal screenshot, photo, or downloaded PDF result sheet.',
      },
      {
        title: '2. Verify Grades & Credits',
        desc: 'Review extracted rows, fix any OCR typo, and enter the exact credit per course from your syllabus.',
      },
      {
        title: '3. Deep GPA Analysis',
        desc: 'View animated GPA gauge, provisional class standing, weak course alerts, and future CGPA planning.',
      },
    ],
    errorTitle: 'Could not read the result sheet',
    editTitle: 'Review & Edit Extracted Result',
    editSubtitle: 'Verify every extracted field below. You can edit any course code, grade, or credit freely.',
    creditNotice:
      'Credit is not printed on the result sheet. Please check your syllabus and set the correct credit for each course (default is 4).',
    studentName: 'Student Name',
    rollNo: 'Roll No.',
    regNo: 'Registration No.',
    examYear: 'Exam Year',
    examName: 'Exam Name',
    yearLevel: 'Year Level',
    resultStatus: 'Result Status',
    courseCode: 'Course Code',
    courseNameOpt: 'Course Name (Optional)',
    letterGrade: 'Letter Grade',
    credit: 'Credit',
    gradePoint: 'Points',
    addCourse: '+ Add Course Row',
    confirmAnalyze: 'Confirm & Show Analysis',
    gpaLabel: 'Calculated GPA',
    provisionalBadge: 'Current standing (provisional)',
    finalBadge: 'Final Degree Standing',
    officialStatus: 'Official Status',
    weightedVsSimple: 'Credit-Weighted vs Simple Average',
    weightedLabel: 'Credit-Weighted GPA',
    simpleLabel: 'Simple Average GPA',
    totalCredits: 'Total Credits',
    passedCourses: 'Courses Passed',
    nextClassTitle: 'Distance to Next Class',
    firstClassAchieved: 'You are in the First Class range',
    blockedByFailMsg: 'Clear your F grade course(s) via improvement/retake exams first to qualify for a class.',
    distanceMsg: (delta, target) => `You need ${delta} more GPA to reach ${target}.`,
    warningTitle: 'Attention: Courses to Improve',
    failWarningDesc: 'You have F grade(s) in the course(s) below. Clearing them in the next available exam is essential.',
    lowGradeWarningDesc: 'These courses scored C+, C, or D. Check NU improvement rules if you plan to boost your CGPA.',
    gradeDistTitle: 'Grade Distribution',
    coursePerfTitle: 'Course-Wise Performance (Grade Point)',
    bestCourseLabel: 'Best Course',
    weakestCourseLabel: 'Weakest Course',
    insightsTitle: 'Strengths & Weaknesses (Bangla + English)',
    strengthsLabel: 'Key Strengths',
    weaknessesLabel: 'Areas to Improve',
    exportPng: 'Download PNG Card',
    exportPdf: 'Export PDF Report',
    exporting: 'Generating...',
    advisorTitle: 'AI Study Advisor',
    advisorDesc: 'Get 3–5 personalized, encouraging tips from Gemini based on your course performance.',
    advisorBtn: 'Generate Study Tips',
    advisorLoading: 'Crafting personalized advice...',
    whatIfTitle: 'What-If Grade Simulator',
    whatIfDesc: 'Adjust any course grade below to see live how improvement exams or grade changes impact your GPA.',
    resetSim: 'Reset Changes',
    applySim: 'Apply to Saved Result',
    projectedGpa: 'Simulated GPA',
    targetTitle: 'Target CGPA Planner',
    targetDesc: 'Enter your target final CGPA to see the average GPA needed across your remaining years.',
    currentCreditsLabel: 'Completed Credits',
    currentCgpaLabel: 'Current GPA / CGPA',
    targetCgpaLabel: 'Target Final CGPA',
    remainingYearsLabel: 'Remaining Years',
    creditsPerYearLabel: 'Credits per Year',
    requiredGpaLabel: 'Required Average GPA',
    multiYearTitle: 'Multi-Year CGPA Tracker',
    multiYearDesc: 'Add your 1st, 2nd, 3rd, and 4th year GPAs and credits to track cumulative CGPA progress.',
    importCurrentYear: 'Add Current Result to Tracker',
    addYearRecord: '+ Add Year',
    cumulativeCgpa: 'Cumulative Running CGPA',
    noDataDashboard: 'No result has been analyzed yet.',
    goUpload: 'Upload Result Sheet',
  },
};
