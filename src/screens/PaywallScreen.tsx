import { useEffect, useRef, useState } from 'react';
import { RegainMark } from '../components/RegainMark';
import { Toast } from '../components/Toast';
import { useRegaDock } from '../context/RegaDockContext';
import {
  getPlannedDailyHours,
  getPlannedMonthlyHours,
  getScheduleDisplayLabel,
  getStudyPhrase,
  isNonSchoolExam,
  isSchoolExam,
  type OnboardingState,
} from '../types/onboarding';

interface PaywallScreenProps {
  answers: OnboardingState;
  onRestart: () => void;
}

const DEFAULT_FEATURES = [
  'Automatic app & short-video shields during your study slots',
  'Background focus timer that keeps your streak protected',
  'Calm daily focus tracking with Rega right beside you',
];

const NON_SCHOOL_FEATURES = [
  "Blocks videos that aren't study material, so lectures stay open.",
  'Automatic app & short-video shields during your study slots',
  'Background focus timer that keeps your streak protected',
];

export function PaywallScreen({ answers, onRestart }: PaywallScreenProps) {
  useRegaDock({ visible: false, expression: 'smile' });
  const [toast, setToast] = useState<{ message: string; showRestart?: boolean } | null>(
    null
  );
  const [renewalReminder, setRenewalReminder] = useState(true);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const showToast = (message: string, showRestart = false) => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    setToast({ message, showRestart });
    timeoutRef.current = window.setTimeout(
      () => {
        setToast(null);
      },
      showRestart ? 6000 : 3200
    );
  };

  const isNonSchool = isNonSchoolExam(answers.examPreparing, answers.exam);
  const isSchool = isSchoolExam(answers.examPreparing, answers.exam);
  const showLectureSafeBenefit =
    isNonSchool || (isSchool && answers.distractions.includes('youtube'));
  const features = showLectureSafeBenefit ? NON_SCHOOL_FEATURES : DEFAULT_FEATURES;
  const scheduleLabel = getScheduleDisplayLabel(answers.schedule, answers.homeBy);
  const secondScheduleLabel = answers.secondSchedule
    ? getScheduleDisplayLabel(answers.secondSchedule, answers.homeBy)
    : null;
  const plannedDaily = getPlannedDailyHours(answers.schedule, answers.secondSchedule);
  const plannedMonthly = getPlannedMonthlyHours(
    answers.schedule,
    answers.secondSchedule
  );
  const studyPhrase = getStudyPhrase(answers, 'studies');
  const isSuggestedBySomeone = answers.reason === 'Someone suggested it';

  return (
    <div className="screen-container" style={{ position: 'relative' }}>
      <div className="paywall-body">
        <div className="screen-scroll">
          <div className="paywall-header">
            <span className="paywall-badge">
              <RegainMark size={14} color="#7ED957" />
              Regain Pro
            </span>

            <h1 className="headline-lg">
              Try Regain Pro for <span className="accent-green">₹1.</span>
            </h1>

            <p className="paywall-terms">
              ₹1 today, then ₹299 per month. Cancel anytime in your UPI app.
            </p>
          </div>

          <ul className="paywall-features" style={{ marginTop: 12 }}>
            {features.map((feature) => (
              <li key={feature} className="paywall-feature-item">
                <span className="paywall-feature-check" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.2 8.4L6.4 11.6L12.8 4.8"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* Interactive renewal reminder toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={renewalReminder}
            className="paywall-reminder-toggle"
            onClick={() => setRenewalReminder((prev) => !prev)}
          >
            <span className="paywall-reminder-text">
              Remind me 2 days before ₹299 renewal
            </span>
            <span
              className={`toggle-pill ${renewalReminder ? 'toggle-pill--on' : ''}`}
              aria-hidden="true"
            >
              <span className="toggle-knob" />
            </span>
          </button>

          <div className="paywall-summary-note" style={{ marginTop: 12 }}>
            <span className="paywall-plan-dot" aria-hidden="true" />
            <span>
              Plan ready for <strong>{studyPhrase}</strong> •{' '}
              <strong>
                {secondScheduleLabel
                  ? `${scheduleLabel} + ${secondScheduleLabel}`
                  : scheduleLabel}
              </strong>{' '}
              ({plannedDaily} hrs/day • {plannedMonthly} hrs/mo).
            </span>
          </div>
        </div>

        <div className="screen-footer">
          {isSuggestedBySomeone ? (
            <div className="paywall-equal-cta-row">
              <button
                type="button"
                className="btn-primary btn-primary--compact"
                onClick={() => showToast('Demo only, no payment')}
              >
                Try for ₹1
              </button>

              <button
                type="button"
                className="btn-primary btn-primary--compact"
                onClick={() => showToast('Demo only, no payment')}
              >
                Ask a parent to pay
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btn-primary"
                onClick={() => showToast('Demo only, no payment')}
              >
                Try for ₹1
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => showToast('Demo only, no payment')}
              >
                Ask a parent to pay
              </button>
            </>
          )}

          <button
            type="button"
            className="btn-ghost-link"
            onClick={() => showToast('Demo complete — ready to study!', true)}
          >
            Maybe later
          </button>
        </div>
      </div>

      <Toast
        message={toast?.message ?? null}
        actionLabel={toast?.showRestart ? 'Restart' : undefined}
        onAction={onRestart}
      />
    </div>
  );
}
