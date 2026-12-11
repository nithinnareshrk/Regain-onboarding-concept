import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { DISTRACTION_OPTIONS, type DistractionId } from '../types/onboarding';

interface DistractionsScreenProps {
  selectedDistractions: DistractionId[];
  onToggleDistraction: (item: DistractionId) => void;
  onNext: () => void;
}

const QUESTION = 'What distracts you?';

export function DistractionsScreen({
  selectedDistractions,
  onToggleDistraction,
  onNext,
}: DistractionsScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerNodOnly } =
    useRegaQuestionReaction();

  const handleToggle = (id: DistractionId) => {
    onToggleDistraction(id);
    triggerNodOnly();
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      hint="Select all that apply"
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedDistractions.length === 0}
      onContinue={onNext}
    >
      <div className="options-list" role="group" aria-label={QUESTION}>
        {DISTRACTION_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            variant="multi"
            selected={selectedDistractions.includes(option.id)}
            onSelect={() => handleToggle(option.id)}
          />
        ))}
      </div>
    </QuestionStageLayout>
  );
}
