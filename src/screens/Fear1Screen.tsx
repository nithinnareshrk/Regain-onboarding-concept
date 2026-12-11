import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { DottedCalendar } from '../components/DottedCalendar';
import { useRegaDock } from '../context/RegaDockContext';
import { SCREEN_TIME_INSIGHT_MAP, type ScreenTimeId } from '../types/onboarding';
import { audioManager } from '../utils/audioManager';
import { triggerConcernHeartbeat } from '../utils/haptics';

interface Fear1ScreenProps {
  screenTime: ScreenTimeId | null;
  onNext: () => void;
}

const NORMAL_FILL_DURATION_MS = 3600;
const FAST_FORWARD_MULTIPLIER = 4.5;

export function Fear1Screen({ screenTime, onNext }: Fear1ScreenProps) {
  const prefersReduced = useReducedMotion();
  const effectiveBand: ScreenTimeId = screenTime ?? '3to6';
  const isUnder3 = effectiveBand === 'under3';
  const estimate = SCREEN_TIME_INSIGHT_MAP[effectiveBand];

  useRegaDock({
    visible: true,
    expression: isUnder3 ? 'determined' : 'concerned',
  });

  const [progress, setProgress] = useState<number>(prefersReduced ? 1 : 0);
  const [holding, setHolding] = useState<boolean>(false);
  const holdingRef = useRef<boolean>(false);
  const progressRef = useRef<number>(prefersReduced ? 1 : 0);
  const heartbeatFiredRef = useRef<boolean>(false);

  useEffect(() => {
    const spokenLine = isUnder3
      ? "That's about 1 month of study time a year. Let's protect it."
      : `That's ${estimate.phrase} of study time, every year. Your phone is quietly taking it.`;
    audioManager.playVoice('08-concern', spokenLine);

    if (!isUnder3 && !heartbeatFiredRef.current) {
      heartbeatFiredRef.current = true;
      triggerConcernHeartbeat();
    }

    return () => {
      audioManager.stopVoice();
    };
  }, [isUnder3]);

  useEffect(() => {
    if (prefersReduced) {
      progressRef.current = 1;
      setProgress(1);
      return;
    }

    let rafId: number | null = null;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;

      if (progressRef.current < 1) {
        const speed = holdingRef.current ? FAST_FORWARD_MULTIPLIER : 1;
        const next = Math.min(1, progressRef.current + (dt * speed) / NORMAL_FILL_DURATION_MS);
        progressRef.current = next;
        setProgress(next);
      }

      if (progressRef.current < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  const startHold = () => {
    holdingRef.current = true;
    setHolding(true);

    // If fill already finished and student presses & holds, replay fast-forward smoothly
    if (!prefersReduced && progressRef.current >= 1) {
      progressRef.current = 0.08;
      setProgress(0.08);
      let lastTime = performance.now();
      const replayTick = (now: number) => {
        const dt = now - lastTime;
        lastTime = now;
        const speed = holdingRef.current ? FAST_FORWARD_MULTIPLIER : 1.4;
        const next = Math.min(1, progressRef.current + (dt * speed) / NORMAL_FILL_DURATION_MS);
        progressRef.current = next;
        setProgress(next);
        if (next < 1) {
          requestAnimationFrame(replayTick);
        }
      };
      requestAnimationFrame(replayTick);
    }
  };

  const endHold = () => {
    holdingRef.current = false;
    setHolding(false);
  };

  const eased = 1 - Math.pow(1 - progress, 2.2);
  const currentCalendarMonths = estimate.calendarMonths * eased;
  const currentNumeric = estimate.targetNumber * eased;

  const formattedCount = estimate.hasDecimal
    ? (Math.max(0.5, Math.round(currentNumeric * 2) / 2)).toFixed(1).replace(/\.0$/, '')
    : String(Math.max(1, Math.round(currentNumeric)));

  const displayPhrase = `${estimate.qualifier} ${formattedCount} ${
    formattedCount === '1' && estimate.qualifier === 'about' ? 'month' : estimate.unit
  }`;

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          {isUnder3 ? (
            <>
              <h1 className="headline-lg">
                That&apos;s <span className="accent-green">about 1 month</span> of study time a
                year.
              </h1>
              <p className="subline">Let&apos;s protect it.</p>
            </>
          ) : (
            <>
              <h1 className="headline-lg">
                That&apos;s <span className="accent-red">{displayPhrase}</span> of study time,
                every year.
              </h1>
              <p className="subline">Your phone is quietly taking it.</p>
            </>
          )}
        </div>

        <button
          type="button"
          className={`calendar-hold-surface ${holding ? 'calendar-hold-surface--active' : ''}`}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onPointerCancel={endHold}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              startHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              endHold();
            }
          }}
          aria-label="Press and hold calendar to fast-forward months filling"
        >
          <DottedCalendar
            filledMonths={currentCalendarMonths}
            variant="frame"
            width={232}
            height={248}
          />
          <span className="hold-pill-hint">
            {holding
              ? 'Fast-forwarding...'
              : progress < 1
              ? 'Press & hold to fast-forward'
              : 'Filled — press & hold to replay'}
          </span>
        </button>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
