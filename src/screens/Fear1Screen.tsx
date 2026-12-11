import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { IndiaDotMap } from '../components/IndiaDotMap';
import { StoryContinue } from '../components/StoryContinue';
import { useRegaDock } from '../context/RegaDockContext';
import { getBoardComparison } from '../data/examStats';
import { SCREEN_TIME_INSIGHT_MAP, type ExamId, type ScreenTimeId } from '../types/onboarding';

interface Fear1ScreenProps {
  exam: ExamId | null;
  screenTime: ScreenTimeId | null;
  onNext: () => void;
}

export function Fear1Screen({ exam, screenTime, onNext }: Fear1ScreenProps) {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const { board, stats, subsetPercent } = getBoardComparison(exam);
  const screenTimeEstimate = SCREEN_TIME_INSIGHT_MAP[screenTime ?? '3to6'];
  const shownStage = reducedMotion ? 3 : stage;

  useRegaDock({ visible: true, expression: 'concerned' });

  useEffect(() => {
    if (reducedMotion) return;
    const timers = [450, 1650, 3000].map((delay, index) =>
      window.setTimeout(() => setStage(index + 1), delay)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedMotion]);

  return (
    <div className="screen-container">
      <div className="story-screen-body india-story-body">
        <div className="story-header-center">
          <h1 className="headline-lg">Students across India <span className="accent-green">prepare for boards.</span></h1>
          <p className="subline">An approximate Class {board === 'class10' ? '10' : '12'} board results comparison.</p>
        </div>
        <IndiaDotMap mode={shownStage >= 2 ? 'subset' : 'cohort'} subsetPercent={subsetPercent} />
        <div className="india-map-stats">
          <p className="india-map-callout" data-visible={shownStage >= 1} aria-hidden={shownStage < 1}>
            <CohortCounter total={stats.totalStudents} animate={shownStage === 1} /> students took the exam
          </p>
          <p className="india-map-callout" data-visible={shownStage >= 2} aria-hidden={shownStage < 2}>
            <strong>{stats.outcomeFigure}</strong> scored 95% or higher
          </p>
        </div>
        <p className="india-map-focus-note">Your phone time adds up to {screenTimeEstimate.phrase} a year.</p>
      </div>
      <StoryContinue ready={shownStage >= 3} onNext={onNext} />
    </div>
  );
}

function CohortCounter({ total, animate }: { total: string; animate: boolean }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const start = performance.now();
    let frameId = requestAnimationFrame(function count(now) {
      const elapsed = Math.min(1, (now - start) / 1160);
      setProgress(1 - (1 - elapsed) ** 2.4);
      if (elapsed < 1) frameId = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(frameId);
  }, [animate]);

  const target = Number.parseFloat(total);
  const current = (target * progress).toFixed(Number.isInteger(target) ? 0 : 1);
  return (
    <strong className="india-map-counter">
      <span className="india-map-counter-label">{total}</span>
      <span className="india-map-counter-value" aria-hidden="true">
        {animate ? `${current} lakh` : total}
      </span>
    </strong>
  );
}
