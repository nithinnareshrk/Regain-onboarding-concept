import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useRegaDock } from '../context/RegaDockContext';
import {
  getExamDisplayName,
  type ExamId,
  type ExamPreparingChoice,
} from '../types/onboarding';

interface Fear3ScreenProps {
  examPreparing: ExamPreparingChoice | null;
  exam: ExamId | null;
  customExamLabel?: string | null;
  onNext: () => void;
}

type PingKey = 'reels' | 'messages' | 'notifications';

const PING_SOURCES: ReadonlyArray<{
  id: PingKey;
  label: string;
  anchorRatio: number;
  phaseOffsetSec: number;
  direction: 1 | -1;
}> = [
  { id: 'reels', label: 'Reels', anchorRatio: 0.22, phaseOffsetSec: 0.0, direction: 1 },
  {
    id: 'messages',
    label: 'Messages',
    anchorRatio: 0.5,
    phaseOffsetSec: 0.78,
    direction: -1,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    anchorRatio: 0.78,
    phaseOffsetSec: 1.55,
    direction: 1,
  },
];

function PingChipIcon({ id }: { id: PingKey }) {
  switch (id) {
    case 'reels':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'messages':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'notifications':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
  }
}

export function Fear3Screen({
  examPreparing,
  exam,
  customExamLabel,
  onNext,
}: Fear3ScreenProps) {
  const prefersReduced = useReducedMotion();
  useRegaDock({ visible: true, expression: 'concerned' });
  const [silenced, setSilenced] = useState<Record<PingKey, boolean>>({
    reels: false,
    messages: false,
    notifications: false,
  });

  const silencedRef = useRef(silenced);
  silencedRef.current = silenced;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const severityRef = useRef<Record<PingKey, number>>({
    reels: 0.75,
    messages: 0.55,
    notifications: 0.7,
  });

  const togglePing = (id: PingKey) => {
    setSilenced((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 310;
    const h = 120;
    const midY = h / 2;
    const padX = 14;
    const usableW = w - padX * 2;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    let rafId: number | null = null;
    const startTime = performance.now();
    let lastTime = startTime;

    const draw = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      // Update each ping source's knock severity
      const knockPeriod = 2.35;
      const pulseStates: Array<{
        x: number;
        knockY: number;
        heat: number;
        ringPhase: number;
      }> = [];

      for (const src of PING_SOURCES) {
        const isSilenced = silencedRef.current[src.id];
        if (prefersReduced) {
          severityRef.current[src.id] = isSilenced ? 0 : 0.82;
          pulseStates.push({
            x: padX + src.anchorRatio * usableW,
            knockY: (isSilenced ? 0 : 28) * src.direction,
            heat: isSilenced ? 0 : 0.9,
            ringPhase: -1,
          });
        } else {
          const cycle = (elapsedSec + src.phaseOffsetSec) % knockPeriod;
          // Sharp knock at cycle=0 that recovers slowly before next ping arrives
          const impulse = isSilenced ? 0 : Math.exp(-cycle * 2.15);
          const target = isSilenced ? 0 : Math.max(0.18, impulse);
          const cur = severityRef.current[src.id];
          const lerpSpeed = isSilenced ? 0.01 : 0.018;
          const next = cur + (target - cur) * Math.min(1, dt * lerpSpeed);
          severityRef.current[src.id] = next;

          const osc = isSilenced ? 1 : Math.cos(cycle * 6.5) * 0.35 + 0.65;
          pulseStates.push({
            x: padX + src.anchorRatio * usableW,
            knockY: next * 32 * src.direction * osc,
            heat: Math.min(1, next * 1.35),
            ringPhase: !isSilenced && cycle < 0.75 ? cycle / 0.75 : -1,
          });
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle steady guide baseline
      ctx.beginPath();
      ctx.moveTo(padX, midY);
      ctx.lineTo(w - padX, midY);
      ctx.strokeStyle = 'rgba(126, 217, 87, 0.16)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw expanding warm-red ping rings for active knocks
      for (const ps of pulseStates) {
        if (ps.ringPhase >= 0) {
          const ringR = 5 + ps.ringPhase * 20;
          const alpha = (1 - ps.ringPhase) * 0.55;
          ctx.beginPath();
          ctx.arc(ps.x, midY + ps.knockY * 0.65, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(224, 107, 92, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }

      // Sample calm focus line across X, blending smooth green -> warm red where knocked off course
      const samples = 76;
      const sigma2 = 2 * 24 * 24;
      let prevX = padX;
      let prevY = midY;

      for (let s = 0; s <= samples; s++) {
        const ratio = s / samples;
        const x = padX + ratio * usableW;

        // Gentle calm breathing ripple on the green focus line (~1.2px)
        const calmBreath = prefersReduced
          ? 0
          : Math.sin(ratio * Math.PI * 2 - elapsedSec * 2.1) * 1.2;

        let deflection = 0;
        let localHeat = 0;

        for (const ps of pulseStates) {
          const dx = x - ps.x;
          const weight = Math.exp(-(dx * dx) / sigma2);
          deflection += ps.knockY * weight;
          localHeat = Math.max(localHeat, ps.heat * weight);
        }

        const y = midY + calmBreath + deflection;

        if (s > 0) {
          const r = Math.round(126 + (224 - 126) * localHeat);
          const g = Math.round(217 + (107 - 217) * localHeat);
          const b = Math.round(87 + (92 - 87) * localHeat);

          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        prevX = x;
        prevY = y;
      }

      // Anchor dots along the line
      for (const ps of pulseStates) {
        const r = Math.round(126 + (224 - 126) * ps.heat);
        const g = Math.round(217 + (107 - 217) * ps.heat);
        const b = Math.round(87 + (92 - 87) * ps.heat);
        ctx.beginPath();
        ctx.arc(ps.x, midY + ps.knockY, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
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

  const isYesPath = examPreparing === 'yes';
  const examName = getExamDisplayName(exam, customExamLabel);

  return (
    <div className="screen-container">
      <div className="interruption-screen-body">
        <div className="story-header-center">
          <h1 className="headline-lg">
            {isYesPath ? (
              <>
                Your <span className="accent-green">{examName}</span> prep needs steady
                focus.
              </>
            ) : (
              <>
                Your <span className="accent-green">goals</span> need steady focus.
              </>
            )}
          </h1>
          <p className="subline">Every scroll makes it harder to get back.</p>
        </div>

        {/* Unified card: green focus line canvas + ping chip buttons + hint directly underneath */}
        <div className="focus-line-card">
          <canvas
            ref={canvasRef}
            className="focus-wave-canvas"
            style={{ width: '100%', height: 'auto', aspectRatio: '310 / 120', display: 'block' }}
            role="img"
            aria-label="Steady green focus line interrupted by unsilenced notification pings"
          />

          <div className="ping-pill-row" role="group" aria-label="Notification pings">
            {PING_SOURCES.map((ping) => {
              const isSilenced = silenced[ping.id];
              return (
                <button
                  key={ping.id}
                  type="button"
                  className={`ping-interrupt-btn ${
                    isSilenced ? 'ping-interrupt-btn--cleared' : ''
                  }`}
                  onClick={() => togglePing(ping.id)}
                  aria-pressed={isSilenced}
                >
                  <PingChipIcon id={ping.id} />
                  <span>{ping.label}</span>
                </button>
              );
            })}
          </div>

          <p className="interruption-card-hint">Tap a ping to silence it</p>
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
