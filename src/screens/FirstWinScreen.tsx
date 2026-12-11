import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface FirstWinScreenProps {
  studyPhrase: string;
  primarySlotLabel: string;
  secondSlotLabel: string | null;
  monthlyHours: number;
  onNext: () => void;
}

export function FirstWinScreen({
  studyPhrase,
  primarySlotLabel,
  secondSlotLabel,
  monthlyHours,
  onNext,
}: FirstWinScreenProps) {
  const prefersReduced = useReducedMotion();

  useRegaDock({
    visible: true,
    expression: 'smile',
    gestureSeq: 1,
    gestureMode: 'nod',
  });

  useEffect(() => {
    audioManager.playVoice(
      '23-win',
      'Day 1 active. Your focus routine is ready.'
    );
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            Day 1 active. Your{' '}
            <span className="accent-green">focus routine is ready.</span>
          </h1>
          <p className="subline">
            Distracting apps stay blocked automatically during your scheduled slots
            for {studyPhrase}.
          </p>
        </div>

        <motion.div
          className="streak-ready-card"
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.28, ease: 'easeOut' }}
        >
          <div className="streak-ready-status-pill">
            <span className="streak-ready-dot" aria-hidden="true" />
            <span>Active Streak • Day 1 Ready</span>
          </div>

          <div className="streak-ready-rows">
            <div className="streak-ready-row">
              <span className="streak-ready-check" aria-hidden="true">
                ✓
              </span>
              <div className="streak-ready-row-copy">
                <span className="streak-ready-row-label">Primary study slot</span>
                <strong className="streak-ready-row-val">{primarySlotLabel}</strong>
              </div>
            </div>

            {secondSlotLabel ? (
              <div className="streak-ready-row">
                <span className="streak-ready-check" aria-hidden="true">
                  ✓
                </span>
                <div className="streak-ready-row-copy">
                  <span className="streak-ready-row-label">Second study slot</span>
                  <strong className="streak-ready-row-val">{secondSlotLabel}</strong>
                </div>
              </div>
            ) : null}

            <div className="streak-ready-row">
              <span className="streak-ready-check" aria-hidden="true">
                ✓
              </span>
              <div className="streak-ready-row-copy">
                <span className="streak-ready-row-label">Monthly protection</span>
                <strong className="streak-ready-row-val">
                  About {monthlyHours} hrs / month shielded
                </strong>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
