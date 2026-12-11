import { useEffect, useRef, useState } from 'react';
import { useRegaDock } from '../context/RegaDockContext';
import type { GoalHours } from '../types/onboarding';

interface FocusTimerScreenProps {
  selectedGoal: GoalHours | null;
  onNext: () => void;
}

const DISPLAY_SECONDS_TOTAL = 120; // 02:00 shown on dial
const DEMO_DURATION_MS = 8000; // ~8 seconds at demo speed
const RING_RADIUS = 108;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimerScreen({ selectedGoal, onNext }: FocusTimerScreenProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);

  useRegaDock({ visible: true, expression: 'celebrating' });

  const pausedRef = useRef(false);
  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;

  useEffect(() => {
    let rafId: number | null = null;
    let advanceTimeout: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (!pausedRef.current && !completedRef.current) {
        const nextElapsed = Math.min(DEMO_DURATION_MS, elapsedRef.current + dt);
        elapsedRef.current = nextElapsed;
        setElapsedMs(nextElapsed);

        if (nextElapsed >= DEMO_DURATION_MS) {
          completedRef.current = true;
          advanceTimeout = window.setTimeout(() => {
            onNextRef.current();
          }, 320);
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (advanceTimeout !== null) window.clearTimeout(advanceTimeout);
    };
  }, []);

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  const remainingRatio = Math.max(0, 1 - elapsedMs / DEMO_DURATION_MS);
  const displayedSeconds = DISPLAY_SECONDS_TOTAL * remainingRatio;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - remainingRatio);

  return (
    <div className="screen-container">
      <div className="timer-body">
        <div className="timer-status-pill" role="status">
          <span
            className={`timer-status-dot ${paused ? 'timer-status-dot--paused' : ''}`}
            aria-hidden="true"
          />
          <span>{paused ? 'Paused' : 'Focusing (demo speed)'}</span>
        </div>

        <div className="timer-ring-wrap">
          <svg className="timer-ring-svg" viewBox="0 0 232 232" aria-hidden="true">
            <circle
              cx="116"
              cy="116"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="4"
            />
            <circle
              cx="116"
              cy="116"
              r={RING_RADIUS}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>

          <div className="timer-ring-inner">
            <span className="timer-label">Focus Timer</span>
            <span className="timer-digits" aria-live="off">
              {formatTime(displayedSeconds)}
            </span>
            {selectedGoal ? (
              <span className="timer-goal-tag">Goal: {selectedGoal} hr / day</span>
            ) : null}
          </div>
        </div>

        <div className="timer-copy-card">
          Your distracting apps stay blocked, so you stay focused.
        </div>

        <div className="timer-bottom-stack">
          <button
            type="button"
            className="btn-pause-glass"
            onClick={togglePause}
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>
    </div>
  );
}
