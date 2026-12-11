import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CROWD_CLUSTERS, CrowdMapCanvas } from '../components/CrowdMapCanvas';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface ComfortScreenProps {
  onNext: () => void;
}

export function ComfortScreen({ onNext }: ComfortScreenProps) {
  const prefersReduced = useReducedMotion();
  const [litClusters, setLitClusters] = useState<number[]>([0, 2, 4]);

  useRegaDock({ visible: true, expression: 'smile' });

  useEffect(() => {
    audioManager.playVoice(
      '11-comfort',
      "It isn't about willpower. Phones are built to pull you in. Coming here is already a good first step."
    );

    if (prefersReduced) {
      setLitClusters([0, 1, 2, 3, 4]);
      return () => audioManager.stopVoice();
    }

    const t1 = window.setTimeout(() => setLitClusters([0, 1, 2, 4]), 500);
    const t2 = window.setTimeout(() => setLitClusters([0, 1, 2, 3, 4]), 1000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      audioManager.stopVoice();
    };
  }, [prefersReduced]);

  const handleToggleCluster = (clusterId: number) => {
    setLitClusters((prev) =>
      prev.includes(clusterId) && prev.length > 1
        ? prev.filter((id) => id !== clusterId)
        : Array.from(new Set([...prev, clusterId]))
    );
  };

  // Note: the 5M+ figure comes from the original app; confirm with the company.
  return (
    <div className="screen-container">
      <div className="story-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            It isn&apos;t about willpower.{' '}
            <span className="accent-green">Phones are built to pull you in.</span>
          </h1>
          <p className="subline">
            You&apos;re not alone. 5M+ students use Regain to stay focused.
          </p>
          <p className="comfort-step-note">
            Coming here is already a good first step.
          </p>
        </div>

        <div
          className="crowd-map-card"
          role="group"
          aria-label="Interactive student focus map"
        >
          <CrowdMapCanvas
            litClusters={litClusters}
            reducedMotion={Boolean(prefersReduced)}
            width={288}
            height={180}
          />

          <div className="crowd-beacon-overlay">
            {CROWD_CLUSTERS.map((cluster) => {
              const active = litClusters.includes(cluster.id);
              return (
                <button
                  key={cluster.id}
                  type="button"
                  className={`crowd-beacon-btn ${active ? 'crowd-beacon-btn--active' : ''}`}
                  style={{
                    left: `${(cluster.cx / 288) * 100}%`,
                    top: `${(cluster.cy / 180) * 100}%`,
                  }}
                  onClick={() => handleToggleCluster(cluster.id)}
                  aria-pressed={active}
                  aria-label={`Toggle ${cluster.label} student study cluster`}
                >
                  <span className="crowd-beacon-core" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
