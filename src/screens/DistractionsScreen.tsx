import { useState } from 'react';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import {
  DISTRACTION_OPTIONS,
  type DistractionId,
} from '../types/onboarding';
import { audioManager } from '../utils/audioManager';

interface DistractionsScreenProps {
  selectedDistractions: DistractionId[];
  onToggleDistraction: (item: DistractionId | 'none') => void;
  noneSelected: boolean;
  onNext: () => void;
}

const QUESTION = 'What distracts you?';
const YOUTUBE_PRO_LINE =
  'Got it. With Pro, I can block Shorts and distracting videos while keeping study lectures open.';
const DISTRACTIONS_PRO_LINE =
  'Got it. With Pro, I can block these distractions automatically during your study blocks.';

function getProLine(distractions: DistractionId[]): string | null {
  if (distractions.some((id) => id === 'youtube' || id === 'shorts')) return YOUTUBE_PRO_LINE;
  return distractions.length ? DISTRACTIONS_PRO_LINE : null;
}

export function DistractionsScreen({
  selectedDistractions,
  onToggleDistraction,
  noneSelected,
  onNext,
}: DistractionsScreenProps) {
  const [gestureSeq, setGestureSeq] = useState(0);
  const bubbleText = getProLine(selectedDistractions);

  const handleToggle = (id: DistractionId | 'none') => {
    const next = id === 'none'
      ? []
      : selectedDistractions.includes(id)
        ? selectedDistractions.filter((item) => item !== id)
        : [...selectedDistractions, id];

    onToggleDistraction(id);
    setGestureSeq((previous) => previous + 1);

    const nextLine = getProLine(next);
    if (nextLine === bubbleText) return;
    if (nextLine) audioManager.speakTTS(nextLine);
    else audioManager.stopVoice();
  };

  return (
    <QuestionStageLayout
      question={QUESTION}
      hint="Select all that apply"
      regaExpression={bubbleText ? 'smile' : 'listening'}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureSeq % 2 ? 'nod' : 'tilt'}
      continueDisabled={selectedDistractions.length === 0 && !noneSelected}
      onContinue={onNext}
    >
      <div className="options-list" role="group" aria-label={QUESTION}>
        {DISTRACTION_OPTIONS.map((option) => {
          const isSelected = selectedDistractions.includes(option.id);
          return (
            <OptionCard
              key={option.id}
              label={option.label}
              pillTag={option.id === 'youtube' ? 'Pro' : undefined}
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
          onSelect={() => handleToggle('none')}
        />
      </div>
    </QuestionStageLayout>
  );
}
