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
  onNext: () => void;
}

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

export function Fear2Screen({ distractions, peak, onNext }: Fear2ScreenProps) {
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
    const h = 210;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    let rafId: number | null = null;
    const start = performance.now();
    let smoothedRatio = remainingRatioRef.current;

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      smoothedRatio += (remainingRatioRef.current - smoothedRatio) * 0.08;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Central calendar frame
      ctx.beginPath();
      ctx.roundRect(92, 46, 126, 118, 18);
      ctx.fillStyle = '#121412';
      ctx.fill();
      ctx.strokeStyle =
        smoothedRatio < 0.05
          ? 'rgba(126, 217, 87, 0.36)'
          : 'rgba(255, 255, 255, 0.14)';
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      const activeDriftingCount = Math.round(15 * smoothedRatio);

      for (let idx = 0; idx < 42; idx++) {
        const col = idx % 7;
        const row = Math.floor(idx / 7);
        const baseX = 110 + col * 15;
        const baseY = 66 + row * 15.6;
        const isDrifting = idx < activeDriftingCount;

        let x = baseX;
        let y = baseY;
        let alpha = isDrifting ? 0.8 : 0.42;

        if (isDrifting && !prefersReduced) {
          const phase = Math.sin(t * (1.8 + (idx % 4) * 0.25) + idx) * 0.5 + 0.5;
          const dirX = idx % 2 === 0 ? -1 : 1;
          const dirY = idx < 7 ? -1 : 1;
          x = baseX + dirX * (8 + (idx % 4) * 5) * phase * smoothedRatio;
          y = baseY + dirY * (8 + (idx % 3) * 5) * phase * smoothedRatio;
          alpha = 0.85 - 0.52 * phase;
        }

        ctx.beginPath();
        ctx.arc(x, y, isDrifting ? 2.15 : 1.85, 0, Math.PI * 2);
        ctx.fillStyle = isDrifting
          ? `rgba(223, 100, 86, ${alpha.toFixed(2)})`
          : smoothedRatio < 0.05
          ? 'rgba(126, 217, 87, 0.72)'
          : `rgba(235, 240, 235, ${alpha.toFixed(2)})`;
        ctx.fill();
      }

      ctx.restore();
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  const dismissSingleChip = (id: DistractionId) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const dismissAllChips = () => {
    if (allCleared) return;
    setDismissedIds([...activeDistractions]);
  };

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            {peakPhrase ? (
              <>
                Most of it happens <span className="accent-red">{peakPhrase}.</span>
              </>
            ) : (
              <>
                Small checks turn into <span className="accent-red">lost study hours.</span>
              </>
            )}
          </h1>
          <p className="subline">
            Every interruption breaks your focus, and getting it back takes time.
          </p>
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
          aria-label="Floating distractions pulling study dots away. Tap to send them away."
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

        <p className="micro-action-hint">
          {allCleared
            ? 'Distractions cleared — your study dots stay in place'
            : 'Tap any floating bubble (or the box) to send it away'}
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
