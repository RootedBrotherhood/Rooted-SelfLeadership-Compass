import React, { useState, useEffect, useRef } from 'react';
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
  ShadowPattern,
  ShadowObservation,
} from './types';
import { BookChapter, ReadingProgress } from './types/book';
import { BOOK_CHAPTERS, getNextChapter, getPrevChapter } from './data/bookChapters';
import { BookReaderView } from './components/BookReaderView';
import { AudiobookPlayer } from './components/AudiobookPlayer';
import { WebSpeechNarrator } from './services/elevenlabs';
import { isFeatureEnabled } from './config/features';
import {
  loadRootedState,
  saveRootedState,
  SAMPLE_GOALS,
  DEFAULT_RESET_SETTINGS,
} from './utils/storage';
import {
  uploadStateToSupabase,
  signOutSupabase,
  getSupabaseUser,
  downloadStateFromSupabase,
  onSupabaseAuthStateChange,
} from './utils/supabaseClient';
import { getLocalDateString } from './utils/date';
import { getT } from './utils/i18n';
import { calculateSkillTree } from './utils/skillTree';
import { TreeMetaphor } from './components/TreeMetaphor';
import { TreeIdentityView } from './components/TreeIdentityView';
import { TimelineView } from './components/TimelineView';
import { DailyCheckInCard } from './components/DailyCheckInCard';
import { DailyReviewCard } from './components/DailyReviewCard';
import { HabitsView } from './components/HabitsView';
import { HabitChecklistCard } from './components/HabitChecklistCard';
import { GoalsVisionView } from './components/GoalsVisionView';
import { MinimalisticModeView } from './components/MinimalisticModeView';
import { SettingsBackupView } from './components/SettingsBackupView';
import { ResetDayCard } from './components/ResetDayCard';
import { ItemModal } from './components/ItemModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { AiChatDrawer } from './components/AiChatDrawer';
import { generateNotionDailyExport, copyToClipboard } from './utils/notionExport';
import { RootedMobileNav } from './components/RootedMobileNav';
import { RootedBottomBar } from './components/RootedBottomBar';
import { RootedOnboardingModal } from './components/RootedOnboardingModal';
import { RootedAuthModal } from './components/RootedAuthModal';
import { SectionTourModal, TourSectionKey } from './components/SectionTourModal';
import {
  mergeResetHabitsAndCommitments,
  getResetHabitsForLevel,
  getResetCommitments,
} from './utils/resetKickoff';
import {
  CalendarDays,
  Target,
  Compass,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Timer,
  Copy,
  Minimize2,
  Maximize2,
  Cloud,
  Calendar,
  Bot,
  Menu,
  UserCheck,
  User,
  BookOpen,
} from 'lucide-react';

