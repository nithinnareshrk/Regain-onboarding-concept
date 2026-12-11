import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DottedCalendar } from '../components/DottedCalendar';
import { useRegaDock } from '../context/RegaDockContext';
import { useVisibleViewportHeight } from '../hooks/useVisibleViewportHeight';
import { SCREEN_TIME_INSIGHT_MAP, type ScreenTimeId } from '../types/onboarding';
import { audioManager } from '../utils/audioManager';
import { triggerReliefPulse } from '../utils/haptics';

interface ReliefScreenProps {
  screenTime: ScreenTimeId | null;
  plannedMonthlyHours: number;
  slotCount: 1 | 2;
  onShieldActivated: () => void;
  onNext: () => void;
}

const HOLD_DURATION_MS = 1000;
const DRAIN_DURATION_MS = 200;

export function ReliefScreen({
  screenTime,
  plannedMonthlyHours,
  slotCount,
  onShieldActivated,
  onNext,
}: ReliefScreenProps) {
  const prefersReduced = useReducedMotion();
  const visibleHeight = useVisibleViewportHeight();
  const isCompactHeight = visibleHeight < 740;
  const estimate = SCREEN_TIME_INSIGHT_MAP[screenTime ?? '3to6'];

  // Scale shield & hold control cleanly on compact mobile heights so the 2-line monthly protection copy fits with zero scroll
  const shieldDims =
    visibleHeight <= 645
      ? { width: 170, height: 179, btnSize: 78, ringRadius: 34, coreSize: 52 }
      : visibleHeight < 740
      ? { width: 196, height: 207, btnSize: 84, ringRadius: 37, coreSize: 56 }
      : { width: 232, height: 244, btnSize: 92, ringRadius: 40, coreSize: 62 };

  const ringCircumference = 2 * Math.PI * shieldDims.ringRadius;

  const [holdProgress, setHoldProgress] = useState(0);
  const [activated, setActivated] = useState(false);
  const [waveStartTime, setWaveStartTime] = useState<number | null>(null);

  useRegaDock({
    visible: !isCompactHeight,
    expression: activated ? 'smile' : 'listening',
    gestureSeq: activated ? 1 : 0,
    gestureMode: 'bounce',
  });

  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const holdingRef = useRef(false);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const pulseFiredRef = useRef(false);

  useEffect(() => {
    audioManager.playVoice(
      '15-relief',
      `Lock in protection for your ${plannedMonthlyHours} monthly focus hours.`
    );
    return () => {
      audioManager.stopVoice();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [plannedMonthlyHours]);

  const syncRingStroke = (p: number) => {
    const circle = ringCircleRef.current;
    if (circle) {
      const offset = ringCircumference * (1 - Math.max(0, Math.min(1, p)));
      circle.style.strokeDashoffset = `${offset}`;
    }
  };

  const completeActivation = () => {
    holdingRef.current = false;
    progressRef.current = 1;
    syncRingStroke(1);
    setHoldProgress(1);
    setActivated(true);
    setWaveStartTime(performance.now());
    onShieldActivated();

    if (!pulseFiredRef.current) {
      pulseFiredRef.current = true;
      triggerReliefPulse();
    }
  };

  const startHold = () => {
    if (activated) return;

    if (prefersReduced) {
      completeActivation();
      return;
    }

    holdingRef.current = true;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    let last = performance.now();
    const tickFill = (now: number) => {
      if (!holdingRef.current) return;
      const dt = now - last;
      last = now;

      const next = Math.min(1, progressRef.current + dt / HOLD_DURATION_MS);
      progressRef.current = next;
      syncRingStroke(next);
      setHoldProgress(next);

      if (next >= 1) {
        completeActivation();
        return;
      }

      rafRef.current = requestAnimationFrame(tickFill);
    };

    rafRef.current = requestAnimationFrame(tickFill);
  };

  const endHold = () => {
    if (activated || !holdingRef.current) return;
    holdingRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const releaseProgress = progressRef.current;
    if (releaseProgress <= 0) return;

    if (prefersReduced) {
      progressRef.current = 0;
      syncRingStroke(0);
      setHoldProgress(0);
      return;
    }

    const drainStart = performance.now();
    const tickDrain = (now: number) => {
      if (holdingRef.current || activated) return;
      const t = Math.min(1, (now - drainStart) / DRAIN_DURATION_MS);
      const eased = 1 - Math.pow(t, 1.35);
      const next = releaseProgress * eased;

      progressRef.current = next;
      syncRingStroke(next);
      setHoldProgress(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tickDrain);
      } else {
        progressRef.current = 0;
        syncRingStroke(0);
        setHoldProgress(0);
      }
    };

    rafRef.current = requestAnimationFrame(tickDrain);
  };

  const center = shieldDims.btnSize / 2;
  const slotsNoun = slotCount === 2 ? 'study slots' : 'study slots';

  return (
    <div className="screen-container">
      <div
        className={`story-screen-body relief-screen-body ${
          isCompactHeight ? 'relief-screen-body--compact' : ''
        }`}
      >
        <div className="story-header-center">
          <AnimatePresence mode="wait" initial={false}>
            {activated ? (
              <motion.div
                key="protected"
                initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 380, damping: 22 }
                }
              >
                <h1 className="headline-lg">
                  Your{' '}
                  <span className="accent-green">
                    {plannedMonthlyHours} monthly focus hours,
                  </span>{' '}
                  protected.
                </h1>
                <p className="subline">
                  Rega will automatically block your selected apps during your{' '}
                  {slotsNoun}.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="protect"
                initial={false}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.16 }}
              >
                <h1 className="headline-lg">
                  Lock in protection for your{' '}
                  <span className="accent-green">
                    {plannedMonthlyHours} monthly focus hours.
                  </span>
                </h1>
                <p className="subline">
                  Rega will automatically block your selected apps during your{' '}
                  {slotsNoun}.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          className="relief-shield-visual"
          animate={
            activated && !prefersReduced
              ? { scale: [1, 1.03, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.42, ease: 'easeInOut' }}
        >
          <DottedCalendar
            filledMonths={estimate.calendarMonths}
            variant="shield"
            holdProgress={holdProgress}
            waveStartTime={waveStartTime}
            instantActivation={Boolean(prefersReduced)}
            width={shieldDims.width}
            height={shieldDims.height}
          />
        </motion.div>

        <div className="relief-controls-row">
          <div className="shield-hold-stack">
            <span className="shield-short-hint">
              {activated ? 'Shield active' : 'Press and hold'}
            </span>

            <button
              type="button"
              className={`shield-hold-btn-120 ${
                activated ? 'shield-hold-btn-120--active' : ''
              }`}
              style={{ width: shieldDims.btnSize, height: shieldDims.btnSize }}
              onPointerDown={startHold}
              onPointerUp={endHold}
              onPointerLeave={endHold}
              onPointerCancel={endHold}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  startHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  endHold();
                }
              }}
              aria-pressed={activated}
              aria-label={
                activated
                  ? 'Shield activated'
                  : 'Press and hold shield for 1 second to activate'
              }
            >
              <svg
                className="shield-ring-120-svg"
                viewBox={`0 0 ${shieldDims.btnSize} ${shieldDims.btnSize}`}
                aria-hidden="true"
              >
                <circle
                  cx={center}
                  cy={center}
                  r={shieldDims.ringRadius}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="4.5"
                />
                <circle
                  ref={ringCircleRef}
                  cx={center}
                  cy={center}
                  r={shieldDims.ringRadius}
                  fill="none"
                  stroke="#7ED957"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={
                    ringCircumference * (1 - (activated ? 1 : holdProgress))
                  }
                />
              </svg>

              <span
                className="shield-hold-120-core"
                style={{ width: shieldDims.coreSize, height: shieldDims.coreSize }}
                aria-hidden="true"
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill={activated ? 'rgba(126,217,87,0.25)' : 'none'}
                  stroke={activated ? '#7ED957' : '#FFFFFF'}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  {activated ? <path d="M9 12l2 2 4-4" stroke="#7ED957" /> : null}
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <AnimatePresence mode="wait" initial={false}>
          {activated ? (
            <motion.button
              key="continue-enabled"
              type="button"
              className="btn-primary"
              onClick={onNext}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 420, damping: 24 }
              }
            >
              Continue
            </motion.button>
          ) : (
            <motion.button
              key="continue-disabled"
              type="button"
              className="btn-primary"
              disabled
              initial={false}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.14 }}
            >
              Hold the shield to continue
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
