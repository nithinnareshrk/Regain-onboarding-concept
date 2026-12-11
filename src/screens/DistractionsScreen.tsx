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
  isSchool: boolean;
  proLineAlreadyShown: boolean;
  onToggleDistraction: (item: DistractionId | 'none') => void;
  onMarkProLineShown: () => void;
  noneSelected: boolean;
  onNext: () => void;
}

const QUESTION = 'What distracts you?';
const YOUTUBE_OVERLAP_PRO_ONCE =
  'YouTube helps you learn and pulls you away. With Pro, lectures stay open and the rest gets blocked.';

export function DistractionsScreen({
  selectedDistractions,
  studyApps,
  isSchool,
  proLineAlreadyShown,
  onToggleDistraction,
  onMarkProLineShown,
  noneSelected,
  onNext,
}: DistractionsScreenProps) {
  const [gestureSeq, setGestureSeq] = useState(0);
  const [gestureMode, setGestureMode] = useState<RegaGestureMode>('nod');
  const [expression, setExpression] = useState<RegaBaseExpression>('listening');
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  // School exams (class10/11/12) always get the YouTube Pro pill & say-once line when selecting YouTube videos;
  // self-study exams get it when studyApps includes YouTube lectures.
  const eligibleForYouTubePro =
    isSchool || studyApps.includes('youtube_lectures');

  const triggerGesture = () => {
    setGestureSeq((prev) => {
      const next = prev + 1;
      setGestureMode(next % 2 === 1 ? 'nod' : 'tilt');
      return next;
    });
  };

  const handleToggle = (id: DistractionId) => {
    const isSelecting = !selectedDistractions.includes(id);
    onToggleDistraction(id);
    triggerGesture();

    if (
      id === 'youtube' &&
      isSelecting &&
      eligibleForYouTubePro &&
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
      continueDisabled={selectedDistractions.length === 0 && !noneSelected}
      onContinue={onNext}
    >
      <div className="options-list" role="group" aria-label={QUESTION}>
        {DISTRACTION_OPTIONS.map((option) => {
          const isSelected = selectedDistractions.includes(option.id);
          const showProPill =
            option.id === 'youtube' && eligibleForYouTubePro && isSelected;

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
        <OptionCard
          label="None"
          variant="multi"
          selected={noneSelected}
          onSelect={() => {
            onToggleDistraction('none');
            triggerGesture();
            setBubbleText(null);
            setExpression('listening');
          }}
        />
      </div>
    </QuestionStageLayout>
  );
}
