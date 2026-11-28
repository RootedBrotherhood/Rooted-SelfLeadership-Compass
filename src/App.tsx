import React, { useState, useEffect } from 'react';
import {
  RootedState,
  TimelineItem,
  Goal,
  Habit,
  DailyCheckIn,
  DailyReview,
  Language,
  IdentityProfile,
  AiSettings,
  GoogleCalendarSettings,
  Commitment,
  VisionItem,
  ChatMessage,
  AppMode,
  SupabaseSettings,
} from './types';
import {
  loadRootedState,
  saveRootedState,
  SAMPLE_GOALS,
} from './utils/storage';
import { uploadStateToSupabase } from './utils/supabaseClient';
import { getLocalDateString } from './utils/date';
import { getT } from './utils/i18n';
import { TreeMetaphor } from './components/TreeMetaphor';
import { TreeIdentityView } from './components/TreeIdentityView';
import { TimelineView } from './components/TimelineView';
import { DailyCheckInCard } from './components/DailyCheckInCard';
import { DailyReviewCard } from './components/DailyReviewCard';
import { GoalsView } from './components/GoalsView';
import { HabitsView } from './components/HabitsView';
import { HabitChecklistCard } from './components/HabitChecklistCard';
import { CommitmentsView } from './components/CommitmentsView';
import { VisionBoardView } from './components/VisionBoardView';
import { MinimalisticModeView } from './components/MinimalisticModeView';
import { AiChatDrawer } from './components/AiChatDrawer';
import { SettingsBackupView } from './components/SettingsBackupView';
import { ItemModal } from './components/ItemModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { generateNotionDailyExport, copyToClipboard } from './utils/notionExport';
import {
  CalendarDays,
  Target,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Timer,
  Copy,
  Bot,
  Minimize2,
  Maximize2,
  Image as ImageIcon,
  Flame,
  Cloud,
} from 'lucide-react';

