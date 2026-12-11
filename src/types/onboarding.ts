export type RegaExpression =
  | 'blink'
  | 'celebrating'
  | 'cheering'
  | 'concerned'
  | 'determined'
  | 'hmm'
  | 'listening'
  | 'open-talk'
  | 'smile';

export type RegaBaseExpression = Exclude<RegaExpression, 'blink'>;

export type VoiceKey =
  | '01-welcome'
  | '02-hi'
  | '08-concern'
  | '11-comfort'
  | '12-meet'
  | '15-relief'
  | '19-gift'
  | '21-blocked'
  | '23-win';

export type ExamPreparingChoice = 'yes' | 'no';

export type ReasonChoice =
  | 'I get distracted too easily'
  | 'I want to study more'
  | 'Someone suggested it'
  | 'Just exploring';

export type ExamId =
  | 'class10'
  | 'class11'
  | 'class12'
  | 'neet'
  | 'jee'
  | 'upsc'
  | 'other';

export type DistractionId =
  | 'shorts'
  | 'youtube'
  | 'texting'
  | 'games'
  | 'notifications';

export type ScreenTimeId = 'under3' | '3to6' | '6to9' | '9to12' | '12plus';

export type PeakId = 'waking' | 'afterSchool' | 'evenings' | 'lateNight';

export type GoalHours = 2 | 4 | 6 | 8;

export type ScheduleId = 'morning' | 'afternoon' | 'evening' | 'night';

export type HomeById = '3 PM' | '4 PM' | '5 PM' | '6 PM+';

export interface PermissionsState {
  usage: boolean;
  overlay: boolean;
  background: boolean;
}

export interface OnboardingState {
  reason: ReasonChoice | null;
  examPreparing: ExamPreparingChoice | null;
  exam: ExamId | null;
  customExamLabel: string | null;
  distractions: DistractionId[];
  screenTime: ScreenTimeId | null;
  peak: PeakId[];
  goal: GoalHours | null;
  schedule: ScheduleId | null;
  scheduleTouched: boolean;
  homeBy: HomeById | null;
  permissions: PermissionsState;
}

export const INITIAL_ONBOARDING_STATE: OnboardingState = {
  reason: null,
  examPreparing: null,
  exam: null,
  customExamLabel: null,
  distractions: [],
  screenTime: null,
  peak: [],
  goal: null,
  schedule: null,
  scheduleTouched: false,
  homeBy: null,
  permissions: {
    usage: false,
    overlay: false,
    background: false,
  },
};

export const REASON_OPTIONS: readonly ReasonChoice[] = [
  'I get distracted too easily',
  'I want to study more',
  'Someone suggested it',
  'Just exploring',
] as const;

export const EXAM_OPTIONS: ReadonlyArray<{ id: ExamId; label: string }> = [
  { id: 'class10', label: 'Class 10' },
  { id: 'class11', label: 'Class 11' },
  { id: 'class12', label: 'Class 12' },
  { id: 'neet', label: 'NEET' },
  { id: 'jee', label: 'IIT JEE' },
  { id: 'upsc', label: 'UPSC' },
  { id: 'other', label: 'Other' },
];

export const DISTRACTION_OPTIONS: ReadonlyArray<{ id: DistractionId; label: string }> = [
  { id: 'shorts', label: 'Shorts and reels' },
  { id: 'youtube', label: 'YouTube videos' },
  { id: 'texting', label: 'Texting' },
  { id: 'games', label: 'Mobile games' },
  { id: 'notifications', label: 'Notifications' },
];

export const SCREEN_TIME_OPTIONS: ReadonlyArray<{ id: ScreenTimeId; label: string }> = [
  { id: 'under3', label: 'Under 3 hours' },
  { id: '3to6', label: '3 to 6 hours' },
  { id: '6to9', label: '6 to 9 hours' },
  { id: '9to12', label: '9 to 12 hours' },
  { id: '12plus', label: '12+ hours' },
];

export const PEAK_OPTIONS: ReadonlyArray<{
  id: PeakId;
  label: string;
  sentencePhrase: string;
}> = [
  { id: 'waking', label: 'Right after waking up', sentencePhrase: 'right after waking up' },
  {
    id: 'afterSchool',
    label: 'After school or classes',
    sentencePhrase: 'after school or classes',
  },
  { id: 'evenings', label: 'Evenings', sentencePhrase: 'in the evenings' },
  { id: 'lateNight', label: 'Late at night', sentencePhrase: 'late at night' },
];

export const GOAL_STOPS: readonly GoalHours[] = [2, 4, 6, 8] as const;

export const SCHEDULE_OPTIONS: ReadonlyArray<{ id: ScheduleId; label: string }> = [
  { id: 'morning', label: 'Morning 6 to 8 AM' },
  { id: 'afternoon', label: 'Afternoon 2 to 4 PM' },
  { id: 'evening', label: 'Evening 6 to 8 PM' },
  { id: 'night', label: 'Night 8 to 10 PM' },
];

export const HOME_BY_OPTIONS: readonly HomeById[] = [
  '3 PM',
  '4 PM',
  '5 PM',
  '6 PM+',
] as const;

export interface InsightEstimate {
  calendarMonths: number;
  targetNumber: number;
  hasDecimal: boolean;
  qualifier: 'about' | 'more than';
  unit: 'month' | 'months';
  phrase: string;
}

