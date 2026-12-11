import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import type { PermissionsState } from '../types/onboarding';

interface PermissionsScreenProps {
  permissions: PermissionsState;
  deferred: boolean;
  onTogglePermission: (key: keyof PermissionsState) => void;
  onDeferPermissions: () => void;
  onNext: () => void;
}

const PERMISSION_ITEMS: Array<{
  key: keyof PermissionsState;
  title: string;
  reason: string;
}> = [
  {
    key: 'usage',
    title: 'Usage access',
    reason: 'To see which apps distract you.',
  },
  {
    key: 'overlay',
    title: 'Display over other apps',
    reason: 'To show the block screen on top.',
  },
  {
    key: 'background',
    title: 'Background access',
    reason: 'To keep your focus timer running.',
  },
];

export function PermissionsScreen({
  permissions,
  deferred,
  onTogglePermission,
  onDeferPermissions,
  onNext,
}: PermissionsScreenProps) {
  const prefersReduced = useReducedMotion();
  const [whyOpen, setWhyOpen] = useState(false);

  const allAllowed =
    permissions.usage && permissions.overlay && permissions.background;
  const canContinue = allAllowed || deferred;

  useRegaDock({
    visible: true,
    expression: allAllowed ? 'cheering' : 'smile',
  });

  return (
    <div className="screen-container">
      <div className="question-fixed-header">
        <h1 className="question-heading">
          Three quick permissions so Rega can block distractions
        </h1>
      </div>

      <div className="screen-scroll">
        <div className="perm-list">
          {PERMISSION_ITEMS.map((item) => {
            const allowed = permissions[item.key];
            return (
              <div
                key={item.key}
                className={`perm-row ${allowed ? 'perm-row--allowed' : ''}`}
              >
                <div className="perm-info">
                  <h2 className="perm-title">{item.title}</h2>
                  <p className="perm-desc">{item.reason}</p>
                </div>

                <button
                  type="button"
                  className={`perm-btn ${allowed ? 'perm-btn--allowed' : ''}`}
                  aria-pressed={allowed}
                  onClick={() => onTogglePermission(item.key)}
                >
                  {allowed ? (
                    <>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.2 8.4L6.4 11.6L12.8 4.8"
                          stroke="currentColor"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Allowed</span>
                    </>
                  ) : (
                    <span>Allow</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="why-perm-card">
          <button
            type="button"
            className="why-perm-trigger"
            aria-expanded={whyOpen}
            aria-controls="why-permissions-panel"
            onClick={() => setWhyOpen((prev) => !prev)}
          >
            <span className="why-perm-trigger-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>Why these permissions?</span>
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                transform: whyOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: prefersReduced ? 'none' : 'transform 0.2s ease',
              }}
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <AnimatePresence initial={false}>
            {whyOpen ? (
              <motion.div
                id="why-permissions-panel"
                initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.16 }}
              >
                <div className="why-perm-content">
                  Used only to block apps during your focus sessions. Never sold.
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {!allAllowed ? (
          <div className="perm-defer-area" aria-live="polite">
            {!deferred ? (
              <button
                type="button"
                className="perm-not-now-btn"
                onClick={onDeferPermissions}
              >
                Not now
              </button>
            ) : (
              <p className="perm-fallback-line" role="status">
                You can turn this on later in Settings
              </p>
            )}
          </div>
        ) : null}
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!canContinue}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
