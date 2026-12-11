import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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

const CHIP_POSITIONS: ReadonlyArray<{ x: number; y: number; pullDx: number; pullDy: number }> = [
  { x: 10, y: 14, pullDx: 24, pullDy: 22 },
  { x: 58, y: 14, pullDx: -22, pullDy: 22 },
  { x: 8, y: 70, pullDx: 26, pullDy: -20 },
  { x: 58, y: 72, pullDx: -24, pullDy: -20 },
  { x: 34, y: 4, pullDx: 0, pullDy: 26 },
];

export function Fear2Screen({ distractions, peak, onNext }: Fear2ScreenProps) {
  const prefersReduced = useReducedMotion();
  const [pushedIds, setPushedIds] = useState<Record<string, number>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useRegaDock({ visible: true, expression: 'concerned' });

  const activeDistractions: DistractionId[] =
    distractions.length > 0 ? distractions : ['shorts', 'notifications'];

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

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle central calendar frame
      ctx.beginPath();
      ctx.roundRect(92, 46, 126, 118, 16);
      ctx.fillStyle = '#121412';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let idx = 0; idx < 42; idx++) {
        const col = idx % 7;
        const row = Math.floor(idx / 7);
        const baseX = 110 + col * 15;
        const baseY = 66 + row * 15.6;
        const isDrifting = idx < 15;

        let x = baseX;
        let y = baseY;
        let alpha = isDrifting ? 0.8 : 0.36;

        if (isDrifting && !prefersReduced) {
          const phase = Math.sin(t * (1.8 + (idx % 4) * 0.25) + idx) * 0.5 + 0.5;
          const dirX = idx % 2 === 0 ? -1 : 1;
          const dirY = idx < 7 ? -1 : 1;
          x = baseX + dirX * (8 + (idx % 4) * 5) * phase;
          y = baseY + dirY * (8 + (idx % 3) * 5) * phase;
          alpha = 0.85 - 0.52 * phase;
        }

        ctx.beginPath();
        ctx.arc(x, y, isDrifting ? 2.15 : 1.75, 0, Math.PI * 2);
        ctx.fillStyle = isDrifting
          ? `rgba(223, 100, 86, ${alpha.toFixed(2)})`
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

  const handlePushBack = (id: DistractionId) => {
    setPushedIds((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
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
          aria-label="Your chosen distractions pulling study dots away from your calendar"
        >
          <canvas
            ref={canvasRef}
            className="fear2-mini-cal-svg"
            style={{ width: '100%', height: '100%', display: 'block' }}
            aria-hidden="true"
          />

          {activeDistractions.map((id, index) => {
            const label = DISTRACTION_OPTIONS.find((d) => d.id === id)?.label ?? id;
            const pos = CHIP_POSITIONS[index % CHIP_POSITIONS.length];
            const pushCount = pushedIds[id] ?? 0;

            return (
              <motion.button
                key={`${id}-${pushCount}`}
                type="button"
                className="fear2-float-chip"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onClick={() => handlePushBack(id)}
                initial={
                  prefersReduced || pushCount === 0
                    ? false
                    : { x: -pos.pullDx * 0.9, y: -pos.pullDy * 0.9, scale: 0.94 }
                }
                animate={
                  prefersReduced
                    ? { x: 0, y: 0, scale: 1 }
                    : {
                        x: [0, pos.pullDx * 0.45, 0],
                        y: [0, pos.pullDy * 0.45, 0],
                        scale: 1,
                      }
                }
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : {
                        duration: 3.4 + index * 0.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                aria-label={`Push back ${label}`}
              >
                <span className="fear2-chip-icon">
                  <DistractionIcon id={id} size={16} />
                </span>
                <span>{label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
