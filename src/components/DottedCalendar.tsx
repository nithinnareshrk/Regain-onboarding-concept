import { useEffect, useRef } from 'react';

interface DottedCalendarProps {
  /** Number of months highlighted as lost/active (supports decimals like 4.5) */
  filledMonths: number;
  /** Visual mode: 'frame' for Fear 1, 'shield' for Relief (calendar clipped inside clean shield outline) */
  variant?: 'frame' | 'shield';
  /** 0..1 hold progress to intensify shield glow while pressing */
  holdProgress?: number;
  /** Timestamp (performance.now()) when shield activation completed, triggering bottom-to-top 80ms row wave */
  waveStartTime?: number | null;
  /** Skip wave stagger when prefers-reduced-motion is active */
  instantActivation?: boolean;
  width?: number;
  height?: number;
}

const MONTH_COLS = 3;
const MONTH_ROWS = 4;
const DAYS_COLS = 5;
const DAYS_ROWS = 4;

// Total global dot rows from top to bottom across 4 month bands (each month has 1 header row + 5 day rows = 6 rows -> 24 rows)
// Wait: 4 month rows * 5 day rows = 20 rows (at 80ms/row = 1.6s crisp wave, or 12 visual bands * 80ms = 960ms!).
// Using 16 horizontal dot rows across the shield height at 80ms stagger gives a snappy ~1.28s bottom-to-top wave!
const WAVE_BANDS = 16;
const ROW_STAGGER_MS = 80;

function traceShieldPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const s = w / 194;
  const cx = w / 2;
  const topY = 10 * s;
  const shoulderY = 40 * s;
  const sideXPad = 18 * s;
  const midY = h * 0.54;
  const bottomY = h - 10 * s;

  ctx.beginPath();
  ctx.moveTo(cx, topY);
  // Top-right crest
  ctx.quadraticCurveTo(w * 0.74, topY + 12 * s, w - sideXPad, shoulderY);
  // Right flank curving down to tip
  ctx.lineTo(w - sideXPad, midY);
  ctx.bezierCurveTo(
    w - sideXPad,
    h * 0.77,
    cx + w * 0.24,
    h * 0.9,
    cx,
    bottomY
  );
  // Left flank from tip up to top-left shoulder
  ctx.bezierCurveTo(
    cx - w * 0.24,
    h * 0.9,
    sideXPad,
    h * 0.77,
    sideXPad,
    midY
  );
  ctx.lineTo(sideXPad, shoulderY);
  ctx.quadraticCurveTo(w * 0.26, topY + 12 * s, cx, topY);
  ctx.closePath();
}

interface PrecomputedDot {
  x: number;
  y: number;
  monthIndex: number;
  dayIndex: number; // -1 for month header dots, 0..29 for day dots
  rowFromBottom: number; // 0 (bottom-most) .. WAVE_BANDS - 1 (top-most)
}

function buildCalendarDots(w: number, h: number, isShield: boolean): PrecomputedDot[] {
  const dots: PrecomputedDot[] = [];
  const s = isShield ? w / 194 : 1;
  const gridWidth = isShield ? w - 68 * s : w - 58;
  const gridHeight = isShield ? h - 76 * s : h - 62;
  const startX = (w - gridWidth) / 2 + 5 * s;
  const startY = isShield ? 42 * s : 34;

  const colStep = gridWidth / MONTH_COLS;
  const rowStep = gridHeight / MONTH_ROWS;

  const dotPitchX = Math.min(9.5 * s, (colStep - 14 * s) / (DAYS_COLS - 1));
  const dotPitchY = Math.min(8.8 * s, (rowStep - 18 * s) / (DAYS_ROWS - 1));

  const minY = startY;
  const maxY = startY + (MONTH_ROWS - 1) * rowStep + 11 * s + (DAYS_ROWS - 1) * dotPitchY;
  const spanY = Math.max(1, maxY - minY);

  for (let m = 0; m < MONTH_COLS * MONTH_ROWS; m++) {
    const mCol = m % MONTH_COLS;
    const mRow = Math.floor(m / MONTH_COLS);
    const ox = startX + mCol * colStep;
    const oy = startY + mRow * rowStep;

    const toBandFromBottom = (y: number) => {
      const normFromBottom = Math.max(0, Math.min(0.999, (maxY - y) / spanY));
      return Math.floor(normFromBottom * WAVE_BANDS);
    };

    // Month header bar (8 small dots)
    for (let hc = 0; hc < 8; hc++) {
      const hx = ox + hc * (dotPitchX * 0.62);
      const hy = oy;
      dots.push({
        x: hx,
        y: hy,
        monthIndex: m,
        dayIndex: -1,
        rowFromBottom: toBandFromBottom(hy),
      });
    }

    // Day grid
    for (let dr = 0; dr < DAYS_ROWS; dr++) {
      for (let dc = 0; dc < DAYS_COLS; dc++) {
        const dx = ox + dc * dotPitchX;
        const dy = oy + 10 * s + dr * dotPitchY;
        dots.push({
          x: dx,
          y: dy,
          monthIndex: m,
          dayIndex: dr * DAYS_COLS + dc,
          rowFromBottom: toBandFromBottom(dy),
        });
      }
    }
  }

  return dots;
}

