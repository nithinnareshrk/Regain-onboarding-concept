import { motion, useReducedMotion } from 'framer-motion';

interface OptionCardProps {
  label: string;
  badgeText?: string;
  pillTag?: string;
  selected: boolean;
  variant: 'single' | 'multi';
  disabled?: boolean;
  blurred?: boolean;
  onSelect: () => void;
}

export function OptionCard({
  label,
  badgeText,
  pillTag,
  selected,
  variant,
  disabled = false,
  blurred = false,
  onSelect,
}: OptionCardProps) {
  const prefersReduced = useReducedMotion();
  const isRadio = variant === 'single';

  return (
    <button
      type="button"
      role={isRadio ? 'radio' : 'checkbox'}
      aria-checked={selected}
      aria-disabled={disabled}
      disabled={disabled}
      className={`option-card ${selected ? 'option-card--selected' : ''} ${
        blurred ? 'option-card--blurred' : ''
      } ${badgeText ? 'option-card--has-badge' : ''}`}
      onClick={() => {
        if (!disabled) onSelect();
      }}
    >
      <span className="option-card-copy">
        <span className="option-card-title-row">
          <span className="option-card-label">{label}</span>
          {pillTag ? <span className="option-card-pro-pill">{pillTag}</span> : null}
        </span>
      </span>

      {isRadio ? (
        <span
          className={`indicator-radio ${selected ? 'indicator-radio--selected' : ''}`}
          aria-hidden="true"
        >
          {selected ? (
            <motion.span
              className="indicator-radio-dot"
              initial={prefersReduced ? false : { scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 520, damping: 24 }
              }
            />
          ) : null}
        </span>
      ) : (
        <span
          className={`indicator-checkbox ${selected ? 'indicator-checkbox--selected' : ''}`}
          aria-hidden="true"
        >
          {selected ? (
            <motion.svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 520, damping: 24 }
              }
            >
              <path
                d="M3.2 8.4L6.4 11.6L12.8 4.8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          ) : null}
        </span>
      )}

      {/* Badge spans the full card width on its own row so long suggestion copy stays on one line */}
      {badgeText ? <span className="option-card-badge">{badgeText}</span> : null}
    </button>
  );
}
