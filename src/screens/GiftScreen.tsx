import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface GiftScreenProps {
  studyPhrase: string;
  onNext: () => void;
}

export function GiftScreen({ studyPhrase, onNext }: GiftScreenProps) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'closed' | 'shaking' | 'opened'>('closed');
  const isOpened = phase === 'opened';

  useEffect(() => {
    if (isOpened) {
      audioManager.playVoice(
        '19-gift',
        'A starter badge, and Day 1 of your streak is already counted.'
      );
    }
    return () => {
      audioManager.stopVoice();
    };
  }, [isOpened]);

  const handleOpenGift = () => {
    if (phase !== 'closed') return;
    if (prefersReduced) {
      setPhase('opened');
      return;
    }
    setPhase('shaking');
    window.setTimeout(() => {
      setPhase('opened');
    }, 340);
  };

  useRegaDock({
    visible: true,
    expression: 'cheering',
    gestureSeq: isOpened ? 1 : 0,
    gestureMode: 'bounce',
  });

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            {isOpened ? (
              <>
                A small head start for <span className="accent-green">{studyPhrase}</span>
              </>
            ) : (
              <>
                Rega packed a <span className="accent-green">small gift</span> for you
              </>
            )}
          </h1>
          <p className="subline">
            {isOpened
              ? 'A starter badge, and Day 1 of your streak is already counted.'
              : 'Tap the gift box to open it'}
          </p>
        </div>

        <div className="gift-stage">
          <AnimatePresence mode="wait" initial={false}>
            {!isOpened ? (
              <motion.button
                key="gift-box"
                type="button"
                className="gift-box-btn"
                onClick={handleOpenGift}
                animate={
                  phase === 'shaking' && !prefersReduced
                    ? {
                        rotate: [0, -10, 11, -9, 9, -4, 0],
                        scale: [1, 1.06, 1.08, 1.04, 1],
                      }
                    : undefined
                }
                transition={{ duration: 0.34 }}
                aria-label="Tap to open gift box"
              >
                <svg width="116" height="116" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                  {/* Lid */}
                  <rect
                    x="18"
                    y="36"
                    width="84"
                    height="20"
                    rx="6"
                    fill="#1F2E22"
                    stroke="#7ED957"
                    strokeWidth="2.2"
                  />
                  {/* Box body */}
                  <rect
                    x="24"
                    y="56"
                    width="72"
                    height="48"
                    rx="8"
                    fill="#162319"
                    stroke="rgba(126,217,87,0.7)"
                    strokeWidth="2.2"
                  />
                  {/* Vertical ribbon */}
                  <rect x="55" y="36" width="10" height="68" fill="#7ED957" />
                  {/* Bow loops */}
                  <path
                    d="M60 36C48 36 40 28 43 21C46 15 56 22 60 36Z"
                    fill="rgba(126,217,87,0.35)"
                    stroke="#7ED957"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M60 36C72 36 80 28 77 21C74 15 64 22 60 36Z"
                    fill="rgba(126,217,87,0.35)"
                    stroke="#7ED957"
                    strokeWidth="2.2"
                  />
                </svg>
                <span className="hold-pill-hint">Tap to unwrap</span>
              </motion.button>
            ) : (
              <motion.div
                key="gift-reveal"
                className="gift-reveal-card"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.86, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 22 }
                }
              >
                <div className="starter-badge-medallion" aria-hidden="true">
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#7ED957" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 16.8 6.2 19.9l1.1-6.5L2.6 8.8l6.5-.9L12 2z" />
                  </svg>
                </div>
                <div className="streak-pill-tag">Day 1 Streak • Unlocked</div>
                <p className="gift-reveal-copy">
                  A starter badge, and Day 1 of your streak is already counted.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!isOpened}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
