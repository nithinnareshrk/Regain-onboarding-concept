import { useState } from 'react';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import type { RegaGestureMode } from '../components/RegaAvatar';
import {
  DISTRACTION_OPTIONS,
  STUDY_APP_OPTIONS,
  type DistractionId,
  type RegaBaseExpression,
  type StudyAppId,
} from '../types/onboarding';
import { audioManager } from '../utils/audioManager';
import { STUDY_APPS_QUESTION, STUDY_APPS_REACTION, YOUTUBE_LECTURES_PRO_ONCE } from './StudyAppsScreen';

interface DistractionsScreenProps {
  selectedDistractions: DistractionId[];
  studyApps: StudyAppId[];
  isSchool: boolean;
  proLineAlreadyShown: boolean;
  onToggleDistraction: (item: DistractionId) => void;
  onMarkProLineShown: () => void;
  studyAppPicker?: {
    proLineAlreadyShown: boolean;
    onToggle: (app: StudyAppId) => void;
    onMarkProLineShown: () => void;
  };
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
  studyAppPicker,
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

  const handleToggleStudyApp = (id: StudyAppId) => {
    if (!studyAppPicker) return;
    const isSelecting = !studyApps.includes(id);
    studyAppPicker.onToggle(id);
    triggerGesture();

    const isEmpty = !isSelecting && studyApps.length === 1;
    const showProLine = id === 'youtube_lectures' && isSelecting && !studyAppPicker.proLineAlreadyShown;
    if (showProLine) studyAppPicker.onMarkProLineShown();
    const reaction = showProLine ? YOUTUBE_LECTURES_PRO_ONCE : STUDY_APPS_REACTION;
    setExpression(isEmpty ? 'listening' : 'smile');
    setBubbleText(isEmpty ? null : reaction);
    if (isSelecting) audioManager.speakTTS(reaction);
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
      question={studyAppPicker ? 'Which apps help or distract you?' : QUESTION}
      hint="Select all that apply"
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedDistractions.length === 0 || (Boolean(studyAppPicker) && studyApps.length === 0)}
      onContinue={onNext}
    >
      {studyAppPicker && (
        <div className="options-list" role="group" aria-labelledby="study-apps-question">
          <h2 id="study-apps-question" className="paired-question-heading">{STUDY_APPS_QUESTION}</h2>
          {STUDY_APP_OPTIONS.map((option) => (
            <OptionCard
              key={option.id}
              label={option.label}
              variant="multi"
              selected={studyApps.includes(option.id)}
              onSelect={() => handleToggleStudyApp(option.id)}
            />
          ))}
        </div>
      )}
      <div className="options-list" role="group" aria-label={QUESTION}>
        {studyAppPicker && <h2 className="paired-question-heading">{QUESTION}</h2>}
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
      </div>
    </QuestionStageLayout>
  );
}
