import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { SCREEN_TIME_OPTIONS, type ScreenTimeId } from '../types/onboarding';
import { getScreenTimeReaction } from '../utils/reactions';

interface ScreenTimeScreenProps {
  selectedScreenTime: ScreenTimeId | null;
  onSelectScreenTime: (band: ScreenTimeId) => void;
  onNext: () => void;
}

const QUESTION = 'How much screen time do you get in a day?';

export function ScreenTimeScreen({
  selectedScreenTime,
  onSelectScreenTime,
  onNext,
}: ScreenTimeScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerReaction } =
    useRegaQuestionReaction();

  const handleSelect = (band: ScreenTimeId) => {
    if (selectedScreenTime === band) return; // Tapping already-selected option does nothing
    onSelectScreenTime(band);
    triggerReaction(getScreenTimeReaction(band));
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedScreenTime === null}
      onContinue={onNext}
    >
      <div className="options-list" role="radiogroup" aria-label={QUESTION}>
        {SCREEN_TIME_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            variant="single"
            selected={selectedScreenTime === option.id}
            onSelect={() => handleSelect(option.id)}
          />
        ))}
      </div>
    </QuestionStageLayout>
  );
}
