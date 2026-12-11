import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DistractionIcon } from '../components/DistractionIcon';
import { OpenStudyBook } from '../components/OpenStudyBook';
import { StoryContinue } from '../components/StoryContinue';
import { useRegaDock } from '../context/RegaDockContext';
import { DISTRACTION_OPTIONS, formatPeakPhrase, type DistractionId, type PeakId } from '../types/onboarding';

interface Fear2ScreenProps {
  distractions: DistractionId[];
  peak: PeakId[];
  allCleared: boolean;
  onNext: () => void;
}

const BOOK_TAG_LABELS: Partial<Record<DistractionId, string>> = {
  shorts: 'Shorts & Reels',
  texting: 'Texting',
  games: 'Mobile games',
};

export function Fear2Screen({ distractions, peak, allCleared, onNext }: Fear2ScreenProps) {
  const reducedMotion = useReducedMotion();
  const [exitsComplete, setExitsComplete] = useState(false);
  const orderedIds = [...new Set([...distractions, ...DISTRACTION_OPTIONS.filter(({ id }) => id !== 'instagram').map(({ id }) => id)])].slice(0, 5);
  const peakPhrase = formatPeakPhrase(peak);

  useRegaDock({
    visible: true,
    expression: allCleared ? 'smile' : 'concerned',
  });

  return (
    <div className="screen-container fear-convertible-screen" data-state={allCleared ? 'safe' : 'concern'}>
      <div className="story-screen-body fear-interaction-body">
        <div className="story-header-center fear-reserved-copy">
          <div aria-hidden={allCleared}>
            <h1 className="headline-lg">
              {peakPhrase ? (
                <>Most of it happens <span className="fear-dynamic-accent">{peakPhrase}.</span></>
              ) : (
                <>Small checks turn into <span className="fear-dynamic-accent">lost study hours.</span></>
              )}
            </h1>
            <p className="subline">Every interruption breaks your focus, and getting it back takes time.</p>
          </div>
          <div aria-hidden={!allCleared}>
            <h1 className="headline-lg">
              All that badge noise? <span className="fear-dynamic-accent">Gone.</span>
            </h1>
            <p className="subline">Those distractions are blocked now.</p>
          </div>
        </div>

        <div className="fear2-float-stage">
          <OpenStudyBook />
          <div
            className="fear2-tag-grid"
            role="group"
            aria-label="Distractions"
            {...(allCleared ? { inert: '' } : {})}
          >
            <AnimatePresence initial={false} onExitComplete={() => setExitsComplete(true)}>
              {!allCleared && orderedIds.map((id, index) => {
                const delay = index * 0.045;
                const label = BOOK_TAG_LABELS[id] ?? DISTRACTION_OPTIONS.find((option) => option.id === id)?.label;
                return (
                  <motion.div
                    key={id}
                    className="fear2-chip-slot"
                    data-book-slot={index + 1}
                    style={{ gridArea: `slot${index + 1}` }}
                    exit="cleared"
                  >
                    <button type="button" className="fear2-float-chip">
                      <motion.span
                        className="fear2-chip-face"
                        variants={{
                          cleared: {
                            opacity: 0,
                            scale: reducedMotion ? 1 : 0.85,
                            filter: reducedMotion ? 'none' : 'blur(6px)',
                            transition: {
                              delay: reducedMotion ? 0 : delay,
                              duration: reducedMotion ? 0 : 0.22,
                              ease: [0.22, 1, 0.36, 1],
                            },
                          },
                        }}
                      >
                        <DistractionIcon id={id} size={15} />
                        <span>{label}</span>
                      </motion.span>
                    </button>
                    {!reducedMotion && (
                      <motion.span
                        className="book-clear-ripple"
                        aria-hidden="true"
                        variants={{
                          cleared: {
                            opacity: [0, 0.65, 0],
                            scale: [0.82, 1.14],
                            transition: { delay, duration: 0.22, ease: 'easeOut' },
                          },
                        }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        <div className="fear-reserved-copy fear-status-caption" aria-live="polite">
          <p aria-hidden={allCleared}>Tap anywhere to clear distractions.</p>
          <p aria-hidden={!allCleared}>All distractions cleared.</p>
        </div>
      </div>
      <StoryContinue ready={allCleared && (Boolean(reducedMotion) || exitsComplete)} onNext={onNext} />
    </div>
  );
}
