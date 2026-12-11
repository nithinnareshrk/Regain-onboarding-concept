import { useState } from 'react';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import type { RegaGestureMode } from '../components/RegaAvatar';
import {
  STUDY_APP_OPTIONS,
  type RegaBaseExpression,
  type StudyAppId,
} from '../types/onboarding';
import { audioManager } from '../utils/audioManager';

interface StudyAppsScreenProps {
  selectedStudyApps: StudyAppId[];
  proLineAlreadyShown: boolean;
  onToggleStudyApp: (app: StudyAppId) => void;
  onMarkProLineShown: () => void;
  onNext: () => void;
}

export const STUDY_APPS_QUESTION = 'Which apps help you study?';
export const STUDY_APPS_REACTION = "Good to know. I won't block what you study with.";
export const YOUTUBE_LECTURES_PRO_ONCE =
  'Lectures on YouTube, got it. With Pro, I can keep just the lecture videos open.';

export function StudyAppsScreen({
  selectedStudyApps,
  proLineAlreadyShown,
  onToggleStudyApp,
  onMarkProLineShown,
  onNext,
}: StudyAppsScreenProps) {
  const [gestureSeq, setGestureSeq] = useState(0);
  const [gestureMode, setGestureMode] = useState<RegaGestureMode>('nod');
  const [bubbleText, setBubbleText] = useState<string | null>(() =>
    selectedStudyApps.length > 0 ? STUDY_APPS_REACTION : null
  );

  const hasSelection = selectedStudyApps.length > 0;
  const expression: RegaBaseExpression = hasSelection ? 'smile' : 'listening';

  const handleToggle = (id: StudyAppId) => {
    const isSelecting = !selectedStudyApps.includes(id);
    const willBeEmpty =
      !isSelecting && selectedStudyApps.length === 1 && selectedStudyApps[0] === id;

    onToggleStudyApp(id);
    setGestureSeq((prev) => {
      const next = prev + 1;
      setGestureMode(next % 2 === 1 ? 'nod' : 'tilt');
      return next;
    });

    if (willBeEmpty) {
      setBubbleText(null);
      return;
    }

    // Say the YouTube lectures Pro line ONCE only (no pill, no popup)
    if (id === 'youtube_lectures' && isSelecting && !proLineAlreadyShown) {
      onMarkProLineShown();
      setBubbleText(YOUTUBE_LECTURES_PRO_ONCE);
      audioManager.speakTTS(YOUTUBE_LECTURES_PRO_ONCE);
      return;
    }

    setBubbleText(STUDY_APPS_REACTION);
    if (isSelecting) {
      audioManager.speakTTS(STUDY_APPS_REACTION);
    }
  };

  return (
    <QuestionStageLayout
      question={STUDY_APPS_QUESTION}
      hint="Select all that apply"
      regaExpression={expression}
      regaBubbleText={hasSelection ? bubbleText : null}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={!hasSelection}
      onContinue={onNext}
    >
      <div className="options-list" role="group" aria-label={STUDY_APPS_QUESTION}>
        {STUDY_APP_OPTIONS.map((option) => (
          <OptionCard
            key={option.id}
            label={option.label}
            variant="multi"
            selected={selectedStudyApps.includes(option.id)}
            onSelect={() => handleToggle(option.id)}
          />
        ))}
      </div>
    </QuestionStageLayout>
  );
}
