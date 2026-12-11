import { useRef } from 'react';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { GOAL_STOPS, type GoalHours } from '../types/onboarding';
import { getGoalReaction } from '../utils/reactions';

interface GoalScreenProps {
  selectedGoal: GoalHours | null;
  studyPhrase: string;
  onSelectGoal: (hours: GoalHours) => void;
  onNext: () => void;
}

const QUESTION = "What's your daily study goal?";

export function GoalScreen({
  selectedGoal,
  studyPhrase,
  onSelectGoal,
  onNext,
}: GoalScreenProps) {
  const { expression, bubbleText, gestureSeq, gestureMode, triggerReaction } =
    useRegaQuestionReaction();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const commitGoal = (hours: GoalHours) => {
    if (selectedGoal === hours) return; // Tapping already-selected value does nothing
    onSelectGoal(hours);
    triggerReaction(getGoalReaction(hours));
  };

  const snapFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (GOAL_STOPS.length - 1));
    const snapped = GOAL_STOPS[idx];
    if (snapped) commitGoal(snapped);
  };

  const activeIndex = selectedGoal ? GOAL_STOPS.indexOf(selectedGoal) : -1;
  const fillPercent =
    activeIndex >= 0 ? (activeIndex / (GOAL_STOPS.length - 1)) * 100 : 0;

  return (
    <QuestionStageLayout
      question={QUESTION}
      hint={`Daily focus target for ${studyPhrase}`}
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedGoal === null}
      onContinue={onNext}
    >
      <div className="goal-dial-card">
        <div className="goal-large-readout" aria-live="polite">
          {selectedGoal !== null ? (
            <>
              <span className="goal-large-number">{selectedGoal}</span>
              <span className="goal-large-unit">hours / day</span>
            </>
          ) : (
            <span className="goal-unselected-prompt">Slide or tap a stop below</span>
          )}
        </div>

        {/* Snapping slider track */}
        <div
          ref={trackRef}
          className="goal-slider-track-hit"
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            snapFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            snapFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          <div className="goal-slider-rail">
            {activeIndex >= 0 ? (
              <div
                className="goal-slider-fill"
                style={{ width: `${fillPercent}%` }}
              />
            ) : null}

            {GOAL_STOPS.map((stop, idx) => {
              const pct = (idx / (GOAL_STOPS.length - 1)) * 100;
              const isReached = activeIndex >= idx;
              return (
                <span
                  key={stop}
                  className={`goal-rail-tick ${isReached ? 'goal-rail-tick--lit' : ''}`}
                  style={{ left: `${pct}%` }}
                />
              );
            })}

            {activeIndex >= 0 ? (
              <span
                className="goal-slider-thumb"
                style={{ left: `${fillPercent}%` }}
                aria-hidden="true"
              />
            ) : null}
          </div>
        </div>

        {/* Accessible 48px snapping stop buttons */}
        <div className="goal-stops-row" role="radiogroup" aria-label={QUESTION}>
          {GOAL_STOPS.map((hours) => {
            const selected = selectedGoal === hours;
            return (
              <button
                key={hours}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`goal-stop-btn ${selected ? 'goal-stop-btn--selected' : ''}`}
                onClick={() => commitGoal(hours)}
              >
                {hours} hrs
              </button>
            );
          })}
        </div>
      </div>
    </QuestionStageLayout>
  );
}
