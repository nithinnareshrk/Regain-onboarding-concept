import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import type { GoalHours } from '../types/onboarding';

interface YourMonthScreenProps {
  goal: GoalHours | null;
  studyPhrase: string;
  onNext: () => void;
}

const DAYS_IN_MONTH = 30;
const MILESTONE_DAYS = [7, 14, 21, 30] as const;

export function YourMonthScreen({ goal, studyPhrase, onNext }: YourMonthScreenProps) {
  const prefersReduced = useReducedMotion();
  const dailyHours: GoalHours = goal ?? 4;
  const monthlyHours = dailyHours * DAYS_IN_MONTH;

  useRegaDock({ visible: true, expression: 'cheering' });

  const [selectedDays, setSelectedDays] = useState<number>(DAYS_IN_MONTH);
  const [displayedHours, setDisplayedHours] = useState<number>(
    prefersReduced ? monthlyHours : dailyHours
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 264;
    const h = 142;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    let rafId: number | null = null;
    const start = performance.now();
    const duration = prefersReduced ? 0 : 1050;

    const render = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const filledCount = Math.round(selectedDays * eased);
      const hrs = Math.max(dailyHours, Math.round(dailyHours * selectedDays * eased));
      setDisplayedHours(hrs);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      for (let dayIdx = 0; dayIdx < DAYS_IN_MONTH; dayIdx++) {
        const col = dayIdx % 6;
        const row = Math.floor(dayIdx / 6);
        const cx = 24 + col * 43;
        const cy = 18 + row * 26;
        const isFilled = dayIdx < filledCount;

        ctx.beginPath();
        ctx.arc(cx, cy, isFilled ? 8 : 6, 0, Math.PI * 2);
        ctx.fillStyle = isFilled
          ? 'rgba(126, 217, 87, 0.2)'
          : 'rgba(255, 255, 255, 0.04)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, isFilled ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isFilled ? '#7ED957' : 'rgba(255, 255, 255, 0.25)';
        ctx.fill();
      }

      ctx.restore();

      if (t < 1) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [dailyHours, prefersReduced, selectedDays]);

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            {dailyHours} hours a day is{' '}
            <span className="accent-green">
              about {selectedDays === 30 ? displayedHours : monthlyHours} hours
            </span>{' '}
            of focus in a month.
          </h1>
          <p className="subline">Steady time protected for {studyPhrase}.</p>
        </div>

        <div className="month-grid-card">
          <div className="month-grid-top">
            <span className="month-grid-title">30-Day Focus Grid</span>
            <span className="month-grid-hours">
              about {displayedHours} hrs ({selectedDays} days)
            </span>
          </div>

          <canvas
            ref={canvasRef}
            className="month-dots-svg"
            style={{ width: '100%', height: 'auto', aspectRatio: '264 / 142', display: 'block' }}
            aria-hidden="true"
          />

          <div
            className="milestone-pills-row"
            role="group"
            aria-label="Preview focus hours across the month"
          >
            {MILESTONE_DAYS.map((days) => {
              const active = selectedDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  className={`milestone-pill ${active ? 'milestone-pill--active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedDays(days)}
                >
                  {days === 30 ? `Month (${monthlyHours}h)` : `${days}d (${dailyHours * days}h)`}
                </button>
              );
            })}
          </div>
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