export function DottedCalendar({
  filledMonths,
  variant = 'frame',
  holdProgress = 0,
  waveStartTime = null,
  instantActivation = false,
  width = 264,
  height = 284,
}: DottedCalendarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const isShield = variant === 'shield';
    const dots = buildCalendarDots(width, height, isShield);

    let rafId: number | null = null;

    const drawFrame = (now: number) => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const waveActive = waveStartTime !== null;
      const waveElapsed =
        waveStartTime !== null
          ? instantActivation
            ? 99999
            : Math.max(0, now - waveStartTime)
          : -1;
      const totalWaveDuration = WAVE_BANDS * ROW_STAGGER_MS + 220;

      if (isShield) {
        // Subtle shield interior tint
        traceShieldPath(ctx, width, height);
        const bgAlpha = waveActive ? 0.11 : 0.03 + holdProgress * 0.06;
        ctx.fillStyle = `rgba(126, 217, 87, ${bgAlpha.toFixed(3)})`;
        ctx.fill();

        // Clip 12-month dotted calendar strictly INSIDE the clean shield outline
        ctx.save();
        traceShieldPath(ctx, width, height);
        ctx.clip();
      } else {
        // Standard rounded subtle frame for Fear 1
        const pad = 12;
        const r = 18;
        ctx.beginPath();
        ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, r);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2.5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw all calendar dots
      const dotScale = isShield ? width / 194 : 1;
      const totalDaysPerMonth = DAYS_COLS * DAYS_ROWS;
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const monthFraction = Math.max(0, Math.min(1, filledMonths - dot.monthIndex));
        const activeDays = Math.round(monthFraction * totalDaysPerMonth);
        const isLostDot =
          dot.dayIndex === -1 ? monthFraction > 0.02 : dot.dayIndex < activeDays;

        // Check if bottom-to-top green wave has reached this row (80ms stagger per row)
        let rowWaveProgress = 0;
        if (waveActive) {
          if (instantActivation) {
            rowWaveProgress = 1;
          } else {
            const rowTriggerTime = dot.rowFromBottom * ROW_STAGGER_MS;
            rowWaveProgress = Math.max(
              0,
              Math.min(1, (waveElapsed - rowTriggerTime) / 180)
            );
          }
        }

        let radius = (dot.dayIndex === -1 ? 1.0 : isLostDot ? 1.75 : 1.35) * dotScale;
        let fillStyle = 'rgba(232, 236, 232, 0.28)';

        if (rowWaveProgress > 0) {
          // Crest pop when wave passes this row
          const crest =
            rowWaveProgress > 0 && rowWaveProgress < 1
              ? Math.sin(rowWaveProgress * Math.PI) * 0.65 * dotScale
              : 0;
          if (isLostDot) {
            radius = (dot.dayIndex === -1 ? 1.1 : 1.9) * dotScale + crest;
            fillStyle =
              rowWaveProgress >= 1
                ? 'rgba(126, 217, 87, 0.96)'
                : `rgba(126, 217, 87, ${(0.45 + 0.51 * rowWaveProgress).toFixed(2)})`;
          } else {
            radius = (dot.dayIndex === -1 ? 1.05 : 1.55) * dotScale + crest * 0.45;
            fillStyle = `rgba(158, 228, 130, ${(0.28 + 0.22 * rowWaveProgress).toFixed(
              2
            )})`;
          }
        } else if (isLostDot) {
          fillStyle =
            dot.dayIndex === -1
              ? 'rgba(224, 107, 92, 0.72)'
              : 'rgba(223, 100, 86, 0.74)';
        } else if (dot.dayIndex === -1) {
          fillStyle = 'rgba(236, 240, 236, 0.48)';
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }

      if (isShield) {
        ctx.restore(); // Release shield clip

        // Outer soft shield glow when holding or activated
        const glowIntensity = waveActive ? 0.34 : holdProgress * 0.26;
        if (glowIntensity > 0.01) {
          traceShieldPath(ctx, width, height);
          ctx.strokeStyle = `rgba(126, 217, 87, ${glowIntensity.toFixed(3)})`;
          ctx.lineWidth = 7;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }

        // Clean crisp shield outline
        traceShieldPath(ctx, width, height);
        const strokeAlpha = waveActive ? 1 : 0.45 + holdProgress * 0.55;
        ctx.strokeStyle = `rgba(126, 217, 87, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = waveActive ? 2.5 : 2;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      ctx.restore();

      // Continue rAF only while the green wave ripple is actively animating
      if (waveActive && !instantActivation && waveElapsed < totalWaveDuration) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [filledMonths, height, holdProgress, instantActivation, variant, waveStartTime, width]);

  return (
    <div
      className="insight-calendar-stage"
      style={{ width, maxWidth: '100%' }}
      role="img"
      aria-label={`12-month dotted calendar with ${
        Math.round(filledMonths * 10) / 10
      } months highlighted${
        variant === 'shield'
          ? waveStartTime !== null
            ? ', protected in green inside a shield'
            : ', inside a shield outline'
          : ''
      }`}
    >
      <canvas
        ref={canvasRef}
        className="insight-calendar-canvas"
        style={{ width: '100%', height: 'auto', aspectRatio: `${width} / ${height}` }}
      />
    </div>
  );
}
