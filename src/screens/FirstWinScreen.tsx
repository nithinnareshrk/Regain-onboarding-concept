import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface FirstWinScreenProps {
  studyPhrase: string;
  onNext: () => void;
}

export function FirstWinScreen({ studyPhrase, onNext }: FirstWinScreenProps) {
  const prefersReduced = useReducedMotion();
  const [celebrateSeq, setCelebrateSeq] = useState(0);

  const handleCelebrate = useCallback(() => {
    setCelebrateSeq((c) => c + 1);
  }, []);

  useRegaDock({
    visible: true,
    expression: 'celebrating',
    gestureSeq: celebrateSeq,
    gestureMode: 'bounce',
    onTap: handleCelebrate,
    tapLabel: 'Celebrate Day 1 win with Rega',
    rippleSeq: celebrateSeq,
  });

  useEffect(() => {
    audioManager.playVoice('23-win', 'You focused. Your apps stayed blocked.');
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 68 + (i % 3) * 26;
      return {
        id: i,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 18,
        color: i % 3 === 0 ? '#7ED957' : i % 3 === 1 ? '#DDF7D0' : '#4F9A3C',
        size: i % 2 === 0 ? 7 : 5,
      };
    });
  }, []);

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            You focused. <span className="accent-green">Your apps stayed blocked.</span>
          </h1>
          <p className="subline">First win banked toward {studyPhrase}.</p>
        </div>

        <div className="first-win-stage">
          {/* Light confetti burst (skipped under prefers-reduced-motion) */}
          {!prefersReduced
            ? confettiPieces.map((piece) => (
                <motion.span
                  key={`${celebrateSeq}-${piece.id}`}
                  className="confetti-dot"
                  style={{
                    width: piece.size,
                    height: piece.size,
                    background: piece.color,
                  }}
                  initial={{ x: 0, y: 0, opacity: 0.95, scale: 0.5 }}
                  animate={{
                    x: piece.dx,
                    y: piece.dy,
                    opacity: 0,
                    scale: 1,
                  }}
                  transition={{ duration: 1.15, ease: 'easeOut' }}
                  aria-hidden="true"
                />
              ))
            : null}

          <motion.button
            type="button"
            className="day1-win-badge"
            onClick={() => setCelebrateSeq((c) => c + 1)}
            initial={prefersReduced ? false : { scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 400, damping: 20 }
            }
            aria-label="Tap Day 1 badge to celebrate"
          >
            <span className="day1-badge-ring" aria-hidden="true">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#7ED957" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 16.8 6.2 19.9l1.1-6.5L2.6 8.8l6.5-.9L12 2z" />
              </svg>
            </span>
            <span className="day1-badge-title">Day 1 Badge</span>
            <span className="day1-badge-sub">Focus streak active • Tap to celebrate</span>
          </motion.button>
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
