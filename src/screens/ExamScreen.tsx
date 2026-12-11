import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { EXAM_OPTIONS, type ExamId } from '../types/onboarding';
import { getExamReaction } from '../utils/reactions';

interface ExamScreenProps {
  selectedExam: ExamId | null;
  onSelectExam: (exam: ExamId, customLabel?: string | null) => void;
  onNext: () => void;
}

const QUESTION = 'Which exam are you preparing for?';

export function ExamScreen({
  selectedExam,
  onSelectExam,
  onNext,
}: ExamScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerReaction } =
    useRegaQuestionReaction();

  const handleChoose = (examId: ExamId) => {
    if (selectedExam === examId) {
      return;
    }
    onSelectExam(examId, null);
    triggerReaction(getExamReaction(examId));
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedExam === null}
      onContinue={onNext}
    >
      <div className="options-list" role="radiogroup" aria-label={QUESTION}>
        {EXAM_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            variant="single"
            selected={selectedExam === option.id}
            onSelect={() => handleChoose(option.id)}
          />
        ))}
      </div>
    </QuestionStageLayout>
  );
}
