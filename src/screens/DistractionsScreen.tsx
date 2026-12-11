import { useState } from 'react';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import type { RegaGestureMode } from '../components/RegaAvatar';
import {
  DISTRACTION_OPTIONS,
  type DistractionId,
  type RegaBaseExpression,
  type StudyAppId,
} from '../types/onboarding';
import { audioManager } from '../utils/audioManager';

interface DistractionsScreenProps {
  selectedDistractions: DistractionId[];
  studyApps: StudyAppId[];
  proLineAlreadyShown: boolean;
  onToggleDistraction: (item: DistractionId) => void;
  onMarkProLineShown: () => void;
  onNext: () => void;
}

const QUESTION = 'What distracts you?';
const YOUTUBE_OVERLAP_PRO_ONCE =
  'YouTube helps you learn and pulls you away. With Pro, lectures stay open and the rest gets blocked.';

export function DistractionsScreen({
  selectedDistractions,
  studyApps,
  proLineAlreadyShown,
  onToggleDistraction,
  onMarkProLineShown,
  onNext,
}: DistractionsScreenProps) {
  const [gestureSeq, setGestureSeq] = useState(0);
  const [gestureMode, setGestureMode] = useState<RegaGestureMode>('nod');
  const [expression, setExpression] = useState<RegaBaseExpression>('listening');
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const hasYouTubeStudy = studyApps.includes('youtube_lectures');

  const handleToggle = (id: DistractionId) => {
    const isSelecting = !selectedDistractions.includes(id);
    onToggleDistraction(id);

    setGestureSeq((prev) => {
      const next = prev + 1;
      setGestureMode(next % 2 === 1 ? 'nod' : 'tilt');
      return next;
    });

    // Only if student selects "YouTube videos" AND studyApps includes YouTube lectures, say Pro line ONCE
    if (
      id === 'youtube' &&
      isSelecting &&
      hasYouTubeStudy &&
      !proLineAlreadyShown
    ) {
      onMarkProLineShown();
      setExpression('smile');
      setBubbleText(YOUTUBE_OVERLAP_PRO_ONCE);
      audioManager.speakTTS(YOUTUBE_OVERLAP_PRO_ONCE);
      return;
    }

    // Otherwise no Pro line — standard nod with listening expression
    if (id === 'youtube' && !isSelecting) {
      setBubbleText(null);
      setExpression('listening');
    } else if (bubbleText !== null) {
      setBubbleText(null);
      setExpression('listening');
    }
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
        {DISTRACTION_OPTIONS.map((option) => {
          const isSelected = selectedDistractions.includes(option.id);
          const showProPill =
            option.id === 'youtube' && hasYouTubeStudy && isSelected;

          return (
            <OptionCard
              key={option.id}
              label={option.label}
              pillTag={showProPill ? 'Pro' : undefined}
              variant="multi"
              selected={isSelected}
              onSelect={() => handleToggle(option.id)}
            />
          );
        })}
      </div>
    </QuestionStageLayout>
  );
}
