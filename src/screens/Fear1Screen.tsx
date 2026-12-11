import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { IndiaDotMap } from '../components/IndiaDotMap';
import { StoryContinue } from '../components/StoryContinue';
import { useRegaDock } from '../context/RegaDockContext';
import { EXAM_STATS } from '../data/examStats';
import { SCREEN_TIME_INSIGHT_MAP, type ExamId, type ScreenTimeId } from '../types/onboarding';

interface Fear1ScreenProps {
  exam: ExamId | null;
  screenTime: ScreenTimeId | null;
  onNext: () => void;
}

export function Fear1Screen({ exam, screenTime, onNext }: Fear1ScreenProps) {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const comparison = exam === 'class11' || exam === 'class12' ? 'class12' : 'class10';
  const stats = EXAM_STATS[comparison];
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
          <p className="subline">An approximate Class {comparison === 'class10' ? '10' : '12'} board results comparison.</p>
        </div>
        <IndiaDotMap mode={shownStage >= 2 ? 'subset' : 'cohort'} subsetPercent={stats.highlightedDotsOutOf100} />
        <div className="india-map-stats">
          <p className="india-map-callout" data-visible={shownStage >= 1} aria-hidden={shownStage < 1}>
            <strong>{stats.totalStudents}</strong> students took the exam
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
