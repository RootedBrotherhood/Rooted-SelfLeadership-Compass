import React, { useState } from 'react';
import {
  Habit,
  HabitStep,
  HabitTimeSlot,
  Goal,
  Language,
  RoutineType,
  IdentityProfile,
  SkillNode,
  ResetSettings,
} from '../types';
import { getLocalDateString, parseLocalDate } from '../utils/date';
import { getT } from '../utils/i18n';
import { RootedSheet } from './RootedSheet';
import {
  isHabitDoneOnDate,
  getCompletedStepsOnDate,
  wouldCreateAnchorCycle,
} from '../utils/habitSteps';
import { getHabitConsistency, isHabitDueOnDate } from '../utils/habitConsistency';
import {
  DayPart,
  defaultOpenSectionId,
  formatHabitSchedule,
  groupHabitsByDayPart,
  sortHabitsByTime,
  WEEKDAY_NUMBERS,
} from '../utils/habitSchedule';
import { getHabitGameStat, getHabitGameStatLabel, SHOW_GAME_STATS } from '../utils/habitGameXp';
import { getHabitCalendarDays } from '../utils/habitCalendar';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  Heart,
  Users,
  Target,
  X,
  Briefcase,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Clock,
  MapPin,
  Link2,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  ListChecks,
  MoreHorizontal,
} from 'lucide-react';

function RoutineCheckRow({
  title,
  line,
  done,
  checkLabel,
  onCheck,
  onOpen,
}: {
  title: string;
  line: string;
  done: boolean;
  checkLabel: string;
  onCheck: () => void;
  onOpen: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-pressed={done}
        aria-label={checkLabel}
        onClick={onCheck}
        className="flex h-11 w-11 shrink-0 items-center justify-center"
      >
        <span
          className="flex h-5 w-5 items-center justify-center rounded-md border"
          style={
            done
              ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-text)' }
              : { borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-card)' }
          }
        >
          {done && <Check className="h-3.5 w-3.5" />}
        </span>
      </button>
      <button
        type="button"
        data-routine-open="true"
        onClick={onOpen}
        className="min-h-11 min-w-0 flex-1 py-1 text-left"
      >
        <span
          className="block truncate t-body"
          style={{ color: 'var(--text-main)' }}
        >
          {title}
        </span>
        <span className="block truncate t-meta">{line}</span>
      </button>
    </div>
  );
}

