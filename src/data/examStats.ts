import type { ExamId } from '../types/onboarding';

export type StatsSupportedExamId = Exclude<ExamId, 'other'>;

export interface ExamStatEntry {
  totalStudents: string;
  outcomeFigure: string;
  percentage: string;
  qualifiedPercentage?: string;
  highlightedDotsOutOf100: number;
  secondaryDotsOutOf100?: number;
  gridCaption: string;
  headline: string;
  subline: string;
}

export const EXAM_STATS_CLOSING_LINE = 'Your hours are the part you can protect.';
export const EXAM_STATS_FOOTNOTE =
  'Approximate figures from 2026 results and news reports.';

export const EXAM_STATS: Record<StatsSupportedExamId, ExamStatEntry> = {
  // verify with source
  class10: {
    totalStudents: '25 lakh', // verify with source
    outcomeFigure: '55,000', // verify with source
    percentage: '2.2%', // stated by the source
    highlightedDotsOutOf100: 2,
    gridCaption: '2.2% of students (95%+)',
    headline: 'About 25 lakh students wrote Class 10 boards.',
    subline: "About 55,000 scored 95% or more. That's 2.2% of students.",
  },

  // verify with source
  class11: {
    totalStudents: '17.8 lakh', // verify with source
    outcomeFigure: '17,000', // verify with source
    percentage: 'about 1%', // derived: 17,000 / 17.8 lakh
    highlightedDotsOutOf100: 1,
    gridCaption: 'About 1% of students (95%+)',
    headline: 'About 17.8 lakh students wrote Class 12 boards this year.',
    subline:
      "About 17,000 scored 95% or more. That's about 1% of students. Class 11 is where those hours start.",
  },

  // verify with source
  class12: {
    totalStudents: '17.8 lakh', // verify with source
    outcomeFigure: '17,000', // verify with source
    percentage: 'about 1%', // derived: 17,000 / 17.8 lakh
    highlightedDotsOutOf100: 1,
    gridCaption: 'About 1% of students (95%+)',
    headline: 'About 17.8 lakh students wrote Class 12 boards this year.',
    subline: "About 17,000 scored 95% or more. That's about 1% of students.",
  },

  // verify with source
  neet: {
    totalStudents: '20 lakh', // verify with source
    outcomeFigure: '1.4 lakh', // verify with source
    percentage: 'about 7%', // derived: 1.4 lakh / 20 lakh
    highlightedDotsOutOf100: 7,
    gridCaption: 'About 7% of test-takers (MBBS seats)',
    headline: 'About 20 lakh students took NEET UG this year.',
    subline:
      "There are about 1.4 lakh MBBS seats. That's about 7% of the students who took the exam.",
  },

  // verify with source
  jee: {
    totalStudents: '15 lakh', // verify with source
    outcomeFigure: '18,800', // verify with source
    qualifiedPercentage: '4%', // derived: 57,000 / 15 lakh
    percentage: 'about 1%', // derived: 18,800 / 15 lakh
    highlightedDotsOutOf100: 1,
    secondaryDotsOutOf100: 3,
    gridCaption: '4% JEE Advanced • About 1% IIT seats',
    headline: 'About 15 lakh students took JEE Main this year.',
    subline:
      'About 57,000 (4%) qualified for JEE Advanced, for about 18,800 IIT seats (about 1% of JEE Main test-takers).',
  },

  // verify with source
  upsc: {
    totalStudents: '5.5 lakh', // verify with source
    outcomeFigure: 'Fewer than 1,000', // verify with source
    percentage: 'about 0.2%', // derived: 1,000 / 5.5 lakh
    highlightedDotsOutOf100: 1,
    gridCaption: 'About 0.2% of prelims test-takers',
    headline: 'About 5.5 lakh students sit the UPSC prelims.',
    subline:
      "Fewer than 1,000 are recommended each year. That's about 0.2% of those who sit the prelims.",
  },
};

export function getBoardComparison(exam: ExamId | null) {
  const board = exam === 'class11' || exam === 'class12' ? 'class12' : 'class10';
  const stats = EXAM_STATS[board];
  return {
    board,
    stats,
    subsetPercent: board === 'class10' ? 2.2 : stats.highlightedDotsOutOf100,
  };
}