export const App: React.FC = () => {
  const [state, setState] = useState<RootedState>(() => loadRootedState());
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateString());
  const [activeTab, setActiveTab] = useState<
    'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'book' | 'settings'
  >('today');
  const [selectedBookChapterId, setSelectedBookChapterId] = useState<string>(BOOK_CHAPTERS[0].id);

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
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(
    state.hasCompletedOnboarding === false
  );
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeTourSection, setActiveTourSection] = useState<TourSectionKey | null>(null);

  const t = getT(state.language);
  const isEn = (state.language || 'en') === 'en';
  const isLv = state.language === 'lv';

  // Modal State für Timeline Items
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TimelineItem | null>(null);

  // Einklappbare Sektionen im Tagesbereich
  const [isCheckInOpen, setIsCheckInOpen] = useState(true);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  // Skill-Tree und Wachstumsberechnung
  const skills = React.useMemo(() => calculateSkillTree(state), [state]);

  // Immer in LocalStorage persistieren bei State-Änderungen
  useEffect(() => {
    saveRootedState(state);
  }, [state]);

  // Auto-Sync zu Supabase Cloud mit Debounce (2.5 Sekunden nach Änderungen)
  useEffect(() => {
    if (!state.supabaseSettings?.connected || state.supabaseSettings?.autoSync === false) {
      return;
    }

    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      const res = await uploadStateToSupabase(state);
      if (res.success) {
        setSyncStatus('synced');
      } else {
        setSyncStatus('error');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [state]);

  // Tagesbesuch registrieren (für Baum-Wachstum)
  useEffect(() => {
    const today = getLocalDateString();
    if (!state.activeDays.includes(today)) {
      setState((prev) => ({
        ...prev,
        activeDays: [...prev.activeDays, today],
      }));
    }
  }, [state.activeDays]);

  // Supabase Nutzer-Session beim Start abfragen & auf OAuth-Redirect (z. B. Google SSO) reagieren
  useEffect(() => {
    // 1. Initialer Check
    getSupabaseUser(state.supabaseSettings).then((user) => {
      if (user && user.email) {
        setState((prev) => {
          if (prev.supabaseSettings?.userEmail === user.email) return prev;
          return {
            ...prev,
            supabaseSettings: {
              ...prev.supabaseSettings,
              connected: true,
              userEmail: user.email,
              userId: user.id,
              syncKey: `user_${user.id}`,
            },
          };
        });
      }
    });

    // 2. Listener für OAuth Redirects (z. B. Google SSO Rückkehr)
    const subscription = onSupabaseAuthStateChange(async (event, session) => {
      if (session?.user && session.user.email) {
        const user = session.user;
        const userSyncKey = `user_${user.id}`;

        if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
          try {
            const dlRes = await downloadStateFromSupabase(userSyncKey, state.supabaseSettings);
            if (dlRes.success && dlRes.state) {
              setState({
                ...dlRes.state,
                hasCompletedOnboarding: true,
                supabaseSettings: {
                  ...dlRes.state.supabaseSettings,
                  connected: true,
                  autoSync: true,
                  userEmail: user.email,
                  userId: user.id,
                  syncKey: userSyncKey,
                },
              });
              setSyncStatus('synced');
            } else {
              setState((prev) => {
                const updated: RootedState = {
                  ...prev,
                  hasCompletedOnboarding: true,
                  supabaseSettings: {
                    ...prev.supabaseSettings,
                    connected: true,
                    autoSync: true,
                    userEmail: user.email,
                    userId: user.id,
                    syncKey: userSyncKey,
                  },
                };
                uploadStateToSupabase(updated).then((res) => {
                  if (res.success) setSyncStatus('synced');
                });
                return updated;
              });
            }
          } catch {
            // Ignorieren
          }

          if (window.location.hash && window.location.hash.includes('access_token')) {
            window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
          }
        }
      }
    }, state.supabaseSettings);

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const handleAuthSuccess = async (
    user: { email: string; id: string },
    downloadedState?: RootedState | null
  ) => {
    setIsAuthModalOpen(false);
    if (downloadedState) {
      setState({
        ...downloadedState,
        hasCompletedOnboarding: true,
        supabaseSettings: {
          ...downloadedState.supabaseSettings,
          connected: true,
          autoSync: true,
          userEmail: user.email,
          userId: user.id,
          syncKey: `user_${user.id}`,
        },
      });
      setSyncStatus('synced');
    } else {
      setState((prev) => {
        const updated: RootedState = {
          ...prev,
          hasCompletedOnboarding: true,
          supabaseSettings: {
            ...prev.supabaseSettings,
            connected: true,
            autoSync: true,
            userEmail: user.email,
            userId: user.id,
            syncKey: `user_${user.id}`,
          },
        };
        uploadStateToSupabase(updated).then((res) => {
          if (res.success) setSyncStatus('synced');
        });
        return updated;
      });
    }
  };

  const handleTriggerSync = async () => {
    if (!state.supabaseSettings?.connected) return;
    setSyncStatus('syncing');
    const res = await uploadStateToSupabase(state);
    if (res.success) {
      setSyncStatus('synced');
    } else {
      setSyncStatus('error');
    }
  };

  const handleSignOut = async () => {
    await signOutSupabase(state.supabaseSettings);
    setState((prev) => ({
      ...prev,
      supabaseSettings: prev.supabaseSettings
        ? {
            ...prev.supabaseSettings,
            connected: false,
            autoSync: false,
            userEmail: undefined,
            userId: undefined,
          }
        : undefined,
    }));
    setSyncStatus('idle');
  };

  const handleUpdateLanguage = (newLang: Language) => {
    setState((prev) => ({ ...prev, language: newLang }));
  };

  const handleCompleteOnboarding = (
    selectedLanguage: Language,
    selectedMode: AppMode,
    initialTodayStep?: string,
    startReset?: boolean
  ) => {
    const todayStr = getLocalDateString();
    const cleanStep = initialTodayStep?.trim();

    setState((prev) => {
      let updatedItems = prev.items;
      let updatedCheckIns = prev.checkIns;

      if (cleanStep) {
        // 1. In Timeline-Items eintragen oder bestehenden Key-Focus aktualisieren
        const existingKeyFocusIdx = prev.items.findIndex(
          (it) => it.date === todayStr && it.isKeyFocus
        );
        if (existingKeyFocusIdx >= 0) {
          updatedItems = prev.items.map((it, idx) =>
            idx === existingKeyFocusIdx ? { ...it, title: cleanStep } : it
          );
        } else {
          const newFocusItem: TimelineItem = {
            id: `keystep-${todayStr}-${Date.now()}`,
            title: cleanStep,
            type: 'task',
            date: todayStr,
            isKeyFocus: true,
            isCompleted: false,
            createdAt: new Date().toISOString(),
          };
          updatedItems = [newFocusItem, ...prev.items];
        }

        // 2. Im heutigen Morgen-Check-in eintragen
        const existingCheckIn = prev.checkIns[todayStr] || {
          date: todayStr,
          energyLevel: 3,
          readiness: 3,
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

      let updatedHabits = prev.habits || [];
      let updatedCommitments = prev.commitments || [];

      if (startReset) {
        const defaultResetHabits = getResetHabitsForLevel(1, selectedLanguage);
        const defaultResetCommitments = getResetCommitments(selectedLanguage);
        const merged = mergeResetHabitsAndCommitments(
          updatedHabits,
          updatedCommitments,
          defaultResetHabits,
          defaultResetCommitments
        );
        updatedHabits = merged.habits;
        updatedCommitments = merged.commitments;
      }

      return {
        ...prev,
        hasCompletedOnboarding: true,
        language: selectedLanguage,
        appMode: selectedMode,
        todayFocusStep: cleanStep || prev.todayFocusStep,
        items: updatedItems,
        checkIns: updatedCheckIns,
        habits: updatedHabits,
        commitments: updatedCommitments,
        resetSettings: {
          ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
          enabled: Boolean(startReset),
          startDate: Boolean(startReset)
            ? prev.resetSettings?.startDate || todayStr
            : prev.resetSettings?.startDate,
        },
      };
    });
    setIsOnboardingOpen(false);
  };

  const handleKickoffReset = (
    level: 1 | 2,
    habitsToApply: Habit[],
    commitmentsToApply: Commitment[]
  ) => {
    const todayStr = getLocalDateString();
    setState((prev) => {
      const { habits, commitments } = mergeResetHabitsAndCommitments(
        prev.habits || [],
        prev.commitments || [],
        habitsToApply,
        commitmentsToApply
      );
      return {
        ...prev,
        habits,
        commitments,
        resetSettings: {
          ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
          enabled: true,
          level,
          startDate: prev.resetSettings?.startDate || todayStr,
          currentDay: prev.resetSettings?.currentDay ?? 1,
          lastActiveDate: todayStr,
        },
      };
    });
  };

  const handleUpdateResetSettings = (updated: Partial<ResetSettings>) => {
    setState((prev) => ({
      ...prev,
      resetSettings: {
        ...(prev.resetSettings || DEFAULT_RESET_SETTINGS),
        ...updated,
      },
    }));
  };

  const handleUpdateSupabaseSettings = (supabaseSettings: SupabaseSettings) => {
    setState((prev) => ({ ...prev, supabaseSettings }));
  };

  const handleUpdateAiSettings = (aiSettings: AiSettings) => {
    setState((prev) => ({ ...prev, aiSettings }));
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

  const handleSelectTabFromBottomBar = (
    tab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'book' | 'settings'
  ) => {
    if (tab === 'today') {
      setActiveTab('today');
    } else {
      if (state.appMode === 'minimal') {
        handleToggleAppMode('dashboard');
      }
      setActiveTab(tab);
    }
  };

  // --- Section Welcome Tour Handlers & Auto-Trigger ---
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

  const handleSaveTourAction = (actionData: {
    section: TourSectionKey;
    focusStep?: string;
    resetIntention?: string;
    resetLevel?: 1 | 2;
    habitTitle?: string;
    goalTitle?: string;
    coreValue?: string;
    bookMode?: 'essence' | 'full';
  }) => {
    setState((prev) => {
      const next = { ...prev };
      next.seenGuides = {
        ...(prev.seenGuides || {}),
        [actionData.section]: true,
      };

      if (actionData.section === 'today' && actionData.focusStep) {
        next.todayFocusStep = actionData.focusStep;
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
          smallVersion: '',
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

  // Auto-Trigger per section on first visit (after main onboarding is complete)
  useEffect(() => {
    if (state.hasCompletedOnboarding === false || isOnboardingOpen) return;
    const currentSection: TourSectionKey =
      activeTab === 'vision' ? 'goals' : (activeTab as TourSectionKey);

    if (['today', 'habits', 'goals', 'tree', 'book'].includes(currentSection)) {
      if (!state.seenGuides?.[currentSection]) {
        const timer = setTimeout(() => {
          setActiveTourSection(currentSection);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [activeTab, state.hasCompletedOnboarding, isOnboardingOpen, state.seenGuides]);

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
    if (state.appMode === 'minimal') {
      handleToggleAppMode('dashboard');
    }
    setActiveTab('book');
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
            smallVersion: commitment.smallVersion || (isEn ? 'A 2-minute version for tough days' : 'Eine 2-Minuten-Version für schwere Tage'),
            returnPlan: commitment.returnPlan || (isEn ? 'After a break, restart the next day with the mini-version without blame.' : 'Nach einer Unterbrechung am nächsten Tag ohne Vorwurf mit der Mini-Version wieder starten.'),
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
  const handleSaveCheckIn = (checkIn: DailyCheckIn) => {
    setState((prev) => ({
      ...prev,
      checkIns: {
        ...prev.checkIns,
        [checkIn.date]: checkIn,
      },
    }));
  };

  const handleTransferKeyStep = (stepTitle: string) => {
    const cleanTitle = stepTitle.trim();
    if (!cleanTitle) return;

    setState((prev) => {
      const todayStr = getLocalDateString();
      const existingIndex = prev.items.findIndex(
        (it) => it.date === selectedDate && it.isKeyFocus
      );

      let updatedItems: TimelineItem[];
      if (existingIndex >= 0) {
        updatedItems = prev.items.map((it, idx) =>
          idx === existingIndex ? { ...it, title: cleanTitle } : it
        );
      } else {
        const newItem: TimelineItem = {
          id: `keystep-${selectedDate}-${Date.now()}`,
          title: cleanTitle,
          type: 'task',
          date: selectedDate,
          isKeyFocus: true,
          isCompleted: false,
          createdAt: new Date().toISOString(),
        };
        updatedItems = [newItem, ...prev.items];
      }

      const existingCheckIn = prev.checkIns[selectedDate] || {
        date: selectedDate,
        energyLevel: 3,
        readiness: 3,
        updatedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        items: updatedItems,
        checkIns: {
          ...prev.checkIns,
          [selectedDate]: {
            ...existingCheckIn,
            keyStep: cleanTitle,
            updatedAt: new Date().toISOString(),
          },
        },
        todayFocusStep: selectedDate === todayStr ? cleanTitle : prev.todayFocusStep,
      };
    });
  };

  const handleSaveReview = (review: DailyReview) => {
    setState((prev) => ({
      ...prev,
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
      const completeHabit: Habit = habit.id
        ? { ...prev.habits.find((h) => h.id === habit.id)!, ...habit } as Habit
        : {
            id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: habit.title || '',
            description: habit.description,
            routineType: habit.routineType,
            frequency: habit.frequency || 'daily',
            category: habit.category,
            goalId: habit.goalId,
            completedDates: habit.completedDates || [],
            abstinenceStartDate: habit.abstinenceStartDate,
            cleanDaysTarget: habit.cleanDaysTarget,
            reasonWhy: habit.reasonWhy,
            createdAt: new Date().toISOString(),
          };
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
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(date);
        const updatedDates = exists
          ? h.completedDates.filter((d) => d !== date)
          : [...h.completedDates, date];
        return { ...h, completedDates: updatedDates };
      }),
    }));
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

  // 1. Wenn MINIMALISTIC MODE aktiv ist: Direkt die fokussierte Einzelseite anzeigen
  if (state.appMode === 'minimal') {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1C261F] selection:bg-[#DDD6C8]">
        {/* Minimalistischer Top-Header */}
        <header className="border-b border-[#DDD6C8]/70 bg-[#FAF7F2]/90 backdrop-blur-md px-4 py-3 sticky top-0 z-20">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-lg tracking-tight text-[#1C261F]">
                Rooted
              </span>
            </div>

            <div className="flex items-center gap-2">
              {state.supabaseSettings?.connected && (
                <button
                  type="button"
                  onClick={() => {
                    handleToggleAppMode('dashboard');
                    setActiveTab('settings');
                  }}
                  className="p-1.5 text-xs rounded-xl hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  title={`Supabase Cloud: ${syncStatus === 'syncing' ? 'Synchronisiert...' : syncStatus === 'error' ? 'Sync-Fehler' : 'Verbunden & Gesichert'}`}
                >
                  <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-pulse text-amber-600' : 'text-[#2E4736]'}`} />
                  <span className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'error' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                </button>
              )}

              {/* Account / Login Button */}
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className={`p-1.5 text-xs rounded-xl hover:bg-[#EDE8DE] inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  state.supabaseSettings?.userEmail ? 'text-[#2E4736] bg-[#EAF0EB]' : 'text-stone-500'
                }`}
                title={state.supabaseSettings?.userEmail ? `Eingeloggt als ${state.supabaseSettings.userEmail}` : 'Account / Anmelden'}
              >
                {state.supabaseSettings?.userEmail ? (
                  <UserCheck className="w-4 h-4 text-[#2E4736]" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>

              {/* Umschalten zum Full Dashboard */}
              <button
                type="button"
                onClick={() => handleToggleAppMode('dashboard')}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                title={isEn ? 'To full dashboard with Vision Board, Timeline & Insights' : isLv ? 'Uz pilnu paneli' : 'Zum vollen Dashboard mit Vision Board, Timeline & Statistiken'}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Dashboard</span>
              </button>

              {/* Open menu drawer */}
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(true)}
                className="p-1.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#2E4736] transition-colors cursor-pointer"
                title={isEn ? 'Open menu' : isLv ? 'Atvērt izvēlni' : 'Menü öffnen'}
                aria-label={isEn ? 'Open menu' : isLv ? 'Atvērt izvēlni' : 'Menü öffnen'}
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Minimalistic Mode Inhalt */}
        <MinimalisticModeView
          state={state}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onToggleHabit={handleToggleHabitForDate}
          onToggleCommitmentAction={handleToggleCommitmentAction}
          onToggleCompleteItem={handleToggleComplete}
          onDeleteItem={handleDeleteItem}
          onMoveItemDate={handleMoveItemDate}
          onSaveItem={handleSaveItem}
          onRestoreSampleItems={handleRestoreSampleItems}
          onSaveCheckInKeyStep={handleTransferKeyStep}
          onSaveReview={handleSaveReview}
          onSwitchToDashboard={() => handleToggleAppMode('dashboard')}
          onOpenTodayTimeline={() => {
            handleToggleAppMode('dashboard');
            setActiveTab('today');
          }}
          onCopyNotion={handleCopyNotion}
          onOpenOnboarding={() => setIsOnboardingOpen(true)}
          onUpdateResetSettings={handleUpdateResetSettings}
          onKickoffReset={handleKickoffReset}
          onOpenSettings={() => {
            handleToggleAppMode('dashboard');
            setActiveTab('settings');
          }}
          onOpenTour={(sec) => handleOpenTour(sec)}
        />

        {/* Globaler KI-Begleiter Drawer */}
        {isFeatureEnabled('enableAiChat') && (
          <>
            <AiChatDrawer
              isOpen={isAiChatOpen}
              onClose={() => setIsAiChatOpen(false)}
              state={state}
              onUpdateChatMessages={handleUpdateChatMessages}
              onOpenSettings={() => {
                setIsAiChatOpen(false);
                handleToggleAppMode('dashboard');
                setActiveTab('settings');
              }}
            />

            {/* Floating Action Button (FAB) for AI Coach */}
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
          </>
        )}

        {/* Focus Timer */}
        <FocusTimerModal
          isOpen={isFocusModalOpen}
          onClose={() => setIsFocusModalOpen(false)}
          defaultFocusTitle={state.checkIns[selectedDate]?.keyStep || (isEn ? 'Daily Focus' : isLv ? 'Dienas fokuss' : 'Tagesfokus')}
          language={state.language}
        />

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
              handleToggleAppMode('dashboard');
              setActiveTab('book');
            }}
            onNextChapter={handleNextAudioChapter}
            onPrevChapter={handlePrevAudioChapter}
            hasNextChapter={!!getNextChapter(currentPlayingChapter.id)}
            hasPrevChapter={!!getPrevChapter(currentPlayingChapter.id)}
            audioSourceLabel={audioSourceLabel}
          />
        )}

        {/* Mobile Bottom Navigation Bar */}
        <RootedBottomBar
          activeTab={activeTab}
          appMode={state.appMode || 'minimal'}
          onSelectTab={handleSelectTabFromBottomBar}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          language={state.language}
        />

        {/* Mobile Navigation Drawer */}
        <RootedMobileNav
          isOpen={isMobileNavOpen}
          onClose={() => setIsMobileNavOpen(false)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          appMode={state.appMode}
          onToggleAppMode={handleToggleAppMode}
          language={state.language}
          onUpdateLanguage={handleUpdateLanguage}
          activeDaysCount={state.activeDays.length}
          onOpenFocusTimer={() => setIsFocusModalOpen(true)}
          onCopyNotion={handleCopyNotion}
          syncStatus={syncStatus}
          syncKey={state.supabaseSettings?.syncKey}
          userEmail={state.supabaseSettings?.userEmail}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />

        {/* Onboarding Wizard mit Sprachauswahl & Account Setup */}
        <RootedOnboardingModal
          isOpen={isOnboardingOpen}
          initialLanguage={state.language}
          initialMode={state.appMode || 'minimal'}
          supabaseSettings={state.supabaseSettings}
          onAuthSuccess={handleAuthSuccess}
          onComplete={handleCompleteOnboarding}
          onClose={() => setIsOnboardingOpen(false)}
        />

        {/* Supabase Account & Login Modal */}
        <RootedAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          language={state.language}
          supabaseSettings={state.supabaseSettings}
          syncStatus={syncStatus}
          onSyncNow={handleTriggerSync}
          onSignOut={handleSignOut}
          onSuccess={handleAuthSuccess}
          onContinueAsGuest={() => setIsAuthModalOpen(false)}
        />

        {/* Sektions-Willkommens- & Ausrichtungs-Tour */}
        <SectionTourModal
          isOpen={!!activeTourSection}
          section={activeTourSection || 'today'}
          language={state.language}
          state={state}
          onClose={handleCloseTour}
          onSaveStepAction={handleSaveTourAction}
        />
      </div>
    );
  }

  // 2. FULL DASHBOARD ANSICHT
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C261F] selection:bg-[#DDD6C8] flex flex-col pb-16 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#DDD6C8]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-serif font-bold text-xl tracking-tight text-[#1C261F]">
              Rooted
            </span>
            <span className="hidden sm:inline-block text-[11px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-[#EDE8DE] text-[#556358]">
              Game of Life
            </span>
          </div>

          <div className="flex items-center gap-2">
            {state.supabaseSettings?.connected && (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="p-1.5 text-xs rounded-xl hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1 transition-colors cursor-pointer"
                title={`Supabase Cloud: ${syncStatus === 'syncing' ? 'Synchronisiert...' : syncStatus === 'error' ? 'Sync-Fehler' : 'Verbunden & Gesichert'}`}
              >
                <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-pulse text-amber-600' : 'text-[#2E4736]'}`} />
                <span className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'error' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              </button>
            )}

            {/* Account / Login Button */}
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className={`p-1.5 text-xs rounded-xl hover:bg-[#EDE8DE] inline-flex items-center gap-1 transition-colors cursor-pointer ${
                state.supabaseSettings?.userEmail ? 'text-[#2E4736] bg-[#EAF0EB]' : 'text-stone-500'
              }`}
              title={state.supabaseSettings?.userEmail ? `Eingeloggt als ${state.supabaseSettings.userEmail}` : 'Account / Anmelden'}
            >
              {state.supabaseSettings?.userEmail ? (
                <UserCheck className="w-4 h-4 text-[#2E4736]" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </button>

            {/* Minimalistic Mode Umschalter */}
            <button
              type="button"
              onClick={() => handleToggleAppMode('minimal')}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#EAF0EB] hover:bg-[#D5E3D8] text-[#203626] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Zum Minimalistic Mode wechseln (fokussierte Tagesansicht)"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Minimaler Modus</span>
            </button>

            {/* Focus Timer Button (Desktop) */}
            <button
              type="button"
              onClick={() => setIsFocusModalOpen(true)}
              className="hidden md:inline-flex px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#EDE8DE] hover:bg-[#DDD6C8] text-[#2E4736] items-center gap-1.5 transition-colors cursor-pointer"
              title="Mindful Focus Companion"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{isEn ? 'Focus' : isLv ? 'Fokuss' : 'Fokus'}</span>
            </button>

            {/* Quick Action: Copy for Notion (Desktop) */}
            {isFeatureEnabled('enableNotionExport') && (
              <button
                type="button"
                onClick={handleCopyNotion}
                className="hidden md:inline-flex px-2.5 py-1.5 text-xs font-medium rounded-xl bg-[#EDE8DE]/70 hover:bg-[#DDD6C8] text-[#556358] hover:text-[#1C261F] items-center gap-1 transition-colors cursor-pointer"
                title={isEn ? "Format & copy today's day for Notion" : isLv ? 'Formatēt un kopēt šodienu priekš Notion' : 'Heutigen Tag für Notion formatieren & kopieren'}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Notion</span>
              </button>
            )}

            {/* Tree Badge */}
            <button
              onClick={() => setActiveTab('tree')}
              className="hover:opacity-85 transition-opacity cursor-pointer ml-1"
              title={isEn ? 'Click here to view your tree & identity' : isLv ? 'Klikšķiniet, lai apskatītu koku un identitāti' : 'Klicke hier, um deinen Baum & Identität zu betrachten'}
            >
              <TreeMetaphor
                activeDaysCount={state.activeDays.length}
                language={state.language}
                compact
              />
            </button>

            {/* Hamburger Menu (Mobile) */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              className="md:hidden p-1.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#2E4736] transition-colors cursor-pointer ml-1"
              title={isEn ? 'Open menu' : isLv ? 'Atvērt izvēlni' : 'Menü öffnen'}
              aria-label={isEn ? 'Open menu' : isLv ? 'Atvērt izvēlni' : 'Menü öffnen'}
            >
              <Menu className="w-4 h-4" />
            </button>

          </div>
        </div>
      </header>

      {/* Desktop-Seitenleiste + Hauptbereich */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-6">
        <aside className="hidden lg:block">
          <div className="sticky top-20 rooted-card p-2 space-y-1">
            {[
              { id: 'today' as const, label: t.tabToday, icon: CalendarDays },
              { id: 'habits' as const, label: t.tabHabits, icon: CheckCircle2 },
              { id: 'goals' as const, label: t.tabGoals, icon: Target },
              { id: 'tree' as const, label: t.tabTree, icon: Compass },
              { id: 'book' as const, label: isEn ? 'Book & Audio' : isLv ? 'Grāmata un audio' : 'Buch & Audio', icon: BookOpen },
              { id: 'settings' as const, label: t.tabSettings, icon: Calendar },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2E4736] text-white shadow-sm'
                      : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0">
        {/* Tab 1: Tag & Ablauf (Timeline + Check-in + Review) */}
        {activeTab === 'today' && (
          <div className="space-y-6 animate-fade-in">
            {/* Today Header with Tour Button */}
            <div className="flex items-center justify-between pb-1">
              <div>
                <h1 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.tabToday}
                </h1>
                <p className="text-xs text-[#556358]">
                  {selectedDate === new Date().toISOString().split('T')[0]
                    ? (isEn ? 'Today’s flow & mindful action' : isLv ? 'Šodienas ritms un apzinātā rīcība' : 'Heutiger Rhythmus & machbare Schritte')
                    : selectedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenTour('today')}
                className="px-2.5 py-1.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-xs font-semibold text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title={isEn ? 'Open Today Tour & Alignment' : isLv ? 'Atvērt šodienas tūri' : 'Heute-Tour & Ausrichtung öffnen'}
              >
                <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>{isEn ? 'Today Tour' : isLv ? 'Tūre' : 'Heute-Tour'}</span>
              </button>
            </div>

            {/* 10-Tage-Reset & Brotherhood Begleiter in Dashboard */}
            {state.resetSettings?.enabled && (
              <ResetDayCard
                resetSettings={state.resetSettings}
                language={state.language}
                onUpdateResetSettings={handleUpdateResetSettings}
                onSetKeyStep={handleTransferKeyStep}
                onOpenSettings={() => setActiveTab('settings')}
                onSwitchToFreeMode={() =>
                  handleUpdateResetSettings({ enabled: false })
                }
                onOpenTour={() => handleOpenTour('reset')}
              />
            )}

            {/* Morgen-Check-in (einklappbar) */}
            <div className="rooted-card overflow-hidden">
              <button
                type="button"
                onClick={() => setIsCheckInOpen((prev) => !prev)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#A8C4B0]" />
                  <span className="text-sm font-bold text-[#1C261F] font-serif">
                    {t.checkInTitle}
                  </span>
                  {state.checkIns[selectedDate] && (
                    <span className="text-[11px] font-medium text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                      Erledigt
                    </span>
                  )}
                </div>
                {isCheckInOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#7C8B80]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#7C8B80]" />
                )}
              </button>

              {isCheckInOpen && (
                <div className="p-5 pt-1 border-t border-[#DDD6C8]/60">
                  <DailyCheckInCard
                    date={selectedDate}
                    checkIn={state.checkIns[selectedDate]}
                    onSaveCheckIn={handleSaveCheckIn}
                    onTransferKeyStep={handleTransferKeyStep}
                    language={state.language}
                  />
                </div>
              )}
            </div>

            {/* Daily Habit Quick-Check */}
            <HabitChecklistCard
              date={selectedDate}
              habits={state.habits}
              goals={state.goals}
              identity={state.identity}
              skills={skills}
              language={state.language}
              onToggleHabit={handleToggleHabitForDate}
              onOpenHabitsTab={() => setActiveTab('habits')}
            />

            {/* Timeline mit Termin- und Aufgabenverwaltung */}
            <TimelineView
              items={state.items}
              selectedDate={selectedDate}
              goals={state.goals}
              onSelectDate={setSelectedDate}
              onToggleComplete={handleToggleComplete}
              onDeleteItem={handleDeleteItem}
              onMoveItemDate={handleMoveItemDate}
              onEditItem={(item) => {
                setEditingItem(item);
                setIsItemModalOpen(true);
              }}
              onOpenNewItemModal={() => {
                setEditingItem(null);
                setIsItemModalOpen(true);
              }}
              language={state.language}
            />

            {/* Tagesrückblick (einklappbar) */}
            <div className="rooted-card overflow-hidden">
              <button
                type="button"
                onClick={() => setIsReviewOpen((prev) => !prev)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#DDD6C8]" />
                  <span className="text-sm font-bold text-[#1C261F] font-serif">
                    {t.reviewTitle}
                  </span>
                  {state.reviews[selectedDate] && (
                    <span className="text-[11px] font-medium text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                      {t.done}
                    </span>
                  )}
                </div>
                {isReviewOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#7C8B80]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#7C8B80]" />
                )}
              </button>

              {isReviewOpen && (
                <div className="p-5 pt-1 border-t border-[#DDD6C8]/60">
                  <DailyReviewCard
                    date={selectedDate}
                    review={state.reviews[selectedDate]}
                    onSaveReview={handleSaveReview}
                    language={state.language}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3 & 5: Ziele, Commitments & Vision Board (vereint) */}
        {(activeTab === 'goals' || activeTab === 'vision' || activeTab === 'commitments') && (
          <div className="animate-fade-in">
            <GoalsVisionView
              goals={state.goals}
              items={state.items}
              visionItems={state.visionItems}
              habits={state.habits}
              commitments={state.commitments}
              identityValues={state.identity.values}
              language={state.language}
              initialSubTab={activeTab === 'vision' ? 'vision' : 'goals'}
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
              onOpenTour={() => handleOpenTour('goals')}
            />
          </div>
        )}

        {/* Tab 4: Routinen & Gewohnheiten */}
        {activeTab === 'habits' && (
          <div className="animate-fade-in">
            <HabitsView
              habits={state.habits}
              goals={state.goals}
              identity={state.identity}
              skills={skills}
              language={state.language}
              onSaveHabit={handleSaveHabit}
              onDeleteHabit={handleDeleteHabit}
              onToggleHabitDate={handleToggleHabitForDate}
              onOpenTour={() => handleOpenTour('habits')}
            />
          </div>
        )}



        {/* Tab 6: Baum & Identität */}
        {activeTab === 'tree' && (
          <TreeIdentityView
            state={state}
            activeDaysCount={state.activeDays.length}
            activeDays={state.activeDays}
            identity={state.identity}
            language={state.language}
            onSaveIdentity={handleSaveIdentity}
            onSaveCustomSkill={handleSaveCustomSkill}
            onDeleteCustomSkill={handleDeleteCustomSkill}
            onOpenBook={handleOpenBook}
            onOpenTour={() => handleOpenTour('tree')}
            onSaveShadowPattern={handleSaveShadowPattern}
            onDeleteShadowPattern={handleDeleteShadowPattern}
            onSaveShadowObservation={handleSaveShadowObservation}
            onDeleteShadowObservation={handleDeleteShadowObservation}
            onTransferPatternStepToToday={handleTransferPatternStepToToday}
          />
        )}

        {/* Tab: Buch & Hörbuch (Editorial Reader & Synchronized Audiobook) */}
        {activeTab === 'book' && (
          <div className="animate-fade-in">
            <BookReaderView
              initialChapterId={selectedBookChapterId}
              readingProgressRecord={state.bookProgress || {}}
              onSaveProgress={handleSaveBookProgress}
              onStartAudiobook={handleStartAudiobook}
              currentPlayingChapterId={currentPlayingChapter?.id}
              audioCurrentTime={audioCurrentTime}
              isAudioPlaying={isAudioPlaying}
              onSeekAudio={handleSeekAudio}
              onOpenTour={() => handleOpenTour('book')}
              onAddHabit={(habitDraft) => {
                const newHabit: Habit = {
                  id: `h-book-${Date.now()}`,
                  title: habitDraft.title || 'Neue Routine',
                  routineType: habitDraft.routineType || 'personal',
                  category: habitDraft.category || 'grounding',
                  frequency: habitDraft.frequency || 'daily',
                  smallVersion: habitDraft.smallVersion || '',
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

        {/* Tab 7: Einstellungen, Kalender & Backup */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in">
            <SettingsBackupView
              state={state}
              onRestoreState={handleRestoreState}
              onUpdateLanguage={handleUpdateLanguage}
              onUpdateAiSettings={handleUpdateAiSettings}
              onUpdateGoogleCalendar={handleUpdateGoogleCalendar}
              onUpdateSupabaseSettings={handleUpdateSupabaseSettings}
              onImportItems={handleImportItems}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
              onSignOut={handleSignOut}
              onUpdateResetSettings={handleUpdateResetSettings}
            />
          </div>
        )}
        </main>
      </div>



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
          <span>✨</span>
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

      {/* Mobile Bottom Navigation Bar */}
      <RootedBottomBar
        activeTab={activeTab}
        appMode={state.appMode || 'dashboard'}
        onSelectTab={handleSelectTabFromBottomBar}
        onOpenMobileNav={() => setIsMobileNavOpen(true)}
        language={state.language}
      />

      {/* Mobile Navigation Drawer */}
      <RootedMobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        appMode={state.appMode || 'dashboard'}
        onToggleAppMode={handleToggleAppMode}
        language={state.language}
        onUpdateLanguage={handleUpdateLanguage}
        activeDaysCount={state.activeDays.length}
        onOpenFocusTimer={() => setIsFocusModalOpen(true)}
        onCopyNotion={handleCopyNotion}
        syncStatus={syncStatus}
        syncKey={state.supabaseSettings?.syncKey}
        userEmail={state.supabaseSettings?.userEmail}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Onboarding Wizard mit Sprachauswahl & Account Setup */}
      <RootedOnboardingModal
        isOpen={isOnboardingOpen}
        initialLanguage={state.language}
        initialMode={state.appMode || 'minimal'}
        supabaseSettings={state.supabaseSettings}
        onAuthSuccess={handleAuthSuccess}
        onComplete={handleCompleteOnboarding}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Supabase Account & Login Modal */}
      <RootedAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        language={state.language}
        supabaseSettings={state.supabaseSettings}
        syncStatus={syncStatus}
        onSyncNow={handleTriggerSync}
        onSignOut={handleSignOut}
        onSuccess={handleAuthSuccess}
        onContinueAsGuest={() => setIsAuthModalOpen(false)}
      />

      {/* Sektions-Willkommens- & Ausrichtungs-Tour */}
      <SectionTourModal
        isOpen={!!activeTourSection}
        section={activeTourSection || 'today'}
        language={state.language}
        state={state}
        onClose={handleCloseTour}
        onSaveStepAction={handleSaveTourAction}
      />
    </div>
  );
};

export default App;
