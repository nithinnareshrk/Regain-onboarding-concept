import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import {
  BASE_HOME_BY_OPTIONS,
  NON_SCHOOL_HOME_BY_OPTIONS,
  getScheduleOptionsForHomeBy,
  getScheduleSuggestionCopy,
  type HomeById,
  type ScheduleId,
} from '../types/onboarding';

interface ScheduleScreenProps {
  selectedSchedule: ScheduleId | null;
  suggestedSchedule: ScheduleId;
  homeBy: HomeById | null;
  isNonSchool: boolean;
  onSelectSchedule: (slot: ScheduleId) => void;
  onSelectHomeBy: (time: HomeById | null) => void;
  onNext: () => void;
}

const QUESTION = 'Pick your first study slot.';

export function ScheduleScreen({
  selectedSchedule,
  suggestedSchedule,
  homeBy,
  isNonSchool,
  onSelectSchedule,
  onSelectHomeBy,
  onNext,
}: ScheduleScreenProps) {
  const prefersReduced = useReducedMotion();
  const { expression, bubbleText, gestureSeq, gestureMode, triggerNodOnly } =
    useRegaQuestionReaction();

  const hasAnsweredReturnTime = homeBy !== null;
  const scheduleOptions = getScheduleOptionsForHomeBy(homeBy);
  const suggestionCopy = getScheduleSuggestionCopy(homeBy, suggestedSchedule);

  const chipQuestion = isNonSchool
    ? 'When do your classes end?'
    : 'When are you back from school or classes?';

  const timeChips: readonly HomeById[] = isNonSchool
    ? NON_SCHOOL_HOME_BY_OPTIONS
    : BASE_HOME_BY_OPTIONS;

  const handleChooseSlot = (slot: ScheduleId) => {
    if (selectedSchedule === slot) return;
    onSelectSchedule(slot);
    triggerNodOnly();
  };

  const handleChipSelect = (chip: HomeById) => {
    const next = homeBy === chip ? null : chip;
    onSelectHomeBy(next);
    triggerNodOnly();
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      hint="You can edit this later."
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedSchedule === null}
      onContinue={onNext}
    >
      {/* Step 1: Ask when school/classes end (plus "I study at home" on non-school exams) */}
      <div className="school-return-card" role="group" aria-label={chipQuestion}>
        <span className="school-return-question">{chipQuestion}</span>
        <div className="home-by-chips">
          {timeChips.map((chip) => {
            const active = homeBy === chip;
            const isStudyAtHome = chip === 'I study at home';
            return (
              <button
                key={chip}
                type="button"
                className={`home-by-chip ${active ? 'home-by-chip--active' : ''} ${
                  isStudyAtHome ? 'home-by-chip--wide' : ''
                }`}
                aria-pressed={active}
                onClick={() => handleChipSelect(chip)}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Recompute ALL slots with a quick transition when home-by time changes */}
      <div className="schedule-slots-wrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={homeBy ?? 'unset'}
            className="options-list"
            role="radiogroup"
            aria-label={QUESTION}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.15, ease: 'easeOut' }}
          >
            {scheduleOptions.map((option) => {
              const isMorning = option.id === 'morning';
              const isLocked = !isMorning && !hasAnsweredReturnTime;
              const showSuggestion =
                hasAnsweredReturnTime && option.id === suggestedSchedule;

              return (
                <OptionCard
                  key={option.id}
                  label={option.label}
                  badgeText={showSuggestion ? suggestionCopy : undefined}
                  variant="single"
                  selected={selectedSchedule === option.id}
                  disabled={isLocked}
                  blurred={isLocked}
                  onSelect={() => handleChooseSlot(option.id)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>

        {!hasAnsweredReturnTime ? (
          <div className="schedule-blur-notice" aria-live="polite">
            {isNonSchool
              ? 'Pick when classes end above to unlock & get a suggested slot'
              : 'Pick your return time above to unlock & get a personalized suggestion'}
          </div>
        ) : null}
      </div>
    </QuestionStageLayout>
  );
}
