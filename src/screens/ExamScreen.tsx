import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { OptionCard } from '../components/OptionCard';
import { QuestionStageLayout } from '../components/QuestionStageLayout';
import { useRegaQuestionReaction } from '../hooks/useRegaQuestionReaction';
import { EXAM_OPTIONS, type ExamId } from '../types/onboarding';
import { getExamReaction } from '../utils/reactions';

interface ExamScreenProps {
  selectedExam: ExamId | null;
  customExamLabel: string | null;
  onSelectExam: (exam: ExamId, customLabel?: string | null) => void;
  onNext: () => void;
}

const QUESTION = 'Which exam are you preparing for?';

// Search bar rotating placeholder switches through diverse exams beyond the default list
const ROTATING_PLACEHOLDER_EXAMS = [
  'CA exams',
  'Nursing exams',
  'GATE',
  'CAT',
  'CLAT',
  'CUET',
  'SSC & Banking',
] as const;

interface SearchableExamEntry {
  key: string;
  examId: ExamId;
  label: string;
  customLabel?: string;
  keywords: string;
}

const EXTRA_SEARCHABLE_EXAMS: readonly SearchableExamEntry[] = [
  {
    key: 'ca',
    examId: 'other',
    label: 'CA Exams',
    customLabel: 'CA',
    keywords: 'ca chartered accountancy icai foundation intermediate final commerce',
  },
  {
    key: 'nursing',
    examId: 'other',
    label: 'Nursing Exams',
    customLabel: 'Nursing',
    keywords: 'nursing bsc nursing aiims norcet nclex anm gnm medical',
  },
  {
    key: 'gate',
    examId: 'other',
    label: 'GATE',
    customLabel: 'GATE',
    keywords: 'gate mtech psu engineering postgraduate',
  },
  {
    key: 'cat',
    examId: 'other',
    label: 'CAT / MBA',
    customLabel: 'CAT',
    keywords: 'cat mba xat snap iim management',
  },
  {
    key: 'clat',
    examId: 'other',
    label: 'CLAT / Law',
    customLabel: 'CLAT',
    keywords: 'clat ailet law llb nlu legal',
  },
  {
    key: 'cuet',
    examId: 'other',
    label: 'CUET',
    customLabel: 'CUET',
    keywords: 'cuet ug pg central university college admission',
  },
  {
    key: 'ssc-banking',
    examId: 'other',
    label: 'SSC & Banking',
    customLabel: 'SSC & Banking',
    keywords: 'ssc cgl chsl ibps sbi po rbi banking railway government',
  },
];

const CORE_KEYWORDS: Record<ExamId, string> = {
  class10: 'class 10 tenth 10th boards cbse icse state board',
  class11: 'class 11 eleventh 11th school foundation',
  class12: 'class 12 twelfth 12th boards cbse icse hsc',
  neet: 'neet ug medical mbbs doctor biology aiims',
  jee: 'iit jee main advanced engineering btech nit bitsat',
  upsc: 'upsc cse ias ips civil services nda government',
  other: 'other university semester coding placement',
};

export function ExamScreen({
  selectedExam,
  customExamLabel,
  onSelectExam,
  onNext,
}: ExamScreenProps) {
  const prefersReduced = useReducedMotion();
  const { expression, bubbleText, gestureSeq, gestureMode, triggerReaction } =
    useRegaQuestionReaction();

  const [query, setQuery] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (prefersReduced || query.length > 0) return;

    const timer = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % ROTATING_PLACEHOLDER_EXAMS.length);
    }, 1900);

    return () => window.clearInterval(timer);
  }, [prefersReduced, query.length]);

  const trimmedQuery = query.trim().toLowerCase();

  const visibleEntries = useMemo<SearchableExamEntry[]>(() => {
    const coreEntries: SearchableExamEntry[] = EXAM_OPTIONS.map((opt) => ({
      key: opt.id,
      examId: opt.id,
      label:
        opt.id === 'other' && customExamLabel
          ? `Other (${customExamLabel})`
          : opt.label,
      customLabel: opt.id === 'other' ? customExamLabel ?? undefined : undefined,
      keywords: `${opt.label.toLowerCase()} ${CORE_KEYWORDS[opt.id]}`,
    }));

    if (!trimmedQuery) {
      return coreEntries;
    }

    const matchingCore = coreEntries.filter(
      (entry) =>
        entry.examId !== 'other' && entry.keywords.includes(trimmedQuery)
    );
    const matchingExtra = EXTRA_SEARCHABLE_EXAMS.filter(
      (entry) =>
        entry.label.toLowerCase().includes(trimmedQuery) ||
        entry.keywords.includes(trimmedQuery)
    );

    const combined = [...matchingCore, ...matchingExtra];
    if (combined.length > 0) {
      return combined;
    }

    const cleanRaw = query.trim();
    return [
      {
        key: `custom-${cleanRaw}`,
        examId: 'other',
        label: cleanRaw,
        customLabel: cleanRaw,
        keywords: cleanRaw.toLowerCase(),
      },
    ];
  }, [customExamLabel, query, trimmedQuery]);

  const handleChoose = (entry: SearchableExamEntry) => {
    const nextCustom = entry.customLabel ?? null;
    if (
      selectedExam === entry.examId &&
      (customExamLabel ?? null) === nextCustom
    ) {
      return;
    }
    onSelectExam(entry.examId, nextCustom);
    triggerReaction(getExamReaction(entry.examId));
  };

  const showAnimatedPlaceholder = query.length === 0;
  const activePlaceholderExam = ROTATING_PLACEHOLDER_EXAMS[placeholderIdx];

  return (
    <QuestionStageLayout
      question={QUESTION}
      regaExpression={expression}
      regaBubbleText={bubbleText}
      regaGestureSeq={gestureSeq}
      regaGestureMode={gestureMode}
      continueDisabled={selectedExam === null}
      onContinue={onNext}
    >
      {/* Search bar with animated rotating exam-name placeholder */}
      <div className="exam-search-wrap">
        <button
          type="button"
          className="exam-search-icon-btn"
          onClick={() => inputRef.current?.focus()}
          aria-label="Search exams"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7.5" />
            <line x1="20" y1="20" x2="16.35" y2="16.35" />
          </svg>
        </button>

        <div className="exam-search-field-area">
          <input
            ref={inputRef}
            type="search"
            className="exam-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search for your exam"
            placeholder={
              prefersReduced ? 'Search CA exams, Nursing exams, GATE...' : ''
            }
            autoComplete="off"
          />

          {!prefersReduced && showAnimatedPlaceholder ? (
            <div className="exam-rotating-placeholder" aria-hidden="true">
              <span className="exam-placeholder-prefix">Search</span>
              <span className="exam-placeholder-slot">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activePlaceholderExam}
                    className="exam-placeholder-word"
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -7 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activePlaceholderExam}...
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          ) : null}
        </div>

        {query.length > 0 ? (
          <button
            type="button"
            className="exam-search-clear-btn"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        ) : null}
      </div>

      <div className="options-list" role="radiogroup" aria-label={QUESTION}>
        {visibleEntries.map((entry) => {
          const isSelected =
            selectedExam === entry.examId &&
            (entry.customLabel
              ? customExamLabel === entry.customLabel
              : entry.examId !== 'other' || !customExamLabel || !trimmedQuery);

          return (
            <OptionCard
              key={entry.key}
              label={entry.label}
              variant="single"
              selected={isSelected}
              onSelect={() => handleChoose(entry)}
            />
          );
        })}
      </div>
    </QuestionStageLayout>
  );
}
