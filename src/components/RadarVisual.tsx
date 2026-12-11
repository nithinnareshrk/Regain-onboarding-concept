import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { RegainMark } from './RegainMark';

export function RadarVisual() {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shieldedChips, setShieldedChips] = useState<Record<string, boolean>>({});

  const toggleChip = (id: string) => {
    setShieldedChips((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 280;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 132;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const ringDots: Array<{ x: number; y: number; r: number; alpha: number }> = [];
    const radii = [46, 84, 120];
    const counts = [26, 44, 64];
    radii.forEach((radius, rIdx) => {
      const count = counts[rIdx];
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        ringDots.push({
          x: cx + Math.cos(a) * radius,
          y: cy + Math.sin(a) * radius,
          r: rIdx === 2 ? 1.5 : 1.25,
          alpha: rIdx === 2 ? 0.25 : 0.17,
        });
      }
    });

    let rafId: number | null = null;
    const startTime = performance.now();

    const render = (now: number) => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      // Base disc
      const bgGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
      bgGrad.addColorStop(0, 'rgba(20, 35, 22, 0.94)');
      bgGrad.addColorStop(0.7, 'rgba(12, 17, 13, 0.97)');
      bgGrad.addColorStop(1, 'rgba(8, 9, 8, 1)');

      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.fillStyle = bgGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(126, 217, 87, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Crosshairs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - maxR + 8);
      ctx.lineTo(cx, cy + maxR - 8);
      ctx.moveTo(cx - maxR + 8, cy);
      ctx.lineTo(cx + maxR - 8, cy);
      ctx.stroke();

      // Dotted concentric rings
      for (let i = 0; i < ringDots.length; i++) {
        const d = ringDots[i];
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230, 244, 226, ${d.alpha})`;
        ctx.fill();
      }

      // Sweeping radar beam
      const angle = prefersReduced
        ? -Math.PI / 3
        : (((now - startTime) % 6000) / 6000) * Math.PI * 2 - Math.PI / 2;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx.clip();

      const trailSpan = 0.62;
      for (let s = 0; s < 14; s++) {
        const a0 = angle - ((s + 1) / 14) * trailSpan;
        const a1 = angle - (s / 14) * trailSpan;
        const alpha = (1 - s / 14) * 0.24;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, a0, a1);
        ctx.closePath();
        ctx.fillStyle = `rgba(126, 217, 87, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * (maxR - 2), cy + Math.sin(angle) * (maxR - 2));
      ctx.strokeStyle = '#7ED957';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Center halo
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(126, 217, 87, 0.16)';
      ctx.fill();

      ctx.restore();

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  const chips = [
    {
      id: 'reels',
      label: 'Reels',
      top: '25%',
      left: '24%',
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <polygon points="10,12.2 15,15 10,17.8" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      id: 'shorts',
      label: 'Shorts',
      top: '24%',
      left: '76%',
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="3" width="12" height="18" rx="3" />
          <polygon points="10.5,9.2 15.2,12 10.5,14.8" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      top: '78%',
      left: '66%',
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      ),
    },
  ];

  return (
    <div className="radar-wrap">
      <canvas
        ref={canvasRef}
        className="radar-svg"
        style={{ width: '100%', height: '100%', display: 'block' }}
        aria-hidden="true"
      />

      <div
        style={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <RegainMark size={26} color="#7ED957" />
      </div>

      {chips.map((chip) => {
        const shielded = Boolean(shieldedChips[chip.id]);
        return (
          <button
            key={chip.id}
            type="button"
            className={`radar-chip radar-chip-btn ${shielded ? 'radar-chip-btn--shielded' : ''}`}
            style={{ top: chip.top, left: chip.left }}
            onClick={() => toggleChip(chip.id)}
            aria-pressed={shielded}
            aria-label={`${shielded ? 'Unblock' : 'Block'} ${chip.label} preview`}
          >
            <span className={`radar-chip-icon ${shielded ? 'radar-chip-icon--shielded' : ''}`}>
              {chip.icon}
            </span>
            <span className="radar-chip-label">
              {shielded ? `${chip.label} blocked` : chip.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
