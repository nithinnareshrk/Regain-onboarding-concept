import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import {
  BASE_HOME_BY_OPTIONS,
  NON_SCHOOL_HOME_BY_OPTIONS,
  getFirstSlotSuggestion,
  getPlannedDailyHours,
  getScheduleDisplayLabel,
  getScheduleOptionsForHomeBy,
  getSecondSlotSuggestion,
  type GoalHours,
  type HomeById,
  type PeakId,
  type ScheduleId,
} from '../types/onboarding';

interface ScheduleScreenProps {
  selectedSchedule: ScheduleId | null;
  suggestedSchedule: ScheduleId;
  secondSchedule: ScheduleId | null;
  secondScheduleDismissed: boolean;
  goal: GoalHours | null;
  homeBy: HomeById | null;
  peak: PeakId[];
  isNonSchool: boolean;
  onSelectSchedule: (slot: ScheduleId) => void;
  onSelectSecondSchedule: (slot: ScheduleId | null) => void;
  onSkipSecondSchedule: () => void;
  onSelectHomeBy: (time: HomeById | null) => void;
  onNext: () => void;
}

const QUESTION = 'Pick your first study slot.';

export function ScheduleScreen({
  selectedSchedule,
  suggestedSchedule,
  secondSchedule,
  secondScheduleDismissed,
  goal,
  homeBy,
  peak,
  isNonSchool,
  onSelectSchedule,
  onSelectSecondSchedule,
  onSkipSecondSchedule,
  onSelectHomeBy,
  onNext,
}: ScheduleScreenProps) {
  const prefersReduced = useReducedMotion();
  const {
    expression,
    bubbleText,
    gestureSeq,
    gestureMode,
    triggerReaction,
    triggerNodOnly,
  } = useRegaQuestionReaction();

  const secondSlotCardRef = useRef<HTMLDivElement | null>(null);
  const hasAnsweredReturnTime = homeBy !== null;

  const scheduleOptions = useMemo(
    () => getScheduleOptionsForHomeBy(homeBy, peak),
    [homeBy, peak]
  );

  const firstSuggestion = useMemo(
    () => getFirstSlotSuggestion(peak, homeBy),
    [peak, homeBy]
  );

  const secondSuggestion = useMemo(
    () => getSecondSlotSuggestion(selectedSchedule, peak, homeBy, goal),
    [selectedSchedule, peak, homeBy, goal]
  );

  const [draftSecondSlotId, setDraftSecondSlotId] = useState<ScheduleId | null>(null);

  useEffect(() => {
    if (secondSuggestion) {
      setDraftSecondSlotId(secondSuggestion.suggestedOption.id);
    } else {
      setDraftSecondSlotId(null);
    }
  }, [secondSuggestion]);

  const showSecondSlotSection =
    hasAnsweredReturnTime && selectedSchedule !== null && secondSuggestion !== null;

  useEffect(() => {
    if (
      showSecondSlotSection &&
      !secondScheduleDismissed &&
      goal !== null &&
      goal >= 4 &&
      secondSlotCardRef.current
    ) {
      const id = window.setTimeout(() => {
        secondSlotCardRef.current?.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }, 180);
      return () => window.clearTimeout(id);
    }
  }, [goal, prefersReduced, secondScheduleDismissed, showSecondSlotSection]);

  const chipQuestion = isNonSchool
    ? 'When do your classes end?'
    : 'When are you back from school or classes?';

  const timeChips: readonly HomeById[] = isNonSchool
    ? NON_SCHOOL_HOME_BY_OPTIONS
    : BASE_HOME_BY_OPTIONS;

  const plannedDailyHours = getPlannedDailyHours(selectedSchedule, secondSchedule);
  const coreBlocksLocked = (goal === 6 || goal === 8) && plannedDailyHours === 4;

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

  const handleAddSecondSlot = (slotToCommit?: ScheduleId) => {
    if (!secondSuggestion) return;
    const chosen =
      slotToCommit ?? draftSecondSlotId ?? secondSuggestion.suggestedOption.id;
    onSelectSecondSchedule(chosen);
    triggerReaction({
      initialExpression: 'smile',
      text: 'Two focused blocks locked in—spaced so you stay fresh.',
    });
  };

  const handleSkipSecond = () => {
    onSkipSecondSchedule();
    triggerNodOnly();
  };

  const activeDraftId =
    secondSchedule ??
    draftSecondSlotId ??
    secondSuggestion?.suggestedOption.id ??
    null;

  return (
    <QuestionStageLayout
      question={QUESTION}
      hint="2-hour focus block • You can edit this anytime."
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedSchedule === null}
      onContinue={onNext}
    >
      {/* Step 1: Return / classes-end time */}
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

      {/* Step 2: Primary 2-hour study slot */}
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
              const isPrimarySuggested =
                (hasAnsweredReturnTime && option.id === suggestedSchedule) ||
                (!hasAnsweredReturnTime &&
                  isMorning &&
                  firstSuggestion.slotId === 'morning');
              const isSecondaryHighlight =
                hasAnsweredReturnTime &&
                !isPrimarySuggested &&
                firstSuggestion.secondaryHighlight?.slotId === option.id;

              const badgeText = isPrimarySuggested
                ? firstSuggestion.reasonCopy
                : isSecondaryHighlight
                ? firstSuggestion.secondaryHighlight?.reasonCopy
                : undefined;

              return (
                <OptionCard
                  key={option.id}
                  label={option.label}
                  badgeText={badgeText}
                  pillTag={isPrimarySuggested ? 'Suggested' : undefined}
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

      {/* Step 3: Dynamically revealed Optional Second Study Slot */}
      <AnimatePresence initial={false}>
        {showSecondSlotSection && secondSuggestion ? (
          <motion.div
            key="optional-second-slot"
            ref={secondSlotCardRef}
            className="second-slot-card"
            data-second-slot-state={
              secondSchedule
                ? 'added'
                : secondScheduleDismissed
                ? 'skipped'
                : 'suggested'
            }
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReduced ? 0 : 0.22, ease: 'easeOut' }}
            aria-label="Optional second study slot"
          >
            {secondScheduleDismissed && !secondSchedule ? (
              <div className="second-slot-collapsed-row">
                <div className="second-slot-collapsed-copy">
                  <span className="second-slot-optional-pill">Optional</span>
                  <span>Second slot skipped ({plannedDailyHours} hrs/day)</span>
                </div>
                <button
                  type="button"
                  className="second-slot-inline-link"
                  onClick={() => handleAddSecondSlot()}
                >
                  Add second slot
                </button>
              </div>
            ) : (
              <>
                <div className="second-slot-header">
                  <div className="second-slot-title-group">
                    <span className="second-slot-title">
                      {secondSchedule ? 'Second study slot added' : 'Second study slot'}
                    </span>
                    <span className="second-slot-optional-pill">Optional</span>
                  </div>
                  <span className="second-slot-hours-pill">
                    {coreBlocksLocked ? '4 hrs/day locked in' : `${plannedDailyHours} hrs/day`}
                  </span>
                </div>

                <p className="second-slot-reason">
                  {coreBlocksLocked
                    ? 'Starting with your 2 core blocks — add more anytime in Regain.'
                    : secondSuggestion.reasonCopy}
                </p>

                {secondSuggestion.availableOptions.length > 1 ? (
                  <div
                    className="second-slot-choices"
                    role="radiogroup"
                    aria-label="Choose optional second 2-hour slot"
                  >
                    {secondSuggestion.availableOptions.map((opt) => {
                      const isPicked = activeDraftId === opt.id;
                      const isTopPick =
                        opt.id === secondSuggestion.suggestedOption.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={isPicked}
                          className={`second-slot-chip ${
                            isPicked ? 'second-slot-chip--selected' : ''
                          }`}
                          onClick={() => {
                            setDraftSecondSlotId(opt.id);
                            if (secondSchedule !== null) {
                              onSelectSecondSchedule(opt.id);
                              triggerNodOnly();
                            }
                          }}
                        >
                          <span>{opt.label}</span>
                          {isTopPick ? (
                            <span className="second-slot-chip-star">Suggested</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className={`second-slot-single-preview${secondSchedule ? ' second-slot-chip--selected' : ''}`}>
                    <span className="second-slot-single-time">
                      {secondSuggestion.suggestedOption.label}
                    </span>
                    <span className="second-slot-chip-star">Suggested</span>
                  </div>
                )}

                <div className="second-slot-actions">
                  {secondSchedule ? (
                    <>
                      <span className="second-slot-confirmed-tag">
                        ✓ {getScheduleDisplayLabel(secondSchedule, homeBy)} locked in
                      </span>
                      <button
                        type="button"
                        className="second-slot-skip-btn"
                        onClick={handleSkipSecond}
                      >
                        Skip for now
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="second-slot-add-btn"
                        onClick={() => handleAddSecondSlot()}
                      >
                        Add second slot
                      </button>
                      <button
                        type="button"
                        className="second-slot-skip-btn"
                        onClick={handleSkipSecond}
                      >
                        Skip for now
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </QuestionStageLayout>
  );
}
