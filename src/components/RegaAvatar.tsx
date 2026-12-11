import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import type { RegaBaseExpression, RegaExpression } from '../types/onboarding';

export type RegaGestureMode = 'nod' | 'tilt' | 'bounce';

interface RegaAvatarProps {
  expression: RegaBaseExpression;
  size?: number;
  gestureSeq?: number;
  gestureMode?: RegaGestureMode;
  showShadow?: boolean;
  className?: string;
}

const ALL_REGA_EXPRESSIONS: readonly RegaExpression[] = [
  'blink',
  'celebrating',
  'cheering',
  'concerned',
  'determined',
  'hmm',
  'listening',
  'open-talk',
  'smile',
] as const;

const BLINK_COMPATIBLE_EXPRESSIONS: ReadonlySet<RegaBaseExpression> = new Set([
  'smile',
  'determined',
]);

/**
 * Per-sprite framing calibrated from the 512x512 pixel bounding boxes
 * so every expression fills the circle snugly, docks flush into the bottom arc
 * with zero floating gap, and keeps raised hands unclipped inside the circle.
 */
const SPRITE_CIRCLE_FRAMING: Record<
  RegaExpression,
  { scale: number; translateYPercent: number; translateXPercent?: number }
> = {
  smile: { scale: 1.74, translateYPercent: 6.2 },
  blink: { scale: 1.74, translateYPercent: 6.3 },
  concerned: { scale: 1.74, translateYPercent: 6.2 },
  determined: { scale: 1.74, translateYPercent: 6.2 },
  hmm: { scale: 1.74, translateYPercent: 6.2 },
  'open-talk': { scale: 1.66, translateYPercent: 5.4 },
  listening: { scale: 1.72, translateYPercent: 7.8, translateXPercent: 1.4 },
  cheering: { scale: 1.58, translateYPercent: 10.6 },
  celebrating: { scale: 1.43, translateYPercent: 8.8 },
};

function getFramingFromUrl(url: string): {
  scale: number;
  translateYPercent: number;
  translateXPercent: number;
} {
  for (const name of ALL_REGA_EXPRESSIONS) {
    if (url.endsWith(`/${name}.png`)) {
      const f = SPRITE_CIRCLE_FRAMING[name];
      return {
        scale: f.scale,
        translateYPercent: f.translateYPercent,
        translateXPercent: f.translateXPercent ?? 0,
      };
    }
  }
  return { scale: 1.74, translateYPercent: 6.2, translateXPercent: 0 };
}

const imageAvailabilityCache = new Map<string, boolean>();
const preloadedImages = new Map<string, HTMLImageElement>();
const pendingProbes = new Map<string, Promise<boolean>>();

function probeRegaImage(name: RegaExpression): Promise<boolean> {
  const url = `/rega/${name}.png`;
  const cached = imageAvailabilityCache.get(url);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }
  const existing = pendingProbes.get(url);
  if (existing) {
    return existing;
  }

  const promise = new Promise<boolean>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      preloadedImages.set(url, img);
      imageAvailabilityCache.set(url, true);
      pendingProbes.delete(url);
      resolve(true);
    };
    img.onerror = () => {
      imageAvailabilityCache.set(url, false);
      pendingProbes.delete(url);
      resolve(false);
    };
    img.src = url;
  });

  pendingProbes.set(url, promise);
  return promise;
}

export function preloadAllRegaImages(): void {
  if (typeof window === 'undefined') return;
  for (const name of ALL_REGA_EXPRESSIONS) {
    void probeRegaImage(name);
  }
}

preloadAllRegaImages();

const MAX_TILT_DEG = 3.5;

