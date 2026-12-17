import { ViewBoundary } from './components/compassV2/ViewBoundary';
import { prefersV2, switchLabel } from './components/compassV2/version';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  RootedState,
  TimelineItem,
  Goal,
  Habit,
  DailyCheckIn,
  DailyReview,
  Language,
  IdentityProfile,
  GoogleCalendarSettings,
  Commitment,
  VisionItem,
  AppMode,
  SupabaseSettings,
  AiSettings,
  ChatMessage,
  SkillNode,
  ResetSettings,
  ResetCustomChallenge,
  ShadowPattern,
  ShadowObservation,
  LernweltLesson,
  ChapterWorld,
} from './types';
import { BookChapter, ReadingProgress } from './types/book';
import { BOOK_CHAPTERS, getNextChapter, getPrevChapter } from './data/bookChapters';
import { BookReaderView } from './components/BookReaderView';
import { LernweltView } from './components/LernweltView';
import { LernweltLessonPlayerModal } from './components/LernweltLessonPlayerModal';
import { AudiobookPlayer } from './components/AudiobookPlayer';
import { WebSpeechNarrator } from './services/elevenlabs';
import { isFeatureEnabled } from './config/features';
import {
  hasStoredRootedState,
  loadRootedState,
  saveRootedState,
  SAMPLE_GOALS,
  DEFAULT_RESET_SETTINGS,
  DEFAULT_LERNWELT_STATE,
  backupIfOverwritten,
  stampChangedEntries,
} from './utils/storage';
import {
  markLessonCompleted,
  collectTopic,
  recordLessonChallengeAdoption,
  logExperimentPracticeDate,
  updateVideoLessonProgress,
} from './utils/lernweltProgress';
import {
  CHAPTER_WORLDS,
  KNOWLEDGE_TOPICS,
  PILOT_MEDITATION_WORLD_ID,
  getChapterWorldById,
  getChapterWorldBySourceChapterId,
} from './data/lernweltCatalog';
import {
  uploadStateToSupabase,
  signOutSupabase,
  getSupabaseUser,
  downloadStateFromSupabase,
  onSupabaseAuthStateChange,
  mergeDownloadedStatePreservingLocalSecrets,
} from './utils/supabaseClient';
import { getLocalDateString, parseLocalDate } from './utils/date';
import { PageAnchor, type HeroPage } from './components/PageAnchor';
import { kompassTapHint } from './components/KompassTreeStage';
import { CompassStylePreview } from './components/CompassStylePicker';
import { SyncGate } from './utils/syncGate';
import { getT } from './utils/i18n';
import {
  toggleHabitMiniOnDate,
  recalculateCompletedDatesForCurrentSteps,
  wouldCreateAnchorCycle,
} from './utils/habitSteps';
import { addTodo, toggleTodoOnDate, updateTodoText } from './utils/dayTodos';
import {
  awardHabitGameXp,
  HabitGameXpCompletion,
  isHabitFullyCompletedOnDate,
  toggleHabitFullOnDate,
  toggleHabitStepToFull,
} from './utils/habitGameXp';
import { calculateSkillTree } from './utils/skillTree';
import { clearAiConsentFromState } from './utils/aiConsent';
import { TreeIdentityView } from './components/TreeIdentityView';
import { HabitsView } from './components/HabitsView';
import { GoalsVisionView } from './components/GoalsVisionView';
import { MinimalisticModeView } from './components/MinimalisticModeView';
import { SettingsBackupView } from './components/SettingsBackupView';
import { ItemModal } from './components/ItemModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { AiChatDrawer } from './components/AiChatDrawer';
import { generateNotionDailyExport, copyToClipboard } from './utils/notionExport';
import { RootedBottomBar } from './components/RootedBottomBar';
import { RootedOnboardingModal } from './components/RootedOnboardingModal';
import { ResetKickoffModal } from './components/ResetKickoffModal';
import { RootedAuthModal } from './components/RootedAuthModal';
import { RootedLandingPage } from './components/RootedLandingPage';
import { persistLandingLanguage } from './components/landing/landingCopy';
import {
  LernweltIntroDestination,
  SectionTourModal,
  TourSectionKey,
} from './components/SectionTourModal';
import {
  AppTab,
  CompassLevel,
  PrimaryTab,
  getInitialNavigation,
  resolveAppTab,
} from './utils/compassNavigation';
import { compassGoalsSection } from './utils/compassAreas';
import {
  mergeResetHabitsAndCommitments,
  getResetHabitsForLevel,
  getResetHabitTemplates,
  getResetCommitments,
  hasGivenCorePromise,
  mergeResetGoal,
  shouldOpenOnboardingKickoff,
} from './utils/resetKickoff';
import {
  CalendarDays,
  Repeat,
  Compass,
  Bot,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
} from 'lucide-react';

const CompassV2 = React.lazy(() => import('./components/compassV2/CompassV2'));

function updateHabitGameXp(
  state: RootedState,
  habit: Habit,
  date: string,
  completion: HabitGameXpCompletion
): ResetSettings {
  const result = awardHabitGameXp(
    state.resetSettings?.gameProgress,
    state.resetSettings?.awardedHabitXp,
    habit.id,
    habit.routineType,
    date,
    completion,
    state.resetSettings?.customChallenges
  );
  return {
    ...(state.resetSettings || DEFAULT_RESET_SETTINGS),
    gameProgress: result.gameProgress,
    awardedHabitXp: result.awardedHabitXp,
  };
}

interface AppEntryAction {
  flow: 'signup' | 'login';
  language: 'de' | 'en';
  explicitLanguage: boolean;
}

interface AppProps {
  initialEntry?: AppEntryAction;
  initialLanguage?: 'de' | 'en';
}

