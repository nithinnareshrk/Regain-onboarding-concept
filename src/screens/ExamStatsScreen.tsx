import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import {
  EXAM_STATS,
  EXAM_STATS_CLOSING_LINE,
  EXAM_STATS_FOOTNOTE,
  type StatsSupportedExamId,
} from '../data/examStats';
import type { ExamId } from '../types/onboarding';

interface ExamStatsScreenProps {
  exam: ExamId | null;
  onNext: () => void;
}

const CLOSING_REVEAL_DELAY_MS = 1600;

// Preselected centered dot indices in a 10x10 grid so 1..7 highlighted dots sit balanced near top-center
const FOCAL_DOT_ORDER = [14, 15, 13, 16, 24, 25, 23, 26];

export function ExamStatsScreen({ exam, onNext }: ExamStatsScreenProps) {
  const prefersReduced = useReducedMotion();
  const safeExamId: StatsSupportedExamId =
    exam && exam !== 'other' ? exam : 'class10';
  const stats = EXAM_STATS[safeExamId];

  const [closingVisible, setClosingVisible] = useState<boolean>(() =>
    Boolean(prefersReduced)
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Rega starts concerned, then switches to smile when the closing line appears
  useRegaDock({
    visible: true,
    expression: closingVisible ? 'smile' : 'concerned',
    gestureSeq: closingVisible ? 1 : 0,
    gestureMode: 'bounce',
  });

  useEffect(() => {
    if (prefersReduced) {
      setClosingVisible(true);
      return;
    }

    setClosingVisible(false);
    const timer = window.setTimeout(() => {
      setClosingVisible(true);
    }, CLOSING_REVEAL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [prefersReduced, safeExamId]);

  // 10x10 dotted canvas grid visualizing the cohort scale in warm fear-arc red
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 176;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const cols = 10;
    const rows = 10;
    const pad = 16;
    const step = (size - pad * 2) / (cols - 1);

    const primaryCount = stats.highlightedDotsOutOf100;
    const secondaryCount = stats.secondaryDotsOutOf100 ?? 0;
    const primarySet = new Set<number>(FOCAL_DOT_ORDER.slice(0, primaryCount));
    const secondarySet = new Set<number>(
      FOCAL_DOT_ORDER.slice(primaryCount, primaryCount + secondaryCount)
    );
    const isSubPercent = safeExamId === 'upsc';

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = pad + c * step;
        const y = pad + r * step;

        if (primarySet.has(idx)) {
          ctx.beginPath();
          ctx.arc(x, y, isSubPercent ? 5.6 : 7.0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(224, 107, 92, 0.26)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(x, y, isSubPercent ? 2.6 : 3.6, 0, Math.PI * 2);
          ctx.fillStyle = '#E06B5C';
          ctx.fill();
        } else if (secondarySet.has(idx)) {
          ctx.beginPath();
          ctx.arc(x, y, 3.0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(224, 107, 92, 0.56)';
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(232, 236, 232, 0.24)';
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }, [closingVisible, safeExamId, stats.highlightedDotsOutOf100, stats.secondaryDotsOutOf100]);

  // Highlight the "About X" figure in warm red inside the headline
  const headlineParts = stats.headline.split(stats.totalStudents);

  return (
    <div className="screen-container">
      <div className="story-screen-body class10-stats-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            {headlineParts.length === 2 ? (
              <>
                {headlineParts[0]}
                <span className="accent-red">{stats.totalStudents}</span>
                {headlineParts[1]}
              </>
            ) : (
              stats.headline
            )}
          </h1>
          <p className="subline">{stats.subline}</p>
        </div>

        <button
          type="button"
          className="class10-grid-card"
          onClick={() => setClosingVisible(true)}
          aria-label={`100-dot cohort overview (${stats.percentage}). Tap to focus on protecting your study hours.`}
        >
          <canvas
            ref={canvasRef}
            className="class10-grid-canvas"
            style={{ width: 176, height: 176 }}
            aria-hidden="true"
          />
          <span className="class10-grid-caption">{stats.gridCaption}</span>
        </button>

        <div className="class10-closing-slot" aria-live="polite">
          <AnimatePresence initial={false}>
            {closingVisible ? (
              <motion.div
                key="closing"
                className="class10-closing-card"
                initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 380, damping: 24 }
                }
              >
                <p className="class10-closing-text">{EXAM_STATS_CLOSING_LINE}</p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <p className="class10-footnote">{EXAM_STATS_FOOTNOTE}</p>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