export function RegaAvatar({
  expression: requestedExpression,
  size = 76,
  gestureSeq = 0,
  gestureMode = 'nod',
  className = '',
}: RegaAvatarProps) {
  // Use "determined" only when rendered at 120px or larger; fall back to "smile" at smaller sizes
  const expression: RegaBaseExpression =
    requestedExpression === 'determined' && size < 120 ? 'smile' : requestedExpression;
  const prefersReduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const reactionControls = useAnimationControls();

  const prevExpressionRef = useRef<RegaBaseExpression>(expression);
  const prevGestureSeqRef = useRef<number>(gestureSeq);

  const [resolvedBaseSrc, setResolvedBaseSrc] = useState<string | null>(() => {
    const exactUrl = `/rega/${expression}.png`;
    if (imageAvailabilityCache.get(exactUrl) === true) return exactUrl;
    if (imageAvailabilityCache.get('/rega/smile.png') === true) return '/rega/smile.png';
    return null;
  });
  const [blinkAvailable, setBlinkAvailable] = useState<boolean>(
    () => imageAvailabilityCache.get('/rega/blink.png') === true
  );
  const [isBlinking, setIsBlinking] = useState<boolean>(false);

  // Unified reaction animation on the circular badge so the docked torso never detaches from the circle rim
  useEffect(() => {
    const exprChanged = prevExpressionRef.current !== expression;
    const gestureChanged = prevGestureSeqRef.current !== gestureSeq && gestureSeq > 0;

    prevExpressionRef.current = expression;
    prevGestureSeqRef.current = gestureSeq;

    if (prefersReduced || (!exprChanged && !gestureChanged)) {
      return;
    }

    reactionControls.stop();

    if (gestureChanged && gestureMode === 'bounce') {
      void reactionControls.start({
        y: [0, -6, 0],
        scale: [0.96, 1.05, 1],
        rotate: 0,
        transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
      });
    } else if (gestureChanged && gestureMode === 'tilt') {
      void reactionControls.start({
        y: [0, 4.5, 0],
        rotate: [0, -3.5, 0],
        scale: exprChanged ? [0.96, 1.03, 1] : 1,
        transition: { duration: 0.22, ease: 'easeInOut' },
      });
    } else if (gestureChanged) {
      void reactionControls.start({
        y: [0, 5, 0],
        rotate: 0,
        scale: exprChanged ? [0.96, 1.03, 1] : 1,
        transition: { duration: 0.2, ease: 'easeInOut' },
      });
    } else if (exprChanged) {
      void reactionControls.start({
        scale: [0.95, 1.035, 1],
        y: 0,
        rotate: 0,
        transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      });
    }
  }, [expression, gestureMode, gestureSeq, prefersReduced, reactionControls]);

  useEffect(() => {
    let cancelled = false;

    async function resolveAssets() {
      const [hasExact, hasSmile, hasBlink] = await Promise.all([
        probeRegaImage(expression),
        probeRegaImage('smile'),
        probeRegaImage('blink'),
      ]);

      if (cancelled) return;
      setBlinkAvailable(hasBlink);

      if (hasExact) {
        setResolvedBaseSrc(`/rega/${expression}.png`);
      } else if (hasSmile) {
        setResolvedBaseSrc('/rega/smile.png');
      } else {
        setResolvedBaseSrc(null);
      }
    }

    void resolveAssets();

    return () => {
      cancelled = true;
    };
  }, [expression]);

  const canBlink = BLINK_COMPATIBLE_EXPRESSIONS.has(expression);

  useEffect(() => {
    if (prefersReduced || !canBlink) {
      setIsBlinking(false);
      return;
    }

    let nextTimer: number | null = null;
    let restoreTimer: number | null = null;

    const scheduleNextBlink = () => {
      const delayMs = 3200 + Math.random() * 1800;
      nextTimer = window.setTimeout(() => {
        setIsBlinking(true);
        restoreTimer = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 120);
      }, delayMs);
    };

    scheduleNextBlink();

    return () => {
      if (nextTimer !== null) window.clearTimeout(nextTimer);
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
    };
  }, [canBlink, prefersReduced]);

  const rawRotateZ = useMotionValue(0);
  const springRotateZ = useSpring(rawRotateZ, { stiffness: 170, damping: 24 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') {
      rawRotateZ.set(0);
      return;
    }

    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mediaQuery.matches) return;

    const handlePointerMove = (e: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 300));
      rawRotateZ.set(nx * MAX_TILT_DEG);
    };

    const resetTilt = () => {
      rawRotateZ.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', resetTilt);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', resetTilt);
    };
  }, [prefersReduced, rawRotateZ]);

  const overlaySrc =
    !prefersReduced && isBlinking && blinkAvailable && canBlink
      ? '/rega/blink.png'
      : null;

  const displaySrc = overlaySrc ?? resolvedBaseSrc;
  const framing = displaySrc
    ? getFramingFromUrl(displaySrc)
    : { scale: 1, translateYPercent: 0, translateXPercent: 0 };

  const isLongLabel = expression.length >= 10;
  const fontSize = Math.max(8, Math.round(size * (isLongLabel ? 0.115 : 0.135)));
  const eyeSize = Math.max(4, Math.round(size * 0.08));

  return (
    <motion.div
      ref={rootRef}
      style={{ width: size, height: size, display: 'inline-flex', flexShrink: 0 }}
      initial={prefersReduced ? false : { scale: 0.88, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { type: 'spring', stiffness: 380, damping: 24 }
      }
    >
      {/* Subtle 2D pointer tilt */}
      <motion.div
        style={
          prefersReduced
            ? { width: '100%', height: '100%' }
            : { width: '100%', height: '100%', rotate: springRotateZ }
        }
      >
        {/* Smooth idle breathing on the whole badge so Rega stays docked flush inside the circle */}
        <motion.div
          style={{ width: '100%', height: '100%' }}
          animate={
            prefersReduced
              ? undefined
              : {
                  scale: [1, 1.028, 1],
                  y: [0, -2.5, 0],
                }
          }
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 3.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
        >
          {/* Persistent non-remounting reaction node */}
          <motion.div
            className={`rega-tinted-circle ${className}`}
            style={{ width: '100%', height: '100%' }}
            animate={reactionControls}
          >
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={resolvedBaseSrc ?? `placeholder-${expression}`}
                className="rega-circle-frame"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.15 }}
              >
                {displaySrc ? (
                  <img
                    src={displaySrc}
                    alt={`Rega (${expression})`}
                    className="rega-sprite-img"
                    style={{
                      transform: `translate(${framing.translateXPercent}%, ${framing.translateYPercent}%) scale(${framing.scale})`,
                    }}
                    draggable={false}
                  />
                ) : (
                  <div
                    className="rega-placeholder"
                    role="img"
                    aria-label={`Rega (${expression})`}
                  >
                    <div className="rega-placeholder-eyes" aria-hidden="true">
                      <span
                        className="rega-placeholder-eye"
                        style={{
                          width: eyeSize,
                          height: isBlinking
                            ? Math.max(1.5, eyeSize * 0.25)
                            : eyeSize,
                          borderRadius: isBlinking ? 2 : '50%',
                        }}
                      />
                      <span
                        className="rega-placeholder-eye"
                        style={{
                          width: eyeSize,
                          height: isBlinking
                            ? Math.max(1.5, eyeSize * 0.25)
                            : eyeSize,
                          borderRadius: isBlinking ? 2 : '50%',
                        }}
                      />
                    </div>
                    <span className="rega-placeholder-label" style={{ fontSize }}>
                      {expression}
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