export const SCREEN_TIME_INSIGHT_MAP: Record<ScreenTimeId, InsightEstimate> = {
  under3: {
    calendarMonths: 1,
    targetNumber: 1,
    hasDecimal: false,
    qualifier: 'about',
    unit: 'month',
    phrase: 'about 1 month',
  },
  '3to6': {
    calendarMonths: 3,
    targetNumber: 3,
    hasDecimal: false,
    qualifier: 'about',
    unit: 'months',
    phrase: 'about 3 months',
  },
  '6to9': {
    calendarMonths: 4.5,
    targetNumber: 4.5,
    hasDecimal: true,
    qualifier: 'about',
    unit: 'months',
    phrase: 'about 4.5 months',
  },
  '9to12': {
    calendarMonths: 6,
    targetNumber: 6,
    hasDecimal: false,
    qualifier: 'about',
    unit: 'months',
    phrase: 'about 6 months',
  },
  '12plus': {
    calendarMonths: 7,
    targetNumber: 6,
    hasDecimal: false,
    qualifier: 'more than',
    unit: 'months',
    phrase: 'more than 6 months',
  },
};

export type ScreenId =
  | 'splash'
  | 'rega-teaser'
  | 'reason'
  | 'pivot'
  | 'exam'
  | 'distractions'
  | 'screen-time'
  | 'peak-time'
  | 'fear-1'
  | 'fear-2'
  | 'fear-3'
  | 'comfort'
  | 'rega-pitch'
  | 'how-rega-helps'
  | 'lock-apps'
  | 'relief'
  | 'goal'
  | 'schedule'
  | 'your-month'
  | 'gift'
  | 'permissions'
  | 'demo'
  | 'focus-timer'
  | 'first-win'
  | 'pro-offer';

/**
 * Computes the active ordered screen sequence based on the student's branch choices:
 * - Screen 5 ('exam') is skipped when examPreparing === 'no'
 * - Screen 10 ('fear-2') is skipped when screenTime === 'under3'
 */
export function getActiveScreens(state: OnboardingState): ScreenId[] {
  const flow: ScreenId[] = ['splash', 'rega-teaser', 'reason', 'pivot'];

  if (state.examPreparing !== 'no') {
    flow.push('exam');
  }

  flow.push('distractions', 'screen-time', 'peak-time', 'fear-1');

  if (state.screenTime !== 'under3') {
    flow.push('fear-2');
  }

  flow.push(
    'fear-3',
    'comfort',
    'rega-pitch',
    'how-rega-helps',
    'lock-apps',
    'relief',
    'goal',
    'schedule',
    'your-month',
    'gift',
    'permissions',
    'demo',
    'focus-timer',
    'first-win',
    'pro-offer'
  );

  return flow;
}

export function getExamDisplayName(
  exam: ExamId | null,
  customExamLabel?: string | null
): string {
  if (customExamLabel && customExamLabel.trim()) {
    return customExamLabel.trim();
  }
  if (!exam || exam === 'other') return 'exam';
  return EXAM_OPTIONS.find((item) => item.id === exam)?.label ?? 'exam';
}

/**
 * Returns "your {exam} prep" on the Yes-path, or "your studies" / "your goals" on the No-path.
 */
export function getStudyPhrase(
  state: OnboardingState,
  noPathVariant: 'studies' | 'goals' = 'studies'
): string {
  if (state.examPreparing === 'yes') {
    const name = getExamDisplayName(state.exam, state.customExamLabel);
    return `your ${name} prep`;
  }
  return noPathVariant === 'goals' ? 'your goals' : 'your studies';
}

/**
 * Suggests a study slot combining when the student gets back from school (homeBy)
 * and their peak mobile usage habits (peak):
 * - Before homeBy is answered, no post-school slot is suggested yet.
 * - Once homeBy is selected, suggests the slot matching their mobile usage pattern
 *   among the hours they are actually home.
 */
export function getSuggestedSchedule(
  peak: PeakId[],
  homeBy: HomeById | null
): ScheduleId {
  // Determine feasible post-school slots based on return time
  if (homeBy === '6 PM+') {
    if (peak.includes('waking') && !peak.includes('lateNight') && !peak.includes('evenings')) {
      return 'morning';
    }
    return 'night';
  }

  if (homeBy === '4 PM' || homeBy === '5 PM') {
    if (peak.includes('lateNight') && !peak.includes('evenings') && !peak.includes('afterSchool')) {
      return 'night';
    }
    if (peak.includes('waking') && peak.length === 1) {
      return 'morning';
    }
    return 'evening';
  }

  if (homeBy === '3 PM') {
    if (peak.includes('lateNight') && peak.length === 1) return 'night';
    if (peak.includes('evenings')) return 'evening';
    if (peak.includes('waking') && peak.length === 1) return 'morning';
    return 'afternoon';
  }

  // Fallback when homeBy is not set
  const first = peak[0];
  if (first === 'waking') return 'morning';
  if (first === 'lateNight') return 'night';
  return 'evening';
}

export function formatPeakPhrase(peak: PeakId[]): string | null {
  if (peak.length === 0) return null;
  const phrases = peak
    .map((id) => PEAK_OPTIONS.find((opt) => opt.id === id)?.sentencePhrase)
    .filter((v): v is string => Boolean(v));

  if (phrases.length === 0) return null;
  if (phrases.length === 1) return phrases[0];
  return `${phrases[0]} and ${phrases[1]}`;
}
