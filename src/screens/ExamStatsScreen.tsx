import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { IndiaDotMap } from '../components/IndiaDotMap';
import { useRegaDock } from '../context/RegaDockContext';
import {
  EXAM_STATS,
  EXAM_STATS_CLOSING_LINE,
  EXAM_STATS_FOOTNOTE,
  type ExamStatEntry,
} from '../data/examStats';
import type { ExamId } from '../types/onboarding';

interface ExamStatsScreenProps {
  exam: ExamId | null;
  onNext: () => void;
}

const CLOSING_REVEAL_DELAY_MS = 1600;

export function ExamStatsScreen({ exam, onNext }: ExamStatsScreenProps) {
  if (!exam) return null;
  if (exam === 'other') return <GeneralExamPrep onNext={onNext} />;
  return <ExamCompetition key={exam} stats={EXAM_STATS[exam]} onNext={onNext} />;
}

function GeneralExamPrep({ onNext }: { onNext: () => void }) {
  useRegaDock({ visible: true, expression: 'smile' });

  return (
    <div className="screen-container">
      <div className="story-screen-body exam-stats-body">
        <div className="story-header-center">
          <h1 className="headline-lg">Students across India prepare for competitive exams.</h1>
        </div>
        <div className="exam-cohort-map">
          <IndiaDotMap mode="cohort" subsetPercent={0} />
        </div>
        <div className="exam-closing-slot">
          <div className="exam-closing-card">
            <p className="exam-closing-text">{EXAM_STATS_CLOSING_LINE}</p>
          </div>
        </div>
      </div>
      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>Continue</button>
      </div>
    </div>
  );
}

function ExamCompetition({ stats, onNext }: { stats: ExamStatEntry; onNext: () => void }) {
  const prefersReduced = useReducedMotion();
  const [formed, setFormed] = useState(false);
  const [closingRequested, setClosingRequested] = useState(false);
  const showCohort = Boolean(prefersReduced) || formed;
  const closingVisible = showCohort || closingRequested;

  // Rega starts concerned, then switches to smile when the closing line appears
  useRegaDock({
    visible: true,
    expression: closingVisible ? 'smile' : 'concerned',
    gestureSeq: closingVisible ? 1 : 0,
    gestureMode: 'bounce',
  });

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setTimeout(() => setFormed(true), CLOSING_REVEAL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  // Highlight the "About X" figure in warm red inside the headline
  const headlineParts = stats.headline.split(stats.totalStudents);

  return (
    <div className="screen-container">
      <div className="story-screen-body exam-stats-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            {headlineParts.length === 2 ? (
              <>
                {headlineParts[0]}
                <span className="accent-red">{stats.totalStudents}</span>
                {headlineParts[1]}
              </>
            ) : (
              stats.headline
            )}
          </h1>
        </div>

        <button
          type="button"
          className="exam-cohort-map"
          onClick={() => setClosingRequested(true)}
          aria-label={`India cohort overview (${stats.gridCaption}). Tap to focus on protecting your study hours.`}
        >
          <IndiaDotMap
            mode={showCohort ? 'subset' : 'cohort'}
            subsetPercent={stats.highlightedPercent}
            secondaryPercent={stats.secondaryPercent}
          />
          <span className="exam-cohort-caption">{stats.gridCaption}</span>
        </button>

        <p className="subline exam-cohort-detail">{stats.subline}</p>
        <div className="exam-closing-slot" aria-live="polite">
          <AnimatePresence initial={false}>
            {closingVisible ? (
              <motion.div
                key="closing"
                className="exam-closing-card"
                initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 380, damping: 24 }
                }
              >
                <p className="exam-closing-text">{EXAM_STATS_CLOSING_LINE}</p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <p className="exam-stats-footnote">{EXAM_STATS_FOOTNOTE}</p>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
