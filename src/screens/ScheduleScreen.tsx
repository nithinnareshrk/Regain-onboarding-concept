import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import {
  HOME_BY_OPTIONS,
  SCHEDULE_OPTIONS,
  type HomeById,
  type ScheduleId,
} from '../types/onboarding';

interface ScheduleScreenProps {
  selectedSchedule: ScheduleId | null;
  suggestedSchedule: ScheduleId;
  homeBy: HomeById | null;
  onSelectSchedule: (slot: ScheduleId) => void;
  onSelectHomeBy: (time: HomeById | null) => void;
  onNext: () => void;
}

const QUESTION = 'Pick your first study slot.';
const SUGGESTED_COPY =
  "Suggested for you, based on when your phone pulls hardest.";

export function ScheduleScreen({
  selectedSchedule,
  suggestedSchedule,
  homeBy,
  onSelectSchedule,
  onSelectHomeBy,
  onNext,
}: ScheduleScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerNodOnly } =
    useRegaQuestionReaction();

  const hasAnsweredReturnTime = homeBy !== null;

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
      bottomNote="You can edit this later."
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedSchedule === null}
      onContinue={onNext}
    >
      {/* Step 1: Ask when they get back from school/classes */}
      <div className="school-return-card" role="group" aria-label="When are you back from school or classes?">
        <span className="school-return-question">
          When are you back from school or classes?
        </span>
        <div className="home-by-chips">
          {HOME_BY_OPTIONS.map((chip) => {
            const active = homeBy === chip;
            return (
              <button
                key={chip}
                type="button"
                className={`home-by-chip ${active ? 'home-by-chip--active' : ''}`}
                aria-pressed={active}
                onClick={() => handleChipSelect(chip)}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Morning is always enabled; post-school slots stay blurred until return time is chosen */}
      <div className="schedule-slots-wrap">
        <div className="options-list" role="radiogroup" aria-label={QUESTION}>
          {SCHEDULE_OPTIONS.map((option) => {
            const isMorning = option.id === 'morning';
            const isLocked = !isMorning && !hasAnsweredReturnTime;
            const showSuggestion =
              hasAnsweredReturnTime && option.id === suggestedSchedule;

            return (
              <OptionCard
                key={option.id}
                label={option.label}
                badgeText={showSuggestion ? SUGGESTED_COPY : undefined}
                variant="single"
                selected={selectedSchedule === option.id}
                disabled={isLocked}
                blurred={isLocked}
                onSelect={() => handleChooseSlot(option.id)}
              />
            );
          })}
        </div>

        {!hasAnsweredReturnTime ? (
          <div className="schedule-blur-notice" aria-live="polite">
            Pick your return time above to unlock &amp; get a personalized suggestion
          </div>
        ) : null}
      </div>
    </QuestionStageLayout>
  );
}
