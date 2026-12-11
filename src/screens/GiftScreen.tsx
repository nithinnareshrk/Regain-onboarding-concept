import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RegainMark } from '../components/RegainMark';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface GiftScreenProps {
  onNext: () => void;
}

export function GiftScreen({ onNext }: GiftScreenProps) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'closed' | 'shaking' | 'opened'>('closed');
  const isOpened = phase === 'opened';
  const timersRef = useRef<number[]>([]);
  const advancedRef = useRef(false);
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;

  const advanceOnce = () => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    onNextRef.current();
  };

  useEffect(() => {
    return () => {
      audioManager.stopVoice();
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleOpenGift = () => {
    if (phase !== 'closed') return;

    if (prefersReduced) {
      setPhase('opened');
      const t = window.setTimeout(advanceOnce, 320);
      timersRef.current.push(t);
      return;
    }

    setPhase('shaking');
    const openTimer = window.setTimeout(() => {
      setPhase('opened');
      audioManager.playVoice('19-gift', 'Student welcome offer unlocked.');
    }, 320);

    const transitionTimer = window.setTimeout(() => {
      advanceOnce();
    }, 1180);

    timersRef.current.push(openTimer, transitionTimer);
  };

  useRegaDock({
    visible: true,
    expression: isOpened ? 'celebrating' : 'cheering',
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
                Student trial <span className="accent-green">unlocked</span>
              </>
            ) : (
              <>
                One small <span className="accent-green">welcome gift</span> before
                you start
              </>
            )}
          </h1>
          <p className="subline">
            {isOpened
              ? 'Opening your Regain Pro offer...'
              : 'Tap the gift box to reveal your student Pro offer'}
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
                        rotate: [0, -11, 12, -9, 9, -4, 0],
                        scale: [1, 1.06, 1.1, 1.05, 1.14],
                      }
                    : undefined
                }
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { scale: 1.24, opacity: 0, transition: { duration: 0.2 } }
                }
                transition={{ duration: 0.32 }}
                aria-label="Tap to open welcome gift"
              >
                <svg
                  width="116"
                  height="116"
                  viewBox="0 0 120 120"
                  fill="none"
                  aria-hidden="true"
                >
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
                <span className="hold-pill-hint">Tap to open</span>
              </motion.button>
            ) : (
              <motion.button
                key="gift-offer-pass"
                type="button"
                className="gift-reveal-card gift-offer-pass-btn"
                onClick={advanceOnce}
                initial={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 0.78, y: 12 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 22 }
                }
                aria-label="Continue to Regain Pro offer"
              >
                <span className="paywall-badge">
                  <RegainMark size={14} color="#7ED957" />
                  Regain Pro Pass
                </span>
                <p className="gift-offer-headline">Try Regain Pro for ₹1</p>
                <p className="gift-reveal-copy">
                  Taking you to your student trial details...
                </p>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          onClick={isOpened ? advanceOnce : handleOpenGift}
        >
          {isOpened ? 'View Pro Offer' : 'Open Gift'}
        </button>
      </div>
    </div>
  );
}
