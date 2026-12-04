import React, { useState } from 'react';
import {
  RootedState,
  Commitment,
  CommitmentLog,
  DailyCheckIn,
  DailyReview,
  TimelineItem,
  ResetSettings,
  Habit,
  AiSettings,
} from '../types';
import {
  formatHumanDate,
  shiftDateString,
  getLocalDateString,
} from '../utils/date';
import { getGoogleCalendarIntentUrl } from '../utils/googleCalendar';
import { getT } from '../utils/i18n';
import { buildAiImpulseExplanation, fetchPersonalizedAiAdvice } from '../utils/ai';
import { hapticTap, hapticSuccess, hapticSelection } from '../utils/haptics';
import {
  isHabitDoneOnDate,
  isHabitMiniDoneOnDate,
  getCompletedStepsOnDate,
  orderHabitsByStack,
  wouldCreateAnchorCycle,
} from '../utils/habitSteps';
import { getHabitConsistency } from '../utils/habitConsistency';
import {
  Anchor,
  Sparkles,
  BookOpen,
  Users,
  Heart,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Copy,
  ArrowRight,
  Edit3,
  Calendar,
  CalendarDays,
  Compass,
  Smile,
  Plus,
  Clock,
  MapPin,
  Link2,
  ListChecks,
  Trash2,
  RotateCcw,
  ListTodo,
  Flame,
  Shield,
  ShieldCheck,
  Sun,
  Moon,
  Repeat,
  X,
  Loader2,
} from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';
import { DailyCheckInCard, hasAiProviderConsent, setAiProviderConsent } from './DailyCheckInCard';
import { ResetDayCard } from './ResetDayCard';
import { ResetKickoffModal } from './ResetKickoffModal';
import { ResetGuidelinesModal } from './ResetGuidelinesModal';
import { RootedWorkflowGuide } from './RootedWorkflowGuide';

interface MinimalisticModeViewProps {
  state: RootedState;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onToggleCommitmentAction: (
    commitmentId: string,
    action: 'recorded' | 'published' | 'smallVersion' | 'completedSmallVersion',
    date?: string
  ) => void;
  onToggleHabit?: (habitId: string, date: string) => void;
  onToggleHabitStep?: (habitId: string, date: string, stepId: string) => void;
  onToggleHabitMini?: (habitId: string, date: string) => void;
  onToggleCompleteItem: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onMoveItemDate: (itemId: string, newDate: string) => void;
  onSaveItem: (item: Partial<TimelineItem>) => void;
  onRestoreSampleItems: (targetDate?: string) => void;
  onSaveCheckInKeyStep: (keyStep: string) => void;
  onSaveCheckIn?: (checkIn: DailyCheckIn) => void;
  onGiveAiConsent?: (provider: 'openrouter' | 'openai') => void;
  onLogAiFeedback?: (entry: { id: string; date: string; reason: string }) => void;
  onSaveReview: (review: DailyReview) => void;
  onSwitchToDashboard: () => void;
  onOpenTodayTimeline: () => void;
  onCopyNotion: () => void;
  onOpenOnboarding?: () => void;
  onUpdateResetSettings?: (updated: Partial<ResetSettings>) => void;
  onOpenSettings?: () => void;
  onKickoffReset?: (
    level: 1 | 2,
    habits: Habit[],
    commitments: Commitment[]
  ) => void;
  onOpenTour?: (section: 'today' | 'reset') => void;
  onOpenResetVideo?: (day: number) => void;
  onOpenTodayLernweltImpulse?: () => void;
  onToggleDismissTodayHint?: (dismissed: boolean) => void;
}

