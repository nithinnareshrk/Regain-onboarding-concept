import { useEffect, type ReactNode } from 'react';
import type { RegaGestureMode } from './RegaAvatar';
import { useRegaDock } from '../context/RegaDockContext';
import type { RegaBaseExpression } from '../types/onboarding';
import { audioManager } from '../utils/audioManager';

interface QuestionStageLayoutProps {
  question: string;
  hint?: string;
  bottomNote?: string;
  children: ReactNode;
  regaExpression: RegaBaseExpression;
  regaBubbleText: string | null;
  regaBubbleBadge?: string | null;
  regaGestureSeq: number;
  regaGestureMode: RegaGestureMode;
  continueDisabled?: boolean;
  onContinue: () => void;
  continueLabel?: string;
}

export function QuestionStageLayout({
  question,
  hint,
  bottomNote,
  children,
  regaExpression,
  regaBubbleText,
  regaBubbleBadge = null,
  regaGestureSeq,
  regaGestureMode,
  continueDisabled = false,
  onContinue,
  continueLabel = 'Continue',
}: QuestionStageLayoutProps) {
  useEffect(() => {
    audioManager.speakTTS(question);
    return () => {
      audioManager.stopVoice();
    };
  }, [question]);

  useRegaDock({
    visible: true,
    expression: regaExpression,
    bubbleText: regaBubbleText,
    bubbleBadge: regaBubbleBadge,
    gestureSeq: regaGestureSeq,
    gestureMode: regaGestureMode,
  });

  return (
    <div className="screen-container">
      {/* Fixed question heading at the top */}
      <div className="question-fixed-header">
        <h1 className="question-heading">{question}</h1>
        {hint ? <p className="question-hint">{hint}</p> : null}
      </div>

      {/* Scrollable options flow full-height behind the persistent anchored Rega circle */}
      <div className="question-stage-body">
        <div className="question-options-middle">
          {children}
          {bottomNote ? <p className="note-under-options">{bottomNote}</p> : null}
        </div>
        <div className="question-bottom-fade" aria-hidden="true" />
      </div>

      {/* Bottom primary button */}
      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={continueDisabled}
          onClick={onContinue}
        >
          {continueLabel}
        </button>
      </div>
    </div>
  );
}
