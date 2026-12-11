import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { MuteToggle } from './components/MuteToggle';
import { ProgressBar } from './components/ProgressBar';
import {
  AnchoredRegaDock,
  RegaDockProvider,
  computeRegaReservedSpacePx,
  useRegaDockState,
} from './context/RegaDockContext';
import { useVisibleViewportHeight } from './hooks/useVisibleViewportHeight';
import { ComfortScreen } from './screens/ComfortScreen';
import { DemoScreen } from './screens/DemoScreen';
import { DistractionsScreen } from './screens/DistractionsScreen';
import { ExamScreen } from './screens/ExamScreen';
import { ExamStatsScreen } from './screens/ExamStatsScreen';
import { Fear1Screen } from './screens/Fear1Screen';
import { Fear2Screen } from './screens/Fear2Screen';
import { Fear3Screen } from './screens/Fear3Screen';
import { FirstWinScreen } from './screens/FirstWinScreen';
import { FocusTimerScreen } from './screens/FocusTimerScreen';
import { GiftScreen } from './screens/GiftScreen';
import { GoalScreen } from './screens/GoalScreen';
import { HowRegaHelpsScreen } from './screens/HowRegaHelpsScreen';
import { LockAppsScreen } from './screens/LockAppsScreen';
import { PaywallScreen } from './screens/PaywallScreen';
import { PeakTimeScreen } from './screens/PeakTimeScreen';
import { PermissionsScreen } from './screens/PermissionsScreen';
import { PivotScreen } from './screens/PivotScreen';
import { ReasonScreen } from './screens/ReasonScreen';
import { RegaPitchScreen } from './screens/RegaPitchScreen';
import { RegaTeaserScreen } from './screens/RegaTeaserScreen';
import { ReliefScreen } from './screens/ReliefScreen';
import { ScheduleScreen } from './screens/ScheduleScreen';
import { ScreenTimeScreen } from './screens/ScreenTimeScreen';
import { SplashScreen } from './screens/SplashScreen';
import { StudyAppsScreen } from './screens/StudyAppsScreen';
import { YourMonthScreen } from './screens/YourMonthScreen';
import {
  INITIAL_ONBOARDING_STATE,
  doScheduleSlotsOverlap,
  getActiveScreens,
  getPlannedDailyHours,
  getPlannedMonthlyHours,
  getScheduleDisplayLabel,
  getStudyPhrase,
  getSuggestedSchedule,
  isNonSchoolExam,
  isSchoolExam,
  type DistractionId,
  type ExamId,
  type ExamPreparingChoice,
  type GoalHours,
  type HomeById,
  type OnboardingState,
  type PeakId,
  type PermissionsState,
  type ReasonChoice,
  type ScheduleId,
  type ScreenId,
  type ScreenTimeId,
  type StudyAppId,
} from './types/onboarding';
import { audioManager } from './utils/audioManager';
import { resetReactionHistory } from './utils/reactions';

type BackdropVariant = 'default' | 'splash' | 'concern' | 'relief' | 'demo' | 'aurora';

const BANNER_SESSION_KEY = 'regain_proto_banner_dismissed';

function readInitialBannerDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(BANNER_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function OnboardingFrameShell() {
  const prefersReduced = useReducedMotion();
  const visibleHeight = useVisibleViewportHeight();
  const regaDockConfig = useRegaDockState();

  const [answers, setAnswers] = useState<OnboardingState>(INITIAL_ONBOARDING_STATE);
  const [currentScreenId, setCurrentScreenId] = useState<ScreenId>('splash');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reliefShieldActivated, setReliefShieldActivated] = useState(false);
  const [fear2Safe, setFear2Safe] = useState(false);
  const [fear3Safe, setFear3Safe] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => audioManager.isMuted());
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() =>
    readInitialBannerDismissed()
  );

  useEffect(() => {
    return audioManager.subscribe(setMuted);
  }, []);

  const dismissBannerForSession = useCallback(() => {
    setBannerDismissed(true);
    try {
      window.sessionStorage.setItem(BANNER_SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const activeScreens = useMemo(() => getActiveScreens(answers), [answers]);
  const isNonSchool = isNonSchoolExam(answers.examPreparing, answers.exam);
  const isSchool = isSchoolExam(answers.examPreparing, answers.exam);

  const currentIndex = useMemo(() => {
    const idx = activeScreens.indexOf(currentScreenId);
    return idx >= 0 ? idx : 0;
  }, [activeScreens, currentScreenId]);

  const suggestedSchedule = useMemo(
    () => getSuggestedSchedule(answers.peak, answers.homeBy),
    [answers.peak, answers.homeBy]
  );

  const goNext = useCallback(() => {
    const nextIdx = Math.min(activeScreens.length - 1, currentIndex + 1);
    const targetId = activeScreens[nextIdx];
    if (!targetId || targetId === currentScreenId) return;
    if (!bannerDismissed) {
      dismissBannerForSession();
    }
    if (targetId === 'relief') setReliefShieldActivated(false);
    if (targetId === 'fear-2') setFear2Safe(false);
    if (targetId === 'fear-3') setFear3Safe(false);
    setDirection(1);
    setCurrentScreenId(targetId);
  }, [
    activeScreens,
    bannerDismissed,
    currentIndex,
    currentScreenId,
    dismissBannerForSession,
  ]);

  const goBack = useCallback(() => {
    const prevIdx = Math.max(0, currentIndex - 1);
    const targetId = activeScreens[prevIdx];
    if (!targetId || targetId === currentScreenId) return;
    if (!bannerDismissed) {
      dismissBannerForSession();
    }
    if (targetId === 'relief') setReliefShieldActivated(false);
    if (targetId === 'fear-2') setFear2Safe(false);
    if (targetId === 'fear-3') setFear3Safe(false);
    setDirection(-1);
    setCurrentScreenId(targetId);
  }, [
    activeScreens,
    bannerDismissed,
    currentIndex,
    currentScreenId,
    dismissBannerForSession,
  ]);

  const handleRestart = useCallback(() => {
    audioManager.stopVoice();
    resetReactionHistory();
    setAnswers(INITIAL_ONBOARDING_STATE);
    setReliefShieldActivated(false);
    setFear2Safe(false);
    setFear3Safe(false);
    setDirection(-1);
    setCurrentScreenId('splash');
  }, []);

  const handleSelectReason = useCallback((reason: ReasonChoice) => {
    setAnswers((prev) => ({ ...prev, reason }));
  }, []);

  const handleSelectExamPreparing = useCallback((choice: ExamPreparingChoice) => {
    setAnswers((prev) => {
      const nextHomeBy =
        choice === 'no' && prev.homeBy === 'I study at home' ? null : prev.homeBy;
      const nextSchedule =
        choice === 'no' && prev.homeBy === 'I study at home' ? null : prev.schedule;
      return {
        ...prev,
        examPreparing: choice,
        exam: choice === 'no' ? null : prev.exam,
        customExamLabel: choice === 'no' ? null : prev.customExamLabel,
        studyApps: choice === 'no' ? [] : prev.studyApps,
        homeBy: nextHomeBy,
        schedule: nextSchedule,
        secondSchedule:
          choice === 'no' && prev.homeBy === 'I study at home'
            ? null
            : prev.secondSchedule,
      };
    });
  }, []);

  const handleSelectExam = useCallback(
    (exam: ExamId, customLabel: string | null = null) => {
      setAnswers((prev) => {
        const nextIsNonSchool = isNonSchoolExam(prev.examPreparing, exam);
        const resetStudyAtHome =
          !nextIsNonSchool && prev.homeBy === 'I study at home';
        return {
          ...prev,
          exam,
          customExamLabel: customLabel,
          studyApps: nextIsNonSchool ? prev.studyApps : [],
          homeBy: resetStudyAtHome ? null : prev.homeBy,
          schedule: resetStudyAtHome ? null : prev.schedule,
          secondSchedule: resetStudyAtHome ? null : prev.secondSchedule,
        };
      });
    },
    []
  );

  const handleToggleDistraction = useCallback((item: DistractionId) => {
    setAnswers((prev) => {
      const exists = prev.distractions.includes(item);
      const distractions = exists
        ? prev.distractions.filter((d) => d !== item)
        : [...prev.distractions, item];
      return { ...prev, distractions };
    });
  }, []);

  const handleToggleStudyApp = useCallback((app: StudyAppId) => {
    setAnswers((prev) => {
      if (app === 'none') {
        const next = prev.studyApps.includes('none')
          ? []
          : (['none'] as StudyAppId[]);
        return { ...prev, studyApps: next };
      }
      const withoutNone = prev.studyApps.filter((a) => a !== 'none');
      const exists = withoutNone.includes(app);
      const studyApps = exists
        ? withoutNone.filter((a) => a !== app)
        : [...withoutNone, app];
      return { ...prev, studyApps };
    });
  }, []);

  const handleMarkStudyAppsProShown = useCallback(() => {
    setAnswers((prev) => ({
      ...prev,
      proLinesShown: {
        ...prev.proLinesShown,
        studyAppsYouTube: true,
      },
    }));
  }, []);

  const handleMarkDistractionsProShown = useCallback(() => {
    setAnswers((prev) => ({
      ...prev,
      proLinesShown: {
        ...prev.proLinesShown,
        distractionsYouTube: true,
      },
    }));
  }, []);

  const handleSelectScreenTime = useCallback((screenTime: ScreenTimeId) => {
    setAnswers((prev) => ({ ...prev, screenTime }));
  }, []);

  const handleTogglePeak = useCallback((peakItem: PeakId) => {
    setAnswers((prev) => {
      const exists = prev.peak.includes(peakItem);
      const peak = exists
        ? prev.peak.filter((p) => p !== peakItem)
        : [...prev.peak, peakItem];
      const nextSuggested =
        prev.homeBy !== null ? getSuggestedSchedule(peak, prev.homeBy) : null;
      return {
        ...prev,
        peak,
        schedule: prev.scheduleTouched ? prev.schedule : nextSuggested,
      };
    });
  }, []);

  const handleSelectGoal = useCallback((goal: GoalHours) => {
    setAnswers((prev) => ({
      ...prev,
      goal,
      // Re-open the optional second slot card if user picks 4+ hrs
      secondScheduleDismissed: goal >= 4 ? false : prev.secondScheduleDismissed,
    }));
  }, []);

  const handleSelectSchedule = useCallback((schedule: ScheduleId) => {
    setAnswers((prev) => {
      const clearSecond =
        prev.secondSchedule !== null &&
        doScheduleSlotsOverlap(schedule, prev.secondSchedule);
      return {
        ...prev,
        schedule,
        scheduleTouched: true,
        secondSchedule: clearSecond ? null : prev.secondSchedule,
      };
    });
  }, []);

  const handleSelectSecondSchedule = useCallback((secondSchedule: ScheduleId | null) => {
    setAnswers((prev) => ({
      ...prev,
      secondSchedule,
      secondScheduleDismissed: false,
    }));
  }, []);

  const handleSkipSecondSchedule = useCallback(() => {
    setAnswers((prev) => ({
      ...prev,
      secondSchedule: null,
      secondScheduleDismissed: true,
    }));
  }, []);

  const handleSelectHomeBy = useCallback((homeBy: HomeById | null) => {
    setAnswers((prev) => {
      if (homeBy === null) {
        return {
          ...prev,
          homeBy: null,
          schedule: prev.schedule === 'morning' ? 'morning' : null,
          scheduleTouched: prev.schedule === 'morning',
          secondSchedule: null,
          secondScheduleDismissed: false,
        };
      }
      const nextSuggested = getSuggestedSchedule(prev.peak, homeBy);
      return {
        ...prev,
        homeBy,
        schedule: nextSuggested,
        scheduleTouched: false,
        secondSchedule: null,
        secondScheduleDismissed: false,
      };
    });
  }, []);

  const handleTogglePermission = useCallback((key: keyof PermissionsState) => {
    setAnswers((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key],
      },
    }));
  }, []);

  const handleDeferPermissions = useCallback(() => {
    setAnswers((prev) => ({
      ...prev,
      permissionsDeferred: true,
    }));
  }, []);

  const isConvertibleFearScreen =
    currentScreenId === 'fear-2' || currentScreenId === 'fear-3';
  const isFearScreenSafe =
    (currentScreenId === 'fear-2' && fear2Safe) ||
    (currentScreenId === 'fear-3' && fear3Safe);

  const backdropVariant: BackdropVariant = (() => {
    if (currentScreenId === 'splash') return 'splash';
    if (currentScreenId === 'fear-2') return fear2Safe ? 'relief' : 'concern';
    if (currentScreenId === 'fear-3') return fear3Safe ? 'relief' : 'concern';
    if (
      currentScreenId === 'exam-stats' ||
      (currentScreenId === 'fear-1' && answers.screenTime !== 'under3')
    ) {
      return 'concern';
    }
    if (
      currentScreenId === 'rega-pitch' ||
      (currentScreenId === 'relief' && reliefShieldActivated) ||
      currentScreenId === 'first-win'
    ) {
      return 'relief';
    }
    if (currentScreenId === 'demo') return 'demo';
    if (currentScreenId === 'focus-timer') return 'aurora';
    return 'default';
  })();

  const reservedRegaPx = computeRegaReservedSpacePx(
    regaDockConfig,
    currentScreenId,
    visibleHeight
  );

  const studyPhrase = getStudyPhrase(answers, 'studies');
  const plannedDailyHours = getPlannedDailyHours(
    answers.schedule,
    answers.secondSchedule
  );
  const plannedMonthlyHours = getPlannedMonthlyHours(
    answers.schedule,
    answers.secondSchedule
  );
  const primarySlotLabel = getScheduleDisplayLabel(answers.schedule, answers.homeBy);
  const secondSlotLabel = answers.secondSchedule
    ? getScheduleDisplayLabel(answers.secondSchedule, answers.homeBy)
    : null;
  const slideOffset = prefersReduced ? 0 : direction * 12;

  const renderScreen = () => {
    switch (currentScreenId) {
      case 'splash':
        return <SplashScreen onStart={goNext} />;
      case 'rega-teaser':
        return <RegaTeaserScreen onNext={goNext} />;
      case 'reason':
        return (
          <ReasonScreen
            selectedReason={answers.reason}
            onSelectReason={handleSelectReason}
            onNext={goNext}
          />
        );
      case 'pivot':
        return (
          <PivotScreen
            value={answers.examPreparing}
            onSelect={handleSelectExamPreparing}
            onNext={goNext}
          />
        );
      case 'exam':
        return (
          <ExamScreen
            selectedExam={answers.exam}
            onSelectExam={handleSelectExam}
            onNext={goNext}
          />
        );
      case 'exam-stats':
        return <ExamStatsScreen exam={answers.exam} onNext={goNext} />;
      case 'study-apps':
        return (
          <StudyAppsScreen
            selectedStudyApps={answers.studyApps}
            proLineAlreadyShown={answers.proLinesShown.studyAppsYouTube}
            onToggleStudyApp={handleToggleStudyApp}
            onMarkProLineShown={handleMarkStudyAppsProShown}
            onNext={goNext}
          />
        );
      case 'distractions':
        return (
          <DistractionsScreen
            selectedDistractions={answers.distractions}
            studyApps={answers.studyApps}
            isSchool={isSchool}
            proLineAlreadyShown={answers.proLinesShown.distractionsYouTube}
            onToggleDistraction={handleToggleDistraction}
            onMarkProLineShown={handleMarkDistractionsProShown}
            studyAppPicker={isNonSchool && answers.exam !== 'other' ? {
              proLineAlreadyShown: answers.proLinesShown.studyAppsYouTube,
              onToggle: handleToggleStudyApp,
              onMarkProLineShown: handleMarkStudyAppsProShown,
            } : undefined}
            onNext={goNext}
          />
        );
      case 'screen-time':
        return (
          <ScreenTimeScreen
            selectedScreenTime={answers.screenTime}
            onSelectScreenTime={handleSelectScreenTime}
            onNext={goNext}
          />
        );
      case 'peak-time':
        return (
          <PeakTimeScreen
            selectedPeaks={answers.peak}
            onTogglePeak={handleTogglePeak}
            onNext={goNext}
          />
        );
      case 'fear-1':
        return <Fear1Screen screenTime={answers.screenTime} onNext={goNext} />;
      case 'fear-2':
        return (
          <Fear2Screen
            distractions={answers.distractions}
            peak={answers.peak}
            allCleared={fear2Safe}
            onNext={goNext}
          />
        );
      case 'fear-3':
        return (
          <Fear3Screen
            examPreparing={answers.examPreparing}
            exam={answers.exam}
            customExamLabel={answers.customExamLabel}
            onSafeChange={setFear3Safe}
            onNext={goNext}
          />
        );
      case 'comfort':
        return <ComfortScreen exam={answers.exam} onNext={goNext} />;
      case 'rega-pitch':
        return <RegaPitchScreen onNext={goNext} />;
      case 'how-rega-helps':
        return <HowRegaHelpsScreen onNext={goNext} />;
      case 'lock-apps':
        return (
          <LockAppsScreen
            distractions={answers.distractions}
            studyApps={answers.studyApps}
            isNonSchool={isNonSchool}
            isSchool={isSchool}
            onNext={goNext}
          />
        );
      case 'relief':
        return (
          <ReliefScreen
            screenTime={answers.screenTime}
            plannedMonthlyHours={plannedMonthlyHours}
            slotCount={answers.secondSchedule ? 2 : 1}
            onShieldActivated={() => setReliefShieldActivated(true)}
            onNext={goNext}
          />
        );
      case 'goal':
        return (
          <GoalScreen
            selectedGoal={answers.goal}
            studyPhrase={studyPhrase}
            onSelectGoal={handleSelectGoal}
            onNext={goNext}
          />
        );
      case 'schedule':
        return (
          <ScheduleScreen
            selectedSchedule={answers.schedule}
            suggestedSchedule={suggestedSchedule}
            secondSchedule={answers.secondSchedule}
            secondScheduleDismissed={answers.secondScheduleDismissed}
            goal={answers.goal}
            homeBy={answers.homeBy}
            peak={answers.peak}
            isNonSchool={isNonSchool}
            onSelectSchedule={handleSelectSchedule}
            onSelectSecondSchedule={handleSelectSecondSchedule}
            onSkipSecondSchedule={handleSkipSecondSchedule}
            onSelectHomeBy={handleSelectHomeBy}
            onNext={goNext}
          />
        );
      case 'your-month':
        return (
          <YourMonthScreen
            dailyHours={plannedDailyHours}
            monthlyHours={plannedMonthlyHours}
            primarySlotLabel={primarySlotLabel}
            secondSlotLabel={secondSlotLabel}
            studyPhrase={studyPhrase}
            onNext={goNext}
          />
        );
      case 'gift':
        return <GiftScreen onNext={goNext} />;
      case 'permissions':
        return (
          <PermissionsScreen
            permissions={answers.permissions}
            deferred={answers.permissionsDeferred}
            onTogglePermission={handleTogglePermission}
            onDeferPermissions={handleDeferPermissions}
            onNext={goNext}
          />
        );
      case 'demo':
        return <DemoScreen scheduleLabel={primarySlotLabel} onNext={goNext} />;
      case 'focus-timer':
        return (
          <FocusTimerScreen
            plannedDailyHours={plannedDailyHours}
            onNext={goNext}
          />
        );
      case 'first-win':
        return (
          <FirstWinScreen
            studyPhrase={studyPhrase}
            primarySlotLabel={primarySlotLabel}
            secondSlotLabel={secondSlotLabel}
            monthlyHours={plannedMonthlyHours}
            onNext={goNext}
          />
        );
      case 'pro-offer':
        return <PaywallScreen answers={answers} onRestart={handleRestart} />;
    }
  };

  return (
    <div className="app-stage">
      <main
        className={`phone-frame ${
          visibleHeight < 740 ? 'phone-frame--compact-h' : ''
        }`}
        data-screen={currentScreenId}
        data-state={
          isConvertibleFearScreen
            ? isFearScreenSafe
              ? 'safe'
              : 'concern'
            : undefined
        }
        style={
          {
            '--rega-reserved-space': `${reservedRegaPx}px`,
          } as CSSProperties
        }
        aria-label="Regain onboarding prototype"
        onClick={currentScreenId === 'fear-2' && !fear2Safe ? (event) => {
          if (event.target instanceof Element && event.target.closest('.top-nav-row button')) return;
          setFear2Safe(true);
        } : undefined}
      >
        {/* Two-layer opacity crossfade on Fear 2 & Fear 3; standard backdrop elsewhere */}
        {isConvertibleFearScreen ? (
          <>
            <div
              className="screen-backdrop screen-backdrop--concern fear-backdrop-layer fear-backdrop-layer--concern"
              aria-hidden="true"
            />
            <div
              className="screen-backdrop screen-backdrop--relief fear-backdrop-layer fear-backdrop-layer--safe"
              aria-hidden="true"
            />
          </>
        ) : (
          <AnimatePresence initial={false}>
            <motion.div
              key={backdropVariant}
              className={`screen-backdrop screen-backdrop--${backdropVariant}`}
              aria-hidden="true"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: prefersReduced ? 0 : 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </AnimatePresence>
        )}

        <header className="top-chrome">
          {!bannerDismissed ? (
            <div
              className="prototype-top-strip"
              role="note"
              aria-label="Prototype audio and haptics notice"
            >
              <span className="prototype-top-strip-text">
                Voice and vibration are not added in this prototype.
              </span>
              <button
                type="button"
                className="prototype-top-strip-close"
                onClick={dismissBannerForSession}
                aria-label="Dismiss note"
              >
                ×
              </button>
            </div>
          ) : null}

          <ProgressBar
            currentStep={currentIndex + 1}
            totalSteps={activeScreens.length}
          />
          <div className="top-nav-row">
            {currentIndex > 0 ? (
              <button
                type="button"
                className="icon-btn-hit"
                onClick={goBack}
                aria-label="Go back"
              >
                <span className="icon-btn-circle">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </span>
              </button>
            ) : (
              <div style={{ width: 48, height: 48 }} aria-hidden="true" />
            )}

            <span className="step-indicator-pill" aria-hidden="true">
              {currentIndex + 1} / {activeScreens.length}
            </span>

            <MuteToggle muted={muted} onToggle={() => audioManager.toggleMute()} />
          </div>
        </header>

        <div className="screen-viewport">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentScreenId}
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
              }}
              initial={
                prefersReduced ? { opacity: 1 } : { opacity: 0, x: slideOffset }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReduced ? { opacity: 0 } : { opacity: 0, x: -slideOffset }
              }
              transition={{
                duration: prefersReduced ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Single persistent Rega circle / compact 56px / 1-line caption above Continue */}
        <AnchoredRegaDock
          currentScreenId={currentScreenId}
          visibleHeight={visibleHeight}
        />
      </main>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RegaDockProvider>
        <OnboardingFrameShell />
      </RegaDockProvider>
    </MotionConfig>
  );
}

export default App;
