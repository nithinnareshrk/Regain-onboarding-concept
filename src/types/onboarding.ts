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
  | 'instagram'
  | 'texting'
  | 'games'
  | 'notifications';

export type StudyAppId =
  | 'youtube_lectures'
  | 'pdfs_drive'
  | 'telegram'
  | 'test_series'
  | 'none';

export type ScreenTimeId = 'under3' | '3to6' | '6to9' | '9to12' | '12plus';

export type PeakId = 'waking' | 'afterSchool' | 'evenings' | 'lateNight' | 'studyBreaks';

export type GoalHours = 2 | 4 | 6 | 8;

export type ScheduleId =
  | '4-6'
  | '5-7'
  | '6-8'
  | '7-9'
  | '8-10'
  | '9-11'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night';

export type SchoolHomeById = '3 PM' | '4 PM' | '5 PM' | '6 PM+';
export type HomeById = SchoolHomeById | 'I study at home';

export interface PermissionsState {
  usage: boolean;
  overlay: boolean;
  background: boolean;
}

export interface ProLinesShownState {
  studyAppsYouTube: boolean;
  distractionsYouTube: boolean;
}

export interface OnboardingState {
  reason: ReasonChoice | null;
  examPreparing: ExamPreparingChoice | null;
  exam: ExamId | null;
  customExamLabel: string | null;
  distractions: DistractionId[];
  noDistractions: boolean;
  studyApps: StudyAppId[];
  proLinesShown: ProLinesShownState;
  screenTime: ScreenTimeId | null;
  peak: PeakId[];
  goal: GoalHours | null;
  schedule: ScheduleId | null;
  scheduleTouched: boolean;
  secondSchedule: ScheduleId | null;
  secondScheduleDismissed: boolean;
  homeBy: HomeById | null;
  permissions: PermissionsState;
  permissionsDeferred: boolean;
}

export const INITIAL_ONBOARDING_STATE: OnboardingState = {
  reason: null,
  examPreparing: null,
  exam: null,
  customExamLabel: null,
  distractions: [],
  noDistractions: false,
  studyApps: [],
  proLinesShown: {
    studyAppsYouTube: false,
    distractionsYouTube: false,
  },
  screenTime: null,
  peak: [],
  goal: null,
  schedule: null,
  scheduleTouched: false,
  secondSchedule: null,
  secondScheduleDismissed: false,
  homeBy: null,
  permissions: {
    usage: false,
    overlay: false,
    background: false,
  },
  permissionsDeferred: false,
};

export function hasExamStatsScreen(
  examPreparing: ExamPreparingChoice | null,
  exam: ExamId | null
): boolean {
  return examPreparing !== 'no' && exam !== 'other';
}

export function isNonSchoolExam(
  examPreparing: ExamPreparingChoice | null,
  exam: ExamId | null
): boolean {
  return (
    examPreparing === 'yes' &&
    (exam === 'neet' || exam === 'jee' || exam === 'upsc' || exam === 'other')
  );
}

export function isSchoolExam(
  examPreparing: ExamPreparingChoice | null,
  exam: ExamId | null
): boolean {
  return (
    examPreparing === 'yes' &&
    (exam === 'class10' || exam === 'class11' || exam === 'class12')
  );
}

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
  { id: 'instagram', label: 'Instagram' },
  { id: 'texting', label: 'Messages / WhatsApp' },
  { id: 'games', label: 'Gaming' },
  { id: 'notifications', label: 'Notifications' },
];

export const STUDY_APP_OPTIONS: ReadonlyArray<{ id: StudyAppId; label: string }> = [
  { id: 'youtube_lectures', label: 'YouTube lectures' },
  { id: 'pdfs_drive', label: 'PDFs and Drive' },
  { id: 'telegram', label: 'Telegram groups' },
  { id: 'test_series', label: 'Test-series apps' },
  { id: 'none', label: 'None' },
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
    label: 'Afternoon slump (1 – 4 PM)',
    sentencePhrase: 'during the afternoon slump',
  },
  { id: 'evenings', label: 'Evening wind-down (7 – 10 PM)', sentencePhrase: 'in the evenings' },
  { id: 'lateNight', label: 'Late night in bed (After 10 PM)', sentencePhrase: 'late at night in bed' },
  { id: 'studyBreaks', label: 'During study breaks', sentencePhrase: 'during study breaks' },
];

export const GOAL_STOPS: readonly GoalHours[] = [2, 4, 6, 8] as const;

export const BASE_HOME_BY_OPTIONS: readonly SchoolHomeById[] = [
  '3 PM',
  '4 PM',
  '5 PM',
  '6 PM+',
] as const;

