import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { MuteToggle } from './components/MuteToggle';
import { ProgressBar } from './components/ProgressBar';
import { AnchoredRegaDock, RegaDockProvider } from './context/RegaDockContext';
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
  getActiveScreens,
  getStudyPhrase,
  getSuggestedSchedule,
  isNonSchoolExam,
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

export function App() {
  const prefersReduced = useReducedMotion();
  const [answers, setAnswers] = useState<OnboardingState>(INITIAL_ONBOARDING_STATE);
  const [currentScreenId, setCurrentScreenId] = useState<ScreenId>('splash');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reliefShieldActivated, setReliefShieldActivated] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => audioManager.isMuted());
  const [noteDismissed, setNoteDismissed] = useState(false);

  useEffect(() => {
    return audioManager.subscribe(setMuted);
  }, []);

  const activeScreens = useMemo(() => getActiveScreens(answers), [answers]);
  const isNonSchool = isNonSchoolExam(answers.examPreparing, answers.exam);

  // Ensure currentScreenId is always valid even if a branch toggles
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
    if (targetId === 'relief') {
      setReliefShieldActivated(false);
    }
    setDirection(1);
    setCurrentScreenId(targetId);
  }, [activeScreens, currentIndex, currentScreenId]);

  const goBack = useCallback(() => {
    const prevIdx = Math.max(0, currentIndex - 1);
    const targetId = activeScreens[prevIdx];
    if (!targetId || targetId === currentScreenId) return;
    if (targetId === 'relief') {
      setReliefShieldActivated(false);
    }
    setDirection(-1);
    setCurrentScreenId(targetId);
  }, [activeScreens, currentIndex, currentScreenId]);

  const handleRestart = useCallback(() => {
    audioManager.stopVoice();
    resetReactionHistory();
    setAnswers(INITIAL_ONBOARDING_STATE);
    setReliefShieldActivated(false);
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
    setAnswers((prev) => ({ ...prev, goal }));
  }, []);

  const handleSelectSchedule = useCallback((schedule: ScheduleId) => {
    setAnswers((prev) => ({
      ...prev,
      schedule,
      scheduleTouched: true,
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
        };
      }
      const nextSuggested = getSuggestedSchedule(prev.peak, homeBy);
      return {
        ...prev,
        homeBy,
        schedule: nextSuggested,
        scheduleTouched: false,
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

  const backdropVariant: BackdropVariant = (() => {
    if (currentScreenId === 'splash') return 'splash';
    if (
      currentScreenId === 'exam-stats' ||
      (currentScreenId === 'fear-1' && answers.screenTime !== 'under3') ||
      currentScreenId === 'fear-2' ||
      currentScreenId === 'fear-3'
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

  const studyPhrase = getStudyPhrase(answers, 'studies');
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
            proLineAlreadyShown={answers.proLinesShown.distractionsYouTube}
            onToggleDistraction={handleToggleDistraction}
            onMarkProLineShown={handleMarkDistractionsProShown}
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
            onNext={goNext}
          />
        );
      case 'fear-3':
        return (
          <Fear3Screen
            examPreparing={answers.examPreparing}
            exam={answers.exam}
            customExamLabel={answers.customExamLabel}
            onNext={goNext}
          />
        );
      case 'comfort':
        return <ComfortScreen onNext={goNext} />;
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
            onNext={goNext}
          />
        );
      case 'relief':
        return (
          <ReliefScreen
            screenTime={answers.screenTime}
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
            homeBy={answers.homeBy}
            isNonSchool={isNonSchool}
            onSelectSchedule={handleSelectSchedule}
            onSelectHomeBy={handleSelectHomeBy}
            onNext={goNext}
          />
        );
      case 'your-month':
        return (
          <YourMonthScreen
            goal={answers.goal}
            studyPhrase={studyPhrase}
            onNext={goNext}
          />
        );
      case 'gift':
        return <GiftScreen studyPhrase={studyPhrase} onNext={goNext} />;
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
        return <DemoScreen onNext={goNext} />;
      case 'focus-timer':
        return <FocusTimerScreen selectedGoal={answers.goal} onNext={goNext} />;
      case 'first-win':
        return <FirstWinScreen studyPhrase={studyPhrase} onNext={goNext} />;
      case 'pro-offer':
        return <PaywallScreen answers={answers} onRestart={handleRestart} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <RegaDockProvider>
        <div className="app-stage">
          <main className="phone-frame" aria-label="Regain onboarding prototype">
            <AnimatePresence initial={false}>
              <motion.div
                key={backdropVariant}
                className={`screen-backdrop screen-backdrop--${backdropVariant}`}
                aria-hidden="true"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>

            <header className="top-chrome">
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
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 0, x: slideOffset }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: -slideOffset }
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

            {/* Single persistent Rega circle locked right above the Continue button */}
            <AnchoredRegaDock />
          </main>

          {!noteDismissed ? (
            <aside
              className="prototype-floating-note"
              aria-label="Prototype audio and haptics notice"
            >
              <span className="prototype-floating-note-dot" aria-hidden="true" />
              <span>Voice and vibration are not added in this prototype.</span>
              <button
                type="button"
                className="prototype-floating-note-close"
                onClick={() => setNoteDismissed(true)}
                aria-label="Dismiss note"
              >
                ×
              </button>
            </aside>
          ) : null}
        </div>
      </RegaDockProvider>
    </MotionConfig>
  );
}

export default App;
