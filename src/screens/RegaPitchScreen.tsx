import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RegaAvatar } from '../components/RegaAvatar';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface RegaPitchScreenProps {
  onNext: () => void;
}

export function RegaPitchScreen({ onNext }: RegaPitchScreenProps) {
  const prefersReduced = useReducedMotion();
  const [cheerSeq, setCheerSeq] = useState(0);

  // Screen 13 keeps Rega large and centered as the hero (hide bottom dock)
  useRegaDock({ visible: false, expression: 'open-talk' });

  useEffect(() => {
    audioManager.playVoice(
      '12-meet',
      "Meet Rega, your focus buddy. Right beside you whenever it's time to study."
    );
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  return (
    <div className="screen-container">
      <div className="meet-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            Meet <span className="accent-green">Rega</span>, your focus buddy.
          </h1>
          <p className="subline">Right beside you whenever it&apos;s time to study.</p>
        </div>

        <motion.button
          type="button"
          className="rega-tap-target"
          onClick={() => setCheerSeq((c) => c + 1)}
          initial={prefersReduced ? false : { scale: 0.84, y: 12, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 360, damping: 22 }
          }
          aria-label="High-five Rega"
        >
          <div className="pitch-hero-halo">
            {cheerSeq > 0 && !prefersReduced ? (
              <motion.div
                key={cheerSeq}
                className="rega-tap-ripple"
                initial={{ scale: 0.8, opacity: 0.72 }}
                animate={{ scale: 1.42, opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                aria-hidden="true"
              />
            ) : null}

            <RegaAvatar
              expression={cheerSeq > 0 ? 'cheering' : 'open-talk'}
              size={144}
              gestureSeq={cheerSeq}
              gestureMode="bounce"
            />
          </div>
        </motion.button>

        <p className="micro-action-hint">
          {cheerSeq > 0 ? 'High-five! Let’s protect your hours.' : 'Tap Rega for a high-five'}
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