export const MinimalisticModeView: React.FC<MinimalisticModeViewProps> = ({
  state,
  selectedDate,
  onSelectDate,
  onToggleCommitmentAction,
  onToggleHabit,
  onToggleHabitStep,
  onToggleHabitMini,
  onToggleCompleteItem,
  onDeleteItem,
  onMoveItemDate,
  onSaveItem,
  onRestoreSampleItems,
  onSaveCheckInKeyStep,
  onSaveCheckIn,
  onGiveAiConsent,
  onLogAiFeedback,
  onSaveReview,
  onSwitchToDashboard,
  onOpenTodayTimeline,
  onCopyNotion,
  onUpdateResetSettings,
  onOpenSettings,
  onKickoffReset,
  onOpenTour,
  onOpenResetVideo,
  onOpenTodayLernweltImpulse,
  onToggleDismissTodayHint,
}) => {
  const lang = state.language || 'de';
  const t = getT(lang);
  const isEn = languageIsEn(lang);
  const isLv = lang === 'lv';

  function languageIsEn(l: string) {
    return l === 'en';
  }

  const [isEditingKeyStep, setIsEditingKeyStep] = useState(false);
  const [keyStepInput, setKeyStepInput] = useState('');
  const [isCheckInExpanded, setIsCheckInExpanded] = useState(false);
  const [isGeneratingImpulse, setIsGeneratingImpulse] = useState(false);
  const [showImpulseConsentPrompt, setShowImpulseConsentPrompt] = useState(false);
  const [impulseDismissedMsg, setImpulseDismissedMsg] = useState(false);
  const [usedLocalImpulseFallback, setUsedLocalImpulseFallback] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isTasksOpen, setIsTasksOpen] = useState(true);
  const [isKickoffModalOpen, setIsKickoffModalOpen] = useState(false);
  const [isWorkflowGuideOpen, setIsWorkflowGuideOpen] = useState(false);
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);
  const [isResetExpanded, setIsResetExpanded] = useState(false);
  const [showExtraTodayItems, setShowExtraTodayItems] = useState(false);
  const [optimisticHabits, setOptimisticHabits] = useState<Record<string, boolean>>({});
  const [expandedStepsByHabit, setExpandedStepsByHabit] = useState<Record<string, boolean>>({});

  // Schnelleingabe für neue Aufgabe / Termin
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);

  const todayStr = getLocalDateString();
  const isViewingToday = selectedDate === todayStr;

  // 1. Visions-Anker & Identität
  const dailyAnchor = state.visionItems?.find((v) => v.isDailyAnchor) || state.visionItems?.[0];
  const identity = state.identity;
  const focusGoal = state.goals?.[0];

  // 2. Aktive Commitments (z. B. YouTube, Buch, Männer, Zeit für mich)
  const activeCommitments = (state.commitments || []).filter((c) => c.status === 'active');

  // 2b. Heutige Rituale & Routinen (nach Tagesphase: Morgen / Tag / Abend)
  const dayOfWeek = new Date(selectedDate).getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const allHabits = state.habits || [];
  const allHabitsById = new Map<string, Habit>(allHabits.map((h) => [h.id, h]));

  const filteredRelevantHabits = allHabits.filter((h) => {
    if (h.frequency === 'weekdays' && isWeekend) return false;
    if (h.frequency === 'weekends' && !isWeekend) return false;
    return true;
  });

  const relevantHabits = orderHabitsByStack(filteredRelevantHabits);
  const relevantIds = new Set(relevantHabits.map((h) => h.id));

  const getBaseHabitPhase = (h: Habit): 'morning' | 'day' | 'evening' => {
    if (h.plannedTime) {
      const hour = parseInt(h.plannedTime.split(':')[0], 10);
      if (!Number.isNaN(hour)) {
        if (hour < 11) return 'morning';
        if (hour >= 18) return 'evening';
        return 'day';
      }
    }
    const text = `${h.title} ${h.description || ''}`.toLowerCase();
    if (
      /\b(abend|evening|schlaf|sleep|lesen|read|journal|reflex|review|vakars|sunset|wind.?down|bildschirm|screen)\b/.test(
        text
      )
    ) {
      return 'evening';
    }
    if (
      h.category === 'grounding' ||
      h.category === 'body' ||
      h.routineType === 'grounding' ||
      h.routineType === 'wellbeing' ||
      /\b(morgen|morning|medit|atem|breath|stille|still|wasser|water|stretch|bewegung|dankbar|gratitude|rīt)\b/.test(
        text
      )
    ) {
      return 'morning';
    }
    return 'day';
  };

  const classifyHabitPhase = (h: Habit): 'morning' | 'day' | 'evening' => {
    const visited = new Set<string>([h.id]);
    let root: Habit = h;
    while (
      root.anchorHabitId &&
      relevantIds.has(root.anchorHabitId) &&
      !visited.has(root.anchorHabitId) &&
      !wouldCreateAnchorCycle(allHabits, root.id, root.anchorHabitId)
    ) {
      const parent = allHabitsById.get(root.anchorHabitId);
      if (!parent) break;
      visited.add(parent.id);
      root = parent;
    }
    return getBaseHabitPhase(root);
  };

  const morningHabits = relevantHabits.filter((h) => classifyHabitPhase(h) === 'morning');
  const dayHabits = relevantHabits.filter((h) => classifyHabitPhase(h) === 'day');
  const eveningHabits = relevantHabits.filter((h) => classifyHabitPhase(h) === 'evening');

  const isHabitCompleted = (h: Habit) => {
    const key = `${h.id}:${selectedDate}`;
    if (key in optimisticHabits) return optimisticHabits[key];
    return isHabitDoneOnDate(h, selectedDate);
  };

  const handleToggleHabitClick = (h: Habit) => {
    const currentlyCompleted = isHabitCompleted(h);
    if (!currentlyCompleted) hapticSuccess();
    else hapticTap();

    if (onToggleHabit) {
      onToggleHabit(h.id, selectedDate);
    } else {
      const key = `${h.id}:${selectedDate}`;
      setOptimisticHabits((prev) => ({ ...prev, [key]: !currentlyCompleted }));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('rooted:toggle-habit', {
            detail: { habitId: h.id, date: selectedDate },
          })
        );
      }
    }
  };

  const renderHabitRow = (
    habit: Habit,
    phaseBadgeLabel: string,
    phaseBadgeClass: string,
    containerBgClass = 'bg-[#FAF7F2]/60'
  ) => {
    const done = isHabitCompleted(habit);
    const isMiniDone = isHabitMiniDoneOnDate(habit, selectedDate);
    const isAbstinence = habit.routineType === 'abstinence';
    const consistency = getHabitConsistency(habit, selectedDate);

    const anchorHabit = habit.anchorHabitId
      ? allHabitsById.get(habit.anchorHabitId)
      : undefined;
    const anchorLabel = anchorHabit
      ? habit.anchorMoment?.trim()
        ? `${anchorHabit.title} (${habit.anchorMoment.trim()})`
        : anchorHabit.title
      : habit.anchorMoment?.trim() || '';

    const sortedSteps = (habit.steps || [])
      .slice()
      .sort((a, b) => a.order - b.order);
    const completedStepIds = getCompletedStepsOnDate(habit, selectedDate);
    const isStepsExpanded = Boolean(expandedStepsByHabit[habit.id]);

    return (
      <div
        key={habit.id}
        className={`w-full p-3 rounded-xl border text-left transition-all space-y-2 ${
          done
            ? 'bg-[#F2F6F3] border-[#A8C4B0] text-[#1C261F]'
            : `${containerBgClass} border-[#DDD6C8] hover:border-[#2E4736]/40`
        }`}
      >
        <div
          onClick={() => handleToggleHabitClick(habit)}
          className="flex items-start justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div
              className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                done
                  ? 'bg-[#2E4736] border-[#2E4736] text-white'
                  : 'border-[#DDD6C8] bg-white'
              }`}
            >
              {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>

            <div className="min-w-0 flex-1">
              {/* #10 Stack Cue & #11 Planned Time / Place */}
              {(anchorLabel || habit.plannedTime || habit.plannedPlace) && (
                <div className="flex items-center gap-1.5 flex-wrap mb-1">
                  {anchorLabel && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#2E4736] bg-white border border-[#DDD6C8]/80 px-1.5 py-0.2 rounded">
                      <Link2 className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate max-w-[180px]">
                        {isEn
                          ? `After ${anchorLabel}`
                          : isLv
                          ? `Pēc ${anchorLabel}`
                          : `Nach ${anchorLabel}`}
                      </span>
                    </span>
                  )}
                  {(habit.plannedTime || habit.plannedPlace) && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#556358] bg-white border border-[#DDD6C8]/80 px-1.5 py-0.2 rounded">
                      {habit.plannedTime ? (
                        <Clock className="w-2.5 h-2.5 shrink-0" />
                      ) : (
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                      )}
                      <span>
                        {[habit.plannedTime, habit.plannedPlace].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`text-xs sm:text-sm font-medium truncate ${
                    done ? 'line-through text-[#7C8B80]' : 'text-[#1C261F]'
                  }`}
                >
                  {habit.title}
                </span>
                {isMiniDone && (
                  <span className="text-[10px] font-semibold text-[#8E644D] bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200/80">
                    Mini
                  </span>
                )}
              </div>

              {habit.linkedValueIds && habit.linkedValueIds.length > 0 && (
                <span className="text-[10px] text-emerald-800 font-medium block mt-0.5">
                  {habit.linkedValueIds.join(' · ')}
                </span>
              )}

              {/* #13 Never Miss Twice: One-line gentle return invitation */}
              {!isAbstinence && consistency.missedLastDueDay && !done && (
                <span className="text-[10px] font-medium text-[#2E4736] block mt-1">
                  {isEn
                    ? 'Paused 1 day recently – gently continue today'
                    : isLv
                    ? 'Nesen 1 dienu pauzēts – šodien maigi turpiniet'
                    : 'Zuletzt 1 Tag pausiert – heute sanft fortsetzen'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {sortedSteps.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hapticTap();
                  setExpandedStepsByHabit((prev) => ({
                    ...prev,
                    [habit.id]: !prev[habit.id],
                  }));
                }}
                aria-expanded={isStepsExpanded}
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#2E4736] border border-[#DDD6C8] hover:bg-[#EDE8DE] cursor-pointer font-tabular"
              >
                <ListChecks className="w-3 h-3" />
                <span>
                  {isMiniDone && completedStepIds.length < sortedSteps.length
                    ? 'Mini'
                    : `${completedStepIds.length}/${sortedSteps.length}`}
                </span>
                {isStepsExpanded ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}

            <span className={phaseBadgeClass}>{phaseBadgeLabel}</span>
          </div>
        </div>

        {/* #9 Expanded Sub-steps */}
        {sortedSteps.length > 0 && isStepsExpanded && (
          <div className="pt-2 border-t border-[#DDD6C8]/50 space-y-1 pl-6">
            {sortedSteps.map((step) => {
              const stepDone = completedStepIds.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!stepDone) hapticSuccess();
                    else hapticTap();
                    onToggleHabitStep?.(habit.id, selectedDate, step.id);
                  }}
                  className="w-full flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-white/80 text-left text-xs transition-colors cursor-pointer"
                >
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      stepDone
                        ? 'bg-[#2E4736] border-[#2E4736] text-white'
                        : 'border-[#DDD6C8] bg-white'
                    }`}
                  >
                    {stepDone && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span
                    className={
                      stepDone ? 'line-through text-[#7C8B80]' : 'text-[#1C261F]'
                    }
                  >
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* #12 2-Minute Mini-Version Toggle */}
        {!isAbstinence && habit.smallVersion && onToggleHabitMini && (
          <div className="pt-1.5 border-t border-[#DDD6C8]/40 flex items-center justify-between text-[11px] pl-8">
            <span className="text-[#556358]">
              {isEn ? 'Low energy?' : isLv ? 'Maz enerģijas?' : 'Wenig Energie?'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!isMiniDone) hapticSuccess();
                else hapticTap();
                onToggleHabitMini(habit.id, selectedDate);
              }}
              className={`px-2 py-0.5 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                isMiniDone
                  ? 'bg-amber-50 text-[#8E644D] border border-amber-200 font-semibold'
                  : 'bg-white text-[#556358] border border-[#DDD6C8] hover:bg-stone-100'
              }`}
            >
              {isMiniDone && <Check className="w-3 h-3 text-[#8E644D]" />}
              <span>{`Mini: „${habit.smallVersion}“`}</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  // 3. Heutiger Key Step
  const keyStepItem = state.items.find(
    (it) => it.date === selectedDate && it.isKeyFocus
  );
  const checkIn = state.checkIns[selectedDate];
  const displayStepText =
    keyStepItem?.title ||
    checkIn?.keyStep ||
    (selectedDate === todayStr ? state.todayFocusStep : '') ||
    '';

  // 4. Heutige Timeline-Aufgaben & Termine
  const todayItems = (state.items || []).filter((it) => it.date === selectedDate);
  const sortedTodayItems = [...todayItems].sort((a, b) => {
    if (a.startTime && b.startTime) return a.startTime.localeCompare(b.startTime);
    if (a.startTime && !b.startTime) return -1;
    if (!a.startTime && b.startTime) return 1;
    return 0;
  });
  const completedItemsCount = todayItems.filter((it) => it.isCompleted).length;

  // 5. Heutiger Rückblick
  const currentReview = state.reviews[selectedDate] || {
    date: selectedDate,
    whatHelped: '',
    whatObserved: '',
    whatCouldBeEasier: '',
    updatedAt: '',
  };

  const handleKeyStepSubmit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSaveCheckInKeyStep(trimmed);
    setIsEditingKeyStep(false);
    setKeyStepInput('');
  };

  const handleQuickAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;

    onSaveItem({
      title: trimmed,
      date: selectedDate,
      type: newTaskTime ? 'appointment' : 'task',
      startTime: newTaskTime || undefined,
      isCompleted: false,
    });

    setNewTaskTitle('');
    setNewTaskTime('');
    setIsAddingTask(false);
  };

  const handleReviewChange = (field: keyof DailyReview, val: any) => {
    onSaveReview({
      ...currentReview,
      date: selectedDate,
      [field]: val,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleChoiceToggle = (choice: 'beibehalten' | 'aendern' | 'pausieren') => {
    const nextChoice = currentReview.nextChoice === choice ? undefined : choice;
    handleReviewChange('nextChoice', nextChoice);
  };

  // Helper für Commitment Icon
  const getCommitmentIcon = (c: Commitment) => {
    if (c.title.toLowerCase().includes('meditation') || c.title.toLowerCase().includes('stille')) {
      return <Sparkles className="w-4 h-4 text-emerald-800" />;
    }
    if (c.id.includes('book') || c.title.toLowerCase().includes('buch') || c.title.toLowerCase().includes('lesen')) {
      return <BookOpen className="w-4 h-4 text-amber-800" />;
    }
    if (c.id.includes('men') || c.title.toLowerCase().includes('männer') || c.title.toLowerCase().includes('brotherhood')) {
      return <Users className="w-4 h-4 text-blue-800" />;
    }
    if (c.id.includes('self') || c.title.toLowerCase().includes('zeit für mich')) {
      return <Heart className="w-4 h-4 text-rose-800" />;
    }
    return <Sparkles className="w-4 h-4 text-[#2E4736]" />;
  };

  // Helper für verknüpftes Ziel
  const getGoalForItem = (goalId?: string) => {
    if (!goalId) return null;
    return state.goals.find((g) => g.id === goalId);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 sm:py-8 space-y-6 sm:space-y-8 animate-fade-in text-[#1C261F]">
      {/* 1. Header Toolbar & Datumsnavigation */}
      <div className="flex flex-col gap-3 border-b border-[#DDD6C8]/70 pb-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Datumswechsler */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onSelectDate(shiftDateString(selectedDate, -1));
              }}
              className="p-1.5 rounded-lg border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#556358] transition-colors cursor-pointer interactive-spring shrink-0"
              title={isEn ? 'Previous day' : isLv ? 'Iepriekšējā diena' : 'Vorheriger Tag'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              <Calendar className="w-4 h-4 text-[#2E4736] shrink-0" />
              <span className="font-serif font-bold text-sm sm:text-base text-[#1C261F] tracking-tight whitespace-nowrap">
                {formatHumanDate(selectedDate, lang)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                hapticTap();
                onSelectDate(shiftDateString(selectedDate, 1));
              }}
              className="p-1.5 rounded-lg border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#556358] transition-colors cursor-pointer interactive-spring shrink-0"
              title={isEn ? 'Next day' : isLv ? 'Nākamā diena' : 'Nächster Tag'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isViewingToday && (
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  onSelectDate(todayStr);
                }}
                className="text-[11px] font-semibold text-[#2E4736] bg-[#EAF0EB] hover:bg-[#D5E3D8] px-2.5 py-1 rounded-full transition-colors cursor-pointer interactive-spring font-tabular whitespace-nowrap shrink-0"
              >
                {t.toToday}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onSwitchToDashboard}
            className="text-xs font-medium text-[#556358] hover:text-[#1C261F] bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] px-3 py-1.5 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs whitespace-nowrap shrink-0"
          >
            <span>Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. WHY & WHO AM I? (Vision & Identity Anchor) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#556358] px-1">
          <span className="flex items-center gap-1.5">
            <Anchor className="w-3.5 h-3.5 text-emerald-800" />
            <span>{isEn ? '1. Why & Who Am I?' : isLv ? '1. Kāpēc un kas es esmu?' : '1. Warum & Wer bin ich?'}</span>
          </span>
          <button
            onClick={onSwitchToDashboard}
            className="text-stone-500 hover:text-emerald-800 text-[10px] font-medium transition-colors cursor-pointer"
          >
            {isEn ? 'Customize Vision Board →' : isLv ? 'Pielāgot vīzijas dēli →' : 'Vision Board anpassen →'}
          </button>
        </div>

        {dailyAnchor ? (
          <div className="rooted-card-premium overflow-hidden shadow-xs relative group border border-[#DDD6C8]/80 bg-white">
            <div className="relative aspect-[16/7] sm:aspect-[21/8] w-full overflow-hidden bg-stone-900">
              <img
                src={dailyAnchor.imageUrl}
                alt={dailyAnchor.title}
                className="w-full h-full object-cover opacity-85 group-hover:scale-101 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-5 text-white space-y-1">
                <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-300">
                  {isEn ? 'Daily Vision Anchor' : isLv ? 'Dienas vīzijas enkurs' : 'Täglicher Visions-Anker'}
                </span>
                <h2 className="text-base sm:text-lg font-serif font-bold text-white leading-tight drop-shadow-sm">
                  {dailyAnchor.title}
                </h2>
                {dailyAnchor.description && (
                  <p className="text-xs text-stone-200 line-clamp-2 drop-shadow-sm font-editorial">
                    {dailyAnchor.description}
                  </p>
                )}
              </div>
            </div>

            {/* Identity Statement & Values */}
            <div className="p-4 bg-[#FAF7F2] border-t border-[#DDD6C8]/60 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-editorial italic text-stone-800 text-xs sm:text-sm leading-relaxed">
                    {isEn
                      ? `"${identity.targetIdentity || 'A conscious, courageous creator and grounded leader acting from inner calm.'}"`
                      : `„${identity.targetIdentity || 'Ein bewusster, mutiger Schöpfer und geerdeter Leader, der aus innerer Ruhe handelt.'}“`}
                  </p>
                  {identity.values && identity.values.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {identity.values.map((val, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3]/60 font-tabular"
                        >
                          {val}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rooted-card-premium overflow-hidden bg-white border border-[#DDD6C8]">
            <div className="relative h-28 sm:h-36 w-full overflow-hidden bg-stone-900">
              <img
                src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80"
                alt={isEn ? 'Calm forest symbolizing grounded roots' : 'Ruhiger Wald als Symbol für Verwurzelung'}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                <Compass className="w-4 h-4" />
                <span>{isEn ? 'Your Identity Anchor' : isLv ? 'Tavs identitātes enkurs' : 'Dein Identitäts-Anker'}</span>
              </div>
              <p className="font-editorial italic text-sm text-stone-800 leading-relaxed">
                {isEn
                  ? `"${identity.targetIdentity || 'A conscious, courageous creator and grounded leader acting from inner calm.'}"`
                  : `„${identity.targetIdentity || 'Ein bewusster, mutiger Schöpfer und geerdeter Leader, der aus innerer Ruhe handelt.'}“`}
              </p>
              {identity.values && identity.values.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {identity.values.map((val, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0EB] text-[#203626] font-tabular"
                    >
                      {val}
                    </span>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={onSwitchToDashboard}
                className="text-xs text-emerald-800 font-semibold underline block pt-1 cursor-pointer"
              >
                {isEn ? 'Add your own image in Vision Board →' : isLv ? 'Pievienot savu attēlu Vīzijas dēlī →' : 'Eigenes Bild im Vision Board anlegen →'}
              </button>
            </div>
          </div>
        )}

        {/* Current Focus Goal */}
        {focusGoal && (
          <div className="px-4 py-2.5 rounded-xl bg-[#EDE8DE]/40 border border-[#DDD6C8]/60 flex items-center justify-between text-xs">
            <span className="text-[#556358] font-medium">{isEn ? 'Focus Direction:' : isLv ? 'Fokusa virziens:' : 'Fokus-Richtung:'}</span>
            <span className="font-semibold text-[#1C261F] text-right truncate ml-2">
              {focusGoal.title}
            </span>
          </div>
        )}
      </section>

      {/* 10-TAGE-RESET (Standardmäßig eingeklappt für ruhige Heute-Seite) */}
      <section className="rooted-card p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              hapticTap();
              setIsResetExpanded((prev) => !prev);
            }}
            aria-expanded={isResetExpanded}
            aria-controls="reset-section-panel"
            className="flex items-center gap-2 text-left text-xs font-semibold cursor-pointer"
            style={{ color: 'var(--text-main)' }}
          >
            {isResetExpanded ? (
              <ChevronUp className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
            )}
            <span>
              {state.resetSettings?.enabled
                ? isEn
                  ? `10-Day Reset · Day ${state.resetSettings.currentDay} of 10`
                  : isLv
                  ? `10 dienu Reset · ${state.resetSettings.currentDay}. diena`
                  : `10-Tage-Reset · Tag ${state.resetSettings.currentDay} von 10`
                : isEn
                ? '10-Day Reset (optional)'
                : isLv
                ? '10 dienu Reset (neobligāti)'
                : '10-Tage-Reset (optional)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              hapticTap();
              setIsGuidelinesModalOpen(true);
            }}
            className="text-[11px] font-medium underline underline-offset-2 cursor-pointer shrink-0"
            style={{ color: 'var(--text-muted)' }}
          >
            {isEn ? 'Understand Reset' : isLv ? 'Izprast Reset' : 'Reset verstehen'}
          </button>
        </div>

        {isResetExpanded && (
          <div id="reset-section-panel" className="pt-1">
            {state.resetSettings?.enabled ? (
              <ResetDayCard
                resetSettings={state.resetSettings}
                language={state.language}
                onUpdateResetSettings={onUpdateResetSettings || (() => {})}
                onSetKeyStep={onSaveCheckInKeyStep}
                onOpenSettings={onOpenSettings}
                onOpenKickoff={() => setIsKickoffModalOpen(true)}
                onOpenGuide={() => setIsWorkflowGuideOpen(true)}
                onOpenGuidelines={() => setIsGuidelinesModalOpen(true)}
                onOpenTour={() => onOpenTour?.('reset')}
                onOpenResetVideo={onOpenResetVideo}
                onSwitchToFreeMode={() =>
                  onUpdateResetSettings?.({ enabled: false })
                }
              />
      ) : (
        <div className="rooted-card-premium p-4 bg-gradient-to-r from-[#FAF7F2] to-[#EAF0EB] border border-[#BFD4C3]/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2E4736] text-amber-200 flex items-center justify-center shrink-0 shadow-xs">
              <Flame className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#1C261F] font-serif">
                  {isEn ? '10-Day Reset & Brotherhood' : isLv ? '10 dienu Reset un Brālība' : '10-Tage-Reset & Brotherhood'}
                </span>
                <span className="text-[10px] font-semibold text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full border border-[#BFD4C3]">
                  {isEn ? 'Evergreen Pilot' : isLv ? 'Evergreen pilots' : 'Evergreen-Pilot'}
                </span>
              </div>
              <p className="text-[11px] text-[#556358] line-clamp-1">
                {isEn
                  ? 'Guided 10-day process: stimulus reduction, stillness, Clean Shield & daily impulses at your own pace.'
                  : isLv
                  ? 'Vadīts 10 dienu process: stimulu mazināšana, klusums un dienas impulsi jūsu tempā.'
                  : 'Begleiteter 10-Tage-Prozess: Reizreduktion, Stille, Clean Shield & Tagesimpulse im eigenen Tempo.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setIsGuidelinesModalOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#FAF7F2] text-[#2E4736] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs interactive-spring"
              title={isEn ? 'View confirmed reset guidelines' : isLv ? 'Skatīt vadlīnijas' : 'Bestätigte Richtlinien einsehen'}
            >
              <Shield className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>{isEn ? 'Guidelines' : isLv ? 'Vadlīnijas' : 'Richtlinien'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setIsKickoffModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer interactive-spring"
            >
              <span>{isEn ? 'Start Reset' : isLv ? 'Sākt Reset' : 'Reset starten'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
          </div>
        )}
      </section>

      {/* UNIFIED TODAY FLOW: MORNING RITUALS -> DAY TIMELINE -> EVENING RITUALS */}
      <div className="space-y-6">
        {/* PHASE 1: MORNING RITUALS (Start of day) */}
        <section className="rooted-card-premium overflow-hidden bg-white border border-[#DDD6C8]/90 shadow-xs">
          <div className="px-5 py-3.5 flex items-center justify-between border-b border-[#DDD6C8]/60 bg-[#FAF7F2]/80">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                {isEn
                  ? 'Morning Rituals · Start of Day'
                  : isLv
                  ? 'Rīta rituāli · Dienas sākums'
                  : 'Morgen-Rituale · Start in den Tag'}
              </span>
            </div>
            {morningHabits.length > 0 && (
              <span className="text-[11px] font-semibold text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full font-tabular">
                {morningHabits.filter((h) => isHabitCompleted(h)).length}/{morningHabits.length}
              </span>
            )}
          </div>

          <div className="p-4 sm:p-5 space-y-2.5">
            {morningHabits.length > 0 ? (
              <div className="space-y-2">
                {morningHabits.map((habit) =>
                  renderHabitRow(
                    habit,
                    isEn ? 'Morning' : isLv ? 'Rīts' : 'Morgen',
                    'text-[10px] font-medium text-[#556358] bg-white px-2 py-0.5 rounded-full border border-[#DDD6C8]/70 shrink-0',
                    'bg-[#FAF7F2]/60'
                  )
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs text-[#556358] py-1">
                <span>
                  {isEn
                    ? 'Begin gently with stillness, breath, or your first grounding ritual.'
                    : isLv
                    ? 'Sāciet mierīgi ar klusumu, elpošanu vai pirmo rīta rituālu.'
                    : 'Starte ruhig mit Stille, Atmung oder deinem ersten Erdungs-Ritual.'}
                </span>
                <button
                  type="button"
                  onClick={onSwitchToDashboard}
                  className="text-[#2E4736] font-semibold hover:underline shrink-0 ml-2 cursor-pointer"
                >
                  {isEn ? 'Add rituals →' : isLv ? 'Pievienot →' : 'Rituale anlegen →'}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* PHASE 2: DAY TIMELINE — FOCUS TASKS & SCHEDULED ROUTINES */}
        <section className="rooted-card-premium overflow-hidden bg-white border border-[#DDD6C8]/90 shadow-xs">
          <div className="w-full px-5 py-3.5 flex items-center justify-between border-b border-[#DDD6C8]/60 bg-[#FAF7F2]/80">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setIsTasksOpen(!isTasksOpen);
              }}
              className="flex items-center gap-2 text-left cursor-pointer group"
            >
              <ListTodo className="w-4 h-4 text-[#2E4736]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F] group-hover:text-[#2E4736] transition-colors">
                {isEn
                  ? 'Day Timeline · Focus, Routines & Tasks'
                  : isLv
                  ? 'Dienas plāns · Fokuss, rutīnas un uzdevumi'
                  : 'Tages-Timeline · Fokus, Routinen & Aufgaben'}
              </span>
              <span className="text-[11px] font-semibold text-[#556358] bg-[#EDE8DE] px-2 py-0.5 rounded-full ml-1 font-tabular">
                {completedItemsCount}/{todayItems.length}
              </span>
              {isTasksOpen ? (
                <ChevronUp className="w-4 h-4 text-stone-400 group-hover:text-stone-700 ml-1" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-400 group-hover:text-stone-700 ml-1" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenTodayTimeline}
              className="text-xs text-[#2E4736] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
              title={
                isEn
                  ? 'Open full daily schedule with timeblocks'
                  : isLv
                  ? 'Atvērt pilnu dienas plānu'
                  : 'Vollständigen Tagesplan mit Uhrzeiten öffnen'
              }
            >
              <span>{isEn ? 'Full View' : isLv ? 'Pilns skats' : 'Vollansicht'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {isTasksOpen && (
            <div className="p-4 sm:p-5 space-y-5">
              {/* 2A. KEY FOCUS FOR TODAY */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#8E644D]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isEn
                        ? 'Key Focus for Today'
                        : isLv
                        ? 'Šodienas galvenais fokuss'
                        : 'Kernfokus für heute'}
                    </span>
                  </span>
                  {keyStepItem && (
                    <span className="text-[10px] text-stone-500 font-normal lowercase">
                      {keyStepItem.isCompleted
                        ? isEn
                          ? 'done'
                          : isLv
                          ? 'izpildīts'
                          : 'erledigt'
                        : isEn
                        ? 'open'
                        : isLv
                        ? 'atvērts'
                        : 'offen'}
                    </span>
                  )}
                </div>

                {displayStepText && !isEditingKeyStep ? (
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                      keyStepItem?.isCompleted
                        ? 'bg-emerald-50/70 border-emerald-300 text-stone-500'
                        : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-[#8E644D] text-[#1C261F]'
                    }`}
                  >
                    <div
                      className="space-y-0.5 flex-1 cursor-pointer"
                      onClick={() => {
                        if (keyStepItem) {
                          if (!keyStepItem.isCompleted) hapticSuccess();
                          else hapticTap();
                          onToggleCompleteItem(keyStepItem.id);
                        } else {
                          hapticSuccess();
                          handleKeyStepSubmit(displayStepText);
                        }
                      }}
                    >
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          keyStepItem?.isCompleted ? 'line-through text-stone-400' : ''
                        }`}
                      >
                        {displayStepText}
                      </p>
                      <span className="text-[11px] text-[#556358]">
                        {keyStepItem?.isCompleted
                          ? isEn
                            ? 'Accomplished'
                            : isLv
                            ? 'Paveikts'
                            : 'Vollbracht'
                          : isEn
                          ? 'Click to complete'
                          : isLv
                          ? 'Noklikšķiniet, lai pabeigtu'
                          : 'Klicke zum Abhaken'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={getGoogleCalendarIntentUrl(
                          keyStepItem || {
                            title: displayStepText,
                            date: selectedDate,
                            notes: 'Tagesfokus aus Rooted Minimalistic Mode',
                          }
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-stone-400 hover:text-[#2E4736] rounded-lg hover:bg-stone-100 transition-colors cursor-pointer inline-flex items-center interactive-spring"
                        title={
                          isEn
                            ? 'Add to Google Calendar'
                            : 'In Google Kalender eintragen (inkl. Push-Erinnerung)'
                        }
                      >
                        <Calendar className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          hapticTap();
                          setKeyStepInput(displayStepText);
                          setIsEditingKeyStep(true);
                        }}
                        className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer interactive-spring"
                        title={isEn ? 'Edit focus step' : 'Schritt bearbeiten'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (keyStepItem) {
                            if (!keyStepItem.isCompleted) hapticSuccess();
                            else hapticTap();
                            onToggleCompleteItem(keyStepItem.id);
                          } else {
                            hapticSuccess();
                            handleKeyStepSubmit(displayStepText);
                          }
                        }}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 cursor-pointer interactive-spring ${
                          keyStepItem?.isCompleted
                            ? 'bg-emerald-600 text-white rooted-glow-emerald'
                            : 'border border-stone-300 bg-white hover:border-emerald-500'
                        }`}
                      >
                        {keyStepItem?.isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-2">
                    <p className="text-xs text-[#556358]">
                      {isEn
                        ? 'What is the one doable step that truly makes a difference today?'
                        : isLv
                        ? 'Kāds ir viens reālistisks solis, kas šodien patiešām rada atšķirību?'
                        : 'Was ist der eine machbare Schritt, der heute wirklich einen Unterschied macht?'}
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder={
                          isEn
                            ? 'e.g., Set up workspace & focus for 20 min...'
                            : 'z. B. Kamera aufstellen & 5 Min frei über Buch-Kapitel sprechen...'
                        }
                        value={keyStepInput}
                        onChange={(e) => setKeyStepInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            hapticSuccess();
                            handleKeyStepSubmit(keyStepInput);
                          }
                        }}
                        className="rooted-input flex-1 text-xs px-3.5 py-2 rounded-xl font-medium bg-white"
                      />
                      <VoiceInputButton
                        onTranscript={(text) => {
                          hapticSuccess();
                          handleKeyStepSubmit(text);
                        }}
                        whisperApiKey={state.aiSettings?.whisperApiKey}
                        whisperProvider={state.aiSettings?.whisperProvider || 'groq'}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          hapticSuccess();
                          handleKeyStepSubmit(keyStepInput);
                        }}
                        disabled={!keyStepInput.trim()}
                        className="px-3.5 py-2 bg-[#2E4736] text-white text-xs font-semibold rounded-xl disabled:opacity-40 cursor-pointer interactive-spring"
                      >
                        {isEn ? 'Set' : isLv ? 'Noteikt' : 'Festlegen'}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAGES-IMPULS & MORGEN-CHECK-IN (Issues #35, #41, #44, #47) */}
                {(() => {
                  const hasConfiguredApiKey = Boolean(
                    state.aiSettings?.apiKey && state.aiSettings.apiKey.trim().length > 5
                  );
                  const isCustomOpenRouter =
                    state.aiSettings?.provider === 'openrouter' ||
                    Boolean(state.aiSettings?.apiKey?.startsWith('sk-or-'));
                  const providerKey: 'openrouter' | 'openai' = isCustomOpenRouter
                    ? 'openrouter'
                    : 'openai';
                  const providerDisplayName = isCustomOpenRouter ? 'OpenRouter' : 'OpenAI';

                  const isCloudAiActive =
                    hasConfiguredApiKey &&
                    !usedLocalImpulseFallback &&
                    hasAiProviderConsent(providerKey, state.aiSettings, state.aiConsent);

                  const effectiveCheckIn: DailyCheckIn = checkIn || {
                    date: selectedDate,
                    presentAndNeeded: '',
                    keyStep: displayStepText,
                    updatedAt: '',
                  };

                  const explanation = buildAiImpulseExplanation(
                    {
                      ...effectiveCheckIn,
                      keyStep: effectiveCheckIn.keyStep || displayStepText,
                    },
                    isCloudAiActive,
                    providerDisplayName,
                    lang
                  );

                  const runImpulse = async (allowCloud: boolean) => {
                    setIsGeneratingImpulse(true);
                    setImpulseDismissedMsg(false);
                    try {
                      const effectiveAi: AiSettings =
                        allowCloud && state.aiSettings
                          ? state.aiSettings
                          : { provider: state.aiSettings?.provider || 'openrouter', apiKey: '' };

                      setUsedLocalImpulseFallback(!allowCloud || !hasConfiguredApiKey);

                      const advice = await fetchPersonalizedAiAdvice({
                        aiSettings: effectiveAi,
                        energyLevel: effectiveCheckIn.energyLevel,
                        presentAndNeeded:
                          effectiveCheckIn.presentAndNeeded || effectiveCheckIn.feeling || '',
                        keyStep: effectiveCheckIn.keyStep || displayStepText,
                        language: lang,
                      });

                      onSaveCheckIn?.({
                        ...effectiveCheckIn,
                        keyStep: effectiveCheckIn.keyStep || displayStepText,
                        aiAdvice: advice,
                        updatedAt: new Date().toISOString(),
                      });
                    } finally {
                      setIsGeneratingImpulse(false);
                    }
                  };

                  const handleImpulseClick = () => {
                    if (
                      hasConfiguredApiKey &&
                      !hasAiProviderConsent(providerKey, state.aiSettings, state.aiConsent)
                    ) {
                      setShowImpulseConsentPrompt(true);
                      return;
                    }
                    runImpulse(hasConfiguredApiKey);
                  };

                  const handleDismissTodayImpulse = () => {
                    setImpulseDismissedMsg(true);
                    onSaveCheckIn?.({
                      ...effectiveCheckIn,
                      aiAdvice: undefined,
                      updatedAt: new Date().toISOString(),
                    });
                    onLogAiFeedback?.({
                      id: `feedback-${selectedDate}-${Date.now()}`,
                      date: selectedDate,
                      reason: 'dismissed',
                    });
                  };

                  return (
                    <div className="pt-2 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={handleImpulseClick}
                            disabled={isGeneratingImpulse}
                            className="px-3 py-1.5 rounded-xl bg-[#EAF0EB] hover:bg-[#D5E3D8] text-[#2E4736] border border-[#BFD4C3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isGeneratingImpulse ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
                            )}
                            <span>{isGeneratingImpulse ? t.aiAdviceLoading : t.aiAdviceBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setIsCheckInExpanded((prev) => !prev)}
                            aria-expanded={isCheckInExpanded}
                            className="text-xs font-medium text-[#556358] hover:text-[#1C261F] underline underline-offset-2 cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>
                              {isEn
                                ? 'Morning Check-in (Energy & State)'
                                : isLv
                                ? 'Rīta čekins (Enerģija un stāvoklis)'
                                : 'Morgen-Check-in (Energie & Zustand)'}
                            </span>
                            {isCheckInExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* #35 Explicit Consent Prompt */}
                      {showImpulseConsentPrompt && (
                        <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#2E4736]/40 space-y-2.5 text-xs animate-fade-in">
                          <div className="flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <p className="font-bold text-[#1C261F]">
                                {isEn
                                  ? `Consent for External AI Impulse (${providerDisplayName})`
                                  : isLv
                                  ? `Piekrišana ārējam AI impulsam (${providerDisplayName})`
                                  : `Einwilligung für externen KI-Impuls (${providerDisplayName})`}
                              </p>
                              <p className="text-[11px] text-[#556358] leading-relaxed">
                                {isEn
                                  ? `Only these 3 fields from today are sent to ${providerDisplayName}: Energy (Energie), Today's State (Heutiger Zustand), and Key Step (Kernschritt). Your name, values, and beliefs are never sent.`
                                  : isLv
                                  ? `Uz ${providerDisplayName} tiek nosūtīti tikai šie 3 šodienas lauki: Enerģija (Energie), Šodienas stāvoklis (Heutiger Zustand) un Galvenais solis (Kernschritt).`
                                  : `Es werden ausschließlich diese 3 heutigen Angaben an ${providerDisplayName} gesendet: Energie, Heutiger Zustand und Kernschritt (ohne Namen, Werte oder Glaubenssätze).`}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setAiProviderConsent(providerKey, true);
                                onGiveAiConsent?.(providerKey);
                                setShowImpulseConsentPrompt(false);
                                runImpulse(true);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold cursor-pointer"
                            >
                              {isEn
                                ? `Consent & send to ${providerDisplayName}`
                                : isLv
                                ? `Piekrist un sūtīt uz ${providerDisplayName}`
                                : `Zustimmen & an ${providerDisplayName} senden`}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowImpulseConsentPrompt(false);
                                runImpulse(false);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-[#1C261F] text-xs font-medium cursor-pointer"
                            >
                              {isEn
                                ? 'Use local impulse instead'
                                : isLv
                                ? 'Izmantot lokālo impulsu'
                                : 'Stattdessen lokalen Impuls nutzen'}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* #47 Calm confirmation when dismissed */}
                      {impulseDismissedMsg && !checkIn?.aiAdvice && (
                        <div className="p-2.5 rounded-xl bg-stone-100 border border-[#DDD6C8] text-[11px] text-[#556358] flex items-center justify-between">
                          <span>
                            {isEn
                              ? 'Impulse dismissed — thank you for your note.'
                              : isLv
                              ? 'Impulss noraidīts — paldies par norādi.'
                              : 'Impuls verworfen — danke für den Hinweis'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setImpulseDismissedMsg(false)}
                            className="text-stone-400 hover:text-stone-700 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* #41 Badge, #44 Warum dieser Impuls? & #47 Passt nicht */}
                      {checkIn?.aiAdvice && !isCheckInExpanded && (
                        <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#BFD4C3] space-y-2 animate-fade-in">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#2E4736] border border-[#BFD4C3]">
                                {explanation.badgeLabel}
                              </span>
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white text-[#556358] border border-[#DDD6C8]">
                                {isEn ? 'Draft suggestion' : isLv ? 'Melnraksts' : 'Entwurf / Vorschlag'}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={handleDismissTodayImpulse}
                              className="text-[11px] font-medium text-stone-500 hover:text-rose-700 bg-white hover:bg-rose-50 px-2.5 py-1 rounded-lg border border-[#DDD6C8] transition-colors cursor-pointer inline-flex items-center gap-1"
                            >
                              <X className="w-3 h-3" />
                              <span>{isEn ? 'Does not fit' : isLv ? 'Neder' : 'Passt nicht'}</span>
                            </button>
                          </div>

                          <p className="text-xs sm:text-sm font-serif italic text-[#1C261F] leading-relaxed">
                            „{checkIn.aiAdvice}“
                          </p>

                          <p className="text-[11px] text-[#556358] leading-snug pt-1 border-t border-[#DDD6C8]/60">
                            {explanation.whyText}
                          </p>
                        </div>
                      )}

                      {/* Collapsible Full DailyCheckInCard */}
                      {isCheckInExpanded && onSaveCheckIn && (
                        <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8] animate-fade-in">
                          <DailyCheckInCard
                            date={selectedDate}
                            checkIn={checkIn}
                            language={lang}
                            aiSettings={state.aiSettings}
                            aiConsent={state.aiConsent}
                            onSaveCheckIn={onSaveCheckIn}
                            onTransferKeyStep={onSaveCheckInKeyStep}
                            onGiveAiConsent={onGiveAiConsent}
                            onLogAiFeedback={onLogAiFeedback}
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* 2B. SCHEDULED ROUTINES & CORE COMMITMENTS */}
              {(activeCommitments.length > 0 || dayHabits.length > 0) && (
                <div className="space-y-2.5 pt-3 border-t border-[#DDD6C8]/60">
                  <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#556358]">
                    <span className="flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5 text-[#2E4736]" />
                      <span>
                        {isEn
                          ? 'Active Commitments & Day Routines'
                          : isLv
                          ? 'Aktīvās apņemšanās un dienas rutīnas'
                          : 'Aktive Commitments & Tages-Routinen'}
                      </span>
                    </span>
                    <span className="text-[10px] font-normal lowercase text-stone-500 hidden sm:inline">
                      {isEn
                        ? 'Not logged = Pause, never failure'
                        : isLv
                        ? 'Nav atzīmēts = Pauze, nevis neveiksme'
                        : 'Nicht erfasst = Pause, kein Versagen'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activeCommitments.map((c) => {
                      const log: CommitmentLog = c.logs[selectedDate] || {};
                      const isRecorded = Boolean(log.recorded);
                      const isSmallUsed = Boolean(log.completedSmallVersion);

                      return (
                        <div
                          key={c.id}
                          className="p-3.5 rounded-xl border border-[#DDD6C8]/90 bg-[#FAF7F2]/60 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (!isRecorded) hapticSuccess();
                                else hapticTap();
                                onToggleCommitmentAction(c.id, 'recorded', selectedDate);
                              }}
                              className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                            >
                              <div
                                className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                  isRecorded
                                    ? 'bg-emerald-600 text-white'
                                    : 'border border-stone-300 bg-white'
                                }`}
                              >
                                {isRecorded && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  {getCommitmentIcon(c)}
                                  <span
                                    className={`text-xs sm:text-sm font-semibold truncate ${
                                      isRecorded ? 'line-through text-stone-400' : 'text-[#1C261F]'
                                    }`}
                                  >
                                    {c.title}
                                  </span>
                                </div>
                                {c.nextConcreteAction && (
                                  <p className="text-[11px] text-[#556358] truncate">
                                    {c.nextConcreteAction}
                                  </p>
                                )}
                              </div>
                            </button>

                            <span className="text-[10px] font-medium text-stone-500 bg-white px-2 py-0.5 rounded-full border border-[#DDD6C8]/60 shrink-0 font-tabular">
                              {c.frequency === 'daily'
                                ? t.frequencyDaily
                                : isEn
                                ? 'Rhythm'
                                : isLv
                                ? 'Ritms'
                                : 'Rhythmus'}
                            </span>
                          </div>

                          {c.smallVersion && (
                            <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-[#DDD6C8]/40">
                              <span className="text-[#556358]">
                                {isEn ? 'Low energy?' : isLv ? 'Maz enerģijas?' : 'Wenig Energie?'}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isSmallUsed) hapticSuccess();
                                  else hapticTap();
                                  onToggleCommitmentAction(
                                    c.id,
                                    'completedSmallVersion',
                                    selectedDate
                                  );
                                }}
                                className={`px-2 py-0.5 rounded-lg font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                                  isSmallUsed
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : 'bg-white text-[#556358] border border-[#DDD6C8] hover:bg-stone-100'
                                }`}
                              >
                                {isSmallUsed && <Check className="w-3 h-3 text-amber-700" />}
                                <span>
                                  {isEn
                                    ? `Mini: "${c.smallVersion}"`
                                    : isLv
                                    ? `Mini: „${c.smallVersion}“`
                                    : `Mini: „${c.smallVersion}“`}
                                </span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {dayHabits.map((habit) =>
                      renderHabitRow(
                        habit,
                        habit.routineType === 'business'
                          ? 'Business'
                          : isEn
                          ? 'Routine'
                          : isLv
                          ? 'Rutīna'
                          : 'Routine',
                        'text-[10px] font-medium text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full shrink-0',
                        'bg-white'
                      )
                    )}
                  </div>
                </div>
              )}

              {/* 2C. TIMELINE TASKS & APPOINTMENTS */}
              <div className="space-y-3 pt-3 border-t border-[#DDD6C8]/60">
                <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#556358]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>
                      {isEn
                        ? 'Timeline & To-Dos'
                        : isLv
                        ? 'Laika skala & Uzdevumi'
                        : 'Timeline & To-Dos'}
                    </span>
                  </span>
                </div>

                {todayItems.length === 0 ? (
                  <div className="text-center py-5 px-3 space-y-3 bg-[#FAF7F2] rounded-2xl border border-dashed border-[#DDD6C8]">
                    <div className="w-10 h-10 rounded-full bg-white border border-[#DDD6C8] flex items-center justify-center mx-auto text-[#2E4736]">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-[#1C261F]">
                        {isEn
                          ? 'Space for what matters today'
                          : isLv
                          ? 'Vieta tam, kas šodien svarīgs'
                          : 'Für heute ist genug getan. Der Rest darf warten.'}
                      </h4>
                      <p className="text-xs text-[#556358] max-w-sm mx-auto">
                        {isEn
                          ? 'If you want to add one gentle step, you can do so below — no pressure.'
                          : isLv
                          ? 'Ja vēlies pievienot vienu mierīgu soli, vari to izdarīt zemāk – bez spiediena.'
                          : 'Wenn du noch einen ruhigen Schritt hinzufügen möchtest, kannst du ihn hier eintragen.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onRestoreSampleItems(selectedDate)}
                        className="px-3 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>
                          {isEn
                            ? 'Load sample schedule'
                            : isLv
                            ? 'Ielādēt parauga grafiku'
                            : 'Beispiel-Tagesablauf laden'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAddingTask(true)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-xs font-medium text-[#1C261F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#2E4736]" />
                        <span>
                          {isEn ? 'Add task' : isLv ? 'Pievienot uzdevumu' : 'Aufgabe hinzufügen'}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(showExtraTodayItems ? sortedTodayItems : sortedTodayItems.slice(0, 3)).map((item) => {
                      const goal = getGoalForItem(item.goalId);
                      const tomorrowDate = shiftDateString(selectedDate, 1);

                      return (
                        <div
                          key={item.id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                            item.isCompleted
                              ? 'bg-stone-50/80 border-[#DDD6C8]/60 text-stone-400'
                              : item.isKeyFocus
                              ? 'bg-amber-50/50 border-amber-200 text-[#1C261F]'
                              : 'bg-white border-[#DDD6C8] hover:border-stone-300 text-[#1C261F]'
                          }`}
                        >
                          {/* Checkbox & Titel */}
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (!item.isCompleted) hapticSuccess();
                                else hapticTap();
                                onToggleCompleteItem(item.id);
                              }}
                              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer interactive-spring ${
                                item.isCompleted
                                  ? 'bg-[#2E4736] text-white rooted-glow-emerald'
                                  : 'border border-stone-300 bg-white hover:border-[#2E4736]'
                              }`}
                            >
                              {item.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </button>

                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex items-center flex-wrap gap-1.5">
                                <span
                                  onClick={() => {
                                    if (!item.isCompleted) hapticSuccess();
                                    else hapticTap();
                                    onToggleCompleteItem(item.id);
                                  }}
                                  className={`text-xs sm:text-sm font-medium leading-tight cursor-pointer ${
                                    item.isCompleted ? 'line-through text-stone-400' : 'text-[#1C261F]'
                                  }`}
                                >
                                  {item.title}
                                </span>

                                {item.isKeyFocus && (
                                  <span className="text-[10px] font-semibold bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded-md">
                                    {isEn ? 'Focus' : isLv ? 'Fokuss' : 'Fokus'}
                                  </span>
                                )}
                              </div>

                              {/* Zusatzinfos (Uhrzeit, Ziel, Notiz) */}
                              <div className="flex items-center flex-wrap gap-2 text-[11px] text-[#7C8B80]">
                                {item.startTime && (
                                  <span className="flex items-center gap-1 text-[#2E4736] font-medium bg-[#EAF0EB] px-1.5 py-0.2 rounded font-tabular">
                                    <Clock className="w-3 h-3" />
                                    {item.startTime}
                                    {item.endTime ? ` – ${item.endTime}` : ''}
                                  </span>
                                )}

                                {goal && (
                                  <span
                                    className="px-1.5 py-0.2 rounded text-[10px] font-medium truncate max-w-[130px]"
                                    style={{
                                      backgroundColor: goal.color ? `${goal.color}20` : '#EDE8DE',
                                      color: goal.color || '#556358',
                                    }}
                                  >
                                    {goal.title}
                                  </span>
                                )}

                                {item.notes && (
                                  <span className="truncate max-w-[150px] italic font-editorial">
                                    {item.notes}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Actions per task: Move, Calendar & Delete */}
                          <div className="flex items-center gap-1 shrink-0">
                            <a
                              href={getGoogleCalendarIntentUrl(item)}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded text-stone-400 hover:text-[#2E4736] hover:bg-stone-100 transition-colors inline-flex items-center interactive-spring"
                              title={
                                isEn
                                  ? 'Open & save in Google Calendar (incl. reminder)'
                                  : 'In Google Kalender öffnen & speichern (inkl. Push-Erinnerung)'
                              }
                            >
                              <Calendar className="w-3.5 h-3.5" />
                            </a>

                            {!item.isCompleted && (
                              <button
                                type="button"
                                onClick={() => {
                                  hapticTap();
                                  onMoveItemDate(item.id, tomorrowDate);
                                }}
                                className="p-1 rounded text-stone-400 hover:text-[#2E4736] hover:bg-stone-100 text-[10px] font-medium transition-colors interactive-spring"
                                title={t.moveToTomorrow}
                              >
                                <span className="hidden sm:inline">
                                  {isEn ? 'Tomorrow →' : isLv ? 'Rīt →' : 'Morgen →'}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 sm:hidden" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                hapticTap();
                                onDeleteItem(item.id);
                              }}
                              className="p-1 rounded text-stone-300 hover:text-rose-600 hover:bg-rose-50 transition-colors interactive-spring"
                              title={t.delete}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {sortedTodayItems.length > 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          hapticTap();
                          setShowExtraTodayItems((prev) => !prev);
                        }}
                        aria-expanded={showExtraTodayItems}
                        className="w-full py-2 px-3 rounded-xl border border-dashed border-[#DDD6C8] text-xs font-medium text-[#556358] hover:text-[#1C261F] hover:bg-[#FAF7F2] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {showExtraTodayItems ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>
                              {isEn ? 'Show fewer' : isLv ? 'Rādīt mazāk' : 'Weniger anzeigen'}
                            </span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>
                              {isEn
                                ? `When there is still room (${sortedTodayItems.length - 3})`
                                : isLv
                                ? `Ja vēl ir vieta (${sortedTodayItems.length - 3})`
                                : `Wenn noch Raum ist (${sortedTodayItems.length - 3})`}
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {/* Quick input / form for new task */}
                {isAddingTask ? (
                  <form
                    onSubmit={handleQuickAddTask}
                    className="p-3 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-2.5 animate-fade-in"
                  >
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder={
                          isEn
                            ? 'New task or to-do...'
                            : isLv
                            ? 'Jauns uzdevums...'
                            : 'Neue Aufgabe oder To-Do...'
                        }
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="rooted-input flex-1 text-xs px-3 py-2 bg-white"
                        autoFocus
                      />
                      <input
                        type="time"
                        value={newTaskTime}
                        onChange={(e) => setNewTaskTime(e.target.value)}
                        className="rooted-input text-xs px-2.5 py-2 bg-white w-full sm:w-28 text-stone-600"
                        title={isEn ? 'Optional time' : isLv ? 'Neobligāts laiks' : 'Optionale Uhrzeit'}
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingTask(false);
                          setNewTaskTitle('');
                          setNewTaskTime('');
                        }}
                        className="px-3 py-1 rounded-lg text-xs text-stone-500 hover:bg-stone-200 transition-colors cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="submit"
                        disabled={!newTaskTitle.trim()}
                        className="px-3 py-1 rounded-lg bg-[#2E4736] text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        {isEn ? 'Add' : isLv ? 'Pievienot' : 'Hinzufügen'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingTask(true)}
                      className="text-xs font-semibold text-[#2E4736] hover:text-[#203626] inline-flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isEn
                          ? 'Add task / event'
                          : isLv
                          ? 'Pievienot uzdevumu / notikumu'
                          : 'Aufgabe / Termin eintragen'}
                      </span>
                    </button>

                    {todayItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onRestoreSampleItems(selectedDate)}
                        className="text-[11px] text-[#7C8B80] hover:text-[#2E4736] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        title={
                          isEn
                            ? 'Append usual daily schedule template'
                            : isLv
                            ? 'Pievienot parasto dienas grafika veidni'
                            : 'Gewohnte Tagesablauf-Vorlage anhängen'
                        }
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>
                          {isEn ? 'Add template' : isLv ? 'Pievienot veidni' : 'Vorlage ergänzen'}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* PHASE 3: EVENING RITUALS (Wind down & Daily Review) */}
        <section className="rooted-card-premium overflow-hidden bg-white border border-[#DDD6C8]/85 shadow-xs">
          <div className="px-5 py-3.5 flex items-center justify-between border-b border-[#DDD6C8]/60 bg-[#FAF7F2]/80">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-[#4A6B82]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                {isEn
                  ? 'Evening Rituals · Wind Down'
                  : isLv
                  ? 'Vakara rituāli · Miers'
                  : 'Abend-Rituale · Ausklang'}
              </span>
            </div>
            {eveningHabits.length > 0 && (
              <span className="text-[11px] font-semibold text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full font-tabular">
                {eveningHabits.filter((h) => isHabitCompleted(h)).length}/{eveningHabits.length}
              </span>
            )}
          </div>

          {eveningHabits.length > 0 && (
            <div className="p-4 sm:p-5 pb-3 space-y-2 border-b border-[#DDD6C8]/40">
              {eveningHabits.map((habit) =>
                renderHabitRow(
                  habit,
                  isEn ? 'Evening' : isLv ? 'Vakars' : 'Abend',
                  'text-[10px] font-medium text-[#4A6B82] bg-white px-2 py-0.5 rounded-full border border-[#DDD6C8]/70 shrink-0',
                  'bg-[#FAF7F2]/60'
                )
              )}
            </div>
          )}

          {/* Collapsible Evening Daily Review */}
          <button
            type="button"
            onClick={() => {
              hapticTap();
              setIsReviewOpen(!isReviewOpen);
            }}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Smile className="w-4 h-4 text-emerald-800" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                {isEn
                  ? 'Daily Review (Optional)'
                  : isLv
                  ? 'Dienas apskats (neobligāts)'
                  : 'Tagesrückblick (Optional)'}
              </span>
              {currentReview.whatHelped && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium font-tabular">
                  {isEn ? 'Completed' : isLv ? 'Aizpildīts' : 'Ausgefüllt'}
                </span>
              )}
            </div>
            <span className="text-xs text-stone-400">
              {isReviewOpen ? t.collapse : isEn ? 'Open' : isLv ? 'Atvērt' : 'Öffnen'}
            </span>
          </button>

          {isReviewOpen && (
            <div className="p-5 pt-2 border-t border-[#DDD6C8]/60 space-y-3 bg-[#FAF7F2]">
              <p className="text-xs text-[#556358] font-editorial">
                {t.reviewSubtitle}
              </p>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-medium text-[#1C261F] mb-1">
                    {t.helpedTitle}
                  </label>
                  <input
                    type="text"
                    value={currentReview.whatHelped || ''}
                    onChange={(e) => handleReviewChange('whatHelped', e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g., Clear mini-version, walk in the sun...'
                        : isLv
                        ? 'piem., Skaidra mini versija, pastaiga saulē...'
                        : 'z.B. Klare Mini-Version, Spaziergang in der Sonne...'
                    }
                    className="rooted-input w-full text-xs px-3 py-2 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[#1C261F] mb-1">
                    {t.observedTitle}
                  </label>
                  <input
                    type="text"
                    value={currentReview.whatObserved || ''}
                    onChange={(e) => handleReviewChange('whatObserved', e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g., Resistance faded after 2 minutes of starting...'
                        : isLv
                        ? 'piem., Pretestība pazuda pēc 2 minūtēm...'
                        : 'z.B. Widerstand vor der Kamera nach 2 Minuten verflogen...'
                    }
                    className="rooted-input w-full text-xs px-3 py-2 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[#1C261F] mb-1">
                    {t.easierTitle}
                  </label>
                  <input
                    type="text"
                    value={currentReview.whatCouldBeEasier || ''}
                    onChange={(e) => handleReviewChange('whatCouldBeEasier', e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g., Turn on phone only after my morning time for myself...'
                        : isLv
                        ? 'piem., Ieslēgt telefonu tikai pēc rīta laika sev...'
                        : 'z.B. Handy morgens erst nach der Zeit für mich selbst anschalten...'
                    }
                    className="rooted-input w-full text-xs px-3 py-2 bg-white"
                  />
                </div>

                {/* Mirror & Compass Impulse for Tomorrow */}
                <div className="pt-2 border-t border-[#DDD6C8]/60">
                  <label className="block font-semibold text-[#1C261F] mb-1">
                    {t.reviewImpulseTitle}
                  </label>
                  <p className="text-[11px] text-[#718076] mb-2 font-editorial">
                    {isEn
                      ? 'How would you like to proceed tomorrow?'
                      : isLv
                      ? 'Kā vēlaties turpināt rīt?'
                      : 'Wie möchtest du morgen vorgehen?'}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        hapticSelection();
                        handleChoiceToggle('beibehalten');
                      }}
                      className={`p-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer interactive-spring ${
                        currentReview.nextChoice === 'beibehalten'
                          ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-xs'
                          : 'bg-white text-[#2E4736] border-[#DDD6C8] hover:bg-[#EDE8DE]'
                      }`}
                    >
                      <span className="block font-bold">{t.keepCourseTitle}</span>
                      <span className="block text-[10px] opacity-80 mt-0.5">{t.keepCourseSub}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        hapticSelection();
                        handleChoiceToggle('aendern');
                      }}
                      className={`p-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer interactive-spring ${
                        currentReview.nextChoice === 'aendern'
                          ? 'bg-[#8E644D] text-white border-[#8E644D] shadow-xs'
                          : 'bg-white text-[#8E644D] border-[#DDD6C8] hover:bg-[#EDE8DE]'
                      }`}
                    >
                      <span className="block font-bold">{t.adjustStepTitle}</span>
                      <span className="block text-[10px] opacity-80 mt-0.5">{t.adjustStepSub}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        hapticSelection();
                        handleChoiceToggle('pausieren');
                      }}
                      className={`p-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer interactive-spring ${
                        currentReview.nextChoice === 'pausieren'
                          ? 'bg-[#556358] text-white border-[#556358] shadow-xs'
                          : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#EDE8DE]'
                      }`}
                    >
                      <span className="block font-bold">{t.pauseRestTitle}</span>
                      <span className="block text-[10px] opacity-80 mt-0.5">{t.pauseRestSub}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    onCopyNotion();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-xs font-semibold text-[#2E4736] flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs interactive-spring"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>
                    {isEn
                      ? 'Copy day for Notion'
                      : isLv
                      ? 'Kopēt dienu priekš Notion'
                      : 'Tag für Notion kopieren'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* 7. GUILT-FREE / GENTLE RETURN BANNER */}
      <div className="p-4 rounded-2xl bg-[#EDE8DE]/40 border border-[#DDD6C8]/70 text-xs text-[#556358] flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-[#1C261F]">
            {isEn ? 'Gentle return after interruptions' : isLv ? 'Maiga atgriešanās pēc pārtraukuma' : 'Sanfter Wiedereinstieg nach Unterbrechungen'}
          </p>
          <p className="leading-relaxed text-[11px]">
            {isEn
              ? 'If you miss a day, you lose zero progress. The chain never breaks — tomorrow you simply continue with your mini-version.'
              : isLv
              ? 'Ja izlaižat dienu, jūs nezaudējat progresu. Ķēde nepārtrūkst — rīt vienkārši turpiniet ar mini versiju.'
              : 'Wenn du einen Tag aussetzt, verlierst du keinen Fortschritt. Die Kette reißt nicht ab — du machst morgen einfach mit deiner Mini-Version weiter.'}
          </p>
        </div>
      </div>

      {/* 7b. DISMISSIBLE TODAY LERNWELT IMPULSE (Issue #30 — always at the bottom, never before check-in) */}
      {onOpenTodayLernweltImpulse && (
        state.lernwelt?.dismissedTodayHint ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onToggleDismissTodayHint?.(false);
              }}
              className="text-[11px] font-medium text-[#556358] hover:text-[#2E4736] underline underline-offset-2 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>
                {isEn
                  ? 'Show Learning World impulse again'
                  : isLv
                  ? 'Atkal rādīt Mācību pasaules impulsu'
                  : 'Lernwelt-Impuls wieder einblenden'}
              </span>
            </button>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-white border border-[#DDD6C8]/85 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[#EAF0EB] text-[#2E4736] shrink-0 mt-0.5">
                <BookOpen className="w-4 h-4 text-[#2E4736]" />
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold text-[#1C261F]">
                  {isEn
                    ? 'Next Impulse in Learning World: Pilot Meditation & Breath (4 min)'
                    : isLv
                    ? 'Nākamais impulss Mācību pasaulē: Meditācija un elpošana (4 min)'
                    : 'Nächster Impuls in der Lernwelt: Pilot Meditation & Atmung (4 Min.)'}
                </p>
                <p className="text-[11px] text-[#556358] leading-relaxed">
                  {isEn
                    ? 'Optional 4-card lesson with guided practice timer and gentle When-Then daily bridge.'
                    : isLv
                    ? 'Neobligāta 4 kāršu nodarbība ar prakses taimeri un ikdienas tiltu.'
                    : 'Freiwillige 4-Karten-Lektion mit Übungstimer und sanfter Wenn-Dann-Alltagsbrücke.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  hapticSelection();
                  onOpenTodayLernweltImpulse();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <span>{isEn ? 'Open lesson' : isLv ? 'Atvērt nodarbību' : 'Lektion öffnen'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {onToggleDismissTodayHint && (
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    onToggleDismissTodayHint(true);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  {isEn ? 'Dismiss' : isLv ? 'Paslēpt' : 'Ausblenden'}
                </button>
              )}
            </div>
          </div>
        )
      )}

      {/* 8. RESET KICKOFF MODAL */}
      <ResetKickoffModal
        isOpen={isKickoffModalOpen}
        onClose={() => setIsKickoffModalOpen(false)}
        language={state.language}
        currentLevel={state.resetSettings?.level || 1}
        existingHabitsCount={state.habits?.length || 0}
        onOpenGuidelines={() => setIsGuidelinesModalOpen(true)}
        onConfirmKickoff={(level, habitsToApply, commitmentsToApply) => {
          if (onKickoffReset) {
            onKickoffReset(level, habitsToApply, commitmentsToApply);
          } else {
            onUpdateResetSettings?.({
              enabled: true,
              level,
              startDate: state.resetSettings?.startDate || getLocalDateString(),
            });
          }
        }}
      />

      {/* 8b. RESET GUIDELINES MODAL */}
      <ResetGuidelinesModal
        isOpen={isGuidelinesModalOpen}
        onClose={() => setIsGuidelinesModalOpen(false)}
        language={state.language}
        onOpenKickoff={() => {
          setIsGuidelinesModalOpen(false);
          setIsKickoffModalOpen(true);
        }}
      />

      {/* 9. ROOTED DAILY WORKFLOW GUIDE MODAL */}
      {isWorkflowGuideOpen && (
        <RootedWorkflowGuide
          language={state.language}
          isModal={true}
          onClose={() => setIsWorkflowGuideOpen(false)}
        />
      )}
    </div>
  );
};

export default MinimalisticModeView;