export const NON_SCHOOL_HOME_BY_OPTIONS: readonly HomeById[] = [
  '3 PM',
  '4 PM',
  '5 PM',
  '6 PM+',
  'I study at home',
] as const;

export interface ScheduleSlotOption {
  id: ScheduleId;
  label: string;
}

const STUDY_AT_HOME_SLOTS: readonly ScheduleSlotOption[] = [
  { id: 'morning', label: 'Morning 6 to 8 AM' },
  { id: 'afternoon', label: 'Afternoon 2 to 4 PM' },
  { id: 'evening', label: 'Evening 6 to 8 PM' },
  { id: 'night', label: 'Night 8 to 10 PM' },
];

const SLOTS_BY_HOME_TIME: Record<SchoolHomeById, readonly ScheduleSlotOption[]> = {
  '3 PM': [
    { id: '4-6', label: '4 to 6 PM' },
    { id: '6-8', label: '6 to 8 PM' },
    { id: '8-10', label: '8 to 10 PM' },
    { id: 'morning', label: 'Morning 6 to 8 AM' },
  ],
  '4 PM': [
    { id: '5-7', label: '5 to 7 PM' },
    { id: '7-9', label: '7 to 9 PM' },
    { id: '9-11', label: '9 to 11 PM' },
    { id: 'morning', label: 'Morning 6 to 8 AM' },
  ],
  '5 PM': [
    { id: '6-8', label: '6 to 8 PM' },
    { id: '8-10', label: '8 to 10 PM' },
    { id: 'morning', label: 'Morning 6 to 8 AM' },
  ],
  '6 PM+': [
    { id: '7-9', label: '7 to 9 PM' },
    { id: '8-10', label: '8 to 10 PM' },
    { id: '9-11', label: '9 to 11 PM' },
    { id: 'morning', label: 'Morning 6 to 8 AM' },
  ],
};

// Preview list before a return/end time chip is selected (Morning is active; post-home blocks are blurred)
const UNLOCKED_MORNING_PREVIEW_SLOTS: readonly ScheduleSlotOption[] = [
  { id: 'morning', label: 'Morning 6 to 8 AM' },
  { id: '4-6', label: '4 to 6 PM' },
  { id: '6-8', label: '6 to 8 PM' },
  { id: '8-10', label: '8 to 10 PM' },
];

const SLOT_HOUR_RANGES: Record<ScheduleId, readonly [number, number]> = {
  morning: [6, 8],
  afternoon: [14, 16],
  '4-6': [16, 18],
  '5-7': [17, 19],
  '6-8': [18, 20],
  evening: [18, 20],
  '7-9': [19, 21],
  '8-10': [20, 22],
  night: [20, 22],
  '9-11': [21, 23],
};

export function doScheduleSlotsOverlap(a: ScheduleId, b: ScheduleId): boolean {
  if (a === b) return true;
  const [aStart, aEnd] = SLOT_HOUR_RANGES[a];
  const [bStart, bEnd] = SLOT_HOUR_RANGES[b];
  return Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
}

export interface FirstSlotSuggestion {
  slotId: ScheduleId;
  reasonCopy: string;
  secondaryHighlight?: {
    slotId: ScheduleId;
    reasonCopy: string;
  };
}

/**
 * Smart First Study Slot Suggestion:
 * Connects phone-distraction habits (`peak`) + school/class return time (`homeBy`)
 * to suggest the highest-leverage 2-hour window and explain WHY.
 */
