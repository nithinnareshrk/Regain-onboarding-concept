import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { DistractionIcon } from '../components/DistractionIcon';
import { useRegaDock } from '../context/RegaDockContext';
import {
  DISTRACTION_OPTIONS,
  type DistractionId,
  type StudyAppId,
} from '../types/onboarding';
import { triggerLockTapHaptic } from '../utils/haptics';

interface LockAppsScreenProps {
  distractions: DistractionId[];
  studyApps: StudyAppId[];
  isNonSchool: boolean;
  isSchool: boolean;
  onNext: () => void;
}

export function LockAppsScreen({
  distractions,
  studyApps,
  isNonSchool,
  isSchool,
  onNext,
}: LockAppsScreenProps) {
  const prefersReduced = useReducedMotion();

  const youtubeIsStudyApp = isNonSchool && studyApps.includes('youtube_lectures');

  const [lockedIds, setLockedIds] = useState<DistractionId[]>([]);
  const [gestureSeq, setGestureSeq] = useState(0);

  const handleTileTap = (id: DistractionId) => {
    const isAllowedYouTube = id === 'youtube' && youtubeIsStudyApp;
    if (isAllowedYouTube) {
      // Free users can still toggle locking all of YouTube on or back to Allowed
      setLockedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
      setGestureSeq((s) => s + 1);
      triggerLockTapHaptic();
      return;
    }

    if (lockedIds.includes(id)) return;
    setLockedIds((prev) => [...prev, id]);
    setGestureSeq((s) => s + 1);
    triggerLockTapHaptic();
  };

  const requiredIds = distractions.filter(
    (id) => !(id === 'youtube' && youtubeIsStudyApp)
  );
  const lockedRequiredCount = requiredIds.filter((id) =>
    lockedIds.includes(id)
  ).length;
  const allRequiredLocked = requiredIds.every((id) => lockedIds.includes(id));

  useRegaDock({
    visible: true,
    expression: allRequiredLocked ? 'cheering' : 'listening',
    gestureSeq,
    gestureMode: allRequiredLocked ? 'bounce' : 'nod',
  });

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            Lock your <span className="accent-green">distractions</span>
          </h1>
          <p className="subline">
            {distractions.length === 0
              ? 'You can add apps to block anytime in Regain.'
              : requiredIds.length > 0
              ? `Tap each one to test locking (${lockedRequiredCount} of ${requiredIds.length} locked)`
              : 'YouTube lectures stay allowed — tap below if you want to lock all of YouTube'}
          </p>
        </div>

        <div className="lock-tiles-grid" role="group" aria-label="Tap each distraction to lock">
          {distractions.map((id) => {
            const label = DISTRACTION_OPTIONS.find((d) => d.id === id)?.label ?? id;
            const locked = lockedIds.includes(id);
            const showYouTubeProTag =
              (isNonSchool || isSchool) && id === 'youtube';
            const isAllowedState =
              id === 'youtube' && youtubeIsStudyApp && !locked;

            return (
              <button
                key={id}
                type="button"
                className={`lock-app-tile ${
                  locked
                    ? 'lock-app-tile--locked'
                    : isAllowedState
                    ? 'lock-app-tile--allowed'
                    : ''
                }`}
                onClick={() => handleTileTap(id)}
                aria-pressed={locked}
              >
                <div className="lock-tile-left">
                  <span
                    className={`lock-tile-icon ${
                      locked || isAllowedState ? 'lock-tile-icon--locked' : ''
                    }`}
                  >
                    <DistractionIcon id={id} size={20} />
                  </span>
                  <span className="lock-tile-copy">
                    <span className="lock-tile-label">{label}</span>
                    {showYouTubeProTag ? (
                      <span className="lock-tile-pro-note">Pro: lectures only</span>
                    ) : null}
                  </span>
                </div>

                {isAllowedState ? (
                  <span className="padlock-pill padlock-pill--allowed">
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
                  </span>
                ) : (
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
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!allRequiredLocked}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
