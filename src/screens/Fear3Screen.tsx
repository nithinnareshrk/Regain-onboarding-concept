import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
  onSafeChange?: (safe: boolean) => void;
  onNext: () => void;
}

type PingKey = 'reels' | 'messages' | 'notifications';

const TRANSITION_MS = 600;

const PING_SOURCES: ReadonlyArray<{
  id: PingKey;
  label: string;
  anchorRatio: number;
  phaseOffsetSec: number;
}> = [
  { id: 'reels', label: 'Reels', anchorRatio: 0.17, phaseOffsetSec: 0.0 },
  { id: 'messages', label: 'Messages', anchorRatio: 0.5, phaseOffsetSec: 0.85 },
  { id: 'notifications', label: 'Alerts', anchorRatio: 0.83, phaseOffsetSec: 1.7 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function PingChipIcon({ id }: { id: PingKey }) {
  switch (id) {
    case 'reels':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'messages':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'notifications':
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
  onSafeChange,
  onNext,
}: Fear3ScreenProps) {
  const prefersReduced = useReducedMotion();
  const [silenced, setSilenced] = useState<Record<PingKey, boolean>>({
    reels: false,
    messages: false,
    notifications: false,
  });

  const activePingCount = PING_SOURCES.filter((p) => !silenced[p.id]).length;
  const allSilenced = activePingCount === 0;

  const allSilencedRef = useRef(allSilenced);
  const safeTransitionStartRef = useRef<number | null>(null);

  useEffect(() => {
    allSilencedRef.current = allSilenced;
    if (allSilenced && safeTransitionStartRef.current === null) {
      safeTransitionStartRef.current = performance.now();
    } else if (!allSilenced) {
      safeTransitionStartRef.current = null;
    }
    onSafeChange?.(allSilenced);
  }, [allSilenced, onSafeChange]);

  useEffect(() => {
    return () => {
      onSafeChange?.(false);
    };
  }, [onSafeChange]);

  useRegaDock({
    visible: true,
    expression: allSilenced ? 'smile' : 'concerned',
    gestureSeq: allSilenced ? 1 : 0,
    gestureMode: 'bounce',
  });

  const silencedRef = useRef(silenced);
  silencedRef.current = silenced;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const severityRef = useRef<Record<PingKey, number>>({
    reels: 0.85,
    messages: 0.65,
    notifications: 0.78,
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
    const h = 132;
    const focusY = 56;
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

      // 0 -> 1 over 600ms ease-out once all pings are silenced
      let safeBlend = 0;
      if (allSilencedRef.current) {
        if (prefersReduced || safeTransitionStartRef.current === null) {
          safeBlend = 1;
        } else {
          const raw = Math.min(
            1,
            Math.max(0, (now - safeTransitionStartRef.current) / TRANSITION_MS)
          );
          safeBlend = 1 - Math.pow(1 - raw, 3);
        }
      }

      const knockPeriod = 2.55;
      const laneStates: Array<{
        id: PingKey;
        label: string;
        x: number;
        dropY: number;
        isSilenced: boolean;
        heat: number;
        dropProgress: number;
        ringPhase: number;
      }> = [];

      for (const src of PING_SOURCES) {
        const isSilenced = silencedRef.current[src.id];
        const laneX = padX + src.anchorRatio * usableW;

        if (prefersReduced) {
          severityRef.current[src.id] = isSilenced ? 0 : 0.85;
          laneStates.push({
            id: src.id,
            label: src.label,
            x: laneX,
            dropY: isSilenced ? 0 : 36,
            isSilenced,
            heat: isSilenced ? 0 : 0.95,
            dropProgress: -1,
            ringPhase: -1,
          });
        } else {
          const cycle = (elapsedSec + src.phaseOffsetSec) % knockPeriod;
          const impactTime = cycle - 0.32;
          const dropProgress = !isSilenced && cycle < 0.32 ? cycle / 0.32 : -1;
          const impulse =
            !isSilenced && impactTime >= 0 ? Math.exp(-impactTime * 1.65) : 0;
          const target = isSilenced ? 0 : Math.max(0.24, impulse);
          const cur = severityRef.current[src.id];
          // 600ms smooth ease-out healing when silenced
          const lerpSpeed = isSilenced
            ? 0.0085
            : impactTime >= 0 && impactTime < 0.14
            ? 0.045
            : 0.016;
          const next = cur + (target - cur) * Math.min(1, dt * lerpSpeed);
          severityRef.current[src.id] = allSilencedRef.current
            ? next * (1 - safeBlend * 0.35)
            : next;

          const effectiveSev = allSilencedRef.current
            ? severityRef.current[src.id] * (1 - safeBlend)
            : severityRef.current[src.id];

          laneStates.push({
            id: src.id,
            label: src.label,
            x: laneX,
            dropY: effectiveSev * 42,
            isSilenced,
            heat: Math.min(1, effectiveSev * 1.35) * (1 - safeBlend),
            dropProgress,
            ringPhase:
              !isSilenced && impactTime >= 0 && impactTime < 0.72
                ? impactTime / 0.72
                : -1,
          });
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Target guide line transitions from warm-red tint while broken to glowing green when safe
      const guideR = Math.round(lerp(224, 126, safeBlend));
      const guideG = Math.round(lerp(107, 217, safeBlend));
      const guideB = Math.round(lerp(92, 87, safeBlend));
      ctx.beginPath();
      ctx.moveTo(padX, focusY);
      ctx.lineTo(w - padX, focusY);
      ctx.strokeStyle = `rgba(${guideR}, ${guideG}, ${guideB}, ${lerp(
        0.2,
        0.34,
        safeBlend
      ).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle =
        safeBlend > 0.5
          ? `rgba(126, 217, 87, ${lerp(0.6, 0.88, safeBlend).toFixed(2)})`
          : 'rgba(168, 177, 170, 0.72)';
      ctx.textAlign = 'left';
      ctx.fillText('STEADY FOCUS TARGET', padX + 2, focusY - 10);

      for (const ls of laneStates) {
        const dipTipY = focusY + ls.dropY;
        ctx.beginPath();
        ctx.moveTo(ls.x, dipTipY + 5);
        ctx.lineTo(ls.x, h - 4);
        ctx.strokeStyle = ls.isSilenced
          ? `rgba(126, 217, 87, ${lerp(0.14, 0.28, safeBlend).toFixed(2)})`
          : `rgba(224, 107, 92, ${(0.22 + ls.heat * 0.28).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([2.5, 3.5]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (ls.dropProgress >= 0) {
          const py = 12 + ls.dropProgress * (focusY - 12);
          ctx.beginPath();
          ctx.moveTo(ls.x, Math.max(10, py - 14));
          ctx.lineTo(ls.x, py);
          ctx.strokeStyle = 'rgba(224, 107, 92, 0.55)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ls.x, py, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = '#E06B5C';
          ctx.fill();
        }

        if (ls.ringPhase >= 0) {
          const ringR = 5 + ls.ringPhase * 19;
          const alpha = (1 - ls.ringPhase) * 0.65;
          ctx.beginPath();
          ctx.arc(ls.x, dipTipY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(224, 107, 92, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.7;
          ctx.stroke();
        }

        // Calm green protective ring aura when safeBlend > 0
        if (safeBlend > 0.02 && !prefersReduced) {
          const safeRingR = 5 + safeBlend * 9;
          ctx.beginPath();
          ctx.arc(ls.x, nodeYFor(focusY, ls.dropY), safeRingR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(126, 217, 87, ${(
            (1 - safeBlend * 0.65) *
            safeBlend *
            0.55
          ).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }

      // While chips remain, red dominates where knocked off course; when all cleared, transitions smoothly to glowing green
      const baseRedMix = 1 - safeBlend;
      const samples = 84;
      const sigma2 = 2 * 20 * 20;
      let prevX = padX;
      let prevY = focusY;

      for (let s = 0; s <= samples; s++) {
        const ratio = s / samples;
        const x = padX + ratio * usableW;

        const calmRipple = prefersReduced
          ? 0
          : Math.sin(ratio * Math.PI * 2 - elapsedSec * 1.9) * 0.85;

        let dip = 0;
        let localHeat = 0;

        for (const ls of laneStates) {
          const dx = x - ls.x;
          const weight = Math.exp(-(dx * dx) / sigma2);
          dip += ls.dropY * weight;
          localHeat = Math.max(localHeat, ls.heat * weight);
        }

        // Keep line warm-tinted while pings remain, healing completely to pure lime-green as safeBlend -> 1
        const effectiveRedness = Math.min(
          1,
          Math.max(localHeat, baseRedMix * 0.32 * (activeCountFromRef(silencedRef.current) / 3))
        ) * baseRedMix;

        const y = focusY + calmRipple + dip;

        if (s > 0) {
          const r = Math.round(lerp(126, 224, effectiveRedness));
          const g = Math.round(lerp(217, 107, effectiveRedness));
          const b = Math.round(lerp(87, 92, effectiveRedness));

          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        prevX = x;
        prevY = y;
      }

      for (const ls of laneStates) {
        const nodeY = focusY + ls.dropY;
        const nodeRed = ls.isSilenced ? 0 : Math.max(0.6, ls.heat) * baseRedMix;
        const r = Math.round(lerp(126, 224, nodeRed));
        const g = Math.round(lerp(217, 107, nodeRed));
        const b = Math.round(lerp(87, 92, nodeRed));

        ctx.beginPath();
        ctx.arc(ls.x, nodeY, ls.isSilenced ? 3.8 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fill();

        if (!ls.isSilenced && ls.heat > 0.35 && baseRedMix > 0.2) {
          ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = `rgba(224, 107, 92, ${(0.92 * baseRedMix).toFixed(2)})`;
          ctx.textAlign = 'center';
          ctx.fillText('Focus drop', ls.x, Math.min(h - 8, nodeY + 15));
        }
      }

      ctx.restore();

      if (!prefersReduced || (allSilencedRef.current && safeBlend < 1)) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [allSilenced, prefersReduced]);

  const isYesPath = examPreparing === 'yes';
  const examName = getExamDisplayName(exam, customExamLabel);

  return (
    <div
      className="screen-container fear-convertible-screen"
      data-state={allSilenced ? 'safe' : 'concern'}
    >
      <div className="interruption-screen-body">
        <div className="story-header-center fear-crossfade-header">
          <AnimatePresence mode="wait" initial={false}>
            {allSilenced ? (
              <motion.div
                key="fear3-safe-copy"
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <h1 className="headline-lg">
                  <span className="fear-dynamic-accent">Quiet locked in.</span> Now
                  you can actually hear yourself think.
                </h1>
                <p className="subline">
                  All those pings are silenced. Your focus line is steady.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="fear3-concern-copy"
                initial={false}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.3,
                  ease: 'easeOut',
                }}
              >
                <h1 className="headline-lg">
                  {isYesPath ? (
                    <>
                      Your <span className="fear-dynamic-accent">{examName}</span> prep
                      needs steady focus.
                    </>
                  ) : (
                    <>
                      Your <span className="fear-dynamic-accent">goals</span> need
                      steady focus.
                    </>
                  )}
                </h1>
                <p className="subline">Every scroll makes it harder to get back.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="focus-line-card">
          <div className="focus-card-status-row">
            <span
              className={`focus-status-badge ${
                allSilenced ? 'focus-status-badge--steady' : 'focus-status-badge--broken'
              }`}
            >
              <span className="focus-status-dot" aria-hidden="true" />
              {allSilenced ? 'Steady focus restored' : 'Focus broken by pings'}
            </span>
            <span className="focus-ping-counter">
              {allSilenced
                ? '0 active pings'
                : `${activePingCount} active ${
                    activePingCount === 1 ? 'ping' : 'pings'
                  }`}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            className="focus-wave-canvas"
            style={{ width: '100%', height: 'auto', aspectRatio: '310 / 132', display: 'block' }}
            role="img"
            aria-label="Steady green focus line pulled downward into red focus drops by unsilenced app pings"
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
                  {isSilenced ? (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.2 8.4L6.4 11.6L12.8 4.8"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <>
                      <span className="ping-live-dot" aria-hidden="true" />
                      <PingChipIcon id={ping.id} />
                    </>
                  )}
                  <span>{ping.label}</span>
                </button>
              );
            })}
          </div>

          <p className="interruption-card-hint">
            {allSilenced
              ? 'All pings muted — your focus line stays green and steady'
              : 'Tap each ping above to silence it'}
          </p>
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

function nodeYFor(focusY: number, dropY: number): number {
  return focusY + dropY;
}

function activeCountFromRef(s: Record<PingKey, boolean>): number {
  return (s.reels ? 0 : 1) + (s.messages ? 0 : 1) + (s.notifications ? 0 : 1);
}
