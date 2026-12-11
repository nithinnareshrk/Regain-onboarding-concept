import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface ToastProps {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
}

export function Toast({ message, actionLabel, onAction }: ToastProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {message ? (
          <motion.div
            key={message}
            className="toast-pill"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
          >
            <span>{message}</span>
            {actionLabel && onAction ? (
              <button type="button" className="toast-restart-btn" onClick={onAction}>
                {actionLabel}
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
