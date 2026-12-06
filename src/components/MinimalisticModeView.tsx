import React, { useState } from 'react';
import {
  RootedState,
  Commitment,
  DailyCheckIn,
  DailyReview,
  TimelineItem,
  ResetSettings,
  Habit,
  ResetCustomChallenge,
} from '../types';
import {
  formatHumanDate,
  shiftDateString,
  getLocalDateString,
} from '../utils/date';
import { getT } from '../utils/i18n';
import { hapticTap, hapticSuccess } from '../utils/haptics';
import {
  isHabitDoneOnDate,
  getCompletedStepsOnDate,
} from '../utils/habitSteps';
import { isHabitDueOnDate, getHabitConsistency } from '../utils/habitConsistency';
import { sortHabitsByTime } from '../utils/habitSchedule';
import { todosVisibleOnDate } from '../utils/dayTodos';
import { calculateSkillTree } from '../utils/skillTree';
import { getHabitGameStat, getHabitGameStatLabel, SHOW_GAME_STATS } from '../utils/habitGameXp';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Link2,
  ListChecks,
  Flame,
  Shield,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { DailyCheckInCard } from './DailyCheckInCard';
import { DailyReviewCard } from './DailyReviewCard';
import { TreeMetaphor } from './TreeMetaphor';
import { ResetDayCard } from './ResetDayCard';
import { ResetKickoffModal } from './ResetKickoffModal';
import { RootedSheet } from './RootedSheet';
import { ResetGuidelinesModal } from './ResetGuidelinesModal';
import { RootedWorkflowGuide } from './RootedWorkflowGuide';
import { PracticeEntry } from './RootedVideoSections';
import { PageAnchor } from './PageAnchor';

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
  onAddTodo: (text: string, date: string) => void;
  onToggleTodo: (todoId: string, date: string) => void;
  onUpdateTodo: (todoId: string, text: string) => void;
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
  onOpenCompass: () => void;
  onOpenRoutines: () => void;
  onOpenTodayTimeline: () => void;
  onCopyNotion: () => void;
  onOpenOnboarding?: () => void;
  onUpdateResetSettings?: (updated: Partial<ResetSettings>) => void;
  onOpenSettings?: () => void;
  onKickoffReset?: (
    level: 1 | 2,
    habits: Habit[],
    commitments: Commitment[],
    selectedChallengeIds: string[],
    customChallenges: ResetCustomChallenge[]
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
  onToggleCommitmentAction: _onToggleCommitmentAction,
  onToggleHabit,
  onToggleHabitStep,
  onAddTodo,
  onToggleTodo,
  onUpdateTodo,
  onToggleCompleteItem: _onToggleCompleteItem,
  onDeleteItem: _onDeleteItem,
  onMoveItemDate: _onMoveItemDate,
  onSaveItem: _onSaveItem,
  onRestoreSampleItems: _onRestoreSampleItems,
  onSaveCheckInKeyStep,
  onSaveCheckIn,
  onSaveReview,
  onOpenRoutines,
  onOpenTodayTimeline: _onOpenTodayTimeline,
  onCopyNotion,
  onUpdateResetSettings,
  onOpenSettings,
  onKickoffReset,
  onOpenTour,
  onOpenResetVideo,
  onOpenTodayLernweltImpulse: _onOpenTodayLernweltImpulse,
  onToggleDismissTodayHint: _onToggleDismissTodayHint,
}) => {
  const lang = state.language || 'de';
  const t = getT(lang);
  const isEn = languageIsEn(lang);
  const isLv = lang === 'lv';

  function languageIsEn(l: string) {
    return l === 'en';
  }

  const [todoDraft, setTodoDraft] = useState('');
  const [isMorningModalOpen, setIsMorningModalOpen] = useState(false);
  const [isEveningModalOpen, setIsEveningModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isKickoffModalOpen, setIsKickoffModalOpen] = useState(false);
  const [kickoffPurpose, setKickoffPurpose] = useState<'start' | 'extend'>('start');
  const [isWorkflowGuideOpen, setIsWorkflowGuideOpen] = useState(false);
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);
  const [optimisticHabits, setOptimisticHabits] = useState<Record<string, boolean>>({});
  const [expandedStepsByHabit, setExpandedStepsByHabit] = useState<Record<string, boolean>>({});

  const todayStr = getLocalDateString();
  const isViewingToday = selectedDate === todayStr;

  const allHabits = state.habits || [];
  const allHabitsById = new Map<string, Habit>(allHabits.map((h) => [h.id, h]));
  const skillsById = new Map(calculateSkillTree(state).map((skill) => [skill.id, skill]));

  const relevantHabits = sortHabitsByTime(
    allHabits.filter((habit) => isHabitDueOnDate(habit, selectedDate))
  );
  const visibleTodos = todosVisibleOnDate(state.todos || [], selectedDate);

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
                  className={`min-w-0 whitespace-normal break-words text-xs sm:text-sm font-medium ${
                    done ? 'line-through text-[#7C8B80]' : 'text-[#1C261F]'
                  }`}
                >
                  {habit.title}
                </span>
              </div>

              {done ? (
                <span className="text-[10px] text-[var(--text-muted)] font-medium block mt-0.5">
                  {habit.linkedValueIds?.[0] || (isEn ? 'Value missing' : isLv ? 'Trūkst vērtības' : 'Wert fehlt')}
                  {' · '}
                  {(habit.linkedSkillIds || (habit.linkedSkillId ? [habit.linkedSkillId] : []))
                    .slice(0, 2)
                    .map((id) => skillsById.get(id)?.title)
                    .filter(Boolean)
                    .join(', ') ||
                    (isEn ? 'Skill missing' : isLv ? 'Trūkst prasmes' : 'Skill fehlt')}
                  {SHOW_GAME_STATS && <> · {getHabitGameStatLabel(getHabitGameStat(habit.routineType), lang)}</>}
                </span>
              ) : habit.linkedValueIds && habit.linkedValueIds.length > 0 ? (
                <span className="text-[10px] text-emerald-800 font-medium block mt-0.5">
                  {habit.linkedValueIds.join(' · ')}
                </span>
              ) : null}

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
                <span>{`${completedStepIds.length}/${sortedSteps.length}`}</span>
                {isStepsExpanded ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}

            {phaseBadgeLabel ? <span className={phaseBadgeClass}>{phaseBadgeLabel}</span> : null}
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

      </div>
    );
  };

  const checkIn = state.checkIns[selectedDate];
  const morningRoutine = allHabitsById.get('reset-habit-stillness');

  // 5. Heutiger Rückblick
  const currentReview = state.reviews[selectedDate] || {
    date: selectedDate,
    whatHelped: '',
    whatObserved: '',
    whatCouldBeEasier: '',
    updatedAt: '',
  };

  const commitTodoDraft = () => {
    const trimmed = todoDraft.trim();
    if (!trimmed) return;
    onAddTodo(trimmed, selectedDate);
    setTodoDraft('');
  };

  const hasMorningCheckIn = Boolean(
    checkIn &&
      (checkIn.presentAndNeeded || checkIn.feeling || checkIn.keyStep || checkIn.energyLevel ||
        checkIn.morningPagesDone || checkIn.morningRoutineDone || checkIn.workoutDone)
  );
  const hasEveningReview = Boolean(
    currentReview.whatObserved ||
      currentReview.eveningGratitude ||
      currentReview.learned ||
      currentReview.whatHelped
  );

  return (
    <div className="w-full space-y-5 py-4 animate-fade-in text-[var(--text-main)]">
      {/* 1. Kompakter Header: Datum & optionaler 10-Tage-Reset */}
      <div className="flex items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              hapticTap();
              onSelectDate(shiftDateString(selectedDate, -1));
            }}
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)] text-[var(--text-muted)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={isEn ? 'Previous day' : isLv ? 'Iepriekšējā diena' : 'Vorheriger Tag'}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 px-2 min-w-0">
            <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="font-serif font-semibold text-sm sm:text-base tracking-tight whitespace-nowrap truncate">
              {formatHumanDate(selectedDate, lang)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              hapticTap();
              onSelectDate(shiftDateString(selectedDate, 1));
            }}
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)] text-[var(--text-muted)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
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
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--bg-accent-soft)', color: 'var(--accent)' }}
            >
              {t.toToday}
            </button>
          )}
        </div>

        {/* Kompakter Reset-Button (öffnet eigene Reset-Ansicht im Modal) */}
        <button
          type="button"
          onClick={() => {
            hapticTap();
            setIsResetModalOpen(true);
          }}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          style={{ color: 'var(--accent)' }}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>
            {state.resetSettings?.enabled
              ? isEn
                ? `Reset · Day ${state.resetSettings.currentDay}/10`
                : isLv
                ? `Reset · ${state.resetSettings.currentDay}/10`
                : `Reset · Tag ${state.resetSettings.currentDay}/10`
              : isEn
              ? '10-Day Reset'
              : isLv
              ? '10 dienu Reset'
              : '10-Tage-Reset'}
          </span>
        </button>
      </div>

      {/* 2. YOUNG SAPLING / LEBENSBAUM VISUAL GANZ OBEN */}
      <TreeMetaphor
        activeDaysCount={state.activeDays.length}
        language={state.language}
        artwork="none"
      />

      {/* 3. ZWEI KLARE BUTTONS: MORNING CHECK-IN & EVENING CHECK-IN (als Pop-up) */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            hapticTap();
            setIsMorningModalOpen(true);
          }}
          className="rooted-card p-3.5 sm:p-4 flex items-center justify-between gap-2 text-left hover:border-[var(--accent)] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--bg-accent-soft)', color: 'var(--accent)' }}
            >
              <Sun className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-semibold truncate">
                {isEn ? 'Morning Check-In' : isLv ? 'Rīta pārskats' : 'Morgen Check-in'}
              </span>
              <span className="block text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {hasMorningCheckIn
                  ? isEn ? 'Completed' : isLv ? 'Aizpildīts' : 'Erfasst'
                  : isEn ? 'Open check-in' : isLv ? 'Atvērt' : 'Ausfüllen'}
              </span>
            </div>
          </div>
          {hasMorningCheckIn && (
            <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            hapticTap();
            setIsEveningModalOpen(true);
          }}
          className="rooted-card p-3.5 sm:p-4 flex items-center justify-between gap-2 text-left hover:border-[var(--accent)] transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-main)' }}
            >
              <Moon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-semibold truncate">
                {isEn ? 'Evening Check-In' : isLv ? 'Vakara pārskats' : 'Abend Check-in'}
              </span>
              <span className="block text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {hasEveningReview
                  ? isEn ? 'Completed' : isLv ? 'Aizpildīts' : 'Erfasst'
                  : isEn ? 'Open review' : isLv ? 'Atvērt' : 'Ausfüllen'}
              </span>
            </div>
          </div>
          {hasEveningReview && (
            <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          )}
        </button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className="rooted-card p-4 sm:p-5 space-y-3">
        <h2 className="t-label" style={{ color: 'var(--text-main)' }}>
          {isEn ? 'Daily routines' : isLv ? 'Dienas rutīnas' : 'Tägliche Routinen'}
        </h2>

        <PracticeEntry settings={state.supabaseSettings} />

        {relevantHabits.length > 0 ? (
          <div className="space-y-2">
            {relevantHabits.map((habit) =>
              renderHabitRow(
                habit,
                habit.plannedTime || '',
                'text-[10px] font-medium px-2 py-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0',
                'bg-[var(--bg-surface)]'
              )
            )}
          </div>
        ) : (
          <div className="py-4 text-center space-y-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            <p>
              {isEn
                ? 'No routines scheduled for today yet.'
                : isLv
                ? 'Šodienai vēl nav ieplānotu rutīnu.'
                : 'Für heute sind noch keine Routinen angelegt.'}
            </p>
            <button
              type="button"
              onClick={onOpenRoutines}
              className="font-semibold underline underline-offset-2 cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              {isEn ? 'Open routines →' : isLv ? 'Atvērt rutīnas →' : 'Routinen öffnen →'}
            </button>
          </div>
        )}
      </section>

      <section className="rooted-card p-4 sm:p-5 space-y-3">
        <h2 className="t-label" style={{ color: 'var(--text-main)' }}>
          {isEn ? 'To-dos' : isLv ? 'Uzdevumi' : 'To-dos'}
        </h2>
        <input
          type="text"
          value={todoDraft}
          onChange={(event) => setTodoDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commitTodoDraft();
            }
          }}
          onBlur={commitTodoDraft}
          placeholder={isEn ? 'Add' : isLv ? 'Pievienot' : 'Hinzufügen'}
          aria-label={isEn ? 'Add a to-do' : isLv ? 'Pievienot uzdevumu' : 'To-do hinzufügen'}
          className="w-full border-b border-[var(--border-subtle)] bg-transparent py-3 t-body text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
        {visibleTodos.length > 0 && (
          <ul className="space-y-1">
            {visibleTodos.map((todo) => (
              <li key={todo.id} className="flex items-center gap-1">
                <button
                  type="button"
                  aria-pressed={todo.doneOnDate}
                  aria-label={todo.doneOnDate
                    ? (isEn ? 'Mark open' : isLv ? 'Atvērt' : 'Wieder öffnen')
                    : (isEn ? 'Mark done' : isLv ? 'Atzīmēt' : 'Erledigt')}
                  onClick={() => onToggleTodo(todo.id, selectedDate)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center"
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-md border"
                    style={
                      todo.doneOnDate
                        ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-text)' }
                        : { borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-card)' }
                    }
                  >
                    {todo.doneOnDate && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
                <input
                  type="text"
                  defaultValue={todo.text}
                  key={`${todo.id}:${todo.text}`}
                  aria-label={todo.text}
                  onBlur={(event) => {
                    const next = event.target.value.trim();
                    if (next !== todo.text) onUpdateTodo(todo.id, next);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      event.currentTarget.blur();
                    }
                  }}
                  className={`min-w-0 flex-1 border-b border-transparent bg-transparent py-2 t-body outline-none focus:border-[var(--accent)] ${
                    todo.doneOnDate ? 'line-through opacity-60' : 'text-[var(--text-main)]'
                  }`}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>

      {/* MORNING CHECK-IN POP-UP MODAL */}
      {isMorningModalOpen && (
        <RootedSheet
          ariaLabel={isEn ? 'Morning Check-In' : isLv ? 'Rīta pārskats' : 'Morgen Check-in'}
          onClose={() => setIsMorningModalOpen(false)}
        >
        <div>
          <div className="bg-[var(--bg-card)] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-serif font-bold text-base">
                  {isEn ? 'Morning Check-In' : isLv ? 'Rīta pārskats' : 'Morgen Check-in'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMorningModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] cursor-pointer"
                aria-label={isEn ? 'Close' : 'Schließen'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {onSaveCheckIn && (
              <DailyCheckInCard
                date={selectedDate}
                checkIn={checkIn}
                language={lang}
                resetSettings={state.resetSettings}
                supabaseSettings={state.supabaseSettings}
                routineCompleted={morningRoutine ? isHabitCompleted(morningRoutine) : undefined}
                onToggleRoutine={morningRoutine ? () => handleToggleHabitClick(morningRoutine) : undefined}
                onSaveCheckIn={(updated) => {
                  onSaveCheckIn(updated);
                }}
              />
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsMorningModalOpen(false)}
                className="rooted-btn-primary px-4 py-2 text-xs cursor-pointer"
              >
                {isEn ? 'Done' : isLv ? 'Gatavs' : 'Fertig'}
              </button>
            </div>
          </div>
        </div>
        </RootedSheet>
      )}

      {/* EVENING CHECK-IN POP-UP MODAL */}
      {isEveningModalOpen && (
        <RootedSheet
          ariaLabel={isEn ? 'Evening Check-In' : isLv ? 'Vakara pārskats' : 'Abend Check-in'}
          onClose={() => setIsEveningModalOpen(false)}
        >
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-serif font-bold text-base">
                  {isEn ? 'Evening Check-In' : isLv ? 'Vakara pārskats' : 'Abend Check-in'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEveningModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] cursor-pointer"
                aria-label={isEn ? 'Close' : 'Schließen'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <DailyReviewCard
              date={selectedDate}
              review={currentReview}
              previousGratitude={checkIn?.gratitude}
              language={lang}
              onSaveReview={onSaveReview}
              onCopyForNotion={onCopyNotion}
            />

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsEveningModalOpen(false)}
                className="rooted-btn-primary px-4 py-2 text-xs cursor-pointer"
              >
                {isEn ? 'Done' : isLv ? 'Gatavs' : 'Fertig'}
              </button>
            </div>
          </div>
        </div>
        </RootedSheet>
      )}

      {/* 10-TAGE-RESET POP-UP MODAL */}
      {isResetModalOpen && (
        <RootedSheet
          ariaLabel={isEn ? '10-Day Reset' : isLv ? '10 dienu Reset' : '10-Tage-Reset'}
          onClose={() => setIsResetModalOpen(false)}
        >
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-[var(--bg-app)] border border-[var(--border-subtle)] shadow-2xl p-4 sm:p-6 space-y-4">
            <PageAnchor page="reset" />
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-serif font-bold text-base">
                  {isEn ? '10-Day Reset' : isLv ? '10 dienu Reset' : '10-Tage-Reset'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-muted)] cursor-pointer"
                aria-label={isEn ? 'Close' : 'Schließen'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {state.resetSettings?.enabled ? (
              <ResetDayCard
                resetSettings={state.resetSettings}
                language={state.language}
                supabaseSettings={state.supabaseSettings}
                onUpdateResetSettings={onUpdateResetSettings || (() => {})}
                onSetKeyStep={onSaveCheckInKeyStep}
                onOpenSettings={() => {
                  setIsResetModalOpen(false);
                  onOpenSettings?.();
                }}
                onOpenKickoff={() => {
                  setIsResetModalOpen(false);
                  setKickoffPurpose('start');
                  setIsKickoffModalOpen(true);
                }}
                onOpenExtend={() => {
                  setIsResetModalOpen(false);
                  setKickoffPurpose('extend');
                  setIsKickoffModalOpen(true);
                }}
                onOpenGuide={() => {
                  setIsResetModalOpen(false);
                  setIsWorkflowGuideOpen(true);
                }}
                onOpenGuidelines={() => {
                  setIsResetModalOpen(false);
                  setIsGuidelinesModalOpen(true);
                }}
                onOpenTour={() => {
                  setIsResetModalOpen(false);
                  onOpenTour?.('reset');
                }}
                onOpenResetVideo={(day) => {
                  setIsResetModalOpen(false);
                  onOpenResetVideo?.(day);
                }}
                onSwitchToFreeMode={() => onUpdateResetSettings?.({ enabled: false })}
              />
            ) : (
              <div className="rooted-card p-5 space-y-4">
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {isEn
                    ? 'Guided 10-day container: stimulus reduction, stillness, Clean Shield & daily impulses at your own pace.'
                    : isLv
                    ? 'Vadīts 10 dienu process: stimulu mazināšana, klusums un dienas impulsi jūsu tempā.'
                    : 'Begleiteter 10-Tage-Prozess: Reizreduktion, Stille, Clean Shield & Tagesimpulse im eigenen Tempo.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsResetModalOpen(false);
                      setIsGuidelinesModalOpen(true);
                    }}
                    className="rooted-btn-secondary px-3.5 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Understand Reset' : isLv ? 'Izprast Reset' : 'Reset verstehen'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsResetModalOpen(false);
                      setKickoffPurpose('start');
                      setIsKickoffModalOpen(true);
                    }}
                    className="rooted-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{isEn ? 'Start Reset' : isLv ? 'Sākt Reset' : 'Reset starten'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        </RootedSheet>
      )}

      {/* 8. RESET KICKOFF MODAL */}
      <ResetKickoffModal
        isOpen={isKickoffModalOpen}
        onClose={() => setIsKickoffModalOpen(false)}
        language={state.language}
        purpose={kickoffPurpose}
        currentLevel={state.resetSettings?.level || 1}
        initialSelectedChallengeIds={state.resetSettings?.selectedChallengeIds}
        initialCustomChallenges={state.resetSettings?.customChallenges}
        onConfirmKickoff={(level, habitsToApply, commitmentsToApply, selectedChallengeIds, customChallenges) => {
          if (onKickoffReset) {
            onKickoffReset(level, habitsToApply, commitmentsToApply, selectedChallengeIds, customChallenges);
          } else {
            onUpdateResetSettings?.({
              enabled: true,
              level,
              startDate: state.resetSettings?.startDate || getLocalDateString(),
              selectedChallengeIds,
              customChallenges,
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
          setKickoffPurpose('start');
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
