import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RegaAvatar, type RegaGestureMode } from '../components/RegaAvatar';
import type { RegaBaseExpression } from '../types/onboarding';

export interface RegaDockConfig {
  visible?: boolean;
  expression: RegaBaseExpression;
  bubbleText?: string | null;
  bubbleBadge?: string | null;
  gestureSeq?: number;
  gestureMode?: RegaGestureMode;
  onTap?: (() => void) | null;
  tapLabel?: string;
  rippleSeq?: number;
}

const DEFAULT_CONFIG: RegaDockConfig = {
  visible: false,
  expression: 'smile',
  bubbleText: null,
  bubbleBadge: null,
  gestureSeq: 0,
  gestureMode: 'nod',
  onTap: null,
  tapLabel: undefined,
  rippleSeq: 0,
};

function isSameConfig(a: RegaDockConfig, b: RegaDockConfig): boolean {
  return (
    a.visible === b.visible &&
    a.expression === b.expression &&
    a.bubbleText === b.bubbleText &&
    a.bubbleBadge === b.bubbleBadge &&
    a.gestureSeq === b.gestureSeq &&
    a.gestureMode === b.gestureMode &&
    a.onTap === b.onTap &&
    a.tapLabel === b.tapLabel &&
    a.rippleSeq === b.rippleSeq
  );
}

const RegaDockStateContext = createContext<RegaDockConfig>(DEFAULT_CONFIG);
const RegaDockSetterContext = createContext<Dispatch<
  SetStateAction<RegaDockConfig>
> | null>(null);

export function RegaDockProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<RegaDockConfig>(DEFAULT_CONFIG);
  return (
    <RegaDockSetterContext.Provider value={setConfig}>
      <RegaDockStateContext.Provider value={config}>
        {children}
      </RegaDockStateContext.Provider>
    </RegaDockSetterContext.Provider>
  );
}

/**
 * Syncs a screen's Rega expression, reaction bubble, and optional tap handler
 * into the single persistent Rega circle anchored right above the Continue button.
 */
export function useRegaDock(config: RegaDockConfig): void {
  const setConfig = useContext(RegaDockSetterContext);
  const {
    visible = true,
    expression,
    bubbleText = null,
    bubbleBadge = null,
    gestureSeq = 0,
    gestureMode = 'nod',
    onTap = null,
    tapLabel,
    rippleSeq = 0,
  } = config;

  useEffect(() => {
    if (!setConfig) return;
    const next: RegaDockConfig = {
      visible,
      expression,
      bubbleText,
      bubbleBadge,
      gestureSeq,
      gestureMode,
      onTap,
      tapLabel,
      rippleSeq,
    };
    setConfig((prev) => (isSameConfig(prev, next) ? prev : next));
  }, [
    setConfig,
    visible,
    expression,
    bubbleText,
    bubbleBadge,
    gestureSeq,
    gestureMode,
    onTap,
    tapLabel,
    rippleSeq,
  ]);
}

export function AnchoredRegaDock() {
  const config = useContext(RegaDockStateContext);
  const prefersReduced = useReducedMotion();

  if (!config.visible) {
    return null;
  }

  const {
    expression,
    bubbleText,
    bubbleBadge,
    gestureSeq = 0,
    gestureMode = 'nod',
    onTap,
    tapLabel,
    rippleSeq = 0,
  } = config;

  const avatarNode = (
    <div className="anchored-rega-circle-wrap">
      {rippleSeq > 0 && !prefersReduced ? (
        <motion.span
          key={rippleSeq}
          className="anchored-rega-ripple"
          initial={{ scale: 0.85, opacity: 0.75 }}
          animate={{ scale: 1.45, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          aria-hidden="true"
        />
      ) : null}

      <RegaAvatar
        expression={expression}
        size={72}
        gestureSeq={gestureSeq}
        gestureMode={gestureMode}
      />
    </div>
  );

  return (
    <div className="persistent-rega-dock" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {bubbleText ? (
          <motion.div
            key={`${bubbleBadge ?? ''}-${bubbleText}`}
            className="rega-overhead-bubble"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: prefersReduced ? 0 : 0.12 }}
          >
            {bubbleBadge ? (
              <span className="rega-bubble-pro-pill">{bubbleBadge}</span>
            ) : null}
            <span>{bubbleText}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {onTap ? (
        <button
          type="button"
          className="anchored-rega-tap-btn"
          onClick={onTap}
          aria-label={tapLabel ?? 'Tap Rega'}
        >
          {avatarNode}
        </button>
      ) : (
        avatarNode
      )}
    </div>
  );
}
