import { motion, useReducedMotion } from 'framer-motion';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const prefersReduced = useReducedMotion();
  const safeTotal = Math.max(1, totalSteps);
  const clampedStep = Math.max(1, Math.min(safeTotal, currentStep));
  const progress = clampedStep / safeTotal;

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label="Onboarding progress"
      aria-valuemin={1}
      aria-valuemax={safeTotal}
      aria-valuenow={clampedStep}
    >
      <motion.div
        className="progress-fill"
        initial={false}
        animate={{ scaleX: progress }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
        }
      />
    </div>
  );
}
