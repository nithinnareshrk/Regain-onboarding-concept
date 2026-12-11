import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { PEAK_OPTIONS, type PeakId } from '../types/onboarding';

interface PeakTimeScreenProps {
  selectedPeaks: PeakId[];
  onTogglePeak: (peak: PeakId) => void;
  onNext: () => void;
}

const QUESTION = 'When do you reach for your phone most?';

export function PeakTimeScreen({
  selectedPeaks,
  onTogglePeak,
  onNext,
}: PeakTimeScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerNodOnly } =
    useRegaQuestionReaction();

  const handleToggle = (peak: PeakId) => {
    onTogglePeak(peak);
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
      continueDisabled={selectedPeaks.length === 0}
      onContinue={onNext}
    >
      <div className="options-list" role="group" aria-label={QUESTION}>
        {PEAK_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            variant="multi"
            selected={selectedPeaks.includes(option.id)}
            onSelect={() => handleToggle(option.id)}
          />
        ))}
      </div>
    </QuestionStageLayout>
  );
}
