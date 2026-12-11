import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import type { ExamPreparingChoice } from '../types/onboarding';

interface PivotScreenProps {
  value: ExamPreparingChoice | null;
  onSelect: (choice: ExamPreparingChoice) => void;
  onNext: () => void;
}

const QUESTION = 'Are you preparing for any exam?';

export function PivotScreen({ value, onSelect, onNext }: PivotScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerNodOnly } =
    useRegaQuestionReaction();

  const handleChoose = (choice: ExamPreparingChoice) => {
    if (value === choice) return; // Tapping already-selected option does nothing
    onSelect(choice);
    triggerNodOnly();
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={value === null}
      onContinue={onNext}
    >
      <div className="options-list" role="radiogroup" aria-label={QUESTION}>
        <OptionCard
          label="Yes"
          variant="single"
          selected={value === 'yes'}
          onSelect={() => handleChoose('yes')}
        />
        <OptionCard
          label="No"
          variant="single"
          selected={value === 'no'}
          onSelect={() => handleChoose('no')}
        />
      </div>
    </QuestionStageLayout>
  );
}