export function getFirstSlotSuggestion(
  peak: PeakId[],
  homeBy: HomeById | null
): FirstSlotSuggestion {
  const hasWaking = peak.includes('waking');
  const hasAfternoon = peak.includes('afterSchool');
  const hasEvenings = peak.includes('evenings');
  const hasLateNight = peak.includes('lateNight');

  if (homeBy === null) {
    if (hasWaking) {
      return {
        slotId: 'morning',
        reasonCopy: 'Protects your morning before phone scrolling starts.',
      };
    }
    return {
      slotId: '6-8',
      reasonCopy: 'Pick your return time above to unlock tailored study slots.',
    };
  }

  if (peak.includes('studyBreaks') && !hasWaking && !hasAfternoon && !hasEvenings && !hasLateNight) {
    const firstAvailable = {
      'I study at home': 'afternoon',
      '3 PM': '4-6',
      '4 PM': '5-7',
      '5 PM': '6-8',
      '6 PM+': '7-9',
    } as const;
    return {
      slotId: firstAvailable[homeBy],
      reasonCopy: 'Keeps breaks inside a protected study block.',
    };
  }

  if (homeBy === 'I study at home') {
    if (hasWaking) {
      return {
        slotId: 'morning',
        reasonCopy: 'Protects your morning before phone scrolling starts.',
        secondaryHighlight: hasLateNight
          ? {
              slotId: 'night',
              reasonCopy: 'Builds in focus before late-night scrolling.',
            }
          : undefined,
      };
    }
    if (hasAfternoon) {
      return {
        slotId: 'afternoon',
        reasonCopy: 'Protects your focus during the afternoon slump.',
      };
    }
    if (hasEvenings) {
      return {
        slotId: 'evening',
        reasonCopy: 'Locks down your peak evening phone time.',
        secondaryHighlight: hasLateNight
          ? {
              slotId: 'night',
              reasonCopy: 'Builds in focus before late-night scrolling.',
            }
          : undefined,
      };
    }
    if (hasLateNight) {
      return {
        slotId: 'night',
        reasonCopy: 'Builds in focus before late-night scrolling.',
      };
    }
    return {
      slotId: 'evening',
      reasonCopy: 'Locks down your peak evening phone time.',
    };
  }

  // Return at 6 PM+: prioritize Morning 6 to 8 AM, while highlighting 8 to 10 PM if Late at night is selected
  if (homeBy === '6 PM+') {
    if (hasLateNight && !hasWaking && !hasEvenings && !hasAfternoon) {
      return {
        slotId: '8-10',
        reasonCopy: 'Builds in focus before late-night scrolling.',
      };
    }
    return {
      slotId: 'morning',
      reasonCopy: 'Protects your morning before phone scrolling starts.',
      secondaryHighlight: hasLateNight
        ? {
            slotId: '8-10',
            reasonCopy: 'Builds in focus before late-night scrolling.',
          }
        : undefined,
    };
  }

  // Return at 5 PM
  if (homeBy === '5 PM') {
    if (hasWaking && !hasEvenings && !hasAfternoon) {
      return {
        slotId: 'morning',
        reasonCopy: 'Protects your morning before phone scrolling starts.',
        secondaryHighlight: hasLateNight
          ? {
              slotId: '8-10',
              reasonCopy: 'Builds in focus before late-night scrolling.',
            }
          : undefined,
      };
    }
    if (hasEvenings) {
      return {
        slotId: '6-8',
        reasonCopy:
          "Starts 1 hour after you're home—and locks down your peak evening phone time.",
        secondaryHighlight: hasLateNight
          ? {
              slotId: '8-10',
              reasonCopy: 'Builds in focus before late-night scrolling.',
            }
          : undefined,
      };
    }
    if (hasAfternoon) {
      return {
        slotId: '6-8',
        reasonCopy:
          "Starts 1 hour after you're home—and sets up a focus block after your afternoon slump.",
        secondaryHighlight: hasLateNight
          ? {
              slotId: '8-10',
              reasonCopy: 'Builds in focus before late-night scrolling.',
            }
          : undefined,
      };
    }
    if (hasLateNight) {
      return {
        slotId: '8-10',
        reasonCopy: 'Builds in focus before late-night scrolling.',
      };
    }
    return {
      slotId: '6-8',
      reasonCopy:
        "Starts 1 hour after you're home—and locks down your peak evening phone time.",
    };
  }

  // Return at 3 PM or 4 PM
  const firstPostHome: ScheduleId = homeBy === '3 PM' ? '4-6' : '5-7';
  const eveningSlot: ScheduleId = homeBy === '3 PM' ? '6-8' : '7-9';
  const nightSlot: ScheduleId = homeBy === '3 PM' ? '8-10' : '9-11';

  if (hasWaking && !hasAfternoon && !hasEvenings) {
    return {
      slotId: 'morning',
      reasonCopy: 'Protects your morning before phone scrolling starts.',
    };
  }
  if (hasAfternoon) {
    return {
      slotId: firstPostHome,
      reasonCopy:
        "Starts 1 hour after you're home—and sets up a focus block after your afternoon slump.",
    };
  }
  if (hasWaking) {
    return {
      slotId: 'morning',
      reasonCopy: 'Protects your morning before phone scrolling starts.',
    };
  }
  if (hasEvenings) {
    return {
      slotId: eveningSlot,
      reasonCopy: 'Locks down your peak evening phone time.',
    };
  }
  if (hasLateNight) {
    return {
      slotId: nightSlot,
      reasonCopy: 'Builds in focus before late-night scrolling.',
    };
  }

  return {
    slotId: firstPostHome,
    reasonCopy:
      "Starts 1 hour after you're home—and sets up a focus block after your afternoon slump.",
  };
}

