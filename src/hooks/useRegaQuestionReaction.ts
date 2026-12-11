import { useCallback, useEffect, useRef, useState } from 'react';
import type { RegaGestureMode } from '../components/RegaAvatar';
import type { RegaBaseExpression } from '../types/onboarding';
import { audioManager } from '../utils/audioManager';
import type { ReactionSpec } from '../utils/reactions';

const TWO_STEP_SWAP_MS = 230; // + 150ms crossfade = 380ms (< 500ms total)

export function useRegaQuestionReaction() {
  const [expression, setExpression] = useState<RegaBaseExpression>('listening');
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [gestureSeq, setGestureSeq] = useState<number>(0);
  const [gestureMode, setGestureMode] = useState<RegaGestureMode>('nod');
  const timerRef = useRef<number | null>(null);

  const cancelPending = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelPending();
  }, [cancelPending]);

  /**
   * Used on Pivot, Distractions, Peak Time, and Schedule:
   * Quick nod (alternating nod / slight head-tilt) on each tap, no expression change, no bubble.
   */
  const triggerNodOnly = useCallback(() => {
    cancelPending();
    setGestureSeq((prev) => {
      const next = prev + 1;
      setGestureMode(next % 2 === 1 ? 'nod' : 'tilt');
      return next;
    });
  }, [cancelPending]);

  /**
   * Used on Exam, Screen Time, and Goal:
   * Cancels any previous reaction immediately, alternates nod/head-tilt, swaps expression + bubble,
   * and holds final expression until the student leaves the screen.
   */
  const triggerReaction = useCallback(
    (spec: ReactionSpec) => {
      cancelPending();
      setExpression(spec.initialExpression);
      setBubbleText(spec.text);
      audioManager.speakTTS(spec.text);
      setGestureSeq((prev) => {
        const next = prev + 1;
        setGestureMode(next % 2 === 1 ? 'nod' : 'tilt');
        return next;
      });

      if (spec.finalExpression) {
        const target = spec.finalExpression;
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          setExpression(target);
        }, TWO_STEP_SWAP_MS);
      }
    },
    [cancelPending]
  );

  return {
    expression,
    bubbleText,
    gestureSeq,
    gestureMode,
    triggerNodOnly,
    triggerReaction,
  };
}