export const App: React.FC<AppProps> = ({ initialEntry, initialLanguage }) => {
  const [appInitialization] = useState(() => {
    const hasSavedState = hasStoredRootedState();
    const loadedState = loadRootedState();
    const entryAction = initialEntry || null;
    const shouldApplyEntryLanguage =
      entryAction && (!hasSavedState || entryAction.explicitLanguage);

    return {
      hasSavedState,
      entryAction,
      state:
        shouldApplyEntryLanguage && entryAction
          ? { ...loadedState, language: entryAction.language }
          : initialLanguage ? { ...loadedState, language: initialLanguage } : loadedState,
    };
  });
  const [state, setReactState] = useState<RootedState>(appInitialization.state);
  const stateRef = useRef(state);
  const setState = (action: React.SetStateAction<RootedState>) => {
    const previous = stateRef.current;
    const next = typeof action === 'function' ? action(previous) : action;
    if (next === previous) return;
    const updated = stampChangedEntries(previous, next, new Date().toISOString());
    stateRef.current = updated;
    setReactState(updated);
  };
  const setSyncedState = (next: RootedState) => {
    if (JSON.stringify(stateRef.current) === JSON.stringify(next)) return;
    stateRef.current = next;
    setReactState(next);
  };
  const [guidedUser, setGuidedUser] = useState<string>();
  const [showV2, setShowV2] = useState(prefersV2);
  const [syncUser, setSyncUser] = useState<string | null>(null);
  const syncGate = useRef(new SyncGate());
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateString());
  const [initialRoute] = useState(() => {
    if (typeof window === 'undefined') return resolveAppTab('today');
    return getInitialNavigation(window.location.search, window.location.hash);
  });
  const [activeTab, setActiveTabState] = useState<PrimaryTab | 'settings'>(initialRoute.tab);
  const [activeCompassLevel, setActiveCompassLevel] = useState<CompassLevel | null>(
    initialRoute.level
  );
  const setActiveTab = (
    nextTab: AppTab | ((currentTab: PrimaryTab | 'settings') => AppTab)
  ) => {
    const target = resolveAppTab(typeof nextTab === 'function' ? nextTab(activeTab) : nextTab);
    setActiveTabState(target.tab);
    setActiveCompassLevel(target.level);
  };
  const openCompassLevel = useCallback((level: CompassLevel) => {
    setActiveTabState('tree');
    setActiveCompassLevel(level);
  }, []);
  const closeCompassLevel = useCallback(() => setActiveCompassLevel(null), []);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  useEffect(() => {
    const readAvatar = () => {
      try {
        setProfileAvatar(localStorage.getItem('rooted_higher_self_avatar'));
      } catch {
        setProfileAvatar(null);
      }
    };
    readAvatar();
    window.addEventListener('rooted-avatar', readAvatar);
    window.addEventListener('storage', readAvatar);
    return () => {
      window.removeEventListener('rooted-avatar', readAvatar);
      window.removeEventListener('storage', readAvatar);
    };
  }, []);
  const [selectedBookChapterId, setSelectedBookChapterId] = useState<string>(BOOK_CHAPTERS[0].id);

  // Lernwelt Navigation & Lesson Player Modal State (Issues #23–#32)
  const [lernweltDisplayMode, setLernweltDisplayMode] = useState<'lernwelt' | 'bookReader'>('lernwelt');
  const [lernweltSubView, setLernweltSubView] = useState<'home' | 'path' | 'lexikon' | 'videos'>('home');
  const [lernweltInitialTopicId, setLernweltInitialTopicId] = useState<string | null>(null);
  const [lernweltInitialVideoDay, setLernweltInitialVideoDay] = useState<number | null>(null);
  const [activeLessonModal, setActiveLessonModal] = useState<{
    lesson: LernweltLesson;
    world?: ChapterWorld;
  } | null>(null);

  // Global Audiobook Player State
  const [currentPlayingChapter, setCurrentPlayingChapter] = useState<BookChapter | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [audioPlaybackRate, setAudioPlaybackRate] = useState<number>(1.0);
  const [isAudioPlayerExpanded, setIsAudioPlayerExpanded] = useState<boolean>(false);
  const [audioSourceLabel, setAudioSourceLabel] = useState<string>('Web Speech / TTS');

  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const narratorRef = useRef<WebSpeechNarrator>(new WebSpeechNarrator());
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [storageError, setStorageError] = useState(false);
  const [hasDismissedLanding, setHasDismissedLanding] = useState<boolean>(
    Boolean(appInitialization.entryAction)
  );
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isOnboardingKickoffOpen, setIsOnboardingKickoffOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(Boolean(appInitialization.entryAction));
  const [authModalInitialTab, setAuthModalInitialTab] = useState<'signup' | 'login'>(
    appInitialization.entryAction?.flow === 'login' ? 'login' : 'signup'
  );
  const [authModalLanguage, setAuthModalLanguage] = useState<Language | null>(
    appInitialization.entryAction?.language || null
  );
  const [activeTourSection, setActiveTourSection] = useState<TourSectionKey | null>(null);

  const shouldShowLandingPage =
    !state.hasCompletedOnboarding &&
    !state.supabaseSettings?.userEmail &&
    !hasDismissedLanding;

  const isEn = state.language === 'en';
  const isLv = state.language === 'lv';

  // Modal State für Timeline Items
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TimelineItem | null>(null);

  // Skill-Tree und Wachstumsberechnung
  const skills = React.useMemo(() => calculateSkillTree(state), [state]);

  // Immer in LocalStorage persistieren bei State-Änderungen
  useEffect(() => {
    setStorageError(!saveRootedState(state));
  }, [state]);

  // Theme-Token-Attribut auf <html> setzen ('natural' bleibt immer hell, nur explizites 'dark' wird dunkel)
  useEffect(() => {
    const themeAttr =
      state.theme === 'high-contrast'
        ? 'high-contrast'
        : state.theme === 'dark'
        ? 'dark'
        : 'forest';
    document.documentElement.dataset.theme = themeAttr;
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.lang = state.language || 'de';
  }, [state.language]);

  useEffect(() => {
    if (
      state.hasCompletedOnboarding &&
      !state.supabaseSettings?.userEmail &&
      !state.hasSeenAccountPrompt
    ) {
      setAuthModalInitialTab('signup');
      setIsAuthModalOpen(true);
      setState((prev) => ({ ...prev, hasSeenAccountPrompt: true }));
    }
  }, [
    state.hasCompletedOnboarding,
    state.supabaseSettings?.userEmail,
    state.hasSeenAccountPrompt,
  ]);

  const performSync = async (direction: 'upload' | 'download') => {
    const snapshot = stateRef.current;
    const userId = snapshot.supabaseSettings?.userId;
    const generation = syncGate.current.currentGeneration();
    if (!syncGate.current.canSync(userId, generation)) {
      return { success: false, message: 'Der Konto-Download ist noch nicht abgeschlossen.' };
    }
    setSyncStatus('syncing');
    const res = direction === 'upload'
      ? await uploadStateToSupabase(snapshot)
      : await downloadStateFromSupabase(snapshot.supabaseSettings);
    if (!syncGate.current.canSync(userId, generation)) {
      return { success: false, message: 'Das angemeldete Konto hat sich geändert.' };
    }
    if (res.success && res.state) {
      try {
        const current = stateRef.current;
        const merged = mergeDownloadedStatePreservingLocalSecrets(res.state, current);
        backupIfOverwritten(current, merged);
        setSyncedState(merged);
      } catch {
        setSyncStatus('error');
        return { success: false, message: 'Das Backup konnte nicht gespeichert werden.' };
      }
    }
    setSyncStatus(res.success ? 'synced' : 'error');
    return res;
  };

  // Auto-Sync zu Supabase Cloud mit Debounce (2.5 Sekunden nach Änderungen)
  useEffect(() => {
    if (!syncUser || syncUser !== state.supabaseSettings?.userId ||
        !state.supabaseSettings?.connected || state.supabaseSettings?.autoSync === false) {
      return;
    }

    const timer = setTimeout(async () => {
      if (syncGate.current.canSync(syncUser)) await performSync('upload');
    }, 2500);

    return () => clearTimeout(timer);
  }, [state, syncUser]);

  // Tagesbesuch registrieren (für Baum-Wachstum) & Legacy-Reset-Routinen-Texte aktualisieren
  useEffect(() => {
    const today = getLocalDateString();
    setState((prev) => {
      const needsActiveDay = !prev.activeDays.includes(today);
      const templates = getResetHabitTemplates(prev.language || 'de');
      const templateMap = new Map(templates.map((t) => [t.id, t]));
      let habitsChanged = false;
      const updatedHabits = (prev.habits || []).map((h) => {
        const tpl = templateMap.get(h.id);
        if (!tpl) return h;
        const isLegacyStillness =
          h.id === 'reset-habit-stillness' &&
          (h.description?.includes('Twice daily') || h.description?.includes('2x täglich') || h.description?.includes('Divas reizes'));
        const isLegacyReflection =
          h.id === 'reset-habit-reflection' &&
          (h.title?.includes('Daily Reset Impulse') || h.title?.includes('Tagesimpuls') || h.title?.includes('Dienas impulss'));
        if (isLegacyStillness || isLegacyReflection) {
          habitsChanged = true;
          return {
            ...h,
            title: tpl.title,
            description: tpl.description,
            reasonWhy: tpl.description,
            returnPlan: tpl.returnPlan,
          };
        }
        return h;
      });

      if (!needsActiveDay && !habitsChanged) return prev;
      return {
        ...prev,
        activeDays: needsActiveDay ? [...prev.activeDays, today] : prev.activeDays,
        habits: habitsChanged ? updatedHabits : prev.habits,
      };
    });
  }, [state.activeDays, state.language]);

  useEffect(() => {
    let generation = syncGate.current.currentGeneration();
    const initialGeneration = generation;
    let disposed = false;
    const processAuthenticatedUser = async (user: { email?: string; id: string }, currentGeneration: number) => {
      if (!user.email) return;
      const currentUser = { email: user.email, id: user.id };
      setSyncUser(null);
      try {
        const before = stateRef.current;
        if (before.supabaseSettings?.userId && before.supabaseSettings.userId !== currentUser.id &&
            !window.confirm(getT(before.language).switchAccountConfirm)) {
          throw new Error('Der Kontowechsel wurde abgebrochen.');
        }
        const download = await downloadStateFromSupabase(before.supabaseSettings);
        if (disposed || generation !== currentGeneration || !syncGate.current.isCurrent(currentGeneration)) return;
        if (!download.success) throw new Error(download.message);
        const current = stateRef.current;
        const merged = download.state
          ? mergeDownloadedStatePreservingLocalSecrets(download.state, current)
          : current;
        backupIfOverwritten(current, merged, true);
        const guided = prefersV2() && !merged.habits.length && !current.hasCompletedOnboarding &&
          !download.state?.hasCompletedOnboarding;
        setGuidedUser(guided ? currentUser.id : undefined);
        setSyncedState({
          ...merged,
          hasCompletedOnboarding: Boolean(guided || current.hasCompletedOnboarding || download.state?.hasCompletedOnboarding),
          hasSeenAccountPrompt: true,
          supabaseSettings: {
            ...current.supabaseSettings,
            connected: true,
            autoSync: current.supabaseSettings?.userId ? current.supabaseSettings.autoSync : true,
            userEmail: currentUser.email,
            userId: currentUser.id,
            syncKey: `user_${currentUser.id}`,
          },
        });
        syncGate.current.finish(currentGeneration, currentUser.id);
        setSyncUser(currentUser.id);
        setIsAuthModalOpen(false);
        setHasDismissedLanding(true);
        if (!guided && !current.hasCompletedOnboarding && !download.state?.hasCompletedOnboarding) {
          setIsOnboardingOpen(true);
        }
        if (window.location.hash && window.location.hash.includes('access_token')) {
          window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
        }
      } catch {
        if (!disposed && generation === currentGeneration) setSyncStatus('error');
      }
    };

    getSupabaseUser(stateRef.current.supabaseSettings)
      .then((user) => {
        if (user && syncGate.current.isCurrent(initialGeneration) && !disposed) {
          generation = syncGate.current.begin();
          return processAuthenticatedUser(user, generation);
        }
      })
      .catch((error: unknown) => {
        console.error('Supabase-Sitzung konnte nicht geladen werden:', error);
      });

    const subscription = onSupabaseAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
        const nextGeneration = syncGate.current.begin();
        generation = nextGeneration;
        setSyncUser(null);
        if (session?.user?.email) {
          setTimeout(() => {
            if (!disposed && generation === nextGeneration) void processAuthenticatedUser(session.user, nextGeneration);
          }, 0);
        }
      }
    }, stateRef.current.supabaseSettings);

    return () => {
      disposed = true;
      generation = syncGate.current.begin();
      subscription?.unsubscribe();
    };
  }, []);

  const handleTriggerSync = async () => {
    await performSync('upload');
  };

  const handleSignOut = async () => {
    syncGate.current.begin();
    setSyncUser(null);
    await signOutSupabase(state.supabaseSettings);
    setState((prev) => ({
      ...prev,
      supabaseSettings: prev.supabaseSettings
        ? {
            ...prev.supabaseSettings,
            connected: false,
            autoSync: false,
            userEmail: undefined,
          }
        : undefined,
    }));
    setSyncStatus('idle');
  };

  const handleUpdateLanguage = (newLang: Language) => {
    setState((prev) => ({ ...prev, language: newLang }));
  };

  const applyLandingLanguage = (language: 'de' | 'en') => {
    persistLandingLanguage(language);
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
    }
    handleUpdateLanguage(language);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthModalLanguage(null);
    if (appInitialization.entryAction && !state.hasCompletedOnboarding) {
      setHasDismissedLanding(false);
    }
  };

  // #52 Critical Fix: Skip / Close on Onboarding sets hasCompletedOnboarding: true so reloading never traps the user again
  const handleSkipOrCloseOnboarding = () => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      appMode: prev.appMode || 'minimal',
      lastModifiedAt: new Date().toISOString(),
    }));
    setHasDismissedLanding(true);
    setIsOnboardingOpen(false);
  };

  const handleCompleteOnboarding = (
    selectedLanguage: Language,
    selectedMode: AppMode,
    initialTodayStep?: string,
    startReset?: boolean,
    name?: string
  ) => {
    const todayStr = getLocalDateString();
    const cleanStep = initialTodayStep?.trim();

    setState((prev) => {
      let updatedItems = prev.items;
      let updatedCheckIns = prev.checkIns;

      if (cleanStep) {
        const existingCheckIn = prev.checkIns[todayStr] || {
          date: todayStr,
          presentAndNeeded: '',
          keyStep: cleanStep,
          updatedAt: new Date().toISOString(),
        };
        updatedCheckIns = {
          ...prev.checkIns,
          [todayStr]: {
            ...existingCheckIn,
            keyStep: cleanStep,
            updatedAt: new Date().toISOString(),
          },
        };
      }

      return {
        ...prev,
        hasCompletedOnboarding: true,
        hasSeenAccountPrompt: true,
        language: selectedLanguage,
        appMode: selectedMode,
        identity: name?.trim()
          ? { ...prev.identity, name: name.trim() }
          : prev.identity,
        todayFocusStep: cleanStep || prev.todayFocusStep,
        todos: cleanStep
          ? addTodo(prev.todos || [], cleanStep, todayStr, `todo-${todayStr}-${Date.now()}`)
          : prev.todos,
        items: updatedItems,
        checkIns: updatedCheckIns,
        lastModifiedAt: new Date().toISOString(),
      };
    });
    setHasDismissedLanding(true);
    setIsOnboardingOpen(false);
    if (!showV2 && shouldOpenOnboardingKickoff(startReset, state.resetSettings?.enabled)) {
      setIsOnboardingKickoffOpen(true);
    }
  };

  const handleKickoffReset = (
    level: 1 | 2,
    habitsToApply: Habit[],
    commitmentsToApply: Commitment[],
    selectedChallengeIds: string[],
    customChallenges: ResetCustomChallenge[]
  ) => {
    const todayStr = getLocalDateString();
    setState((prev) => {
      const { habits, commitments } = mergeResetHabitsAndCommitments(
        prev.habits || [],
        prev.commitments || [],
        habitsToApply,
        commitmentsToApply
      );
      const goals = mergeResetGoal(prev.goals || [], prev.language || 'de');
      return {
        ...prev,
        habits,
        commitments,
        goals,
        resetSettings: {
          ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
          enabled: true,
          level,
          startDate: prev.resetSettings?.startDate || todayStr,
          currentDay: prev.resetSettings?.currentDay ?? 1,
          lastActiveDate: todayStr,
          selectedChallengeIds,
          customChallenges,
        },
      };
    });
  };

  const handleImportResetRoutines = () => {
    if (!hasGivenCorePromise(state.commitments)) {
      setIsOnboardingKickoffOpen(true);
      return;
    }
    const todayStr = getLocalDateString();
    setState((prev) => {
      const lang = prev.language || 'de';
      const defaultResetHabits = getResetHabitsForLevel(1, lang);
      const defaultResetCommitments = getResetCommitments(lang);
      const { habits, commitments } = mergeResetHabitsAndCommitments(
        prev.habits || [],
        prev.commitments || [],
        defaultResetHabits,
        defaultResetCommitments
      );
      const goals = mergeResetGoal(prev.goals || [], lang);
      return {
        ...prev,
        habits,
        commitments,
        goals,
        resetSettings: {
          ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
          enabled: true,
          startDate: prev.resetSettings?.startDate || todayStr,
          currentDay: prev.resetSettings?.currentDay || 1,
          lastActiveDate: todayStr,
        },
      };
    });
  };

  const handleUpdateResetSettings = (updated: Partial<ResetSettings>) => {
    setState((prev) => {
      const lang = prev.language || 'de';
      let habits = prev.habits || [];
      let commitments = prev.commitments || [];
      let goals = prev.goals || [];

      if (updated.enabled === true) {
        const merged = mergeResetHabitsAndCommitments(
          habits,
          commitments,
          getResetHabitsForLevel(1, lang),
          getResetCommitments(lang)
        );
        habits = merged.habits;
        commitments = merged.commitments;
        goals = mergeResetGoal(goals, lang);
      }

      return {
        ...prev,
        habits,
        commitments,
        goals,
        resetSettings: {
          ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
          ...updated,
        },
      };
    });
  };

  const handleUpdateSupabaseSettings = (supabaseSettings: SupabaseSettings) => {
    setState((prev) => ({ ...prev, supabaseSettings }));
  };

  const handleUpdateAiSettings = (aiSettings: AiSettings) => {
    setState((prev) => ({ ...prev, aiSettings }));
  };

  const handleRevokeAiConsent = () => {
    setState((prev) => clearAiConsentFromState(prev));
  };

  const handleUpdateChatMessages = (chatMessages: ChatMessage[]) => {
    setState((prev) => ({ ...prev, chatMessages }));
  };

  const handleSaveIdentity = (identity: IdentityProfile) => {
    setState((prev) => ({ ...prev, identity }));
  };

  const handleSaveCustomSkill = (skill: SkillNode) => {
    setState((prev) => {
      const existing = prev.customSkills || [];
      const index = existing.findIndex((s) => s.id === skill.id);
      let updated: SkillNode[];
      if (index >= 0) {
        updated = [...existing];
        updated[index] = skill;
      } else {
        updated = [...existing, skill];
      }
      return { ...prev, customSkills: updated };
    });
  };

  const handleDeleteCustomSkill = (skillId: string) => {
    setState((prev) => ({
      ...prev,
      customSkills: (prev.customSkills || []).filter((s) => s.id !== skillId),
    }));
  };

  const handleSaveShadowPattern = (pattern: ShadowPattern) => {
    setState((prev) => {
      const existing = prev.shadowPatterns || [];
      const idx = existing.findIndex((p) => p.id === pattern.id);
      const updated =
        idx >= 0 ? existing.map((p) => (p.id === pattern.id ? pattern : p)) : [pattern, ...existing];
      return { ...prev, shadowPatterns: updated };
    });
  };

  const handleDeleteShadowPattern = (patternId: string) => {
    setState((prev) => ({
      ...prev,
      shadowPatterns: (prev.shadowPatterns || []).filter((p) => p.id !== patternId),
      shadowObservations: (prev.shadowObservations || []).filter((o) => o.patternId !== patternId),
    }));
  };

  const handleSaveShadowObservation = (observation: ShadowObservation) => {
    setState((prev) => {
      const existing = prev.shadowObservations || [];
      const idx = existing.findIndex((o) => o.id === observation.id);
      const updated =
        idx >= 0
          ? existing.map((o) => (o.id === observation.id ? observation : o))
          : [observation, ...existing];
      return { ...prev, shadowObservations: updated };
    });
  };

  const handleDeleteShadowObservation = (observationId: string) => {
    setState((prev) => ({
      ...prev,
      shadowObservations: (prev.shadowObservations || []).filter((o) => o.id !== observationId),
    }));
  };

  const handleTransferPatternStepToToday = (stepText: string, observationId: string): boolean => {
    const cleanStep = stepText.trim();
    if (!cleanStep) return false;
    const today = getLocalDateString();

    const alreadyExists = state.items.some(
      (it) => it.date === today && !it.isCompleted && it.title.trim().toLowerCase() === cleanStep.toLowerCase()
    );
    if (alreadyExists) return false;

    const newItem: TimelineItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: cleanStep,
      type: 'task',
      date: today,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
      shadowObservations: (prev.shadowObservations || []).map((o) =>
        o.id === observationId ? { ...o, transferredToTodayDate: today } : o
      ),
    }));
    return true;
  };

  const handleToggleAppMode = (targetMode?: AppMode) => {
    setState((prev) => {
      const nextMode = targetMode || (prev.appMode === 'minimal' ? 'dashboard' : 'minimal');
      return { ...prev, appMode: nextMode };
    });
  };
  // --- Section Welcome Tour Handlers ---
  const handleOpenTour = (section: TourSectionKey) => {
    setActiveTourSection(section);
  };

  const handleCloseTour = () => {
    if (activeTourSection) {
      const section = activeTourSection;
      setState((prev) => ({
        ...prev,
        seenGuides: {
          ...(prev.seenGuides || {}),
          [section]: true,
        },
      }));
    }
    setActiveTourSection(null);
  };

  // Auto-Trigger per section on first visit (after main onboarding is complete)
  // #52 Throttle Auto-Tours: Do NOT auto-pop SectionTourModal on 'habits', 'tree', or 'book' during the first session (activeDays.length <= 1)
  useEffect(() => {
    if (showV2 || shouldShowLandingPage || state.hasCompletedOnboarding === false || isOnboardingOpen) return;
    const currentSection: TourSectionKey =
      activeTab === 'tree' ? 'tree' : activeTab === 'book' ? 'book' : 'today';

    const isFirstSession = (state.activeDays?.length || 0) <= 1;
    if (isFirstSession && ['habits', 'tree', 'book'].includes(currentSection)) {
      return;
    }

    if (['today', 'habits', 'tree', 'book'].includes(currentSection)) {
      if (!state.seenGuides?.[currentSection]) {
        const timer = setTimeout(() => {
          setActiveTourSection(currentSection);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [
    activeTab,
    showV2,
    shouldShowLandingPage,
    state.hasCompletedOnboarding,
    isOnboardingOpen,
    state.seenGuides,
    state.activeDays,
  ]);

  const handleSaveTourAction = (actionData: {
    section: TourSectionKey;
    focusStep?: string;
    resetIntention?: string;
    resetLevel?: 1 | 2;
    habitTitle?: string;
    goalTitle?: string;
    coreValue?: string;
  }) => {
    setState((prev) => {
      const next = { ...prev };
      next.seenGuides = {
        ...(prev.seenGuides || {}),
        [actionData.section]: true,
      };

      if (actionData.section === 'today' && actionData.focusStep) {
        const todayStr = getLocalDateString();
        next.todayFocusStep = actionData.focusStep;
        next.todos = addTodo(prev.todos || [], actionData.focusStep, todayStr, `todo-tour-${Date.now()}`);
      }
      if (actionData.section === 'reset') {
        next.resetSettings = {
          ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
          enabled: true,
          level: actionData.resetLevel || prev.resetSettings?.level || 1,
          day1Intention: actionData.resetIntention || prev.resetSettings?.day1Intention,
        };
      }
      if (actionData.section === 'habits' && actionData.habitTitle) {
        const newHabit: Habit = {
          id: `h-tour-${Date.now()}`,
          title: actionData.habitTitle,
          routineType: 'wellbeing',
          category: 'grounding',
          frequency: 'daily',
          returnPlan: '',
          completedDates: [],
          createdAt: new Date().toISOString(),
        };
        next.habits = [newHabit, ...prev.habits];
      }
      if (actionData.section === 'goals' && actionData.goalTitle) {
        const newGoal: Goal = {
          id: `g-tour-${Date.now()}`,
          title: actionData.goalTitle,
          whyItMatters: '',
          createdAt: new Date().toISOString(),
        };
        next.goals = [newGoal, ...prev.goals];
      }
      if (actionData.section === 'tree' && actionData.coreValue) {
        next.identity = {
          ...(prev.identity || {
            name: '',
            values: [],
            targetIdentity: '',
            currentIdentity: '',
            empoweringBeliefs: '',
            limitingBeliefs: '',
            longTermVision: '',
          }),
          values: Array.from(new Set([...(prev.identity?.values || []), actionData.coreValue])),
        };
      }
      return next;
    });
  };

  // --- Audiobook & Book Reader Handler ---
  useEffect(() => {
    return () => {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      narratorRef.current.stop();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const fallbackToWebSpeech = (chapter: BookChapter) => {
    setAudioSourceLabel('Web Speech Vorleser');
    narratorRef.current.speak(
      chapter.contentMarkdown,
      (charIndex) => {
        const totalChars = chapter.contentMarkdown.length;
        const ratio = Math.min(1, charIndex / (totalChars || 1));
        setAudioCurrentTime(Math.round(ratio * chapter.audioDurationSeconds));
      },
      () => {
        setIsAudioPlaying(false);
        setAudioCurrentTime(chapter.audioDurationSeconds);
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      },
      audioPlaybackRate
    );

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setAudioCurrentTime((prev) => {
        if (prev >= chapter.audioDurationSeconds) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          return chapter.audioDurationSeconds;
        }
        return prev + 1;
      });
    }, 1000 / audioPlaybackRate);
  };

  const handleStartAudiobook = (chapter: BookChapter) => {
    if (currentPlayingChapter?.id === chapter.id) {
      handlePlayPauseAudio();
      return;
    }

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    narratorRef.current.stop();
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    setCurrentPlayingChapter(chapter);
    setIsAudioPlaying(true);
    setAudioCurrentTime(0);
    setAudioDuration(chapter.audioDurationSeconds);

    if (chapter.audioUrl && chapter.audioUrl.trim().length > 0) {
      setAudioSourceLabel('Audio Track');
      const audio = new Audio(chapter.audioUrl);
      audio.playbackRate = audioPlaybackRate;
      audio.ontimeupdate = () => {
        setAudioCurrentTime(audio.currentTime);
      };
      audio.onloadedmetadata = () => {
        setAudioDuration(audio.duration || chapter.audioDurationSeconds);
      };
      audio.onended = () => {
        setIsAudioPlaying(false);
        setAudioCurrentTime(chapter.audioDurationSeconds);
      };
      audio.play().catch((err) => {
        console.warn('Audio playback error, falling back to Web Speech:', err);
        fallbackToWebSpeech(chapter);
      });
      audioElementRef.current = audio;
    } else {
      fallbackToWebSpeech(chapter);
    }
  };

  const handlePlayPauseAudio = () => {
    if (!currentPlayingChapter) return;

    if (isAudioPlaying) {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      } else {
        narratorRef.current.pause();
      }
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setIsAudioPlaying(false);
    } else {
      if (audioElementRef.current) {
        audioElementRef.current.play();
      } else {
        narratorRef.current.resume();
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = setInterval(() => {
          setAudioCurrentTime((prev) => {
            if (prev >= (currentPlayingChapter?.audioDurationSeconds || 0)) {
              if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
              return prev;
            }
            return prev + 1;
          });
        }, 1000 / audioPlaybackRate);
      }
      setIsAudioPlaying(true);
    }
  };

  const handleSeekAudio = (seconds: number) => {
    const maxDur = audioDuration || currentPlayingChapter?.audioDurationSeconds || 0;
    const clamped = Math.max(0, Math.min(seconds, maxDur));
    setAudioCurrentTime(clamped);
    if (audioElementRef.current) {
      audioElementRef.current.currentTime = clamped;
    }
  };

  const handleSkipAudio = (delta: number) => {
    handleSeekAudio(audioCurrentTime + delta);
  };

  const handleChangePlaybackRate = (rate: number) => {
    setAudioPlaybackRate(rate);
    if (audioElementRef.current) {
      audioElementRef.current.playbackRate = rate;
    }
  };

  const handleCloseAudioPlayer = () => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    narratorRef.current.stop();
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsAudioPlaying(false);
    setCurrentPlayingChapter(null);
    setIsAudioPlayerExpanded(false);
  };

  const handleNextAudioChapter = () => {
    if (!currentPlayingChapter) return;
    const next = getNextChapter(currentPlayingChapter.id);
    if (next) {
      handleStartAudiobook(next);
    }
  };

  const handlePrevAudioChapter = () => {
    if (!currentPlayingChapter) return;
    const prev = getPrevChapter(currentPlayingChapter.id);
    if (prev) {
      handleStartAudiobook(prev);
    }
  };

  const handleSaveBookProgress = (chapterId: string, progressUpdates: Partial<ReadingProgress>) => {
    setState((prev) => {
      const existing = prev.bookProgress?.[chapterId] || {
        chapterId,
        readProgressPercent: 0,
        isCompleted: false,
        questCompleted: false,
        userNotes: '',
      };
      return {
        ...prev,
        bookProgress: {
          ...(prev.bookProgress || {}),
          [chapterId]: {
            ...existing,
            ...progressUpdates,
          },
        },
      };
    });
  };

  const handleOpenBook = (chapterId?: string) => {
    if (chapterId) {
      setSelectedBookChapterId(chapterId);
    }
    setLernweltDisplayMode('bookReader');
    setActiveTab('book');
  };

  const handleOpenResetVideo = (day: number) => {
    setLernweltInitialVideoDay(day);
    setLernweltSubView('videos');
    setLernweltDisplayMode('lernwelt');
    setActiveTab('book');
  };

  const handleOpenTourLernweltArea = (area: LernweltIntroDestination) => {
    setLernweltInitialTopicId(null);
    setLernweltInitialVideoDay(null);
    if (area === 'book') {
      handleOpenBook();
      return;
    }

    if (state.appMode === 'minimal') {
      handleToggleAppMode('dashboard');
    }
    setLernweltDisplayMode('lernwelt');
    setLernweltSubView(area);
    setActiveTab('book');
  };

  // --- Lernwelt End-to-End Callbacks (Issues #23–#32) ---
  const handleOpenLessonModal = (lesson: LernweltLesson, world?: ChapterWorld) => {
    const resolvedWorld = world || getChapterWorldById(lesson.worldId);
    setActiveLessonModal({ lesson, world: resolvedWorld });
    setState((prev) => ({
      ...prev,
      lernwelt: {
        ...(prev.lernwelt || DEFAULT_LERNWELT_STATE),
        lastActiveWorldId: resolvedWorld?.id || lesson.worldId,
        lastActiveLessonId: lesson.id,
      },
    }));
  };

  const handleOpenChapterLesson = (chapterId: string) => {
    const world =
      getChapterWorldBySourceChapterId(chapterId) ||
      getChapterWorldById(PILOT_MEDITATION_WORLD_ID) ||
      CHAPTER_WORLDS[0];
    if (!world || world.lessons.length === 0) return;
    const progressMap = state.lernwelt?.lessonProgress || {};
    const nextLesson =
      world.lessons.find((l) => !progressMap[l.id]?.isCompleted) || world.lessons[0];
    handleOpenLessonModal(nextLesson, world);
  };

  const handleOpenChapterLexikon = (chapterId: string) => {
    const matchingTopic = KNOWLEDGE_TOPICS.find((t) => t.sourceChapterId === chapterId);
    setLernweltInitialTopicId(matchingTopic ? matchingTopic.id : null);
    setLernweltSubView('lexikon');
    setLernweltDisplayMode('lernwelt');
    setActiveTab('book');
  };

  const handleOpenTodayLernweltImpulse = () => {
    const pilotWorld =
      getChapterWorldById(PILOT_MEDITATION_WORLD_ID) || CHAPTER_WORLDS[0];
    if (!pilotWorld || pilotWorld.lessons.length === 0) return;
    const progressMap = state.lernwelt?.lessonProgress || {};
    const nextLesson =
      pilotWorld.lessons.find((l) => !progressMap[l.id]?.isCompleted) ||
      pilotWorld.lessons[0];
    handleOpenLessonModal(nextLesson, pilotWorld);
  };

  const handleToggleDismissTodayHint = (dismissed: boolean) => {
    setState((prev) => ({
      ...prev,
      lernwelt: {
        ...(prev.lernwelt || DEFAULT_LERNWELT_STATE),
        dismissedTodayHint: dismissed,
      },
    }));
  };

  const handleSaveLessonAudioPosition = (lessonId: string, seconds: number) => {
    setState((prev) => {
      const base = prev.lernwelt || DEFAULT_LERNWELT_STATE;
      const existing = base.lessonProgress?.[lessonId];
      return {
        ...prev,
        lernwelt: {
          ...base,
          lessonProgress: {
            ...(base.lessonProgress || {}),
            [lessonId]: {
              ...existing,
              lessonId,
              isCompleted: existing?.isCompleted ?? false,
              lastAudioPositionSeconds: Math.max(0, Math.round(seconds)),
            },
          },
        },
      };
    });
  };

  const handleCompleteLesson = (lesson: LernweltLesson, resonanceNote?: string) => {
    setState((prev) => ({
      ...prev,
      lernwelt: markLessonCompleted(prev.lernwelt, lesson, resonanceNote),
    }));
  };

  const handleCollectTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      lernwelt: collectTopic(prev.lernwelt, topicId),
    }));
  };

  const handleUpdateVideoProgress = (
    videoId: string,
    resetDay: number,
    positionSeconds: number,
    isCompleted?: boolean
  ) => {
    setState((prev) => ({
      ...prev,
      lernwelt: updateVideoLessonProgress(
        prev.lernwelt,
        videoId,
        resetDay,
        positionSeconds,
        isCompleted
      ),
    }));
  };

  const handleAdoptChallengeToToday = (
    lesson: LernweltLesson,
    customWhenThen: string,
    _useMini: boolean
  ) => {
    const itemTitle = customWhenThen;
    const itemNotes = `Lernwelt-Impuls aus: ${lesson.title} (${lesson.id})`;

    setState((prev) => {
      const alreadyExists = (prev.items || []).some(
        (it) =>
          it.date === selectedDate &&
          (it.id.includes(lesson.id) ||
            Boolean(it.notes && it.notes.includes(lesson.id)) ||
            it.title.trim().toLowerCase() === itemTitle.trim().toLowerCase())
      );

      let nextItems = prev.items || [];
      if (!alreadyExists) {
        const newItem = {
          id: `item-${lesson.id}-${selectedDate}`,
          title: itemTitle,
          notes: itemNotes,
          type: 'task' as const,
          date: selectedDate,
          isCompleted: false,
          category: 'clarity',
          linkedSkillId: lesson.practice.linkedSkillId || 'skill-grounding',
          createdAt: new Date().toISOString(),
        } as TimelineItem;
        nextItems = [newItem, ...nextItems];
      }

      return {
        ...prev,
        items: nextItems,
        lernwelt: recordLessonChallengeAdoption(
          prev.lernwelt,
          lesson.id,
          'today',
          lesson.linkedTopicIds
        ),
      };
    });
  };

  const handleAdoptChallengeAsRoutine = (
    lesson: LernweltLesson,
    customWhenThen: string,
    anchorMoment: string
  ) => {
    setState((prev) => {
      const practiceTitleLower = lesson.practice.title.trim().toLowerCase();
      const alreadyExists = (prev.habits || []).some(
        (h) =>
          h.id.includes(lesson.id) ||
          (lesson.practice.id && h.id.includes(lesson.practice.id)) ||
          h.title.trim().toLowerCase() === practiceTitleLower
      );

      let nextHabits = prev.habits || [];
      if (!alreadyExists) {
        const newHabit: Habit = {
          id: `habit-${lesson.id}`,
          title: lesson.practice.title,
          description: customWhenThen,
          anchorMoment: anchorMoment || lesson.practice.defaultAnchorMoment,
          category: lesson.practice.routineCategory || 'grounding',
          routineType: 'grounding',
          frequency: 'daily',
          linkedSkillId: lesson.practice.linkedSkillId || 'skill-grounding',
          completedDates: [],
          createdAt: new Date().toISOString(),
        };
        nextHabits = [newHabit, ...nextHabits];
      }

      return {
        ...prev,
        habits: nextHabits,
        lernwelt: recordLessonChallengeAdoption(
          prev.lernwelt,
          lesson.id,
          'routine',
          lesson.linkedTopicIds
        ),
      };
    });
  };

  const handleLogExperimentDay = (
    lesson: LernweltLesson,
    dateStr: string,
    note?: string
  ) => {
    setState((prev) => {
      const afterAdopt = recordLessonChallengeAdoption(
        prev.lernwelt,
        lesson.id,
        'experiment',
        lesson.linkedTopicIds
      );
      const afterDate = logExperimentPracticeDate(afterAdopt, lesson.id, dateStr);
      if (note && note.trim()) {
        const existing = afterDate.lessonProgress[lesson.id];
        return {
          ...prev,
          lernwelt: {
            ...afterDate,
            lessonProgress: {
              ...afterDate.lessonProgress,
              [lesson.id]: {
                ...existing,
                resonanceNote: note.trim(),
              },
            },
          },
        };
      }
      return {
        ...prev,
        lernwelt: afterDate,
      };
    });
  };

  // --- Aktionen für Commitments & Handlungen ---
  const handleToggleCommitmentAction = (
    commitmentId: string,
    actionOrDate: 'recorded' | 'published' | 'smallVersion' | 'completedSmallVersion' | string,
    dateOrAction: string = selectedDate
  ) => {
    const isActionFirst = ['recorded', 'published', 'smallVersion', 'completedSmallVersion'].includes(actionOrDate);
    const action = isActionFirst
      ? actionOrDate
      : dateOrAction;
    const date = isActionFirst ? dateOrAction : actionOrDate;
    const actKey = action === 'smallVersion'
      ? 'completedSmallVersion'
      : action as 'recorded' | 'published' | 'completedSmallVersion';
    setState((prev) => {
      const commitments = prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        const currentLog = c.logs[date] || { date };
        const updatedLog = {
          ...currentLog,
          [actKey]: !currentLog[actKey],
        };

        // Falls wir smallVersion aktivieren, gilt es auch als umgesetzt/erledigt für den Tag
        if (actKey === 'completedSmallVersion' && updatedLog.completedSmallVersion) {
          updatedLog.recorded = true;
        }

        return {
          ...c,
          logs: {
            ...c.logs,
            [date]: updatedLog,
          },
        };
      });
      return { ...prev, commitments };
    });
  };

  // Load sample daily schedule
  const handleRestoreSampleItems = (targetDate = selectedDate) => {
    const curatedItems: TimelineItem[] = isEn
      ? [
          {
            id: `curated-${Date.now()}-1`,
            title: 'Morning Check-in & Stillness (Time for myself)',
            type: 'appointment',
            date: targetDate,
            startTime: '08:00',
            endTime: '08:30',
            isCompleted: false,
            notes: '2 minutes arriving in the body, 3 conscious breaths, feel the day.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-2`,
            title: 'Focus: 30 min Deep Work',
            type: 'appointment',
            date: targetDate,
            startTime: '09:30',
            endTime: '10:30',
            isCompleted: false,
            isKeyFocus: true,
            notes: 'Phone in airplane mode, stay on the red thread.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-3`,
            title: 'Daily Alignment & Stillness (15–20 min)',
            type: 'appointment',
            date: targetDate,
            startTime: '11:00',
            endTime: '11:30',
            isCompleted: false,
            notes: 'Inner clarity and centering before the tasks of the day.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-4`,
            title: 'Brotherhood Check-in / Message to Community',
            type: 'task',
            date: targetDate,
            isCompleted: false,
            notes: 'Send an honest voice note or nurture connection.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-5`,
            title: 'Walk in Nature & Deep Breath (Foundation)',
            type: 'task',
            date: targetDate,
            isCompleted: false,
            notes: 'Fresh air without performance pressure.',
            createdAt: new Date().toISOString(),
          },
        ]
      : [
          {
            id: `curated-${Date.now()}-1`,
            title: 'Morgen-Check-in & Stille (Zeit für mich)',
            type: 'appointment',
            date: targetDate,
            startTime: '08:00',
            endTime: '08:30',
            isCompleted: false,
            notes: '2 Minuten im Körper ankommen, 3 bewusste Atemzüge, Tag spüren.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-2`,
            title: 'Fokus: 30 Min am Buch schreiben',
            type: 'appointment',
            date: targetDate,
            startTime: '09:30',
            endTime: '10:30',
            isCompleted: false,
            isKeyFocus: true,
            notes: 'Handy im Flugmodus, roten Faden spüren.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-3`,
            title: 'Tägliche Ausrichtung & Stille (15–20 Min)',
            type: 'appointment',
            date: targetDate,
            startTime: '11:00',
            endTime: '11:30',
            isCompleted: false,
            notes: 'Innere Klarheit und Zentrierung vor den Aufgaben des Tages.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-4`,
            title: 'Austausch mit Männern / Nachricht an Community',
            type: 'task',
            date: targetDate,
            isCompleted: false,
            notes: 'Ehrliche Sprachnachricht oder Kontakt pflegen.',
            createdAt: new Date().toISOString(),
          },
          {
            id: `curated-${Date.now()}-5`,
            title: 'Spaziergang im Grünen & Durchatmen (Fundament)',
            type: 'task',
            date: targetDate,
            isCompleted: false,
            notes: 'Frische Luft ohne Leistungsdruck.',
            createdAt: new Date().toISOString(),
          },
        ];

    setState((prev) => ({
      ...prev,
      items: [...prev.items, ...curatedItems],
      goals: prev.goals.length > 0 ? prev.goals : SAMPLE_GOALS,
    }));
  };

  const handleSaveCommitment = (commitment: Partial<Commitment>) => {
    setState((prev) => {
      const completeCommitment: Commitment = commitment.id
        ? { ...prev.commitments.find((c) => c.id === commitment.id)!, ...commitment } as Commitment
        : {
            id: `commitment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: commitment.title || '',
            description: commitment.description,
            reasonWhy: commitment.reasonWhy || '',
            frequency: commitment.frequency || 'daily',
            status: commitment.status || 'active',
            isYouTubeCommitment: commitment.isYouTubeCommitment,
            smallVersion: commitment.smallVersion,
            returnPlan: commitment.returnPlan || (isEn ? 'After a pause, return the next day and do the commitment itself.' : 'Nach einer Pause am nächsten Tag ohne Vorwurf die Verpflichtung selbst tun.'),
            nextConcreteAction: commitment.nextConcreteAction,
            logs: commitment.logs || {},
            createdAt: new Date().toISOString(),
          };
      const exists = prev.commitments.some((c) => c.id === completeCommitment.id);
      const updated = exists
        ? prev.commitments.map((c) => (c.id === completeCommitment.id ? completeCommitment : c))
        : [...prev.commitments, completeCommitment];
      return { ...prev, commitments: updated };
    });
  };

  const handleDeleteCommitment = (commitmentId: string) => {
    setState((prev) => ({
      ...prev,
      commitments: prev.commitments.filter((c) => c.id !== commitmentId),
    }));
  };

  // --- Aktionen für Vision Board & Daily Anchor ---
  const handleSaveVisionItem = (item: Partial<VisionItem>) => {
    setState((prev) => {
      const completeItem: VisionItem = item.id
        ? { ...prev.visionItems.find((v) => v.id === item.id)!, ...item } as VisionItem
        : {
            id: `vision-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: item.title || '',
            description: item.description,
            imageUrl: item.imageUrl || '',
            category: item.category || 'vision',
            relatedGoalId: item.relatedGoalId,
            isDailyAnchor: item.isDailyAnchor,
            order: item.order ?? prev.visionItems.length,
            createdAt: new Date().toISOString(),
          };
      const exists = prev.visionItems.some((v) => v.id === completeItem.id);
      const updated = exists
        ? prev.visionItems.map((v) => (v.id === completeItem.id ? completeItem : v))
        : [completeItem, ...prev.visionItems];
      return { ...prev, visionItems: updated };
    });
  };

  const handleDeleteVisionItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      visionItems: prev.visionItems.filter((v) => v.id !== itemId),
    }));
  };

  const handleSetDailyAnchor = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      visionItems: prev.visionItems.map((v) => ({
        ...v,
        isDailyAnchor: v.id === itemId ? !v.isDailyAnchor : false,
      })),
    }));
  };

  const handleReorderVisionItems = (items: VisionItem[]) => {
    setState((prev) => ({ ...prev, visionItems: items }));
  };

  // --- Aktionen für TimelineItems ---
  const handleSaveItem = (itemData: Partial<TimelineItem>) => {
    setState((prev) => {
      let updatedItems: TimelineItem[];
      if (itemData.id) {
        // Bearbeiten
        updatedItems = prev.items.map((it) =>
          it.id === itemData.id ? ({ ...it, ...itemData } as TimelineItem) : it
        );
      } else {
        // Neu anlegen
        const newItem: TimelineItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          title: itemData.title || '',
          type: itemData.type || 'task',
          date: itemData.date || selectedDate,
          startTime: itemData.startTime,
          endTime: itemData.endTime,
          isCompleted: false,
          goalId: itemData.goalId,
          notes: itemData.notes,
          isKeyFocus: Boolean(itemData.isKeyFocus),
          createdAt: new Date().toISOString(),
        };
        updatedItems = [newItem, ...prev.items];
      }
      return { ...prev, items: updatedItems };
    });
  };

  const handleToggleComplete = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === itemId ? { ...it, isCompleted: !it.isCompleted } : it
      ),
    }));
  };

  const handleDeleteItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== itemId),
    }));
  };

  const handleMoveItemDate = (itemId: string, newDate: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === itemId ? { ...it, date: newDate } : it
      ),
    }));
  };

  // --- Aktionen für Check-in & Review ---

  const handleTransferKeyStep = (stepTitle: string) => {
    const cleanTitle = stepTitle.trim();
    if (!cleanTitle) return;
    handleAddTodo(cleanTitle, selectedDate);
  };

  const handleAddTodo = (text: string, date: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      todos: addTodo(prev.todos || [], trimmed, date, `todo-${date}-${Date.now()}`),
      lastModifiedAt: new Date().toISOString(),
    }));
  };

  const handleToggleTodo = (todoId: string, date: string) => {
    setState((prev) => ({
      ...prev,
      todos: toggleTodoOnDate(prev.todos || [], todoId, date),
      lastModifiedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateTodo = (todoId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      todos: updateTodoText(prev.todos || [], todoId, text),
      lastModifiedAt: new Date().toISOString(),
    }));
  };

  const handleSaveCheckIn = (checkIn: DailyCheckIn) => {
    const todayStr = getLocalDateString();
    setState((prev) => ({
      ...prev,
      lastModifiedAt: new Date().toISOString(),
      checkIns: {
        ...prev.checkIns,
        [checkIn.date]: checkIn,
      },
      todayFocusStep:
        checkIn.date === todayStr && checkIn.keyStep?.trim()
          ? checkIn.keyStep.trim()
          : prev.todayFocusStep,
    }));
  };

  const handleGiveAiConsent = (provider: 'openrouter' | 'openai') => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      aiSettings: {
        ...(prev.aiSettings || { provider }),
        consentGivenProvider: provider,
      },
      aiConsent: {
        provider,
        consentedAt: nowIso,
      },
    }));
  };

  const handleLogAiFeedback = (entry: { id: string; date: string; reason: string }) => {
    setState((prev) => ({
      ...prev,
      aiFeedbackLog: [...(prev.aiFeedbackLog || []), entry],
    }));
  };

  const handleSaveReview = (review: DailyReview) => {
    setState((prev) => ({
      ...prev,
      lastModifiedAt: new Date().toISOString(),
      reviews: {
        ...prev.reviews,
        [review.date]: review,
      },
    }));
  };

  // --- Aktionen für Ziele ---
  const handleSaveGoal = (goal: Partial<Goal>) => {
    setState((prev) => {
      const completeGoal: Goal = goal.id
        ? { ...prev.goals.find((g) => g.id === goal.id)!, ...goal } as Goal
        : {
            id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: goal.title || '',
            whyItMatters: goal.whyItMatters || '',
            color: goal.color,
            imageUrl: goal.imageUrl,
            createdAt: new Date().toISOString(),
          };
      const exists = prev.goals.some((g) => g.id === completeGoal.id);
      const updatedGoals = exists
        ? prev.goals.map((g) => (g.id === completeGoal.id ? completeGoal : g))
        : [...prev.goals, completeGoal];
      return { ...prev, goals: updatedGoals };
    });
  };

  const handleDeleteGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
      items: prev.items.map((it) =>
        it.goalId === goalId ? { ...it, goalId: undefined } : it
      ),
    }));
  };

  const handleCreateStepForGoal = (goalId: string, title: string) => {
    handleSaveItem({
      title,
      type: 'task',
      date: selectedDate,
      goalId,
      isKeyFocus: false,
    });
  };

  // --- Aktionen für Gewohnheiten ---
  const handleSaveHabit = (habit: Partial<Habit>) => {
    setState((prev) => {
      const habitId =
        habit.id || `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const safeAnchorHabitId = wouldCreateAnchorCycle(
        prev.habits,
        habitId,
        habit.anchorHabitId
      )
        ? undefined
        : habit.anchorHabitId;

      const existingHabit = habit.id ? prev.habits.find((h) => h.id === habit.id) : undefined;

      const rawHabit: Habit = existingHabit
        ? ({
            ...existingHabit,
            ...habit,
            id: habitId,
            anchorHabitId: safeAnchorHabitId,
          } as Habit)
        : {
            id: habitId,
            title: habit.title || '',
            description: habit.description,
            routineType: habit.routineType,
            frequency: habit.frequency || 'daily',
            category: habit.category,
            goalId: habit.goalId,
            linkedValueIds: habit.linkedValueIds,
            linkedSkillId: habit.linkedSkillId,
            linkedSkillIds: habit.linkedSkillIds,
            completedDates: habit.completedDates || [],
            customDays: habit.customDays,
            timeSlot: habit.timeSlot,
            steps: habit.steps,
            stepCompletions: habit.stepCompletions,
            miniCompletedDates: habit.miniCompletedDates,
            anchorHabitId: safeAnchorHabitId,
            anchorMoment: habit.anchorMoment,
            plannedTime: habit.plannedTime,
            plannedPlace: habit.plannedPlace,
            smallVersion: habit.smallVersion,
            returnPlan: habit.returnPlan,
            abstinenceStartDate: habit.abstinenceStartDate,
            cleanDaysTarget: habit.cleanDaysTarget,
            reasonWhy: habit.reasonWhy,
            createdAt: habit.createdAt || new Date().toISOString(),
          };

      const completeHabit: Habit =
        rawHabit.steps !== undefined
          ? recalculateCompletedDatesForCurrentSteps(rawHabit)
          : rawHabit;

      const exists = prev.habits.some((h) => h.id === completeHabit.id);
      const updatedHabits = exists
        ? prev.habits.map((h) => (h.id === completeHabit.id ? completeHabit : h))
        : [...prev.habits, completeHabit];
      return { ...prev, habits: updatedHabits };
    });
  };

  const handleDeleteHabit = (habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  };

  const handleToggleHabitForDate = (habitId: string, date: string) => {
    setState((prev) => {
      const previousHabit = prev.habits.find((habit) => habit.id === habitId);
      const wasFullyCompleted = previousHabit
        ? isHabitFullyCompletedOnDate(previousHabit, date)
        : false;
      const habits = prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        return toggleHabitFullOnDate(h, date);
      });
      const completedHabit = habits.find((habit) => habit.id === habitId);
      return {
        ...prev,
        habits,
        ...(previousHabit &&
        !wasFullyCompleted &&
        completedHabit &&
        isHabitFullyCompletedOnDate(completedHabit, date)
          ? {
              resetSettings: updateHabitGameXp(prev, previousHabit, date, 'full'),
            }
          : {}),
      };
    });
  };

  const handleToggleMini = (id: string, date: string) => {
    setState((prev) => {
      const current = prev.habits.find((habit) => habit.id === id);
      if (!current || isHabitFullyCompletedOnDate(current, date)) return prev;
      const next = toggleHabitMiniOnDate(current, date);
      return {
        ...prev,
        habits: prev.habits.map((habit) => habit.id === id ? next : habit),
        ...(next.miniCompletedDates?.includes(date)
          ? { resetSettings: updateHabitGameXp(prev, current, date, 'mini') }
          : {}),
      };
    });
  };

  const handleToggleHabitStep = (habitId: string, dateStr: string, stepId: string) => {
    setState((prev) => {
      const previousHabit = prev.habits.find((habit) => habit.id === habitId);
      const wasFullyCompleted = previousHabit
        ? isHabitFullyCompletedOnDate(previousHabit, dateStr)
        : false;
      const habits = prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        return toggleHabitStepToFull(h, dateStr, stepId);
      });
      const completedHabit = habits.find((habit) => habit.id === habitId);
      return {
        ...prev,
        habits,
        ...(previousHabit &&
        !wasFullyCompleted &&
        completedHabit &&
        isHabitFullyCompletedOnDate(completedHabit, dateStr)
          ? {
              resetSettings: updateHabitGameXp(prev, previousHabit, dateStr, 'full'),
            }
          : {}),
      };
    });
  };

  // --- Aktionen für Backup & Kalender ---
  const handleRestoreState = (newState: RootedState) => {
    setState(newState);
  };

  const handleUpdateGoogleCalendar = (gcalSettings: GoogleCalendarSettings) => {
    setState((prev) => ({
      ...prev,
      googleCalendar: gcalSettings,
    }));
  };

  const handleImportItems = (newItems: Partial<TimelineItem>[]) => {
    setState((prev) => {
      const converted: TimelineItem[] = newItems.map((it, idx) => ({
        id: it.id || `imported-${Date.now()}-${idx}`,
        title: it.title || 'Termin',
        type: it.type || 'appointment',
        date: it.date || selectedDate,
        startTime: it.startTime,
        endTime: it.endTime,
        isCompleted: Boolean(it.isCompleted),
        notes: it.notes,
        createdAt: it.createdAt || new Date().toISOString(),
      }));

      // Vermeide Duplikate anhand der ID
      const existingIds = new Set(prev.items.map((it) => it.id));
      const filteredNew = converted.filter((it) => !existingIds.has(it.id));

      return {
        ...prev,
        items: [...prev.items, ...filteredNew],
      };
    });
  };

  // 1-Klick Notion Export
  const handleCopyNotion = () => {
    const md = generateNotionDailyExport(state, selectedDate);
    copyToClipboard(md);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 3500);
  };


  const primaryNavItems = [
    {
      id: 'today' as const,
      label: isEn ? 'Today' : isLv ? 'Šodien' : 'Heute',
      icon: CalendarDays,
      isActive: activeTab === 'today',
    },
    {
      id: 'habits' as const,
      label: isEn ? 'Routines' : isLv ? 'Rutīnas' : 'Routinen',
      icon: Repeat,
      isActive: activeTab === 'habits',
    },
    {
      id: 'tree' as const,
      label: 'Kompass',
      icon: Compass,
      isActive: activeTab === 'tree',
    },
    {
      id: 'book' as const,
      label: isEn ? 'Learning World' : isLv ? 'Mācību pasaule' : 'Lernwelt',
      icon: BookOpen,
      isActive: activeTab === 'book',
    },
  ];

  const activePageTitle =
    activeTab === 'settings'
      ? isEn
        ? 'Profile & Settings'
        : isLv
        ? 'Profils un iestatījumi'
        : 'Profil & Einstellungen'
      : primaryNavItems.find((item) => item.isActive)?.label || 'Rooted';
  const storageWarning = storageError && (
    <div role="alert" className="fixed inset-x-0 bottom-0 z-[100] p-4 rooted-card">
      <p>{getT(state.language).storageSaveError}</p>
      <button type="button" className="rooted-btn-secondary" onClick={() => setStorageError(!saveRootedState(stateRef.current))}>
        {getT(state.language).storageRetry}
      </button>
    </div>
  );

  // #51 Public Landing Page Gate for first-time visitors (before any app chrome or onboarding modal)
  if (shouldShowLandingPage) {
    return (
      <>
        {storageWarning}
        <RootedLandingPage
          initialLanguage={
            appInitialization.hasSavedState || initialLanguage
              ? state.language === 'lv'
                ? 'en'
                : state.language === 'en'
                ? 'en'
                : 'de'
              : undefined
          }
          onLanguageChange={(lang) => {
            applyLandingLanguage(lang);
          }}
          onCreateAccount={(lang) => {
            applyLandingLanguage(lang);
            setAuthModalLanguage(lang);
            setAuthModalInitialTab('signup');
            setIsAuthModalOpen(true);
          }}
          onSignIn={(lang) => {
            applyLandingLanguage(lang);
            setAuthModalLanguage(lang);
            setAuthModalInitialTab('login');
            setIsAuthModalOpen(true);
          }}
        />
        <RootedAuthModal
          isOpen={isAuthModalOpen}
          onClose={closeAuthModal}
          language={authModalLanguage || state.language}
          initialTab={authModalInitialTab}
          supabaseSettings={state.supabaseSettings}
          marketingConsent={state.marketingConsent}
          syncStatus={syncStatus}
          onSyncNow={handleTriggerSync}
          onSignOut={handleSignOut}
          onMarketingConsentChange={(marketingConsent) => {
            setState((prev) => ({
              ...prev,
              marketingConsent,
              lastModifiedAt: marketingConsent.at,
            }));
          }}
        />
      </>
    );
  }

  const heroPage: HeroPage | null =
    activeTab === 'today'
      ? 'today'
      : activeTab === 'habits'
        ? 'routines'
        : activeTab === 'book'
          ? 'learn'
          : null;
  const dateLine =
    activeTab === 'settings'
      ? null
      : parseLocalDate(selectedDate)
          .toLocaleDateString(isEn ? 'en-US' : isLv ? 'lv-LV' : 'de-DE', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })
          .replace(',', ' ·');
  const switchView = (next: boolean, tab?: PrimaryTab | 'settings') => {
    if (next && currentPlayingChapter) handleCloseAudioPlayer();
    setActiveTourSection(null);
    if (tab) setActiveTab(tab);
    if (tab === 'today') setSelectedDate(getLocalDateString());
    if (next && !prefersV2()) {
      const url = new URL(location.href);
      url.searchParams.delete('classic');
      history.replaceState(history.state, '', url);
    }
    setShowV2(next);
    window.scrollTo?.(0, 0);
  };
  const v2User = state.supabaseSettings?.connected ? state.supabaseSettings.userId : undefined;
  const gearButton = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className="rc-avatar t-label"
        aria-label={switchLabel[state.language]}
        title={switchLabel[state.language]}
        onClick={() => switchView(true)}
      >
        V2
      </button>
      <button
        type="button"
        className="rc-avatar"
        onClick={() => setActiveTab((prev) => (prev === 'settings' ? 'today' : 'settings'))}
        aria-label={isEn ? 'Profile and settings' : isLv ? 'Profils un iestatījumi' : 'Profil und Einstellungen'}
      >
        {profileAvatar ? (
          <img src={profileAvatar} alt="" />
        ) : (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6.2 6.2l1.5 1.5M16.3 16.3l1.5 1.5M17.8 6.2l-1.5 1.5M7.7 16.3l-1.5 1.5" />
          </svg>
        )}
      </button>
    </div>
  );

  return (
    <>
      {storageWarning}
      {showV2 ? (
        <ViewBoundary language={state.language} onClassic={() => switchView(false)}>
          <React.Suspense fallback={<main aria-busy="true"/>}>
            <CompassV2
              newUser={v2User ? guidedUser === v2User : !appInitialization.hasSavedState && !state.hasCompletedOnboarding}
              key={v2User || 'guest'}
              userId={v2User}
              tree={skills}
              state={state}
              onAccount={() => setIsAuthModalOpen(true)}
              onLanguage={applyLandingLanguage}
              onToggleItem={handleToggleComplete}
              onUpdateTodo={handleUpdateTodo}
              onValues={values => setState(prev => ({
                ...prev, identity: { ...prev.identity, values: [...new Set([...prev.identity.values, ...values])] },
              }))}
              onSaveHabit={handleSaveHabit}
              onEditHabit={(id, patch) => setState(prev => ({
                ...prev, habits: prev.habits.map(item => item.id === id ? { ...item, ...patch } : item),
              }))}
              onToggleHabit={handleToggleHabitForDate}
              onToggleStep={handleToggleHabitStep}
              onToggleMini={handleToggleMini}
              onToggleTodo={handleToggleTodo}
              onAddTodo={handleAddTodo}
              onCheckIn={handleSaveCheckIn}
              onReview={handleSaveReview}
            />
          </React.Suspense>
        </ViewBoundary>
      ) : (
    <div className={`rc-screen app-shell pb-24 min-[600px]:pb-6${isSidebarCollapsed ? ' is-nav-collapsed' : ''}${heroPage ? ' has-page-hero' : ''}`}>
      {heroPage ? (
        <div className="page-hero-slot" data-hero={heroPage}>
          <div className="page-hero-bleed">
            <PageAnchor page={heroPage} bleed />
          </div>
          <div className="page-hero-overlay">
            <header className="rc-header page-hero-bar app-column">
              <div className="page-hero-top">
                <div className="rc-header__brand">
                  <img className="rc-header__logo" src="/assets/logo-lebensbaum.svg" alt="Rooted" width={32} height={32} />
                </div>
                {gearButton}
              </div>
              <div className="page-hero-copy">
                {dateLine && <div className="rc-overline">{dateLine}</div>}
                <h1>{activePageTitle}</h1>
              </div>
            </header>
          </div>
        </div>
      ) : (
        <header className="rc-header app-column">
          <div>
            <div className="rc-header__brand">
              <img className="rc-header__logo" src="/assets/logo-lebensbaum.svg" alt="Rooted" width={32} height={32} />
            </div>
            {dateLine && <div className="rc-overline">{dateLine}</div>}
            <h1>{activePageTitle}</h1>
            {activeTab === 'tree' && <p className="t-meta page-hero-hint">{kompassTapHint(state.language)}</p>}
          </div>
          {gearButton}
        </header>
      )}
      {activeTab === 'settings' && <CompassStylePreview />}

      {/* Tablet Navigation Rail (600px–1239px) + Desktop Collapsible Sidebar (>=1240px) + Main */}
      <div className={heroPage ? 'w-full pb-5' : 'w-full py-5'}>
        <aside
          aria-label={isEn ? 'Navigation Rail' : 'Navigationsleiste'}
          className="app-rail"
        >
          <div className="flex flex-col gap-1.5">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={item.isActive ? 'page' : undefined}
                  className="w-full min-h-[48px] py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[13px] font-medium transition-colors cursor-pointer"
                  style={
                    item.isActive
                      ? { backgroundColor: 'var(--color-surface-selected)', color: 'var(--color-accent-light)' }
                      : { backgroundColor: 'transparent', color: 'var(--color-text-3)' }
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span className="leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Desktop Collapsible Sidebar (>=1240px) */}
        <aside
          aria-label={isEn ? 'Sidebar Navigation' : 'Seitenleiste'}
          className="app-sidebar"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-end pb-1 mb-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                aria-label={isSidebarCollapsed ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
                aria-expanded={!isSidebarCollapsed}
                className="p-1.5 rounded-lg hover:opacity-80 transition-opacity cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                {isSidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </div>

            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={item.isActive ? 'page' : undefined}
                  title={isSidebarCollapsed ? item.label : undefined}
                  className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center ${
                    isSidebarCollapsed ? 'justify-center' : 'gap-2.5'
                  } text-[13px] font-medium transition-colors cursor-pointer`}
                  style={
                    item.isActive
                      ? { backgroundColor: 'var(--color-surface-selected)', color: 'var(--color-accent-light)' }
                      : { backgroundColor: 'transparent', color: 'var(--color-text-3)' }
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isSidebarCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="app-column min-w-0">
        {/* Tab 1: Heute (Ruhige Tagesansicht) */}
        {activeTab === 'today' && (
          <MinimalisticModeView
            state={state}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onToggleHabit={handleToggleHabitForDate}
            onToggleHabitStep={handleToggleHabitStep}
            onAddTodo={handleAddTodo}
            onToggleTodo={handleToggleTodo}
            onUpdateTodo={handleUpdateTodo}
            onToggleCommitmentAction={handleToggleCommitmentAction}
            onToggleCompleteItem={handleToggleComplete}
            onDeleteItem={handleDeleteItem}
            onMoveItemDate={handleMoveItemDate}
            onSaveItem={handleSaveItem}
            onRestoreSampleItems={handleRestoreSampleItems}
            onSaveCheckInKeyStep={handleTransferKeyStep}
            onSaveCheckIn={handleSaveCheckIn}
            onGiveAiConsent={handleGiveAiConsent}
            onLogAiFeedback={handleLogAiFeedback}
            onSaveReview={handleSaveReview}
            onOpenCompass={() => setActiveTab('tree')}
            onOpenRoutines={() => setActiveTab('habits')}
            onOpenTodayTimeline={() => setActiveTab('today')}
            onCopyNotion={handleCopyNotion}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
            onUpdateResetSettings={handleUpdateResetSettings}
            onKickoffReset={handleKickoffReset}
            onOpenSettings={() => setActiveTab('settings')}
            onOpenTour={(sec) => handleOpenTour(sec)}
            onOpenResetVideo={handleOpenResetVideo}
            onOpenTodayLernweltImpulse={handleOpenTodayLernweltImpulse}
            onToggleDismissTodayHint={handleToggleDismissTodayHint}
          />
        )}

        {activeTab === 'habits' && (
          <div className="w-full space-y-6 animate-fade-in pb-12">
            <HabitsView
              habits={state.habits}
              goals={state.goals}
              identity={state.identity}
              skills={skills}
              language={state.language}
              resetSettings={state.resetSettings}
              onSaveHabit={handleSaveHabit}
              onDeleteHabit={handleDeleteHabit}
              onToggleHabitDate={handleToggleHabitForDate}
              onToggleHabitStep={handleToggleHabitStep}
              onImportResetRoutines={handleImportResetRoutines}
              onOpenToday={() => setActiveTab('today')}
            />
          </div>
        )}

        {/* Kompass: Baum mit Ebenen */}
        {activeTab === 'tree' && (
          <TreeIdentityView
            state={state}
            activeDaysCount={state.activeDays.length}
            activeDays={state.activeDays}
            identity={state.identity}
            language={state.language}
            activeCompassLevel={activeCompassLevel}
            onOpenCompassLevel={openCompassLevel}
            onCloseCompassLevel={closeCompassLevel}
            onOpenRoutines={() => setActiveTab('habits')}
            todayFocus={state.checkIns[getLocalDateString()]?.keyStep || state.todayFocusStep || ''}
            onSaveTodayFocus={(step) => {
              const today = getLocalDateString();
              const existing = state.checkIns[today];
              handleSaveCheckIn({
                ...existing,
                date: today,
                presentAndNeeded: existing?.presentAndNeeded || '',
                keyStep: step,
                updatedAt: new Date().toISOString(),
              });
            }}
            goalsVisionNode={
              <GoalsVisionView
                goals={state.goals}
                items={state.items}
                visionItems={state.visionItems}
                habits={state.habits}
                commitments={state.commitments}
                identityValues={state.identity.values}
                language={state.language}
                section={compassGoalsSection(activeCompassLevel)}
                onSaveGoal={handleSaveGoal}
                onDeleteGoal={handleDeleteGoal}
                onCreateStepForGoal={handleCreateStepForGoal}
                onToggleCompleteItem={handleToggleComplete}
                onAddHabit={handleSaveHabit}
                onSaveCommitment={handleSaveCommitment}
                onDeleteCommitment={handleDeleteCommitment}
                onToggleCommitmentAction={handleToggleCommitmentAction}
                onSaveVisionItem={handleSaveVisionItem}
                onDeleteVisionItem={handleDeleteVisionItem}
                onSetDailyAnchor={handleSetDailyAnchor}
                onReorderVisionItems={handleReorderVisionItems}
              />
            }
            onSaveIdentity={handleSaveIdentity}
            onSaveCustomSkill={handleSaveCustomSkill}
            onDeleteCustomSkill={handleDeleteCustomSkill}
            onOpenBook={handleOpenBook}
            onSaveShadowPattern={handleSaveShadowPattern}
            onDeleteShadowPattern={handleDeleteShadowPattern}
            onSaveShadowObservation={handleSaveShadowObservation}
            onDeleteShadowObservation={handleDeleteShadowObservation}
            onTransferPatternStepToToday={handleTransferPatternStepToToday}
          />
        )}

        {/* Tab: Lernwelt (Lernpfad · Wiki & Glossar · Reset-Videos · Buch & Hörbuch) */}
        {activeTab === 'book' && (
          <div className="animate-fade-in">
            {lernweltDisplayMode === 'lernwelt' ? (
              <LernweltView
                lernweltState={state.lernwelt || DEFAULT_LERNWELT_STATE}
                habits={state.habits}
                todayItems={state.items.filter((it) => it.date === selectedDate)}
                resetCurrentDay={
                  state.resetSettings?.enabled ? state.resetSettings.currentDay : undefined
                }
                resetStartDate={
                  state.resetSettings?.enabled ? state.resetSettings.startDate : undefined
                }
                supabaseSettings={state.supabaseSettings}
                language={state.language}
                initialSubView={lernweltSubView}
                initialTopicId={lernweltInitialTopicId}
                initialVideoDay={lernweltInitialVideoDay}
                onOpenLesson={handleOpenLessonModal}
                onOpenBookReader={(chapterId) => {
                  if (chapterId) {
                    setSelectedBookChapterId(chapterId);
                  }
                  setLernweltDisplayMode('bookReader');
                }}
                onCollectTopic={handleCollectTopic}
                onUpdateVideoProgress={handleUpdateVideoProgress}
                onStartSoloReset={(start) =>
                  handleUpdateResetSettings({
                    enabled: true,
                    startDate: start.startDate,
                    currentDay: start.currentDay,
                    mode: 'solo',
                    level: state.resetSettings?.level || 1,
                  })
                }
              />
            ) : (
              <div className="space-y-3">
                <div className="px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setLernweltDisplayMode('lernwelt')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E4736] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>← Zurück zur Lernwelt (Pfad, Wiki & Glossar)</span>
                  </button>
                  <span className="text-[11px] text-stone-500 hidden sm:inline">
                    Buch · Die vergessene Beziehung
                  </span>
                </div>

                <BookReaderView
                  language={state.language}
                  initialChapterId={selectedBookChapterId}
                  readingProgressRecord={state.bookProgress || {}}
                  onSaveProgress={handleSaveBookProgress}
                  onStartAudiobook={handleStartAudiobook}
                  currentPlayingChapterId={currentPlayingChapter?.id}
                  audioCurrentTime={audioCurrentTime}
                  isAudioPlaying={isAudioPlaying}
                  onSeekAudio={handleSeekAudio}
                  onBackToLernwelt={() => setLernweltDisplayMode('lernwelt')}
                  onOpenTour={() => handleOpenTour('book')}
                  onOpenChapterLesson={handleOpenChapterLesson}
                  onOpenChapterLexikon={handleOpenChapterLexikon}
                  onAddHabit={(habitDraft) => {
                    const newHabit: Habit = {
                      id: `h-book-${Date.now()}`,
                      title: habitDraft.title || 'Neue Routine',
                      routineType: habitDraft.routineType || 'personal',
                      category: habitDraft.category || 'grounding',
                      frequency: habitDraft.frequency || 'daily',
                      returnPlan: habitDraft.returnPlan || '',
                      completedDates: [],
                      createdAt: new Date().toISOString(),
                    };
                    setState((prev) => ({
                      ...prev,
                      habits: [newHabit, ...prev.habits],
                    }));
                  }}
                  onNavigateToSkillTree={() => {
                    setActiveTab('tree');
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Tab 7: Einstellungen, Kalender & Backup */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in">
            <SettingsBackupView
              state={state}
              onRestoreState={handleRestoreState}
              onSync={performSync}
              onUpdateLanguage={handleUpdateLanguage}
              onUpdateAiSettings={handleUpdateAiSettings}
              onRevokeAiConsent={handleRevokeAiConsent}
              onUpdateGoogleCalendar={handleUpdateGoogleCalendar}
              onUpdateSupabaseSettings={handleUpdateSupabaseSettings}
              onImportItems={handleImportItems}
              onUpdateTheme={(theme) => setState((prev) => ({ ...prev, theme }))}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
              onOpenTour={() => handleOpenTour('today')}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
              onSignOut={handleSignOut}
              onOpenResetKickoff={() => setIsOnboardingKickoffOpen(true)}
              onUpdateResetSettings={handleUpdateResetSettings}
            />
          </div>
        )}
        </main>
      </div>

      {/* Global Lernwelt 4-Card Lesson Player Modal (Issues #25–#29) */}
      {activeLessonModal && (
        <LernweltLessonPlayerModal
          lesson={activeLessonModal.lesson}
          world={activeLessonModal.world}
          progress={state.lernwelt?.lessonProgress?.[activeLessonModal.lesson.id]}
          collectedTopicIds={state.lernwelt?.collectedTopicIds || []}
          existingHabits={state.habits}
          existingTodayItems={state.items.filter((it) => it.date === selectedDate)}
          language={state.language}
          onClose={() => setActiveLessonModal(null)}
          onSaveAudioPosition={handleSaveLessonAudioPosition}
          onCompleteLesson={handleCompleteLesson}
          onAdoptChallengeToToday={handleAdoptChallengeToToday}
          onAdoptChallengeAsRoutine={handleAdoptChallengeAsRoutine}
          onLogExperimentDay={handleLogExperimentDay}
          onOpenTopic={(topicId) => {
            setActiveLessonModal(null);
            setLernweltInitialTopicId(topicId);
            setLernweltSubView('lexikon');
            setLernweltDisplayMode('lernwelt');
            setActiveTab('book');
          }}
          onOpenBookChapter={(chapterId) => {
            setActiveLessonModal(null);
            setSelectedBookChapterId(chapterId);
            setLernweltDisplayMode('bookReader');
            setActiveTab('book');
          }}
        />
      )}



      {/* Modal for Create/Edit Tasks & Events */}
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => {
          setIsItemModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        initialItem={editingItem}
        defaultDate={selectedDate}
        goals={state.goals}
        language={state.language}
      />

      {/* Global AI Companion Drawer */}
      {isFeatureEnabled('enableAiChat') && (
        <AiChatDrawer
          isOpen={isAiChatOpen}
          onClose={() => setIsAiChatOpen(false)}
          state={state}
          onUpdateChatMessages={handleUpdateChatMessages}
          onOpenSettings={() => {
            setIsAiChatOpen(false);
            setActiveTab('settings');
          }}
        />
      )}

      {/* Mindful Focus Companion (Pomodoro & Grounding Impulses) */}
      <FocusTimerModal
        isOpen={isFocusModalOpen}
        onClose={() => setIsFocusModalOpen(false)}
        defaultFocusTitle={state.checkIns[selectedDate]?.keyStep || (isEn ? "Today's Key Focus" : isLv ? 'Šodienas galvenais fokuss' : 'Heutiger Kernschritt')}
        language={state.language}
      />

      {/* Notion Copied Toast Banner */}
      {copiedToast && (
        <div className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 bg-[#2E4736] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-fade-in border border-[#A8C4B0]">
          <span></span>
          <span>
            {isEn
              ? 'Daily alignment copied to clipboard for Notion!'
              : isLv
              ? 'Dienas plāns nokopēts starpliktuvē priekš Notion!'
              : 'Tagesausrichtung für Notion in die Zwischenablage kopiert!'}
          </span>
        </div>
      )}

      {/* Floating Action Button (FAB) for AI Coach */}
      {isFeatureEnabled('enableAiChat') && (
        <button
          type="button"
          onClick={() => setIsAiChatOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-4 z-30 p-3 sm:px-4 sm:py-2.5 rounded-full bg-[#2E4736] hover:bg-[#203626] text-white shadow-lg shadow-[#2E4736]/25 border border-[#40614b] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title={isEn ? 'Open AI Self-Leadership Companion' : isLv ? 'Atvērt AI pavadoni' : 'KI Self-Leadership Begleiter öffnen'}
          aria-label={isEn ? 'Open AI Coach' : isLv ? 'Atvērt AI kouču' : 'KI Coach öffnen'}
        >
          <Bot className="w-5 h-5 text-emerald-200" />
          <span className="hidden sm:inline text-xs font-semibold tracking-wide">
            {isEn ? 'AI Coach' : isLv ? 'AI Koučs' : 'KI Coach'}
          </span>
        </button>
      )}

      {/* Global Sticky / Floating Audiobook Player */}
      {currentPlayingChapter && (
        <AudiobookPlayer
          chapter={currentPlayingChapter}
          isPlaying={isAudioPlaying}
          currentTime={audioCurrentTime}
          duration={audioDuration}
          playbackRate={audioPlaybackRate}
          isExpanded={isAudioPlayerExpanded}
          onPlayPause={handlePlayPauseAudio}
          onSeek={handleSeekAudio}
          onSkip={handleSkipAudio}
          onChangePlaybackRate={handleChangePlaybackRate}
          onToggleExpand={() => setIsAudioPlayerExpanded(!isAudioPlayerExpanded)}
          onClose={handleCloseAudioPlayer}
          onSelectSection={(startTime) => handleSeekAudio(startTime)}
          onOpenReader={() => {
            setSelectedBookChapterId(currentPlayingChapter.id);
            setActiveTab('book');
          }}
          onNextChapter={handleNextAudioChapter}
          onPrevChapter={handlePrevAudioChapter}
          hasNextChapter={!!getNextChapter(currentPlayingChapter.id)}
          hasPrevChapter={!!getPrevChapter(currentPlayingChapter.id)}
          audioSourceLabel={audioSourceLabel}
        />
      )}

      {/* Mobile 4-Tab Bottom Navigation Bar */}
      <RootedBottomBar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        language={state.language}
      />

    </div>
      )}

      {/* Onboarding Wizard mit Sprachauswahl & Account Setup */}
      <RootedOnboardingModal
        journey={showV2}
        isOpen={isOnboardingOpen}
        initialLanguage={state.language}
        initialMode={state.appMode || 'minimal'}
        onComplete={handleCompleteOnboarding}
        onClose={handleSkipOrCloseOnboarding}
      />
      <ResetKickoffModal
        isOpen={isOnboardingKickoffOpen}
        onClose={() => setIsOnboardingKickoffOpen(false)}
        language={state.language}
        currentLevel={state.resetSettings?.level || 1}
        initialSelectedChallengeIds={state.resetSettings?.selectedChallengeIds}
        initialCustomChallenges={state.resetSettings?.customChallenges}
        onConfirmKickoff={handleKickoffReset}
      />

      {/* Supabase Account & Login Modal */}
      <RootedAuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        language={authModalLanguage || state.language}
        initialTab={authModalInitialTab}
        supabaseSettings={state.supabaseSettings}
        marketingConsent={state.marketingConsent}
        syncStatus={syncStatus}
        onSyncNow={handleTriggerSync}
        onSignOut={handleSignOut}
        onMarketingConsentChange={(marketingConsent) => {
          setState((prev) => ({
            ...prev,
            marketingConsent,
            lastModifiedAt: marketingConsent.at,
          }));
        }}
      />

      {/* Sektions-Willkommens- & Ausrichtungs-Tour */}
      <SectionTourModal
        isOpen={!!activeTourSection}
        section={activeTourSection || 'today'}
        language={state.language}
        onClose={handleCloseTour}
        state={state}
        onSaveStepAction={handleSaveTourAction}
        onOpenLernweltArea={handleOpenTourLernweltArea}
        onOpenPrivacy={() => setActiveTab('settings')}
      />
    </>
  );
};

export default App;