export function getScheduleOptionsForHomeBy(
  homeBy: HomeById | null,
  peak: PeakId[] = []
): readonly ScheduleSlotOption[] {
  if (homeBy === null) {
    return UNLOCKED_MORNING_PREVIEW_SLOTS;
  }
  const base =
    homeBy === 'I study at home' ? STUDY_AT_HOME_SLOTS : SLOTS_BY_HOME_TIME[homeBy];

  const primary = getFirstSlotSuggestion(peak, homeBy);
  if (primary.slotId === 'morning' && base[0]?.id !== 'morning') {
    const morningOpt = base.find((s) => s.id === 'morning');
    const rest = base.filter((s) => s.id !== 'morning');
    return morningOpt ? [morningOpt, ...rest] : base;
  }
  return base;
}

export function getSuggestedSchedule(
  peak: PeakId[],
  homeBy: HomeById | null
): ScheduleId {
  return getFirstSlotSuggestion(peak, homeBy).slotId;
}

export interface SecondSlotSuggestion {
  suggestedOption: ScheduleSlotOption;
  availableOptions: readonly ScheduleSlotOption[];
  reasonCopy: string;
}

function isLateNightSlot(id: ScheduleId): boolean {
  return id === '8-10' || id === '9-11' || id === 'night';
}

function isEveningSlot(id: ScheduleId): boolean {
  return id === '6-8' || id === '7-9' || id === 'evening';
}

function isAfternoonSlot(id: ScheduleId): boolean {
  return id === '4-6' || id === '5-7' || id === 'afternoon';
}

/**
 * Optional Second Study Slot Suggestion:
 * Reveals a complementary non-overlapping 2-hour block after Slot 1 based on remaining
 * phone habits and the student's Daily Study Goal (especially 4 hrs/day).
 */
export function getSecondSlotSuggestion(
  firstSlot: ScheduleId | null,
  peak: PeakId[],
  homeBy: HomeById | null,
  goal: GoalHours | null
): SecondSlotSuggestion | null {
  if (!firstSlot || homeBy === null) return null;

  const allForHome = getScheduleOptionsForHomeBy(homeBy, peak);
  const candidates = allForHome.filter(
    (opt) => !doScheduleSlotsOverlap(firstSlot, opt.id)
  );
  if (candidates.length === 0) return null;

  const isMorningFirst = firstSlot === 'morning';
  const isFourHourGoal = goal === 4;
  const isHighGoal = goal !== null && goal >= 4;
  const goalPrefix = isFourHourGoal
    ? 'Matches your 4-hour goal and '
    : isHighGoal
    ? 'Builds toward your daily goal and '
    : 'Optional add-on that ';

  // 1. If waking habit was selected and Slot 1 is in the afternoon/evening/night -> suggest Morning 6 to 8 AM
  const morningCandidate = candidates.find((c) => c.id === 'morning');
  if (peak.includes('waking') && !isMorningFirst && morningCandidate) {
    return {
      suggestedOption: morningCandidate,
      availableOptions: candidates,
      reasonCopy: isHighGoal
        ? "Splits your 4 hours across morning and evening so you don't burn out."
        : "Splits your focus across morning and evening so you don't burn out.",
    };
  }

  // 2. If late-night habit is uncovered -> suggest 8 to 10 PM / 9 to 11 PM / Night
  const lateCandidate = candidates.find((c) => isLateNightSlot(c.id));
  if (peak.includes('lateNight') && !isLateNightSlot(firstSlot) && lateCandidate) {
    return {
      suggestedOption: lateCandidate,
      availableOptions: candidates,
      reasonCopy:
        isMorningFirst && isHighGoal
          ? "Splits your 4 hours across morning and night—and covers your late-night phone habit."
          : `${goalPrefix}covers your late-night phone habit.`,
    };
  }

  // 3. If evening habit is uncovered -> suggest 6 to 8 PM / 7 to 9 PM / Evening
  const eveningCandidate = candidates.find((c) => isEveningSlot(c.id));
  if (peak.includes('evenings') && !isEveningSlot(firstSlot) && eveningCandidate) {
    return {
      suggestedOption: eveningCandidate,
      availableOptions: candidates,
      reasonCopy:
        isMorningFirst && isHighGoal
          ? "Splits your 4 hours across morning and evening so you don't burn out."
          : `${goalPrefix}locks down your peak evening phone time.`,
    };
  }

  // 4. If the afternoon slump is uncovered -> suggest 4 to 6 PM / 5 to 7 PM / Afternoon
  const afternoonCandidate = candidates.find((c) => isAfternoonSlot(c.id));
  if (
    peak.includes('afterSchool') &&
    !isAfternoonSlot(firstSlot) &&
    afternoonCandidate
  ) {
    return {
      suggestedOption: afternoonCandidate,
      availableOptions: candidates,
      reasonCopy:
        isMorningFirst && isHighGoal
          ? "Splits your 4 hours across morning and afternoon so you stay fresh."
          : `${goalPrefix}sets up a focus block after your afternoon slump.`,
    };
  }

  if (peak.includes('studyBreaks')) {
    return {
      suggestedOption: morningCandidate ?? eveningCandidate ?? candidates[0],
      availableOptions: candidates,
      reasonCopy: 'Adds a separate focus block with room for breaks.',
    };
  }

  // 5. Fallback complementary block
  if (!isMorningFirst && morningCandidate) {
    return {
      suggestedOption: morningCandidate,
      availableOptions: candidates,
      reasonCopy: isHighGoal
        ? "Splits your 4 hours across morning and evening so you don't burn out."
        : "Adds an optional morning block so you don't burn out.",
    };
  }

  const fallback = eveningCandidate ?? lateCandidate ?? candidates[0];
  return {
    suggestedOption: fallback,
    availableOptions: candidates,
    reasonCopy: isFourHourGoal
      ? 'Matches your 4-hour goal with a complementary 2-hour block.'
      : 'Adds an optional second 2-hour focus block to your day.',
  };
}

