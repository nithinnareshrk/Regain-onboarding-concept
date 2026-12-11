import { useEffect } from 'react';
import { RadarVisual } from '../components/RadarVisual';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface SplashScreenProps {
  onStart: () => void;
}

export function SplashScreen({ onStart }: SplashScreenProps) {
  useRegaDock({ visible: true, expression: 'smile' });
  useEffect(() => {
    if (audioManager.isUnlocked()) {
      audioManager.playVoice(
        '01-welcome',
        'Block distractions and study better with Regain.'
      );
    }
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  const handleGetStarted = () => {
    audioManager.unlock();
    onStart();
  };

  return (
    <div className="screen-container">
      <div className="splash-body">
        <h1 className="headline-lg splash-headline">
          <span className="accent-green">Block distractions</span> and study better with Regain.
        </h1>

        <RadarVisual />

        <p className="micro-action-hint">Tap an icon on the radar to preview blocking</p>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={handleGetStarted}>
          Get Started
        </button>
      </div>
    </div>
  );
}
