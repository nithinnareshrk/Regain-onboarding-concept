import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { DistractionIcon } from '../components/DistractionIcon';
import { useRegaDock } from '../context/RegaDockContext';
import { DISTRACTION_OPTIONS, type DistractionId } from '../types/onboarding';
import { triggerLockTapHaptic } from '../utils/haptics';

interface LockAppsScreenProps {
  distractions: DistractionId[];
  onNext: () => void;
}

export function LockAppsScreen({ distractions, onNext }: LockAppsScreenProps) {
  const prefersReduced = useReducedMotion();
  const items: DistractionId[] =
    distractions.length > 0 ? distractions : ['shorts', 'notifications'];

  const [lockedIds, setLockedIds] = useState<DistractionId[]>([]);
  const [gestureSeq, setGestureSeq] = useState(0);

  const handleLock = (id: DistractionId) => {
    if (lockedIds.includes(id)) return;
    setLockedIds((prev) => [...prev, id]);
    setGestureSeq((s) => s + 1);
    triggerLockTapHaptic();
  };

  const allLocked = items.every((id) => lockedIds.includes(id));

  useRegaDock({
    visible: true,
    expression: allLocked ? 'cheering' : 'listening',
    gestureSeq,
    gestureMode: allLocked ? 'bounce' : 'nod',
  });

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            Lock your <span className="accent-green">distractions</span>
          </h1>
          <p className="subline">
            Tap each one to test locking ({lockedIds.length} of {items.length} locked)
          </p>
        </div>

        <div className="lock-tiles-grid" role="group" aria-label="Tap each distraction to lock">
          {items.map((id) => {
            const label = DISTRACTION_OPTIONS.find((d) => d.id === id)?.label ?? id;
            const locked = lockedIds.includes(id);

            return (
              <button
                key={id}
                type="button"
                className={`lock-app-tile ${locked ? 'lock-app-tile--locked' : ''}`}
                onClick={() => handleLock(id)}
                aria-pressed={locked}
              >
                <div className="lock-tile-left">
                  <span className={`lock-tile-icon ${locked ? 'lock-tile-icon--locked' : ''}`}>
                    <DistractionIcon id={id} size={20} />
                  </span>
                  <span className="lock-tile-label">{label}</span>
                </div>

                <motion.span
                  className={`padlock-pill ${locked ? 'padlock-pill--locked' : ''}`}
                  animate={
                    prefersReduced || !locked
                      ? undefined
                      : { scale: [0.85, 1.14, 1] }
                  }
                  transition={{ duration: 0.26 }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="4" y="11" width="16" height="10" rx="2.5" />
                    {locked ? (
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    ) : (
                      <path d="M8 11V7a4 4 0 0 1 7.5-1.8" />
                    )}
                  </svg>
                  <span>{locked ? 'Locked' : 'Tap to lock'}</span>
                </motion.span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!allLocked}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
