import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { REASON_OPTIONS, type ReasonChoice } from '../types/onboarding';
import { getReasonReaction } from '../utils/reactions';

interface ReasonScreenProps {
  selectedReason: ReasonChoice | null;
  onSelectReason: (reason: ReasonChoice) => void;
  onNext: () => void;
}

const QUESTION = 'What brings you here today?';

export function ReasonScreen({
  selectedReason,
  onSelectReason,
  onNext,
}: ReasonScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerReaction } =
    useRegaQuestionReaction();

  const handleSelect = (reason: ReasonChoice) => {
    if (selectedReason === reason) return; // Tapping already-selected option does nothing
    onSelectReason(reason);
    triggerReaction(getReasonReaction(reason));
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedReason === null}
      onContinue={onNext}
    >
      <div className="options-list" role="radiogroup" aria-label={QUESTION}>
        {REASON_OPTIONS.map((option) => (
          <OptionCard
            key={option}
            label={option}
            variant="single"
            selected={selectedReason === option}
            onSelect={() => handleSelect(option)}
          />
        ))}
      </div>
    </QuestionStageLayout>
  );
}
