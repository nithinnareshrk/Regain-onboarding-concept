import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RegainMark } from '../components/RegainMark';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface DemoScreenProps {
  onNext: () => void;
}

function GenericSocialIcon({ size = 26 }: { size?: number }) {
  // Generic stylized media-frame shape (not the real Instagram logo)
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
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DemoScreen({ onNext }: DemoScreenProps) {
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
        "Instagram is blocked during focus. See? I've got it covered."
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
          Let&apos;s try it. Go ahead and open Instagram.
        </h1>
      </div>

      <div className="screen-scroll">
        <div className="mock-phone-card" aria-label="Simulated phone home screen">
          <div className="mock-status-bar">
            <span>9:28</span>
            <span className="mock-status-pill">
              <span className="mock-status-dot" />
              Focus shield active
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
              aria-label="Open Instagram"
            >
              <div className="mock-app-icon mock-app-icon--social">
                <GenericSocialIcon size={25} />
              </div>
              <span className="mock-app-name">Instagram</span>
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
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <span className="mock-app-name">Study PDF</span>
            </div>
          </div>
        </div>

        <p className="micro-action-hint" style={{ marginTop: 14 }}>
          Tap the highlighted Instagram tile above (or button below)
        </p>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          onClick={() => setBlockedOpen(true)}
        >
          Open Instagram
        </button>
      </div>

      <AnimatePresence>
        {blockedOpen ? (
          <motion.div
            className="block-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Instagram is blocked during focus"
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
                <GenericSocialIcon size={38} />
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
                Instagram is blocked during focus
              </h1>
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
