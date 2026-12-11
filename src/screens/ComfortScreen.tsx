import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { IndiaDotMap } from '../components/IndiaDotMap';
import { StoryContinue } from '../components/StoryContinue';
import { useRegaDock } from '../context/RegaDockContext';
import { getCommunityHighlightPercent } from '../data/examStats';
import type { ExamId } from '../types/onboarding';
import { audioManager } from '../utils/audioManager';

interface ComfortScreenProps {
  exam: ExamId | null;
  onNext: () => void;
}

export function ComfortScreen({ exam, onNext }: ComfortScreenProps) {
  const reducedMotion = useReducedMotion();
  const [beaconVisible, setBeaconVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useRegaDock({ visible: true, expression: 'smile' });

  useEffect(() => {
    audioManager.playVoice(
      '11-comfort',
      "It isn't about willpower. Phones are built to pull you in. Coming here is already a good first step."
    );
    return () => audioManager.stopVoice();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const beaconTimer = window.setTimeout(() => setBeaconVisible(true), 1000);
    const continueTimer = window.setTimeout(() => setReady(true), 1850);
    return () => {
      window.clearTimeout(beaconTimer);
      window.clearTimeout(continueTimer);
    };
  }, [reducedMotion]);

  return (
    <div className="screen-container">
      <div className="story-screen-body india-story-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            It isn&apos;t about willpower.{' '}
            <span className="accent-green">Phones are built to pull you in.</span>
          </h1>
          <p className="subline">You&apos;re not alone. 5M+ students use Regain to stay focused.</p>
        </div>
        <IndiaDotMap mode="peers" subsetPercent={getCommunityHighlightPercent(exam)} beaconVisible={Boolean(reducedMotion) || beaconVisible} />
        <p className="comfort-step-note">Coming here is already a good first step.</p>
      </div>
      <StoryContinue ready={Boolean(reducedMotion) || ready} onNext={onNext} />
    </div>
  );
}
