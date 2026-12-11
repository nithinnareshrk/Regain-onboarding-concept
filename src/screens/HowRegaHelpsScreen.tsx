import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import type { RegaBaseExpression } from '../types/onboarding';

interface HowRegaHelpsScreenProps {
  onNext: () => void;
}

const HELP_CARDS: ReadonlyArray<{
  title: string;
  body: string;
  expression: RegaBaseExpression;
  icon: JSX.Element;
}> = [
  {
    title: 'Blocks what pulls you away',
    body: 'Puts a calm shield over distracting apps and feeds during your study sessions.',
    expression: 'smile',
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#7ED957" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Keeps your focus timer running',
    body: 'Guards your study block quietly in the background so you never lose momentum.',
    expression: 'smile',
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#7ED957" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 1.5" />
        <path d="M9 2h6" />
      </svg>
    ),
  },
  {
    title: 'Cheers you on',
    body: 'Celebrates every session you finish so showing up each day feels rewarding.',
    expression: 'cheering',
    icon: (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#7ED957" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
];

export function HowRegaHelpsScreen({ onNext }: HowRegaHelpsScreenProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [seenThird, setSeenThird] = useState(false);

  const goToCard = (target: number) => {
    const clamped = Math.max(0, Math.min(HELP_CARDS.length - 1, target));
    if (clamped === index) return;
    setDir(clamped > index ? 1 : -1);
    setIndex(clamped);
    if (clamped === HELP_CARDS.length - 1) {
      setSeenThird(true);
    }
  };

  const current = HELP_CARDS[index];
  useRegaDock({ visible: true, expression: current.expression });

  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">How Rega helps you focus</h1>
          <p className="subline">Swipe or tap through all 3 cards</p>
        </div>

        <div className="carousel-stage">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              className="help-swipe-card"
              drag={prefersReduced ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -40 && index < HELP_CARDS.length - 1) {
                  goToCard(index + 1);
                } else if (info.offset.x > 40 && index > 0) {
                  goToCard(index - 1);
                }
              }}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: dir * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -dir * 28 }}
              transition={{ duration: prefersReduced ? 0 : 0.22 }}
            >
              <div className="help-card-icon-badge" aria-hidden="true">
                {current.icon}
              </div>
              <span className="help-card-step">
                {index + 1} of {HELP_CARDS.length}
              </span>
              <h2 className="help-card-title">{current.title}</h2>
              <p className="help-card-body">{current.body}</p>

              <div className="help-card-nav-row">
                <button
                  type="button"
                  className="carousel-step-btn"
                  disabled={index === 0}
                  onClick={() => goToCard(index - 1)}
                  aria-label="Previous card"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="carousel-step-btn carousel-step-btn--next"
                  disabled={index === HELP_CARDS.length - 1}
                  onClick={() => goToCard(index + 1)}
                  aria-label="Next card"
                >
                  Next →
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Pagination dots (48px accessible hit targets) */}
          <div className="carousel-dots-row" role="tablist" aria-label="How Rega helps cards">
            {HELP_CARDS.map((card, i) => (
              <button
                key={card.title}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Card ${i + 1}: ${card.title}`}
                className="carousel-dot-hit"
                onClick={() => goToCard(i)}
              >
                <span className={`carousel-dot ${i === index ? 'carousel-dot--active' : ''}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={!seenThird}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
