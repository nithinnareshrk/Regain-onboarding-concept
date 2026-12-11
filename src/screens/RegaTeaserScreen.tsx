import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RegaAvatar } from '../components/RegaAvatar';
import { useRegaDock } from '../context/RegaDockContext';
import { audioManager } from '../utils/audioManager';

interface RegaTeaserScreenProps {
  onNext: () => void;
}

export function RegaTeaserScreen({ onNext }: RegaTeaserScreenProps) {
  const prefersReduced = useReducedMotion();
  const [tappedCount, setTappedCount] = useState(0);
  const ringCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Screen 2 keeps Rega centered in the hero ring (hide bottom dock)
  useRegaDock({ visible: false, expression: 'open-talk' });

  useEffect(() => {
    audioManager.playVoice(
      '02-hi',
      "Hi, I'm Rega. A few quick questions so I can build your focus plan."
    );
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  useEffect(() => {
    const canvas = ringCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 216;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 92;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const count = 72;
    let rafId: number | null = null;
    const start = performance.now();

    const draw = (now: number) => {
      const rot = prefersReduced ? 0 : (((now - start) % 36000) / 36000) * Math.PI * 2;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      for (let i = 0; i < count; i++) {
        const angle = rot + (i / count) * Math.PI * 2;
        const jitter = i % 3 === 0 ? 1.2 : i % 2 === 0 ? -0.9 : 0.3;
        const x = cx + Math.cos(angle) * (radius + jitter);
        const y = cy + Math.sin(angle) * (radius + jitter);
        const r = i % 4 === 0 ? 2 : 1.45;
        const alpha = i % 5 === 0 ? 0.52 : 0.9;

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(126, 217, 87, ${alpha})`;
        ctx.fill();
      }

      ctx.restore();
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  const hasTapped = tappedCount > 0;

  return (
    <div className="screen-container">
      <div className="meet-body">
        <div className="meet-bubble" role="status">
          {hasTapped ? 'Ready whenever you are!' : "Hi, I'm Rega."}
        </div>

        <button
          type="button"
          className="rega-tap-target"
          onClick={() => setTappedCount((c) => c + 1)}
          aria-label="Tap Rega to make Rega bounce and smile"
        >
          <div className="meet-ring-stage">
            <canvas
              ref={ringCanvasRef}
              className="meet-ring-canvas"
              style={{ width: '100%', height: '100%', display: 'block' }}
              aria-hidden="true"
            />

            {hasTapped && !prefersReduced ? (
              <motion.div
                key={tappedCount}
                className="rega-tap-ripple"
                initial={{ scale: 0.76, opacity: 0.75 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                aria-hidden="true"
              />
            ) : null}

            <div className="meet-ring-rega-center">
              <RegaAvatar
                expression={hasTapped ? 'smile' : 'open-talk'}
                size={116}
                gestureSeq={tappedCount}
                gestureMode="bounce"
              />
            </div>
          </div>
        </button>

        <p className="micro-action-hint">
          {hasTapped ? 'Nice to meet you!' : 'Tap Rega to say hi'}
        </p>
      </div>

      <div className="screen-footer">
        <button type="button" className="btn-primary" onClick={onNext}>
          Continue
        </button>
      </div>
    </div>
  );
}
