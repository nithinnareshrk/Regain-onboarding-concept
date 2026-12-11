import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RegainMark } from '../components/RegainMark';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface DemoScreenProps {
  scheduleLabel: string;
  onNext: () => void;
}

function GenericReelsIcon({ size = 26 }: { size?: number }) {
  // Generic clapper / short-video play icon
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <line x1="3.5" y1="8.5" x2="20.5" y2="8.5" />
      <line x1="8.5" y1="3.5" x2="6.5" y2="8.5" />
      <line x1="15.5" y1="3.5" x2="13.5" y2="8.5" />
      <polygon
        points="10.2,11.6 10.2,17.2 15.2,14.4"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function DemoScreen({ scheduleLabel, onNext }: DemoScreenProps) {
  const prefersReduced = useReducedMotion();
  const [blockedOpen, setBlockedOpen] = useState(false);

  useRegaDock({
    visible: true,
    expression: blockedOpen ? 'celebrating' : 'smile',
    bubbleText: blockedOpen ? "See? I've got it covered." : null,
    gestureSeq: blockedOpen ? 1 : 0,
    gestureMode: 'bounce',
  });

  useEffect(() => {
    if (blockedOpen) {
      audioManager.playVoice(
        '21-blocked',
        "Reels app is blocked during focus. See? I've got it covered."
      );
    }
    return () => {
      audioManager.stopVoice();
    };
  }, [blockedOpen]);

  return (
    <div className="screen-container" style={{ position: 'relative' }}>
      <div className="question-fixed-header">
        <h1 className="question-heading">
          Let&apos;s try it. Go ahead and open Reels app.
        </h1>
      </div>

      <div className="screen-scroll">
        <div className="mock-phone-card" aria-label="Simulated phone home screen">
          <div className="mock-status-bar">
            <span>9:28</span>
            <span className="mock-status-pill">
              <span className="mock-status-dot" />
              Focus slot • {scheduleLabel}
            </span>
          </div>

          <div className="mock-app-grid">
            <div className="mock-app-tile mock-app-tile--inert" aria-hidden="true">
              <div className="mock-app-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
                </svg>
              </div>
              <span className="mock-app-name">Notes</span>
            </div>

            <div className="mock-app-tile mock-app-tile--inert" aria-hidden="true">
              <div className="mock-app-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="5" y="3" width="14" height="18" rx="2.5" />
                  <line x1="8" y1="8" x2="16" y2="8" />
                  <circle cx="9.5" cy="13" r="0.8" fill="currentColor" />
                  <circle cx="14.5" cy="13" r="0.8" fill="currentColor" />
                  <circle cx="9.5" cy="17" r="0.8" fill="currentColor" />
                  <circle cx="14.5" cy="17" r="0.8" fill="currentColor" />
                </svg>
              </div>
              <span className="mock-app-name">Calculator</span>
            </div>

            <button
              type="button"
              className="mock-app-tile mock-app-tile--target"
              onClick={() => setBlockedOpen(true)}
              aria-label="Open Reels app"
            >
              <div className="mock-app-icon mock-app-icon--reels">
                <GenericReelsIcon size={25} />
              </div>
              <span className="mock-app-name">Reels app</span>
            </button>

            <div className="mock-app-tile mock-app-tile--inert" aria-hidden="true">
              <div className="mock-app-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="8.5" />
                  <polyline points="12 7.5 12 12 15 13.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="mock-app-name">Clock</span>
            </div>

            <div className="mock-app-tile mock-app-tile--inert" aria-hidden="true">
              <div className="mock-app-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                  <line x1="3.5" y1="10" x2="20.5" y2="10" />
                  <line x1="8" y1="3" x2="8" y2="6.5" strokeLinecap="round" />
                  <line x1="16" y1="3" x2="16" y2="6.5" strokeLinecap="round" />
                </svg>
              </div>
              <span className="mock-app-name">Calendar</span>
            </div>

            <div className="mock-app-tile mock-app-tile--inert" aria-hidden="true">
              <div className="mock-app-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                </svg>
              </div>
              <span className="mock-app-name">Weather</span>
            </div>
          </div>
        </div>

        <p className="micro-action-hint" style={{ marginTop: 14 }}>
          Tap the highlighted Reels app tile above (or button below)
        </p>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          onClick={() => setBlockedOpen(true)}
        >
          Open Reels app
        </button>
      </div>

      <AnimatePresence>
        {blockedOpen ? (
          <motion.div
            className="block-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Reels app is blocked during focus"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: prefersReduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="block-brand">
              <RegainMark size={22} color="#FFFFFF" />
              <span>Regain</span>
            </div>

            <div className="block-center">
              <div className="blocked-icon-wrap">
                <GenericReelsIcon size={38} />
                <span className="blocked-ban-badge" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <line x1="6.3" y1="6.3" x2="17.7" y2="17.7" />
                  </svg>
                </span>
              </div>

              <h1 className="headline-lg" style={{ maxWidth: '88%' }}>
                Reels app is blocked during focus
              </h1>
              <p className="subline" style={{ marginTop: 8 }}>
                Active during your {scheduleLabel} study slot.
              </p>
            </div>

            <div className="screen-footer" style={{ paddingBottom: 0 }}>
              <button type="button" className="btn-primary" onClick={onNext}>
                Stay in Focus
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