interface HabitsViewProps {
  habits: Habit[];
  goals: Goal[];
  identity?: IdentityProfile;
  skills?: SkillNode[];
  language?: Language;
  resetSettings?: ResetSettings;
  onSaveHabit: (habit: Partial<Habit>) => void;
  onDeleteHabit: (habitId: string) => void;
  onToggleHabitDate: (habitId: string, date: string) => void;
  onToggleHabitStep?: (habitId: string, date: string, stepId: string) => void;
  onImportResetRoutines?: () => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  goals,
  identity,
  skills,
  language = 'en',
  resetSettings,
  onSaveHabit,
  onDeleteHabit,
  onToggleHabitDate,
  onToggleHabitStep,
  onImportResetRoutines,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';
  type HabitTab = 'all' | 'selfcare' | 'work' | 'connection';
  type RoutinePillar = Exclude<HabitTab, 'all'>;
  const [historyMode, setHistoryMode] = useState<'7days' | '4weeks'>('7days');
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);
  const [categorySheet, setCategorySheet] = useState<RoutinePillar | null>(null);
  const [sectionOpen, setSectionOpen] = useState<Record<string, boolean>>({});
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [recentReward, setRecentReward] = useState<{ habitId: string; date: string; text: string } | null>(null);
  const [expandedStepsByHabit, setExpandedStepsByHabit] = useState<Record<string, boolean>>({});

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [routineType, setRoutineType] = useState<RoutineType>('wellbeing');
  type ScheduleChoice = 'daily' | 'weekdays' | 'weekends' | 'weekly' | 'days';
  const [schedule, setSchedule] = useState<ScheduleChoice>('daily');
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [timeSlot, setTimeSlot] = useState<HabitTimeSlot | ''>('');
  const [category, setCategory] = useState<'grounding' | 'body' | 'mind' | 'focus'>('mind');
  const [goalId, setGoalId] = useState<string>('');
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [abstinenceStartDate, setAbstinenceStartDate] = useState(getLocalDateString());
  const [cleanDaysTarget, setCleanDaysTarget] = useState<string>('30');
  const [reasonWhy, setReasonWhy] = useState('');

  // Atomic Habits Form State (#9, #10, #11, #12)
  const [steps, setSteps] = useState<HabitStep[]>([]);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [plannedTime, setPlannedTime] = useState('');
  const [plannedPlace, setPlannedPlace] = useState('');
  const [anchorHabitId, setAnchorHabitId] = useState('');
  const [anchorMoment, setAnchorMoment] = useState('');
  const [returnPlan, setReturnPlan] = useState('');

  const today = getLocalDateString();

  const pillarLabels = {
    selfcare: isEn ? 'Selfcare & Body' : isLv ? 'Rūpes par sevi un ķermeni' : 'Selbstfürsorge & Körper',
    work: isEn ? 'Work & Focus' : isLv ? 'Darbs un fokuss' : 'Arbeit & Fokus',
    connection: isEn ? 'Connection' : isLv ? 'Attiecības un vide' : 'Beziehung & Umfeld',
  };

  const tabToRoutineType = (tab: HabitTab): RoutineType => {
    if (tab === 'work') return 'work';
    if (tab === 'connection') return 'connection';
    return 'wellbeing';
  };

  const triggerReward = (habit: Habit, dateStr: string) => {
    let rewardText = isEn ? '+10 Vitality' : isLv ? '+10 Vitalitāte' : '+10 Vitalität';
    const firstSkillId = habit.linkedSkillIds?.[0] || habit.linkedSkillId;
    if (habit.linkedValueIds && habit.linkedValueIds.length > 0) {
      rewardText = `${rewardText} · ${habit.linkedValueIds[0]}`;
    } else if (firstSkillId) {
      const matchedSkill = skills?.find((s) => s.id === firstSkillId);
      rewardText = SHOW_GAME_STATS
        ? `+10 XP · ${matchedSkill?.title || (isEn ? 'Skill' : isLv ? 'Prasme' : 'Fähigkeit')}`
        : (isEn ? 'Completed' : isLv ? 'Pabeigts' : 'Erledigt');
    }
    setRecentReward({ habitId: habit.id, date: dateStr, text: rewardText });
    setTimeout(() => {
      setRecentReward((prev) => (prev?.habitId === habit.id && prev?.date === dateStr ? null : prev));
    }, 2400);
  };

  const handleToggleDateWithReward = (habit: Habit, dateStr: string) => {
    const isCompleted = isHabitDoneOnDate(habit, dateStr);
    onToggleHabitDate(habit.id, dateStr);
    if (!isCompleted) {
      triggerReward(habit, dateStr);
    }
  };

  const applySchedule = (habit?: Habit) => {
    if (!habit || habit.frequency === 'daily') {
      setSchedule('daily');
      setCustomDays([]);
    } else if (habit.frequency === 'weekdays' || habit.frequency === 'weekends') {
      setSchedule(habit.frequency);
      setCustomDays([]);
    } else {
      const days = habit.customDays || [];
      setSchedule(days.length > 1 ? 'days' : 'weekly');
      setCustomDays(days);
    }
    setTimeSlot(habit?.timeSlot || '');
  };

  const toggleScheduleDay = (day: number) => {
    setCustomDays((current) => {
      if (schedule === 'weekly') return [day];
      return current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day].sort((a, b) => a - b);
    });
  };

  const handleAddStepInModal = () => {
    const trimmed = newStepTitle.trim();
    if (!trimmed) return;
    const nextStep: HabitStep = {
      id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      order: steps.length,
    };
    setSteps((prev) => [...prev, nextStep]);
    setNewStepTitle('');
  };

  const handleRenameStepInModal = (stepId: string, nextTitle: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, title: nextTitle } : s))
    );
  };

  const handleMoveStepInModal = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    setSteps((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy.map((s, idx) => ({ ...s, order: idx }));
    });
  };

  const handleDeleteStepInModal = (stepId: string) => {
    setSteps((prev) =>
      prev.filter((s) => s.id !== stepId).map((s, idx) => ({ ...s, order: idx }))
    );
  };

  // Die letzten 7 Tage berechnen für die Konsistenz-Historie
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const weekdayName = d.toLocaleDateString(language === 'de' ? 'de-DE' : language === 'lv' ? 'lv-LV' : 'en-US', {
      weekday: 'narrow',
    });
    return { dateStr, weekdayName, isToday: dateStr === today };
  });

  const handleOpenAddModal = (initialType: RoutineType = 'wellbeing') => {
    setEditingHabit(null);
    setTitle('');
    setDescription('');
    setRoutineType(initialType);
    applySchedule();
    setCategory(
      initialType === 'work' || initialType === 'business'
        ? 'focus'
        : initialType === 'grounding'
        ? 'grounding'
        : 'mind'
    );
    setGoalId('');
    setSelectedValues([]);
    setSelectedSkillIds([]);
    setAbstinenceStartDate(today);
    setCleanDaysTarget('30');
    setReasonWhy('');
    setSteps([]);
    setNewStepTitle('');
    setPlannedTime('');
    setPlannedPlace('');
    setAnchorHabitId('');
    setAnchorMoment('');
    setReturnPlan('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (h: Habit) => {
    setEditingHabit(h);
    setTitle(h.title);
    setDescription(h.description || '');
    setRoutineType(h.routineType || 'wellbeing');
    applySchedule(h);
    setCategory(h.category || 'grounding');
    setGoalId(h.goalId || '');
    setSelectedValues((h.linkedValueIds || []).slice(0, 1));
    setSelectedSkillIds(
      Array.from(
        new Set([...(h.linkedSkillIds || []), ...(h.linkedSkillId ? [h.linkedSkillId] : [])])
      ).slice(0, 2)
    );
    setAbstinenceStartDate(h.abstinenceStartDate || today);
    setCleanDaysTarget(h.cleanDaysTarget ? String(h.cleanDaysTarget) : '');
    setReasonWhy(h.reasonWhy || '');
    setSteps((h.steps || []).slice().sort((a, b) => a.order - b.order));
    setNewStepTitle('');
    setPlannedTime(h.plannedTime || '');
    setPlannedPlace(h.plannedPlace || '');
    setAnchorHabitId(h.anchorHabitId || '');
    setAnchorMoment(h.anchorMoment || '');
    setReturnPlan(h.returnPlan || '');
    setIsModalOpen(true);
  };

  const handleResetAbstinence = (h: Habit) => {
    const confirmed = confirm(
      isEn
        ? `Would you like to set a gentle fresh start for "${h.title}"?\n\nNo shame, no blame – every day is a new step of growth. Your counter starts gently from today.`
        : isLv
        ? `Vai vēlaties maigu jaunu sākumu priekš "${h.title}"?\n\nBez kauna un pārmetumiem – katra diena ir jauns solis.`
        : `Möchtest du einen sanften Neuanfang für "${h.title}" setzen?\n\nKeine Scham, kein Vorwurf – jeder Tag ist ein neuer Schritt des Wachstums. Dein Zähler startet ab heute sanft von vorn.`
    );
    if (confirmed) {
      onSaveHabit({
        id: h.id,
        abstinenceStartDate: today,
        completedDates: [today],
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const pendingStepTitle = newStepTitle.trim();
    const rawSteps = pendingStepTitle
      ? [
          ...steps,
          {
            id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: pendingStepTitle,
            order: steps.length,
          },
        ]
      : steps;

    const cleanedSteps = rawSteps
      .map((s) => ({ ...s, title: s.title.trim() }))
      .filter((s) => s.title.length > 0)
      .map((s, idx) => ({ ...s, order: idx }));

    const sourceId = editingHabit?.id || 'new';
    const safeAnchorId =
      anchorHabitId && !wouldCreateAnchorCycle(habits, sourceId, anchorHabitId)
        ? anchorHabitId
        : undefined;

    onSaveHabit({
      id: editingHabit?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      routineType,
      frequency: schedule === 'weekly' || schedule === 'days' ? 'custom' : schedule,
      customDays:
        schedule === 'weekly'
          ? [customDays[0] || 1]
          : schedule === 'days'
            ? (customDays.length > 0 ? customDays : [1])
            : undefined,
      timeSlot: timeSlot || undefined,
      category,
      goalId: goalId || undefined,
      linkedValueIds: selectedValues.length > 0 ? selectedValues : undefined,
      linkedSkillIds: selectedSkillIds.length > 0 ? selectedSkillIds : undefined,
      linkedSkillId: selectedSkillIds[0] || undefined,
      steps: cleanedSteps,
      plannedTime: plannedTime.trim() || undefined,
      plannedPlace: plannedPlace.trim() || undefined,
      anchorHabitId: safeAnchorId,
      anchorMoment: anchorMoment.trim() || undefined,
      returnPlan: returnPlan.trim() || undefined,
      abstinenceStartDate: routineType === 'abstinence' ? abstinenceStartDate : undefined,
      cleanDaysTarget:
        routineType === 'abstinence' && cleanDaysTarget ? parseInt(cleanDaysTarget, 10) : undefined,
      reasonWhy: routineType === 'abstinence' && reasonWhy.trim() ? reasonWhy.trim() : undefined,
      completedDates: editingHabit
        ? editingHabit.completedDates
        : cleanedSteps.length > 0 && routineType !== 'abstinence'
        ? []
        : [today],
      createdAt: editingHabit ? editingHabit.createdAt : new Date().toISOString(),
    });

    setIsModalOpen(false);
  };

  const categoryMeta: Record<
    Exclude<HabitTab, 'all'>,
    { label: string; icon: React.ReactNode; color: string }
  > = {
    selfcare: { label: pillarLabels.selfcare, icon: <Heart className="w-3.5 h-3.5" />, color: '#2E4736' },
    work: { label: pillarLabels.work, icon: <Briefcase className="w-3.5 h-3.5" />, color: '#8E644D' },
    connection: { label: pillarLabels.connection, icon: <Users className="w-3.5 h-3.5" />, color: '#5A7D65' },
  };

  // Backward-compatible mapping from legacy routineType/category keys to the 3 clear categories
  const getNormalizedPillar = (h: Habit): Exclude<HabitTab, 'all'> => {
    const type = h.routineType;
    if (type === 'work' || type === 'business') return 'work';
    if (type === 'connection') return 'connection';
    if (type === 'grounding' || type === 'clarity' || type === 'abstinence') return 'selfcare';
    // Legacy 'wellbeing' / 'personal' / undefined: check category fallback
    if (h.category === 'focus') return 'work';
    return 'selfcare';
  };

  const orderedHabits = sortHabitsByTime(habits);
  const todayHabits = orderedHabits.filter((habit) => isHabitDueOnDate(habit, today));
  const todaySections = groupHabitsByDayPart(todayHabits);
  const openTodaySectionId = defaultOpenSectionId(todaySections, new Date());
  const doneTodayCount = todayHabits.filter((habit) => isHabitDoneOnDate(habit, today)).length;
  const detailHabit = detailHabitId ? habits.find((habit) => habit.id === detailHabitId) : undefined;
  const categoryHabits = categorySheet
    ? sortHabitsByTime(habits.filter((habit) => getNormalizedPillar(habit) === categorySheet))
    : [];
  const habitsById = new Map<string, Habit>(habits.map((h) => [h.id, h]));
  const pillars: RoutinePillar[] = ['selfcare', 'work', 'connection'];

  const checkLabelFor = (habit: Habit, done: boolean) =>
    done
      ? isEn
        ? `Mark ${habit.title} open`
        : isLv
          ? `Atvērt: ${habit.title}`
          : `${habit.title} wieder öffnen`
      : isEn
        ? `Check off ${habit.title}`
        : isLv
          ? `Atzīmēt: ${habit.title}`
          : `${habit.title} abhaken`;

  const dayPartLabel = (id: DayPart) => {
    if (id === 'morning') return isEn ? 'Morning' : isLv ? 'Rīts' : 'Morgen';
    if (id === 'day') return isEn ? 'Day' : isLv ? 'Diena' : 'Tag';
    return isEn ? 'Evening' : isLv ? 'Vakars' : 'Abend';
  };

  const entryCountLabel = (count: number) => {
    if (count === 0) {
      return isEn ? 'No entries yet' : isLv ? 'Vēl nav ierakstu' : 'Noch keine Einträge';
    }
    if (count === 1) return isEn ? '1 entry' : isLv ? '1 ieraksts' : '1 Eintrag';
    return isEn ? `${count} entries` : isLv ? `${count} ieraksti` : `${count} Einträge`;
  };

  const isSectionOpen = (id: string) =>
    Object.prototype.hasOwnProperty.call(sectionOpen, id) ? sectionOpen[id] : id === openTodaySectionId;

  const toggleSection = (id: string) => {
    setSectionOpen((prev) => {
      const currently = Object.prototype.hasOwnProperty.call(prev, id) ? prev[id] : id === openTodaySectionId;
      return { ...prev, [id]: !currently };
    });
  };

  const progressLabel = isEn
    ? `${doneTodayCount} of ${todayHabits.length} done`
    : isLv
      ? `${doneTodayCount} no ${todayHabits.length} pabeigts`
      : `${doneTodayCount} von ${todayHabits.length} erledigt`;

  const closeLabel = isEn ? 'Close' : isLv ? 'Aizvērt' : 'Schließen';
  const addLabel = isEn ? 'Add' : isLv ? 'Pievienot' : 'Hinzufügen';

  return (
    <div className="space-y-4 animate-fade-in">
      <section className="rooted-card space-y-2 p-4" aria-labelledby="routines-today-heading">
        <div>
          <h2 id="routines-today-heading" className="t-label" style={{ color: 'var(--text-main)' }}>
            {isEn ? 'Today' : isLv ? 'Šodien' : 'Heute'}
          </h2>
          {todayHabits.length > 0 ? (
            <p className="t-body" style={{ color: 'var(--text-main)' }}>{progressLabel}</p>
          ) : (
            <p className="t-meta">
              {isEn ? 'Nothing scheduled for today.' : isLv ? 'Šodien nekas nav plānots.' : 'Für heute ist nichts geplant.'}
            </p>
          )}
        </div>
        {todayHabits.length > 0 && (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={todayHabits.length}
            aria-valuenow={doneTodayCount}
            aria-label={progressLabel}
            className="h-1 overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <div
              className="h-full"
              style={{
                width: `${(doneTodayCount / todayHabits.length) * 100}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        )}
        {todaySections.map((section) => {
          if (section.habits.length === 0) return null;
          const open = section.id === 'list' || isSectionOpen(section.id);
          return (
            <div key={section.id}>
              {section.id !== 'list' && (
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggleSection(section.id)}
                  className="flex min-h-11 w-full items-center justify-between text-left"
                >
                  <span className="t-label" style={{ color: 'var(--text-main)' }}>
                    {dayPartLabel(section.id)}
                  </span>
                  {open ? (
                    <ChevronUp className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <ChevronDown className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>
              )}
              {open &&
                section.habits.map((habit) => {
                  const done = isHabitDoneOnDate(habit, today);
                  return (
                    <RoutineCheckRow
                      key={habit.id}
                      title={habit.title}
                      line={formatHabitSchedule(habit, language)}
                      done={done}
                      checkLabel={checkLabelFor(habit, done)}
                      onCheck={() => handleToggleDateWithReward(habit, today)}
                      onOpen={() => setDetailHabitId(habit.id)}
                    />
                  );
                })}
            </div>
          );
        })}
      </section>

      <p className="t-body" style={{ color: 'var(--text-main)' }}>
        {isEn
          ? 'Build your practice. Check-ins stay in Today.'
          : isLv
            ? 'Veido savu praksi. Atzīmes ir sadaļā Šodien.'
            : 'Baue deine Praxis auf. Check-ins bleiben in Heute.'}
      </p>

      {pillars.map((pillar) => {
        const items = habits.filter((habit) => getNormalizedPillar(habit) === pillar);
        return (
          <section key={pillar} className="rooted-card flex items-center justify-between gap-3 p-4">
            {items.length > 0 ? (
              <button
                type="button"
                onClick={() => setCategorySheet(pillar)}
                className="min-h-11 min-w-0 flex-1 text-left"
              >
                <span className="block t-label" style={{ color: 'var(--text-main)' }}>{pillarLabels[pillar]}</span>
                <span className="block t-meta">{entryCountLabel(items.length)}</span>
              </button>
            ) : (
              <div className="min-h-11 min-w-0 flex-1">
                <p className="t-label" style={{ color: 'var(--text-main)' }}>{pillarLabels[pillar]}</p>
                <p className="t-meta">{entryCountLabel(0)}</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => handleOpenAddModal(tabToRoutineType(pillar))}
              className="rooted-btn-secondary inline-flex min-h-11 shrink-0 items-center px-4"
            >
              {addLabel}
            </button>
          </section>
        );
      })}

      {onImportResetRoutines && (
        <div className="relative flex justify-end">
          <button
            type="button"
            aria-label={isEn ? 'More routine actions' : isLv ? 'Citas rutīnu darbības' : 'Weitere Routinen-Aktionen'}
            aria-expanded={isHeaderMenuOpen}
            onClick={() => setIsHeaderMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {isHeaderMenuOpen && (
            <div className="absolute right-0 bottom-full z-20 mb-2 min-w-56 rooted-card p-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsHeaderMenuOpen(false);
                  onImportResetRoutines();
                }}
                className="inline-flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left t-meta hover:bg-[var(--bg-muted)]"
                style={{ color: 'var(--text-main)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isEn ? 'Import Reset routines' : isLv ? 'Importēt Reset rutīnas' : 'Reset-Routinen importieren'}
              </button>
            </div>
          )}
        </div>
      )}

      {categorySheet && (
        <RootedSheet
          ariaLabel={pillarLabels[categorySheet]}
          title={pillarLabels[categorySheet]}
          closeLabel={closeLabel}
          onClose={() => setCategorySheet(null)}
        >
          <div className="space-y-1 p-4">
            {categoryHabits.map((habit) => {
              const done = isHabitDoneOnDate(habit, today);
              return (
                <RoutineCheckRow
                  key={habit.id}
                  title={habit.title}
                  line={formatHabitSchedule(habit, language)}
                  done={done}
                  checkLabel={checkLabelFor(habit, done)}
                  onCheck={() => handleToggleDateWithReward(habit, today)}
                  onOpen={() => setDetailHabitId(habit.id)}
                />
              );
            })}
          </div>
        </RootedSheet>
      )}

      {detailHabit && (() => {
        if (!detailHabit) return null;
        const habit = detailHabit;
            const isAbstinence = habit.routineType === 'abstinence';
            const isClarityTracker =
              isAbstinence || habit.routineType === 'clarity';
            const isCompletedToday = isHabitDoneOnDate(habit, today);
            const totalDaysCompleted = new Set([
              ...habit.completedDates,
              ...(habit.miniCompletedDates || []),
            ]).size;
            const linkedGoal = goals.find((g) => g.id === habit.goalId);
            const pillar = getNormalizedPillar(habit);
            const meta = categoryMeta[pillar];

            const consistency = getHabitConsistency(habit, today);
            const anchorHabit = habit.anchorHabitId
              ? habitsById.get(habit.anchorHabitId)
              : undefined;
            const anchorText = anchorHabit
              ? habit.anchorMoment?.trim()
                ? `${anchorHabit.title} (${habit.anchorMoment.trim()})`
                : anchorHabit.title
              : habit.anchorMoment?.trim() || '';

            const sortedSteps = (habit.steps || [])
              .slice()
              .sort((a, b) => a.order - b.order);
            const completedStepIdsToday = getCompletedStepsOnDate(habit, today);
            const isStepsExpanded = Boolean(expandedStepsByHabit[habit.id]);

            // Tage in Klarheit berechnen
            const startDate = habit.abstinenceStartDate || today;
            const daysInClarity = Math.max(
              1,
              Math.floor(
                (new Date(today).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
              ) + 1
            );

            return (
              <RootedSheet
                ariaLabel={habit.title}
                title={habit.title}
                closeLabel={closeLabel}
                onClose={() => setDetailHabitId(null)}
              >
              <div className="rooted-card min-h-full w-full overflow-y-auto p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Linke Seite: Titel, Beschreibung, Tags */}
                  <div className="space-y-2 flex-1 min-w-0">
                    {/* #10 Habit Stacking Label */}
                    {anchorText && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#2E4736] bg-[#FAF7F2] border border-[#DDD6C8]/80 px-2.5 py-0.5 rounded-lg">
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span>
                          {isEn
                            ? `After ${anchorText}, I do ${habit.title}`
                            : isLv
                            ? `Pēc ${anchorText} es daru ${habit.title}`
                            : `Nach ${anchorText} mache ich ${habit.title}`}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-[#1C261F]">{habit.title}</h3>

                      {/* Clean Category / Tracker Badge */}
                      {isAbstinence ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#2E4736] text-white">
                          <ShieldCheck className="w-3 h-3" />
                          <span>{isEn ? 'Clarity Tracker' : isLv ? 'Skaidrības sekotājs' : 'Klarheits-Tracker'}</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md text-white opacity-90"
                          style={{ backgroundColor: meta.color }}
                        >
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                      )}

                      {!isAbstinence && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#EDE8DE] text-[#556358]">
                          {formatHabitSchedule(habit, language)}
                        </span>
                      )}

                      {/* #11 Implementation Intention Badge (Time · Place) */}
                      {(habit.plannedTime || habit.plannedPlace) && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#FAF7F2] text-[#2E4736] border border-[#DDD6C8]">
                          {habit.plannedTime && <Clock className="w-3 h-3" />}
                          {!habit.plannedTime && habit.plannedPlace && <MapPin className="w-3 h-3" />}
                          <span>
                            {[habit.plannedTime, habit.plannedPlace].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                      )}

                      {/* #13 Calm Streak Badge */}
                      {!isAbstinence && consistency.currentStreak > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#EAF0EB] text-[#2E4736] border border-[#BFD4C3]/70 font-tabular">
                          <span>
                            {isEn
                              ? `Streak: ${consistency.currentStreak} ${consistency.currentStreak === 1 ? 'due day' : 'due days'}`
                              : isLv
                              ? `Sērija: ${consistency.currentStreak} ${consistency.currentStreak === 1 ? 'diena' : 'dienas'}`
                              : `Serie: ${consistency.currentStreak} ${consistency.currentStreak === 1 ? 'Tag' : 'Tage'} in Folge`}
                          </span>
                        </span>
                      )}

                      {linkedGoal && (
                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200">
                          <Target className="w-3 h-3" />
                          <span>{linkedGoal.title}</span>
                        </span>
                      )}
                    </div>

                    {/* Linked Values and Skill Badges (read-only on surface; edited inside modal) */}
                    {(() => {
                      const allLinkedSkillIds = Array.from(
                        new Set([
                          ...(habit.linkedSkillIds || []),
                          ...(habit.linkedSkillId ? [habit.linkedSkillId] : []),
                        ])
                      );
                      const hasValues = Boolean(habit.linkedValueIds && habit.linkedValueIds.length > 0);
                      if (!hasValues && allLinkedSkillIds.length === 0) return null;
                      return (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          {habit.linkedValueIds?.map((val) => (
                            <span
                              key={val}
                              className="text-[10px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md inline-flex items-center gap-1"
                              title={isEn ? `Rooted in value: ${val}` : isLv ? `Sakņots vērtībā: ${val}` : `Verwurzelt im Wert: ${val}`}
                            >
                              <span>{val}</span>
                            </span>
                          ))}
                          {allLinkedSkillIds.map((sid) => {
                            const matchedSkill = skills?.find((s) => s.id === sid);
                            return (
                              <span
                                key={sid}
                                className="text-[10px] font-medium text-[#2E4736] bg-[#FAF7F2] border border-[#DDD6C8] px-2 py-0.5 rounded-md inline-flex items-center gap-1"
                                title={
                                  isEn
                                    ? `Nourishes tree node: ${matchedSkill?.title || sid}`
                                    : isLv
                                    ? `Stiprina koka mezglu: ${matchedSkill?.title || sid}`
                                    : `Stärkt Wurzel-Baum: ${matchedSkill?.title || sid}`
                                }
                              >
                                <span>{matchedSkill?.title || sid}</span>
                              </span>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {habit.description && (
                      <p className="text-xs text-[#556358]">{habit.description}</p>
                    )}

                    {/* #13 Never Miss Twice: Gentle Return Invitation */}
                    {!isAbstinence && consistency.missedLastDueDay && !isCompletedToday && (
                      <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] text-[11px] text-[#556358] space-y-1">
                        <p className="font-medium text-[#1C261F]">
                          {isEn
                            ? 'A quiet day lay in between – today is a good moment to gently step back in.'
                            : isLv
                            ? 'Starpā bija mierīga diena – šodien ir labs brīdis maigi atgriezties.'
                            : 'Ein ruhiger Tag lag dazwischen – heute ist ein guter Moment, sanft wieder einzusteigen.'}
                        </p>
                        {habit.returnPlan && (
                          <p className="text-[10px] text-[#556358]">
                            {isEn ? `Return plan: ${habit.returnPlan}` : isLv ? `Atgriešanās plāns: ${habit.returnPlan}` : `Wiedereinstieg: ${habit.returnPlan}`}
                          </p>
                        )}
                      </div>
                    )}

                    {/* #9 Collapsible Sub-steps for Today */}
                    {sortedSteps.length > 0 && (
                      <div className="pt-1 space-y-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedStepsByHabit((prev) => ({
                              ...prev,
                              [habit.id]: !prev[habit.id],
                            }))
                          }
                          aria-expanded={isStepsExpanded}
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#EDE8DE] text-[#1C261F] border border-[#DDD6C8] transition-colors cursor-pointer"
                        >
                          <ListChecks className="w-3.5 h-3.5 text-[#2E4736]" />
                          <span>
                            {isEn ? 'Steps today' : isLv ? 'Soļi šodien' : 'Teilschritte heute'}
                          </span>
                          <span className="px-1.5 py-0.2 rounded bg-[#EDE8DE] text-[#2E4736] text-[10px] font-semibold font-tabular">
                            {`${completedStepIdsToday.length}/${sortedSteps.length}`}
                          </span>
                          {isStepsExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-[#556358]" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-[#556358]" />
                          )}
                        </button>

                        {isStepsExpanded && (
                          <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/80 space-y-1.5">
                            {sortedSteps.map((step) => {
                              const stepDone = completedStepIdsToday.includes(step.id);
                              return (
                                <button
                                  key={step.id}
                                  type="button"
                                  onClick={() => {
                                    if (onToggleHabitStep) {
                                      const willCompleteAll =
                                        !stepDone &&
                                        completedStepIdsToday.length + 1 === sortedSteps.length &&
                                        !isCompletedToday;
                                      onToggleHabitStep(habit.id, today, step.id);
                                      if (willCompleteAll) {
                                        triggerReward(habit, today);
                                      }
                                    }
                                  }}
                                  className="w-full flex items-center gap-2.5 py-1 px-1.5 rounded-lg hover:bg-white/80 text-left text-xs transition-colors cursor-pointer"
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
                    )}

                    {/* Special Display for Abstinence / Days in Clarity */}
                    {isAbstinence && (
                      <div className="pt-2 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-base font-bold text-[#2E4736]">
                            {daysInClarity} {isEn ? 'days in clarity' : isLv ? 'dienas skaidrībā' : 'Tage in Klarheit'}
                          </span>
                          {habit.cleanDaysTarget && (
                            <span className="text-xs text-[#556358]">
                              ({isEn ? 'Milestone' : isLv ? 'Mērķis' : 'Meilenstein'}: {habit.cleanDaysTarget} {isEn ? 'days' : isLv ? 'dienas' : 'Tage'})
                            </span>
                          )}
                        </div>

                        {habit.reasonWhy && (
                          <p className="text-xs italic text-[#556358]">
                            {isEn ? `"Why: ${habit.reasonWhy}"` : isLv ? `„Kāpēc: ${habit.reasonWhy}“` : `„Wofür: ${habit.reasonWhy}“`}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Side: Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                    {/* Floating Reward Feedback */}
                    {recentReward?.habitId === habit.id && (
                      <span className="animate-fade-in inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#2E4736] text-white shadow-xs">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{recentReward.text}</span>
                      </span>
                    )}

                    {isAbstinence ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleDateWithReward(habit, today)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                            isCompletedToday
                              ? 'bg-[#2E4736] text-white shadow-sm'
                              : 'bg-[#EDE8DE] text-[#2E4736] hover:bg-[#DDD6C8]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>
                            {isCompletedToday
                              ? isEn ? 'Stayed clear today' : isLv ? 'Šodien skaidrs' : 'Heute klar geblieben'
                              : isEn ? 'Confirm today' : isLv ? 'Apstiprināt šodien' : 'Heute bestätigen'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResetAbstinence(habit)}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-xl text-[#8E644D] bg-[#EDE8DE]/60 hover:bg-[#EDE8DE] inline-flex items-center gap-1 cursor-pointer"
                          title={isEn ? 'Gentle fresh start without shame' : isLv ? 'Maigs jauns sākums bez kauna' : 'Sanfter Neuanfang ohne Scham'}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{isEn ? 'Fresh start' : isLv ? 'Jauns sākums' : 'Neuanfang'}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleDateWithReward(habit, today)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                          isCompletedToday
                            ? 'bg-[#2E4736] text-white shadow-sm'
                            : 'bg-[#EDE8DE] text-[#2E4736] hover:bg-[#DDD6C8]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>
                          {isCompletedToday
                            ? isEn ? 'Done today' : isLv ? 'Šodien izdarīts' : 'Heute erledigt'
                            : isEn ? 'Check off today' : isLv ? 'Atzīmēt šodien' : 'Heute abhaken'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(habit)}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] rounded-lg hover:bg-[#EDE8DE] transition-colors cursor-pointer"
                      title={t.edit}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            isEn
                              ? `Do you really want to delete "${habit.title}"?`
                              : isLv
                              ? `Vai tiešām vēlaties dzēst "${habit.title}"?`
                              : `Möchtest du "${habit.title}" wirklich löschen?`
                          )
                        ) {
                          onDeleteHabit(habit.id);
                        }
                      }}
                      className="p-1.5 text-[#556358] hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      title={t.delete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bottom Bar: 7-day history or clarity calendar */}
                <div className="pt-3 border-t border-[#DDD6C8]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#556358]">
                      {isClarityTracker
                        ? isEn ? 'Calendar:' : isLv ? 'Kalendārs:' : 'Kalender:'
                        : isEn ? 'Overview:' : isLv ? 'Pārskats:' : 'Übersicht:'}
                    </span>
                    <div className="inline-flex rounded-lg bg-[#EDE8DE] p-0.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setHistoryMode('7days')}
                        aria-pressed={historyMode === '7days'}
                        className={`px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                          historyMode === '7days'
                            ? 'bg-[#2E4736] text-white shadow-xs'
                            : 'text-[#556358] hover:text-[#1C261F]'
                        }`}
                      >
                        {isEn ? '7 Days' : isLv ? '7 dienas' : '7 Tage'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistoryMode('4weeks')}
                        aria-pressed={historyMode === '4weeks'}
                        className={`px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                          historyMode === '4weeks'
                            ? 'bg-[#2E4736] text-white shadow-xs'
                            : 'text-[#556358] hover:text-[#1C261F]'
                        }`}
                      >
                        {isEn ? '4 Weeks' : isLv ? '4 nedēļas' : '4 Wochen'}
                      </button>
                    </div>

                    {isClarityTracker || historyMode === '4weeks' ? (
                      <div
                        className={`${
                          historyMode === '4weeks'
                            ? 'grid grid-cols-7 gap-1'
                            : 'flex items-center gap-1'
                        }`}
                        role="group"
                        aria-label={
                          historyMode === '4weeks'
                            ? isEn ? 'Four-week calendar' : isLv ? 'Četru nedēļu kalendārs' : '4-Wochen-Kalender'
                            : isEn ? 'Seven-day calendar' : isLv ? 'Septiņu dienu kalendārs' : '7-Tage-Kalender'
                        }
                      >
                        {getHabitCalendarDays(
                          habit,
                          today,
                          historyMode === '4weeks' ? 28 : 7,
                          resetSettings
                        ).map((day) => {
                          const date = parseLocalDate(day.date);
                          const weekday = date.toLocaleDateString(
                            isEn ? 'en-US' : isLv ? 'lv-LV' : 'de-DE',
                            { weekday: 'narrow' }
                          );
                          const statusLabel =
                            day.status === 'completed'
                              ? isEn ? 'Completed' : isLv ? 'Izpildīts' : 'Erledigt'
                              : day.status === 'missed'
                              ? isEn ? 'Not marked' : isLv ? 'Nav atzīmēts' : 'Nicht abgehakt'
                              : day.status === 'protected'
                              ? isEn ? 'Protection day used' : isLv ? 'Aizsardzības diena izmantota' : 'Schutztag genutzt'
                              : day.status === 'weekend'
                              ? isEn ? 'Weekend' : isLv ? 'Brīvdienas' : 'Wochenende'
                              : day.status === 'future'
                              ? isEn ? 'Upcoming day' : isLv ? 'Nākamā diena' : 'Kommender Tag'
                              : isEn ? 'Not scheduled' : isLv ? 'Nav plānots' : 'Nicht geplant';
                          const weekendLabel =
                            day.isWeekend && day.status !== 'weekend'
                              ? isEn ? ' · Weekend' : isLv ? ' · Brīvdienas' : ' · Wochenende'
                              : '';
                          const statusClass =
                            day.status === 'completed'
                              ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-text)]'
                              : day.status === 'missed'
                              ? 'bg-[var(--bg-muted)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                              : day.status === 'protected'
                              ? 'bg-[var(--bg-surface)] border-[var(--accent)] text-[var(--accent)]'
                              : day.status === 'weekend'
                              ? 'bg-[var(--bg-surface)] border-dashed border-[var(--border-subtle)] text-[var(--text-muted)]'
                              : 'bg-[var(--bg-surface)] border-dashed border-[var(--border-subtle)] text-[var(--text-muted)]';

                          return (
                            <button
                              key={day.date}
                              type="button"
                              disabled={day.status === 'future'}
                              onClick={() => handleToggleDateWithReward(habit, day.date)}
                              aria-label={`${day.date} · ${statusLabel}${weekendLabel}`}
                              title={`${day.date} · ${statusLabel}${weekendLabel}`}
                              className={`relative flex ${
                                historyMode === '4weeks'
                                  ? 'h-7 w-7 rounded-md text-[9px]'
                                  : 'h-9 w-8 rounded-lg text-[10px]'
                              } flex-col items-center justify-center border font-semibold transition-colors ${
                                day.status === 'future'
                                  ? 'cursor-default'
                                  : 'cursor-pointer hover:brightness-95'
                              } ${statusClass} ${day.isToday ? 'ring-2 ring-[var(--accent)]' : ''}`}
                            >
                              {historyMode === '4weeks' ? (
                                <span>{date.getDate()}</span>
                              ) : (
                                <>
                                  <span>{weekday}</span>
                                  <span>{date.getDate()}</span>
                                </>
                              )}
                              {day.status === 'protected' && (
                                <ShieldCheck className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[var(--bg-surface)] text-[var(--accent)]" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        {past7Days.map(({ dateStr, weekdayName, isToday }) => {
                          const done = isHabitDoneOnDate(habit, dateStr);
                          return (
                            <button
                              key={dateStr}
                              type="button"
                              onClick={() => handleToggleDateWithReward(habit, dateStr)}
                              className={`w-6 h-6 rounded-md flex flex-col items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${
                                done
                                  ? 'bg-[#2E4736] text-white shadow-xs'
                                  : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
                              } ${isToday ? 'ring-2 ring-[#2E4736]/40' : ''}`}
                              title={`${dateStr} - ${
                                done
                                  ? isEn ? 'Completed' : isLv ? 'Izpildīts' : 'Erledigt'
                                  : isEn ? 'Quiet day' : isLv ? 'Mierīga diena' : 'Ruhiger Tag'
                              }`}
                            >
                              <span>{weekdayName}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-[#556358]">
                    <span>{isEn ? 'Total completed: ' : isLv ? 'Kopā izpildīts: ' : 'Insgesamt getan: '}</span>
                    <strong className="text-[#1C261F]">
                      {totalDaysCompleted} {isEn ? 'days' : isLv ? 'dienas' : 'Tage'}
                    </strong>
                  </div>
                </div>
              </div>
              </RootedSheet>
            );
          })()}

      {/* Modal zum Anlegen / Bearbeiten */}
      {isModalOpen && (
        <RootedSheet
          ariaLabel={editingHabit
            ? isEn ? 'Edit routine' : isLv ? 'Rediģēt rutīnu' : 'Routine bearbeiten'
            : isEn ? 'Create routine' : isLv ? 'Izveidot rutīnu' : 'Routine anlegen'}
          onClose={() => setIsModalOpen(false)}
        >
          <div className="rooted-card min-h-full w-full overflow-y-auto p-0 shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
              <h3 className="font-serif font-bold text-base text-[#1C261F]">
                {editingHabit
                  ? isEn ? 'Edit Entry' : isLv ? 'Rediģēt ierakstu' : 'Eintrag bearbeiten'
                  : isEn ? 'Create New Entry' : isLv ? 'Izveidot jaunu ierakstu' : 'Neuen Eintrag anlegen'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#556358] hover:text-[#1C261F] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Area / Type Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
                  {isEn ? 'Life Pillar' : isLv ? 'Dzīves joma' : 'Lebensbereich'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRoutineType('wellbeing');
                      setCategory('mind');
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border inline-flex items-center justify-center gap-1.5 ${
                      routineType === 'wellbeing' || routineType === 'personal' || routineType === 'clarity' || routineType === 'grounding'
                        ? 'bg-[#2E4736] text-white border-[#2E4736]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>{pillarLabels.selfcare}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoutineType('work');
                      setCategory('focus');
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border inline-flex items-center justify-center gap-1.5 ${
                      routineType === 'work' || routineType === 'business'
                        ? 'bg-[#8E644D] text-white border-[#8E644D]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{pillarLabels.work}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoutineType('connection');
                      setCategory('mind');
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border inline-flex items-center justify-center gap-1.5 ${
                      routineType === 'connection'
                        ? 'bg-[#5A7D65] text-white border-[#5A7D65]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{pillarLabels.connection}</span>
                  </button>
                </div>

                {SHOW_GAME_STATS && <p className="text-[11px] text-[var(--text-muted)]">
                  {isEn ? 'Adds to' : isLv ? 'Ieskaita' : 'Zahlt ein auf'}{' '}
                  {getHabitGameStatLabel(getHabitGameStat(routineType), language)}
                </p>}

                <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={routineType === 'abstinence'}
                    onChange={(e) => setRoutineType(e.target.checked ? 'abstinence' : 'wellbeing')}
                    className="rounded border-[#DDD6C8] text-[#2E4736] focus:ring-[#2E4736]"
                  />
                  <span className="text-[11px] text-[#556358]">
                    {isEn
                      ? 'Track as clarity / abstinence day counter'
                      : isLv
                      ? 'Sekot kā skaidrības / atturības dienu skaitītājam'
                      : 'Als Klarheits- / Abstinenz-Tageszähler führen'}
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                  {isEn ? 'Title' : isLv ? 'Nosaukums' : 'Bezeichnung'}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    routineType === 'business' || routineType === 'work'
                      ? isEn ? 'E.g., Send 3 outreach messages' : isLv ? 'Piem., Nosūtīt 3 ziņas' : 'Z. B. 3 Outreach-Nachrichten versenden'
                      : routineType === 'abstinence'
                      ? isEn ? 'E.g., Social media fast / No endless scrolling' : isLv ? 'Piem., Sociālo tīklu pauze' : 'Z. B. Social Media Fasten / Kein Endless Scrolling'
                      : isEn ? 'E.g., 3 deep morning breaths' : isLv ? 'Piem., 3 dziļas rīta elpas' : 'Z. B. Morgendliche 3 tiefe Atemzüge'
                  }
                  className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                  {isEn ? 'Short intention / description (optional)' : isLv ? 'Īss nolūks / apraksts (neobl.)' : 'Kurze Intention / Beschreibung (optional)'}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isEn ? 'E.g., Before touching the smartphone...' : isLv ? 'Piem., Pirms pieskarties telefonam...' : 'Z. B. Bevor das Smartphone berührt wird...'}
                  className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                />
              </div>

              {/* Specific fields for Clarity / Abstinence */}
              {routineType === 'abstinence' ? (
                <div className="space-y-3 p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8]">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                        {isEn ? 'Clear since date' : isLv ? 'Brīvs kopš datuma' : 'Frei seit Datum'}
                      </label>
                      <input
                        type="date"
                        value={abstinenceStartDate}
                        onChange={(e) => setAbstinenceStartDate(e.target.value)}
                        className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                        {isEn ? 'Milestone (days)' : isLv ? 'Mērķis (dienas)' : 'Meilenstein (Tage)'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={cleanDaysTarget}
                        onChange={(e) => setCleanDaysTarget(e.target.value)}
                        placeholder={isEn ? 'E.g. 30' : isLv ? 'Piem., 30' : 'Z.B. 30'}
                        className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                      {isEn ? 'What does this freedom give me? (Intention)' : isLv ? 'Ko man dod šī brīvība?' : 'Was schenkt mir dieses Freisein? (Intention)'}
                    </label>
                    <input
                      type="text"
                      value={reasonWhy}
                      onChange={(e) => setReasonWhy(e.target.value)}
                      placeholder={isEn ? 'E.g., Clear mind, real self-confidence, inner calm' : isLv ? 'Piem., Skaidrs prāts, iekšējs miers' : 'Z. B. Klarer Kopf, echtes Selbstvertrauen, innere Ruhe'}
                      className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                      {isEn ? 'Category' : isLv ? 'Kategorija' : 'Kategorie'}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="rooted-input w-full text-xs px-3 py-2 rounded-xl bg-white"
                    >
                      <option value="mind">{pillarLabels.selfcare}</option>
                      <option value="focus">{pillarLabels.work}</option>
                      {category === 'grounding' && <option value="grounding">{pillarLabels.selfcare}</option>}
                      {category === 'body' && <option value="body">{pillarLabels.selfcare}</option>}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                      {isEn ? 'Frequency' : isLv ? 'Ritms' : 'Rhythmus'}
                    </label>
                    <select
                      id="routine-schedule"
                      aria-label={isEn ? 'Schedule' : isLv ? 'Ritms' : 'Rhythmus'}
                      value={schedule}
                      onChange={(e) => setSchedule(e.target.value as ScheduleChoice)}
                      className="rooted-input w-full text-xs px-3 py-2 rounded-xl bg-white"
                    >
                      <option value="daily">{t.frequencyDaily}</option>
                      <option value="weekdays">{isEn ? 'Weekdays (Mon–Fri)' : isLv ? 'Darba dienās' : 'Wochentage (Mo–Fr)'}</option>
                      <option value="weekends">{isEn ? 'Weekends' : isLv ? 'Brīvdienās' : 'Wochenende'}</option>
                      <option value="weekly">{isEn ? 'Weekly' : isLv ? 'Reizi nedēļā' : 'Wöchentlich'}</option>
                      <option value="days">{isEn ? 'Specific days' : isLv ? 'Noteiktas dienas' : 'Bestimmte Tage'}</option>
                    </select>
                    {(schedule === 'weekly' || schedule === 'days') && (
                      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={isEn ? 'Weekdays' : isLv ? 'Nedēļas dienas' : 'Wochentage'}>
                        {WEEKDAY_NUMBERS.map((day) => {
                          const labels = isEn
                            ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
                            : isLv
                              ? ['P', 'O', 'T', 'C', 'Pk', 'S', 'Sv']
                              : ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
                          const selected = customDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleScheduleDay(day)}
                              className={`flex h-11 min-w-11 items-center justify-center rounded-xl border t-label ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--text-main)]'
                                  : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                              }`}
                            >
                              {labels[day - 1]}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* #11 Implementation Intention (Time & Place) */}
              <div className="space-y-2 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
                  {isEn
                    ? 'Time & Place (Implementation Intention)'
                    : isLv
                    ? 'Laiks un vieta'
                    : 'Zeit & Ort (Implementation Intention)'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#556358] mb-1">
                      {isEn ? 'Planned time (optional)' : isLv ? 'Plānotais laiks' : 'Geplante Uhrzeit (optional)'}
                    </label>
                    <input
                      type="time"
                      value={plannedTime}
                      onChange={(e) => setPlannedTime(e.target.value)}
                      className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#556358] mb-1">
                      {isEn ? 'Place (optional)' : isLv ? 'Vieta' : 'Ort (optional)'}
                    </label>
                    <input
                      type="text"
                      value={plannedPlace}
                      onChange={(e) => setPlannedPlace(e.target.value)}
                      placeholder={
                        isEn ? 'e.g., Kitchen / Desk' : isLv ? 'piem., Virtuve' : 'z. B. Küche / Schreibtisch'
                      }
                      className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                    />
                  </div>
                </div>
                <label className="block text-[11px] text-[#556358] mb-1">
                  {isEn ? 'Time of day, if no clock time' : isLv ? 'Dienas laiks bez pulksteņa' : 'Tageszeit, wenn keine Uhrzeit'}
                </label>
                <select
                  value={timeSlot}
                  onChange={(event) => setTimeSlot(event.target.value as HabitTimeSlot | '')}
                  className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                >
                  <option value="">—</option>
                  <option value="morning">{isEn ? 'Morning' : isLv ? 'Rīts' : 'Morgen'}</option>
                  <option value="day">{isEn ? 'Day' : isLv ? 'Diena' : 'Tag'}</option>
                  <option value="evening">{isEn ? 'Evening' : isLv ? 'Vakars' : 'Abend'}</option>
                </select>
              </div>

              {/* #10 Habit Stacking (Anchor Habit or Moment) */}
              <div className="space-y-2.5 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
                  {isEn
                    ? 'Habit Stacking (Anchor in daily flow)'
                    : isLv
                    ? 'Ieradumu sasaiste (Enkurs ikdienā)'
                    : 'Habit Stacking (Anker im Alltag)'}
                </label>
                <div>
                  <label className="block text-[11px] text-[#556358] mb-1">
                    {isEn
                      ? 'After existing routine (optional)'
                      : isLv
                      ? 'Pēc esošas rutīnas (neobl.)'
                      : 'Nach bestehender Gewohnheit (optional)'}
                  </label>
                  <select
                    value={anchorHabitId}
                    onChange={(e) => setAnchorHabitId(e.target.value)}
                    className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                  >
                    <option value="">
                      {isEn
                        ? 'No routine linked'
                        : isLv
                        ? 'Nav piesaistītas rutīnas'
                        : 'Nach bestehender Gewohnheit... (keine Auswahl)'}
                    </option>
                    {habits
                      .filter(
                        (candidate) =>
                          candidate.id !== editingHabit?.id &&
                          !wouldCreateAnchorCycle(
                            habits,
                            editingHabit?.id || 'new',
                            candidate.id
                          )
                      )
                      .map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-[#556358] mb-1">
                    {isEn
                      ? 'Or after an everyday moment (optional)'
                      : isLv
                      ? 'Vai pēc ikdienas brīža (neobl.)'
                      : 'Oder nach Moment im Alltag (optional)'}
                  </label>
                  <input
                    type="text"
                    value={anchorMoment}
                    onChange={(e) => setAnchorMoment(e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g., After my first coffee'
                        : isLv
                        ? 'piem., Pēc pirmās kafijas'
                        : 'oder nach Moment, z. B. Nach dem ersten Kaffee'
                    }
                    className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                  />
                </div>

                {(() => {
                  const selectedAnchorHabit = anchorHabitId
                    ? habitsById.get(anchorHabitId)
                    : undefined;
                  const previewAnchor = selectedAnchorHabit
                    ? anchorMoment.trim()
                      ? `${selectedAnchorHabit.title} (${anchorMoment.trim()})`
                      : selectedAnchorHabit.title
                    : anchorMoment.trim();
                  if (!previewAnchor) return null;
                  const previewTitle =
                    title.trim() || (isEn ? '[Title]' : isLv ? '[Nosaukums]' : '[Titel]');
                  return (
                    <div className="p-2 rounded-lg bg-white border border-[#DDD6C8] text-[11px] font-medium text-[#2E4736] flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isEn
                          ? `After ${previewAnchor}, I do ${previewTitle}`
                          : isLv
                          ? `Pēc ${previewAnchor} es daru ${previewTitle}`
                          : `Nach ${previewAnchor} mache ich ${previewTitle}`}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* #9 Editable Sub-steps */}
              <div className="space-y-2.5 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
                  {isEn
                    ? 'Sub-steps (optional checklist)'
                    : isLv
                    ? 'Apakšsoļi (neobligāts saraksts)'
                    : 'Teilschritte (optional)'}
                </label>
                <p className="text-[11px] text-[#556358]">
                  {isEn
                    ? 'Break down larger routines into small checkable steps.'
                    : isLv
                    ? 'Sadaliet lielākas rutīnas mazos atzīmējamos soļos.'
                    : 'Zerlege größere Routinen in kleine abhakbare Schritte (z. B. 5 Outreach-Nachrichten).'}
                </p>

                {steps.length > 0 && (
                  <div className="space-y-1.5">
                    {steps.map((step, index) => (
                      <div
                        key={step.id}
                        className="flex items-center gap-1.5 bg-white p-1.5 rounded-lg border border-[#DDD6C8]"
                      >
                        <span className="text-[10px] font-semibold text-[#556358] w-4 text-center font-tabular">
                          {index + 1}.
                        </span>
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) => handleRenameStepInModal(step.id, e.target.value)}
                          className="flex-1 text-xs px-2 py-1 rounded border border-transparent focus:border-[#2E4736] focus:outline-none text-[#1C261F]"
                        />
                        <button
                          type="button"
                          onClick={() => handleMoveStepInModal(index, -1)}
                          disabled={index === 0}
                          className="p-1 text-[#556358] hover:text-[#1C261F] disabled:opacity-30 cursor-pointer"
                          title={isEn ? 'Move up' : 'Nach oben'}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveStepInModal(index, 1)}
                          disabled={index === steps.length - 1}
                          className="p-1 text-[#556358] hover:text-[#1C261F] disabled:opacity-30 cursor-pointer"
                          title={isEn ? 'Move down' : 'Nach unten'}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStepInModal(step.id)}
                          className="p-1 text-[#556358] hover:text-red-600 cursor-pointer"
                          title={t.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newStepTitle}
                    onChange={(e) => setNewStepTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddStepInModal();
                      }
                    }}
                    placeholder={
                      isEn
                        ? 'Add a sub-step...'
                        : isLv
                        ? 'Pievienot soli...'
                        : 'Neuen Teilschritt eingeben...'
                    }
                    className="rooted-input flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddStepInModal}
                    className="px-3 py-1.5 rounded-lg bg-[#2E4736] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add' : isLv ? 'Pievienot' : 'Hinzufügen'}</span>
                  </button>
                </div>
              </div>

              {routineType !== 'abstinence' && (
                <div className="space-y-2.5 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]">
                  <label className="block text-[11px] text-[#556358] mb-1">
                    {isEn
                      ? 'Gentle return after a pause (optional)'
                      : isLv
                      ? 'Maiga atgriešanās pēc pauzes (neobl.)'
                      : 'Sanfter Wiedereinstieg nach einer Pause (optional)'}
                  </label>
                  <input
                    type="text"
                    value={returnPlan}
                    onChange={(e) => setReturnPlan(e.target.value)}
                    placeholder={
                      isEn
                        ? 'e.g., Return tomorrow and do the routine itself'
                        : isLv
                        ? 'piem., Rīt atgriezties pie pašas rutīnas'
                        : 'z. B. Morgen ohne Vorwurf die Routine selbst tun'
                    }
                    className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                  />
                </div>
              )}

              {goals.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                    {isEn ? 'Link to personal goal (optional)' : isLv ? 'Saistīt ar mērķi (neobl.)' : 'Mit persönlichem Ziel verknüpfen (optional)'}
                  </label>
                  <select
                    value={goalId}
                    onChange={(e) => setGoalId(e.target.value)}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl bg-white"
                  >
                    <option value="">{isEn ? 'No goal linked' : isLv ? 'Nav saistīts mērķis' : 'Kein Ziel verknüpft'}</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Core Values Connection */}
              {identity?.values && identity.values.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                    {isEn ? 'Embodied Core Values (Vitality)' : isLv ? 'Iemiesotās pamatvērtības (Vitalitāte)' : 'Verkörperte Kernwerte (Vitalität)'}
                  </label>
                  <p className="text-[11px] text-[#556358] mb-1.5">
                    {isEn
                      ? 'Every completed day nourishes the vitality of these values in your identity tree.'
                      : isLv
                      ? 'Katra izpildītā diena stiprina šo vērtību vitalitāti tavā identitātes kokā.'
                      : 'Jeder erledigte Tag stärkt die Vitalität dieser Werte in deinem Identitäts-Baum.'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {identity.values.map((val) => {
                      const isSelected = selectedValues.includes(val);
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedValues(selectedValues.filter((v) => v !== val));
                            } else {
                              setSelectedValues([val]);
                            }
                          }}
                          className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer inline-flex items-center gap-1 ${
                            isSelected
                              ? 'bg-[#2E4736] text-white border-[#2E4736] font-medium shadow-xs'
                              : 'bg-white text-[#556358] border-[#DDD6C8] hover:border-[#2E4736]/40'
                          }`}
                        >
                          <span>{val}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Skill Tree Connection (Multi-Select inside Modal) */}
              {skills && skills.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                    {isEn
                      ? 'Rooted Tree Nodes (Multiple selection possible)'
                      : isLv
                      ? 'Sakņu koka mezgli (var izvēlēties vairākus)'
                      : 'Wurzel-Baum Knoten (Mehrfachauswahl möglich)'}
                  </label>
                  <p className="text-[11px] text-[#556358] mb-2">
                    {isEn
                      ? 'Select one or more nodes that this routine nourishes on completion.'
                      : isLv
                      ? 'Izvēlieties vienu vai vairākus mezglus, ko šī rutīna stiprina.'
                      : 'Wähle einen oder mehrere Knoten im Wurzel-Baum, die diese Routine beim Abhaken stärkt.'}
                  </p>
                  <div className="space-y-2.5 p-3 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]">
                    {[
                      {
                        key: 'roots',
                        label: isEn ? 'Roots (Identity & Values)' : isLv ? 'Saknes' : 'Wurzeln (Identität & Werte)',
                        items: skills.filter((s) => s.zone === 'roots' && !s.custom),
                      },
                      {
                        key: 'trunk',
                        label: isEn ? 'Trunk (Focus & Rhythm)' : isLv ? 'Stumbrs' : 'Stamm (Fokus & Rhythmus)',
                        items: skills.filter((s) => s.zone === 'trunk' && !s.custom),
                      },
                      {
                        key: 'crown',
                        label: isEn ? 'Crown (Expression & Mastery)' : isLv ? 'Vainags' : 'Krone (Ausdruck & Meisterschaft)',
                        items: skills.filter((s) => s.zone === 'crown' && !s.custom),
                      },
                      {
                        key: 'custom',
                        label: isEn ? 'Custom Skills' : isLv ? 'Pielāgotas prasmes' : 'Eigene Fähigkeiten',
                        items: skills.filter((s) => Boolean(s.custom)),
                      },
                    ]
                      .filter((group) => group.items.length > 0)
                      .map((group) => (
                        <div key={group.key} className="space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#556358] block">
                            {group.label}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {group.items.map((s) => {
                              const active = selectedSkillIds.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  aria-pressed={active}
                                  disabled={!active && selectedSkillIds.length >= 2}
                                  onClick={() =>
                                    setSelectedSkillIds((prev) =>
                                      prev.includes(s.id)
                                        ? prev.filter((id) => id !== s.id)
                                        : prev.length < 2
                                        ? [...prev, s.id]
                                        : prev
                                    )
                                  }
                                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 inline-flex items-center gap-1 ${
                                    active
                                      ? 'bg-[#2E4736] text-white border-[#2E4736]'
                                      : 'bg-white text-[#1C261F] border-[#DDD6C8] hover:bg-[#EDE8DE]'
                                  }`}
                                >
                                  {active && <Check className="w-3 h-3" />}
                                  <span>{s.title}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {(!selectedValues.length || !selectedSkillIds.length) && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isEn
                    ? 'Value and skill links are optional and can be added above.'
                    : isLv
                    ? 'Vērtību un prasmi var pievienot iepriekš — tas nav obligāti.'
                    : 'Wert und Skill kannst du oben ergänzen — beides ist freiwillig.'}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#DDD6C8]/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#556358] hover:bg-[#EDE8DE] rounded-xl cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </RootedSheet>
      )}
    </div>
  );
};