export const App: React.FC = () => {
  const [state, setState] = useState<RootedState>(() => loadRootedState());
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateString());
  const [activeTab, setActiveTab] = useState<
    'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'settings'
  >('today');
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  const t = getT(state.language);

  // Modal State für Timeline Items
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TimelineItem | null>(null);

  // Einklappbare Sektionen im Tagesbereich
  const [isCheckInOpen, setIsCheckInOpen] = useState(true);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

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

  const handleUpdateLanguage = (newLang: Language) => {
    setState((prev) => ({ ...prev, language: newLang }));
  };

  const handleUpdateSupabaseSettings = (supabaseSettings: SupabaseSettings) => {
    setState((prev) => ({ ...prev, supabaseSettings }));
  };

  const handleUpdateAiSettings = (aiSettings: AiSettings) => {
    setState((prev) => ({ ...prev, aiSettings }));
  };

  const handleSaveIdentity = (identity: IdentityProfile) => {
    setState((prev) => ({ ...prev, identity }));
  };

  const handleToggleAppMode = (targetMode?: AppMode) => {
    setState((prev) => {
      const nextMode = targetMode || (prev.appMode === 'minimal' ? 'dashboard' : 'minimal');
      return { ...prev, appMode: nextMode };
    });
  };

  const handleUpdateChatMessages = (messages: ChatMessage[]) => {
    setState((prev) => ({ ...prev, chatMessages: messages }));
  };

  // --- Aktionen für Commitments (YouTube & Co.) ---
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

        // Falls wir smallVersion aktivieren, gilt es auch als Aufgenommen/Erledigt für den Tag
        if (actKey === 'completedSmallVersion' && updatedLog.completedSmallVersion && c.isYouTubeCommitment) {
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

  // Beispieltagesablauf laden (für sofortige Orientierung)
  const handleRestoreSampleItems = (targetDate = selectedDate) => {
    const curatedItems: TimelineItem[] = [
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
        title: 'YouTube-Video aufnehmen (5–10 Min frei sprechen)',
        type: 'appointment',
        date: targetDate,
        startTime: '11:00',
        endTime: '11:30',
        isCompleted: false,
        notes: 'Gedanken teilen, Prozess dokumentieren. Kein Schnitt-Perfektionismus nötig.',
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
            smallVersion: commitment.smallVersion || 'Eine 2-Minuten-Version für schwere Tage',
            returnPlan: commitment.returnPlan || 'Nach einer Unterbrechung am nächsten Tag ohne Vorwurf mit der Mini-Version wieder starten.',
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
    const existingIndex = state.items.findIndex(
      (it) => it.date === selectedDate && it.isKeyFocus
    );

    if (existingIndex >= 0) {
      // Bestehenden Fokus aktualisieren
      const existing = state.items[existingIndex];
      handleSaveItem({
        id: existing.id,
        title: stepTitle,
        isKeyFocus: true,
      });
    } else {
      // Neuen Fokus anlegen
      handleSaveItem({
        title: stepTitle,
        type: 'task',
        date: selectedDate,
        isKeyFocus: true,
      });
    }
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
              <span className="font-serif font-bold text-base tracking-tight text-[#1C261F]">
                Rooted
              </span>
              <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#203626]">
                Minimalistischer Fokus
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
              {/* Direkt zum Tagesplan (Timeline & To-Dos) */}
              <button
                type="button"
                onClick={() => {
                  handleToggleAppMode('dashboard');
                  setActiveTab('today');
                }}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-stone-100 hover:bg-stone-200 text-[#1C261F] border border-[#DDD6C8] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Direkt zum Tagesplan & Aufgaben"
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#2E4736]" />
                <span className="hidden sm:inline">Tagesplan</span>
              </button>

              {/* Umschalten zum Full Dashboard */}
              <button
                type="button"
                onClick={() => handleToggleAppMode('dashboard')}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                title="Zum vollen Dashboard mit Vision Board, Timeline & Statistiken"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
            </div>
          </div>
        </header>

        {/* Minimalistic Mode Inhalt */}
        <MinimalisticModeView
          state={state}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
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
        />

        {/* Globaler KI-Chat Drawer */}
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

        {/* Pomodoro Fokus-Timer */}
        <FocusTimerModal
          isOpen={isFocusModalOpen}
          onClose={() => setIsFocusModalOpen(false)}
          defaultFocusTitle={state.checkIns[selectedDate]?.keyStep || 'Tagesfokus'}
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

            {/* KI-Begleiter Drawer öffnen */}
            <button
              type="button"
              onClick={() => setIsAiChatOpen(true)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#EDE8DE] hover:bg-[#DDD6C8] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="KI Self-Leadership Begleiter öffnen"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">KI Coach</span>
            </button>

            {/* Focus Timer Button */}
            <button
              type="button"
              onClick={() => setIsFocusModalOpen(true)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#EDE8DE] hover:bg-[#DDD6C8] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Mindful Focus Companion"
            >
              <Timer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fokus</span>
            </button>

            {/* Quick Action: Für Notion kopieren */}
            <button
              type="button"
              onClick={handleCopyNotion}
              className="px-2.5 py-1.5 text-xs font-medium rounded-xl bg-[#EDE8DE]/70 hover:bg-[#DDD6C8] text-[#556358] hover:text-[#1C261F] inline-flex items-center gap-1 transition-colors cursor-pointer"
              title="Heutigen Tag für Notion formatieren & kopieren"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Notion</span>
            </button>

            {/* Baum-Badge */}
            <button
              onClick={() => setActiveTab('tree')}
              className="hover:opacity-85 transition-opacity cursor-pointer ml-1"
              title="Klicke hier, um deinen Baum & Identität zu betrachten"
            >
              <TreeMetaphor
                activeDaysCount={state.activeDays.length}
                compact
              />
            </button>

            {/* Desktop Tabs */}
            <nav className="hidden lg:flex items-center gap-1 ml-3 pl-3 border-l border-[#DDD6C8]">
              <button
                onClick={() => setActiveTab('today')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'today'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                {t.tabToday}
              </button>
              <button
                onClick={() => setActiveTab('commitments')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'commitments'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Commitments</span>
              </button>
              <button
                onClick={() => setActiveTab('vision')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'vision'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Vision Board</span>
              </button>
              <button
                onClick={() => setActiveTab('habits')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'habits'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                {t.tabHabits}
              </button>
              <button
                onClick={() => setActiveTab('goals')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'goals'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                {t.tabGoals}
              </button>
              <button
                onClick={() => setActiveTab('tree')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'tree'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                {t.tabTree}
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-[#2E4736] text-white shadow-sm'
                    : 'text-[#556358] hover:bg-[#EDE8DE] hover:text-[#1C261F]'
                }`}
              >
                {t.tabSettings}
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hauptbereich */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {/* Tab 1: Tag & Ablauf (Timeline + Check-in + Review) */}
        {activeTab === 'today' && (
          <div className="space-y-6 animate-fade-in">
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
                    aiSettings={state.aiSettings}
                    identity={state.identity}
                  />
                </div>
              )}
            </div>

            {/* Täglicher Gewohnheiten-Schnell-Check */}
            <HabitChecklistCard
              date={selectedDate}
              habits={state.habits}
              goals={state.goals}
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
                      Erledigt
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

        {/* Tab 2: Commitments & YouTube */}
        {activeTab === 'commitments' && (
          <div className="animate-fade-in">
            <CommitmentsView
              commitments={state.commitments}
              selectedDate={selectedDate}
              onToggleCommitmentAction={handleToggleCommitmentAction}
              onSaveCommitment={handleSaveCommitment}
              onDeleteCommitment={handleDeleteCommitment}
            />
          </div>
        )}

        {/* Tab 3: Vision & Identity Board */}
        {activeTab === 'vision' && (
          <div className="animate-fade-in">
            <VisionBoardView
              visionItems={state.visionItems}
              goals={state.goals}
              language={state.language}
              onSaveVisionItem={handleSaveVisionItem}
              onDeleteVisionItem={handleDeleteVisionItem}
              onSetDailyAnchor={handleSetDailyAnchor}
              onReorderVisionItems={handleReorderVisionItems}
            />
          </div>
        )}

        {/* Tab 4: Routinen & Gewohnheiten */}
        {activeTab === 'habits' && (
          <div className="animate-fade-in">
            <HabitsView
              habits={state.habits}
              goals={state.goals}
              language={state.language}
              onSaveHabit={handleSaveHabit}
              onDeleteHabit={handleDeleteHabit}
              onToggleHabitDate={handleToggleHabitForDate}
            />
          </div>
        )}

        {/* Tab 5: Ziele & Richtung */}
        {activeTab === 'goals' && (
          <div className="animate-fade-in">
            <GoalsView
              goals={state.goals}
              items={state.items}
              language={state.language}
              onSaveGoal={handleSaveGoal}
              onDeleteGoal={handleDeleteGoal}
              onCreateStepForGoal={handleCreateStepForGoal}
              onToggleCompleteItem={handleToggleComplete}
            />
          </div>
        )}

        {/* Tab 6: Baum & Identität */}
        {activeTab === 'tree' && (
          <TreeIdentityView
            activeDaysCount={state.activeDays.length}
            activeDays={state.activeDays}
            identity={state.identity}
            language={state.language}
            onSaveIdentity={handleSaveIdentity}
          />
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
            />
          </div>
        )}
      </main>

      {/* Mobiler Footer / Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF7F2]/95 border-t border-[#DDD6C8] px-2 py-1.5 flex justify-around items-center backdrop-blur-md">
        <button
          onClick={() => setActiveTab('today')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-[10px] font-medium transition-colors ${
            activeTab === 'today' ? 'text-[#1C261F] font-bold' : 'text-[#7C8B80]'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>Heute</span>
        </button>
        <button
          onClick={() => setActiveTab('commitments')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-[10px] font-medium transition-colors ${
            activeTab === 'commitments' ? 'text-[#1C261F] font-bold' : 'text-[#7C8B80]'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Commit</span>
        </button>
        <button
          onClick={() => setActiveTab('vision')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-[10px] font-medium transition-colors ${
            activeTab === 'vision' ? 'text-[#1C261F] font-bold' : 'text-[#7C8B80]'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Vision</span>
        </button>
        <button
          onClick={() => setActiveTab('habits')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-[10px] font-medium transition-colors ${
            activeTab === 'habits' ? 'text-[#1C261F] font-bold' : 'text-[#7C8B80]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Routinen</span>
        </button>
        <button
          onClick={() => setActiveTab('goals')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-[10px] font-medium transition-colors ${
            activeTab === 'goals' ? 'text-[#1C261F] font-bold' : 'text-[#7C8B80]'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Ziele</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-[10px] font-medium transition-colors ${
            activeTab === 'settings' ? 'text-[#1C261F] font-bold' : 'text-[#7C8B80]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Mehr</span>
        </button>
      </nav>

      {/* Modal für Erstellen/Bearbeiten von Aufgaben/Terminen */}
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
      />

      {/* Globaler KI-Begleiter Drawer */}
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

      {/* Mindful Focus Companion (Pomodoro & Erdungs-Impulse) */}
      <FocusTimerModal
        isOpen={isFocusModalOpen}
        onClose={() => setIsFocusModalOpen(false)}
        defaultFocusTitle={state.checkIns[selectedDate]?.keyStep || 'Heutiger Kernschritt'}
      />

      {/* Notion Kopiert Toast Banner */}
      {copiedToast && (
        <div className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 bg-[#2E4736] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-fade-in border border-[#A8C4B0]">
          <span>✨</span>
          <span>Tagesausrichtung für Notion in die Zwischenablage kopiert!</span>
        </div>
      )}
    </div>
  );
};

export default App;
