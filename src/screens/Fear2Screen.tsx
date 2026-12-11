import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DistractionIcon } from '../components/DistractionIcon';
import { useRegaDock } from '../context/RegaDockContext';
import {
  DISTRACTION_OPTIONS,
  formatPeakPhrase,
  type DistractionId,
  type PeakId,
} from '../types/onboarding';

interface Fear2ScreenProps {
  distractions: DistractionId[];
  peak: PeakId[];
  onSafeChange?: (safe: boolean) => void;
  onNext: () => void;
}

const TRANSITION_MS = 600;

const CHIP_POSITIONS: ReadonlyArray<{
  x: number;
  y: number;
  driftDx: number;
  driftDy: number;
  exitDx: number;
  exitDy: number;
}> = [
  { x: 7, y: 13, driftDx: 18, driftDy: 16, exitDx: -210, exitDy: -115 },
  { x: 55, y: 13, driftDx: -18, driftDy: 16, exitDx: 215, exitDy: -115 },
  { x: 7, y: 69, driftDx: 20, driftDy: -15, exitDx: -210, exitDy: 120 },
  { x: 55, y: 71, driftDx: -20, driftDy: -15, exitDx: 215, exitDy: 120 },
  { x: 31, y: 5, driftDx: 0, driftDy: 20, exitDx: 0, exitDy: -155 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function Fear2Screen({
  distractions,
  peak,
  onSafeChange,
  onNext,
}: Fear2ScreenProps) {
  const prefersReduced = useReducedMotion();
  const [dismissedIds, setDismissedIds] = useState<DistractionId[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeDistractions: DistractionId[] =
    distractions.length > 0 ? distractions : ['shorts', 'notifications'];

  const remainingDistractions = activeDistractions.filter(
    (id) => !dismissedIds.includes(id)
  );
  const allCleared = remainingDistractions.length === 0;

  const remainingRatioRef = useRef(1);
  remainingRatioRef.current =
    activeDistractions.length > 0
      ? remainingDistractions.length / activeDistractions.length
      : 0;

  const allClearedRef = useRef(allCleared);
  const safeTransitionStartRef = useRef<number | null>(null);

  useEffect(() => {
    allClearedRef.current = allCleared;
    if (allCleared && safeTransitionStartRef.current === null) {
      safeTransitionStartRef.current = performance.now();
    } else if (!allCleared) {
      safeTransitionStartRef.current = null;
    }
    onSafeChange?.(allCleared);
  }, [allCleared, onSafeChange]);

  useEffect(() => {
    return () => {
      onSafeChange?.(false);
    };
  }, [onSafeChange]);

  useRegaDock({
    visible: true,
    expression: allCleared ? 'smile' : 'concerned',
    gestureSeq: allCleared ? 1 : 0,
    gestureMode: 'bounce',
  });

  const peakPhrase = formatPeakPhrase(peak);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 310;
    const h = 200;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    let rafId: number | null = null;
    const start = performance.now();
    let smoothedRatio = remainingRatioRef.current;

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      smoothedRatio = prefersReduced
        ? remainingRatioRef.current
        : smoothedRatio + (remainingRatioRef.current - smoothedRatio) * 0.1;

      // 0 (red concern) -> 1 (green safe) over 600ms ease-out once last badge is cleared
      let safeBlend = 0;
      if (allClearedRef.current) {
        if (prefersReduced || safeTransitionStartRef.current === null) {
          safeBlend = 1;
        } else {
          const raw = Math.min(
            1,
            Math.max(0, (now - safeTransitionStartRef.current) / TRANSITION_MS)
          );
          safeBlend = 1 - Math.pow(1 - raw, 3); // ease-out cubic
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Central calendar frame transitioning smoothly from warm-red/neutral to glowing green
      const borderR = Math.round(lerp(224, 126, safeBlend));
      const borderG = Math.round(lerp(107, 217, safeBlend));
      const borderB = Math.round(lerp(92, 87, safeBlend));
      const borderA = lerp(0.24, 0.56, safeBlend);

      ctx.beginPath();
      ctx.roundRect(92, 42, 126, 116, 18);
      ctx.fillStyle = safeBlend > 0.01
        ? `rgba(${Math.round(lerp(18, 18, safeBlend))}, ${Math.round(
            lerp(20, 34, safeBlend)
          )}, ${Math.round(lerp(18, 23, safeBlend))}, 0.96)`
        : '#121412';
      ctx.fill();
      ctx.strokeStyle = `rgba(${borderR}, ${borderG}, ${borderB}, ${borderA.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let idx = 0; idx < 42; idx++) {
        const col = idx % 7;
        const row = Math.floor(idx / 7);
        const baseX = 110 + col * 15;
        const baseY = 62 + row * 15.4;
        const wasAffectedDot = idx < 15;

        let x = baseX;
        let y = baseY;
        let driftAmount = wasAffectedDot ? smoothedRatio * (1 - safeBlend) : 0;

        if (wasAffectedDot && !prefersReduced && driftAmount > 0.005) {
          const phase = Math.sin(t * (1.8 + (idx % 4) * 0.25) + idx) * 0.5 + 0.5;
          const dirX = idx % 2 === 0 ? -1 : 1;
          const dirY = idx < 7 ? -1 : 1;
          x = baseX + dirX * (8 + (idx % 4) * 5) * phase * driftAmount;
          y = baseY + dirY * (8 + (idx % 3) * 5) * phase * driftAmount;
        }

        // Smoothly interpolate dot color from red/neutral -> green over 600ms ease-out
        let r: number;
        let g: number;
        let b: number;
        let alpha: number;

        if (wasAffectedDot) {
          r = Math.round(lerp(224, 126, safeBlend));
          g = Math.round(lerp(107, 217, safeBlend));
          b = Math.round(lerp(92, 87, safeBlend));
          alpha = lerp(0.82, 0.95, safeBlend);
        } else {
          r = Math.round(lerp(235, 134, safeBlend));
          g = Math.round(lerp(240, 219, safeBlend));
          b = Math.round(lerp(235, 96, safeBlend));
          alpha = lerp(0.38, 0.72, safeBlend);
        }

        ctx.beginPath();
        ctx.arc(x, y, wasAffectedDot ? 2.15 : 1.85, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.restore();
      if (!prefersReduced || (allClearedRef.current && safeBlend < 1)) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [allCleared, prefersReduced]);

  const dismissSingleChip = (id: DistractionId) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const dismissAllChips = () => {
    if (allCleared) return;
    setDismissedIds([...activeDistractions]);
  };

  return (
    <div
      className="screen-container fear-convertible-screen"
      data-state={allCleared ? 'safe' : 'concern'}
    >
      <div className="story-screen-body">
        <div className="story-header-center fear-crossfade-header">
          <AnimatePresence mode="wait" initial={false}>
            {allCleared ? (
              <motion.div
                key="fear2-safe-copy"
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <h1 className="headline-lg">
                  All that badge noise?{' '}
                  <span className="fear-dynamic-accent">Gone.</span>
                </h1>
                <p className="subline">Those distractions are blocked now.</p>
              </motion.div>
            ) : (
              <motion.div
                key="fear2-concern-copy"
                initial={false}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.3,
                  ease: 'easeOut',
                }}
              >
                <h1 className="headline-lg">
                  {peakPhrase ? (
                    <>
                      Most of it happens{' '}
                      <span className="fear-dynamic-accent">{peakPhrase}.</span>
                    </>
                  ) : (
                    <>
                      Small checks turn into{' '}
                      <span className="fear-dynamic-accent">lost study hours.</span>
                    </>
                  )}
                </h1>
                <p className="subline">
                  Every interruption breaks your focus, and getting it back takes
                  time.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          className="fear2-magnet-stage"
          onClick={dismissAllChips}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              dismissAllChips();
            }
          }}
          aria-label="Floating distractions pulling study dots away. Tap to clear them."
        >
          <canvas
            ref={canvasRef}
            className="fear2-mini-cal-svg"
            style={{ width: '100%', height: '100%', display: 'block' }}
            aria-hidden="true"
          />

          <AnimatePresence>
            {activeDistractions.map((id, index) => {
              if (dismissedIds.includes(id)) return null;
              const label = DISTRACTION_OPTIONS.find((d) => d.id === id)?.label ?? id;
              const pos = CHIP_POSITIONS[index % CHIP_POSITIONS.length];

              return (
                <motion.button
                  key={id}
                  type="button"
                  className="fear2-float-chip"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissSingleChip(id);
                  }}
                  animate={
                    prefersReduced
                      ? { x: 0, y: 0, scale: 1, opacity: 1 }
                      : {
                          x: [0, pos.driftDx, 0],
                          y: [0, pos.driftDy, 0],
                          scale: 1,
                          opacity: 1,
                        }
                  }
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : {
                          x: pos.exitDx,
                          y: pos.exitDy,
                          opacity: 0,
                          scale: 0.72,
                          transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : {
                          duration: 3.2 + index * 0.35,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                  aria-label={`Dismiss ${label}`}
                >
                  <span className="fear2-chip-icon">
                    <DistractionIcon id={id} size={16} />
                  </span>
                  <span>{label}</span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        <p className="micro-action-hint fear-status-caption">
          {allCleared
            ? 'Study dots protected inside your calendar'
            : 'Tap each floating badge (or the card) to clear it'}
        </p>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