export function getPlannedDailyHours(
  schedule: ScheduleId | null,
  secondSchedule: ScheduleId | null
): 2 | 4 {
  if (schedule && secondSchedule) return 4;
  return 2;
}

export function getPlannedMonthlyHours(
  schedule: ScheduleId | null,
  secondSchedule: ScheduleId | null
): number {
  return getPlannedDailyHours(schedule, secondSchedule) * 30;
}

export function getScheduleDisplayLabel(
  schedule: ScheduleId | null,
  homeBy: HomeById | null
): string {
  if (!schedule) return '6 to 8 PM';
  const activeOptions = getScheduleOptionsForHomeBy(homeBy);
  const hit = activeOptions.find((opt) => opt.id === schedule);
  if (hit) return hit.label;

  const allKnown: Record<ScheduleId, string> = {
    '4-6': '4 to 6 PM',
    '5-7': '5 to 7 PM',
    '6-8': '6 to 8 PM',
    '7-9': '7 to 9 PM',
    '8-10': '8 to 10 PM',
    '9-11': '9 to 11 PM',
    morning: 'Morning 6 to 8 AM',
    afternoon: 'Afternoon 2 to 4 PM',
    evening: 'Evening 6 to 8 PM',
    night: 'Night 8 to 10 PM',
  };
  return allKnown[schedule] ?? '6 to 8 PM';
}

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
  | 'exam-stats'
  | 'study-apps'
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
 * - 'exam' is skipped when examPreparing === 'no'
 * - 'exam-stats' appears after 'exam' for class10, class11, class12, neet, jee, upsc (skipped for 'other' and no-exam)
 * - 'study-apps' and 'distractions' are consecutive steps on every path
 * - 'fear-2' is skipped when screenTime === 'under3'
 */
export function getActiveScreens(state: OnboardingState): ScreenId[] {
  const flow: ScreenId[] = ['splash', 'rega-teaser', 'reason', 'pivot'];

  if (state.examPreparing !== 'no') {
    flow.push('exam');
    if (hasExamStatsScreen(state.examPreparing, state.exam)) {
      flow.push('exam-stats');
    }
  }

  flow.push('study-apps', 'distractions', 'screen-time', 'peak-time', 'fear-1');

  if (state.screenTime !== 'under3') {
    flow.push('fear-2');
  }

  flow.push(
    'fear-3',
    'comfort',
    'rega-pitch',
    'how-rega-helps',
    'lock-apps',
    'goal',
    'schedule',
    'your-month',
    'relief',
    'permissions',
    'demo',
    'focus-timer',
    'first-win',
    'gift',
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

export function formatPeakPhrase(peak: PeakId[]): string | null {
  if (peak.length === 0) return null;
  const phrases = peak
    .map((id) => PEAK_OPTIONS.find((opt) => opt.id === id)?.sentencePhrase)
    .filter((v): v is string => Boolean(v));

  if (phrases.length === 0) return null;
  if (phrases.length === 1) return phrases[0];
  return `${phrases[0]} and ${phrases[1]}`;
}
