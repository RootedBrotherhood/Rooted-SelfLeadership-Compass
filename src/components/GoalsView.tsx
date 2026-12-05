import React, { useState } from 'react';
import { Goal, TimelineItem, Language, Habit, Commitment } from '../types';
import { getLocalDateString } from '../utils/date';
import { getT } from '../utils/i18n';
import { RootedSheet } from './RootedSheet';
import {
  Target,
  Plus,
  Trash2,
  Edit2,
  Circle,
  Heart,
  Image as ImageIcon,
  X,
  Sparkles,
  Repeat,
  Check,
  CalendarPlus,
  Compass,
} from 'lucide-react';

interface GoalsViewProps {
  goals: Goal[];
  items: TimelineItem[];
  language?: Language;
  habits?: Habit[];
  commitments?: Commitment[];
  identityValues?: string[];
  onSaveGoal: (goal: Partial<Goal>) => void;
  onDeleteGoal: (goalId: string) => void;
  onCreateStepForGoal: (goalId: string, stepTitle: string, date: string) => void;
  onToggleCompleteItem: (itemId: string) => void;
  onAddHabit?: (habit: Partial<Habit>) => void;
  onSaveCommitment?: (commitment: Partial<Commitment>) => void;
  onDeleteCommitment?: (id: string) => void;
  onToggleCommitmentAction?: (
    commitmentId: string,
    date: string,
    action: 'recorded' | 'published' | 'completedSmallVersion'
  ) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  items,
  language = 'en',
  habits = [],
  identityValues = [],
  onSaveGoal,
  onDeleteGoal,
  onCreateStepForGoal,
  onToggleCompleteItem,
  onAddHabit,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [whyItMatters, setWhyItMatters] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedValueIds, setSelectedValueIds] = useState<string[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Schnelleingabe für nächsten Schritt pro Ziel
  const [quickStepInputs, setQuickStepInputs] = useState<Record<string, string>>({});
  const [stepFeedback, setStepFeedback] = useState<Record<string, string>>({});

  const todayStr = getLocalDateString();

  const showStepFeedback = (goalId: string, msg: string) => {
    setStepFeedback((prev) => ({ ...prev, [goalId]: msg }));
    setTimeout(() => {
      setStepFeedback((prev) => {
        if (prev[goalId] !== msg) return prev;
        const copy = { ...prev };
        delete copy[goalId];
        return copy;
      });
    }, 2800);
  };

  const handleOpenCreate = () => {
    setEditingGoal(null);
    setGoalTitle('');
    setWhyItMatters('');
    setImageUrl('');
    setSelectedValueIds([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalTitle(goal.title);
    setWhyItMatters(goal.whyItMatters);
    setImageUrl(goal.imageUrl || '');
    setSelectedValueIds(goal.linkedValueIds || []);
    setIsModalOpen(true);
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setImageUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    onSaveGoal({
      id: editingGoal ? editingGoal.id : undefined,
      title: goalTitle.trim(),
      whyItMatters: whyItMatters.trim(),
      imageUrl: imageUrl.trim() || undefined,
      linkedValueIds: selectedValueIds.length > 0 ? selectedValueIds : undefined,
      createdAt: editingGoal ? editingGoal.createdAt : new Date().toISOString(),
    });

    setIsModalOpen(false);
  };

  const handleAddQuickStepAsTodo = (goalId: string) => {
    const text = (quickStepInputs[goalId] || '').trim();
    if (!text) return;
    onCreateStepForGoal(goalId, text, todayStr);
    setQuickStepInputs((prev) => ({ ...prev, [goalId]: '' }));
    showStepFeedback(
      goalId,
      isEn
        ? 'Scheduled as one-time To-Do for today '
        : isLv
        ? 'Ieplānots kā vienreizējs uzdevums šodienai '
        : 'Als einmaliges To-Do für heute eingeplant '
    );
  };

  const handleCreateRoutineFromStep = (goal: Goal, stepTitle: string, clearInput = false) => {
    const trimmed = stepTitle.trim();
    if (!trimmed) return;

    const newHabitPayload: Partial<Habit> = {
      title: trimmed,
      frequency: 'daily',
      goalId: goal.id,
      routineType: 'personal',
      reasonWhy: goal.whyItMatters || undefined,
      linkedValueIds: goal.linkedValueIds,
      linkedSkillId: goal.linkedSkillId,
    };

    if (onAddHabit) {
      onAddHabit(newHabitPayload);
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('rooted:add-habit', { detail: newHabitPayload })
      );
    }

    if (clearInput) {
      setQuickStepInputs((prev) => ({ ...prev, [goal.id]: '' }));
    }

    showStepFeedback(
      goal.id,
      onAddHabit
        ? isEn
          ? 'Added as recurring Daily Routine '
          : isLv
          ? 'Pievienots kā ikdienas rutīna '
          : 'Als tägliche Routine angelegt '
        : isEn
        ? 'Routine prepared — open Routines to customize '
        : isLv
        ? 'Rutīna sagatavota — atveriet Rutīnas, lai pielāgotu '
        : 'Routine vorbereitet — in „Routinen“ anpassbar '
    );
  };

  return (
    <div className="space-y-6">
      {/* Kopfbereich mit ruhiger Ausrichtung & Werten */}
      <div className="rooted-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#EDE8DE] flex items-center justify-center text-[#2E4736]">
                <Target className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-serif font-bold text-[#1C261F] tracking-tight">
                {isEn
                  ? 'Goals & Commitments'
                  : isLv
                  ? 'Mērķi & Apņemšanās'
                  : 'Ziele & Commitments'}
              </h2>
            </div>
            <p className="text-xs text-[#556358] mt-1 max-w-xl leading-relaxed">
              {t.goalsSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newGoalBtn}</span>
          </button>
        </div>

        {/* Ruhiges Progress-Framing & verknüpfte Kernwerte */}
        <div className="pt-3 border-t border-[#DDD6C8]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#556358]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
            <span>
              {isEn
                ? 'Rhythm over perfection · Not logged = Pause, never failure'
                : isLv
                ? 'Ritms pār pilnību · Nav atzīmēts = Pauze, nevis neveiksme'
                : 'Rhythmus vor Perfektion · Nicht erfasst = Pause, kein Fehlschlag'}
            </span>
          </span>

          {identityValues.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#8E644D]">
                {isEn ? 'Values:' : isLv ? 'Vērtības:' : 'Werte:'}
              </span>
              {identityValues.slice(0, 4).map((val) => (
                <span
                  key={val}
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3]/60"
                >
                  {val}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Goals List */}
      {goals.length === 0 ? (
        <div className="rooted-card border-dashed p-10 text-center">
          <Target className="w-8 h-8 text-[#7C8B80] mx-auto mb-2 opacity-60" />
          <h3 className="text-sm font-bold text-[#1C261F] mb-1 font-serif">
            {t.noGoalsTitle}
          </h3>
          <p className="text-xs text-[#556358] max-w-md mx-auto mb-4">
            {t.noGoalsSubtitle}
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newGoalBtn}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((goal) => {
            const goalItems = items.filter((it) => it.goalId === goal.id);
            const openSteps = goalItems.filter((it) => !it.isCompleted);
            const completedSteps = goalItems.filter((it) => it.isCompleted);
            const goalHabits = habits.filter((h) => h.goalId === goal.id);
            const goalLinkedValues = Array.from(
              new Set(goalHabits.flatMap((h) => h.linkedValueIds || []))
            );
            const totalSteps = goalItems.length;
            const progressRatio =
              totalSteps > 0 ? Math.round((completedSteps.length / totalSteps) * 100) : 0;
            const feedbackMsg = stepFeedback[goal.id];

            return (
              <div
                key={goal.id}
                className="rooted-card overflow-hidden flex flex-col justify-between transition-all"
              >
                {/* Bild-Banner falls vorhanden */}
                {goal.imageUrl && (
                  <div className="relative h-44 w-full overflow-hidden bg-[#EDE8DE] border-b border-[#DDD6C8]">
                    <img
                      src={goal.imageUrl}
                      alt={goal.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  {/* Titel & Aktionen */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-serif font-bold text-[#1C261F] tracking-tight leading-snug">
                        {goal.title}
                      </h3>
                      {goalLinkedValues.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          {goalLinkedValues.map((val) => (
                            <span
                              key={val}
                              className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3]/60"
                            >
                              {val}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(goal)}
                        className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                        title={isEn ? 'Edit goal' : isLv ? 'Rediģēt mērķi' : 'Ziel bearbeiten'}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(goal.id)}
                        className="p-1.5 text-[#7C8B80] hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title={isEn ? 'Delete goal' : isLv ? 'Dzēst mērķi' : 'Ziel löschen'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline delete confirmation */}
                  {deleteConfirmId === goal.id && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 animate-fade-in">
                      <p className="font-semibold mb-1">{t.deleteGoalTitle}</p>
                      <p className="text-[11px] mb-2 text-red-800">
                        {t.deleteGoalNotice}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteGoal(goal.id);
                            setDeleteConfirmId(null);
                          }}
                          className="px-3 py-1 bg-red-700 text-white rounded-lg text-xs font-semibold hover:bg-red-800 cursor-pointer"
                        >
                          {isEn ? 'Yes, delete' : isLv ? 'Jā, dzēst' : 'Ja, löschen'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-3 py-1 bg-[#EDE8DE] text-[#1C261F] rounded-lg text-xs font-semibold hover:bg-[#E2DBD0] cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Warum ist mir das wichtig? (Commitments Intention Style) */}
                  {goal.whyItMatters ? (
                    <div className="mb-4 p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8]/80 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8E644D]">
                        <Sparkles className="w-3 h-3 text-[#8E644D]" />
                        <span>{t.goalWhyLabel}</span>
                      </div>
                      <p className="text-xs text-[#1C261F] whitespace-pre-wrap leading-relaxed font-medium">
                        {goal.whyItMatters}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(goal)}
                      className="mb-4 p-2.5 rounded-xl border border-dashed border-[#DDD6C8] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2] text-[11px] text-[#556358] hover:text-[#2E4736] flex items-center gap-1.5 transition-colors cursor-pointer text-left"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#8E644D] shrink-0" />
                      <span>
                        {isEn
                          ? 'Add why this matters to you →'
                          : isLv
                          ? 'Pievienot, kāpēc tas ir svarīgi →'
                          : 'Ergänzen, warum dir das wichtig ist →'}
                      </span>
                    </button>
                  )}

                  {/* Ruhiger Fortschritts-Indikator */}
                  {(totalSteps > 0 || goalHabits.length > 0) && (
                    <div className="mb-4 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#556358]">
                        <span>
                          {isEn
                            ? `${completedSteps.length} steps completed`
                            : isLv
                            ? `${completedSteps.length} soļi izpildīti`
                            : `${completedSteps.length} Schritte umgesetzt`}
                          {goalHabits.length > 0 &&
                            ` · ${goalHabits.length} ${
                              isEn ? 'routine(s)' : isLv ? 'rutīna(s)' : 'Routine(n)'
                            }`}
                        </span>
                        <span className="text-[10px] text-[#7C8B80]">
                          {isEn ? 'At your pace' : isLv ? 'Savā tempā' : 'In deinem Tempo'}
                        </span>
                      </div>
                      {totalSteps > 0 && (
                        <div className="h-1.5 w-full rounded-full bg-[#EDE8DE] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2E4736]/75 transition-all duration-300"
                            style={{ width: `${progressRatio}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Verknüpfte tägliche Routinen */}
                  {goalHabits.length > 0 && (
                    <div className="mb-3 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] flex items-center gap-1">
                        <Repeat className="w-3 h-3" />
                        <span>
                          {isEn ? 'Linked Routines' : isLv ? 'Saistītās rutīnas' : 'Verknüpfte Routinen'}
                        </span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {goalHabits.map((h) => (
                          <span
                            key={h.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3]/70 text-[11px] font-medium"
                          >
                            <Repeat className="w-2.5 h-2.5 text-[#2E4736]" />
                            <span>{h.title}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verknüpfte Schritte */}
                  <div className="space-y-2 mt-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#556358]">
                        {t.goalStepsLabel} ({openSteps.length}{' '}
                        {isEn ? 'open' : isLv ? 'atvērti' : 'offen'} · {completedSteps.length}{' '}
                        {isEn ? 'done' : isLv ? 'izpildīti' : 'erledigt'})
                      </span>
                    </div>

                    {/* Liste offener Schritte */}
                    {openSteps.length > 0 ? (
                      <div className="space-y-1.5">
                        {openSteps.slice(0, 4).map((st) => (
                          <div
                            key={st.id}
                            className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-[#DDD6C8] text-xs shadow-sm"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleCompleteItem(st.id)}
                              className="flex items-center gap-2 text-left flex-1 min-w-0 hover:text-[#2E4736] cursor-pointer"
                            >
                              <Circle className="w-3.5 h-3.5 text-[#7C8B80] flex-shrink-0" />
                              <span className="line-clamp-1 font-medium text-[#1C261F]">{st.title}</span>
                            </button>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span className="text-[10px] text-[#556358] font-mono">
                                {st.date === todayStr ? (isEn ? 'Today' : isLv ? 'Šodien' : 'Heute') : st.date}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCreateRoutineFromStep(goal, st.title, false)}
                                className="px-1.5 py-0.5 rounded-md bg-[#EAF0EB] hover:bg-[#D5E3D8] text-[#2E4736] text-[10px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                title={
                                  isEn
                                    ? 'Turn this step into a recurring Daily Routine'
                                    : isLv
                                    ? 'Pārvērst par ikdienas rutīnu'
                                    : 'Diesen Schritt als tägliche Routine anlegen'
                                }
                              >
                                <Repeat className="w-2.5 h-2.5" />
                                <span>{isEn ? 'Routine' : isLv ? 'Rutīna' : 'Routine'}</span>
                              </button>
                            </div>
                          </div>
                        ))}
                        {openSteps.length > 4 && (
                          <p className="text-[10px] text-[#556358] italic pl-1">
                            {isEn
                              ? `+${openSteps.length - 4} more open steps`
                              : isLv
                              ? `+${openSteps.length - 4} citi atvērti soļi`
                              : `+${openSteps.length - 4} weitere offene Schritte`}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#7C8B80] italic">
                        {isEn ? 'No next step defined.' : isLv ? 'Nav noteikts nākamais solis.' : 'Kein nächster Schritt definiert.'}
                      </p>
                    )}

                    {/* Quick input for next step: Schedule as To-Do OR Daily Routine */}
                    <div className="pt-2 space-y-1.5">
                      <input
                        type="text"
                        value={quickStepInputs[goal.id] || ''}
                        onChange={(e) =>
                          setQuickStepInputs({ ...quickStepInputs, [goal.id]: e.target.value })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddQuickStepAsTodo(goal.id);
                          }
                        }}
                        placeholder={
                          isEn
                            ? 'Plan concrete next step...'
                            : isLv
                            ? 'Plānot konkrētu nākamo soli...'
                            : 'Konkreten nächsten Schritt planen...'
                        }
                        className="rooted-input w-full text-xs px-3 py-1.5"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAddQuickStepAsTodo(goal.id)}
                          disabled={!quickStepInputs[goal.id]?.trim()}
                          className="flex-1 rooted-btn-primary px-2.5 py-1.5 text-[11px] font-semibold rounded-xl disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>
                            {isEn ? 'One-time To-Do' : isLv ? 'Vienreizējs uzdevums' : 'Als To-Do'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCreateRoutineFromStep(goal, quickStepInputs[goal.id] || '', true)
                          }
                          disabled={!quickStepInputs[goal.id]?.trim()}
                          className="flex-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-xl border border-[#2E4736]/30 bg-[#EAF0EB] hover:bg-[#D5E3D8] text-[#203626] disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-1 transition-colors"
                        >
                          <Repeat className="w-3.5 h-3.5" />
                          <span>
                            {isEn ? 'Daily Routine' : isLv ? 'Ikdienas rutīna' : 'Als Routine'}
                          </span>
                        </button>
                      </div>

                      {feedbackMsg && (
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#2E4736] bg-[#EAF0EB] border border-[#BFD4C3] px-2.5 py-1.5 rounded-lg animate-fade-in">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>{feedbackMsg}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Ziel anlegen / bearbeiten */}
      {isModalOpen && (
        <RootedSheet
          ariaLabel={editingGoal
            ? isEn ? 'Edit goal' : isLv ? 'Rediģēt mērķi' : 'Ziel bearbeiten'
            : isEn ? 'Create goal' : isLv ? 'Izveidot mērķi' : 'Ziel anlegen'}
          onClose={() => setIsModalOpen(false)}
        >
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div
            className="rooted-card w-full max-w-lg shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDD6C8]">
              <h3 className="text-lg font-serif font-bold text-[#1C261F]">
                {editingGoal
                  ? isEn ? 'Edit Goal' : isLv ? 'Rediģēt mērķi' : 'Ziel bearbeiten'
                  : isEn ? 'Create New Goal or Direction' : isLv ? 'Izveidot jaunu mērķi vai virzienu' : 'Neues Ziel oder Richtung anlegen'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#556358] hover:text-[#1C261F] p-1 rounded-lg hover:bg-[#EDE8DE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitGoal} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                  {isEn ? 'Goal or Direction' : isLv ? 'Mērķis vai virziens' : 'Ziel oder Ausrichtung'}
                </label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder={isEn ? 'E.g., Calmness & Healthy Body' : isLv ? 'Piem., Miers un veselīgs ķermenis' : 'Z. B. Gelassenheit & gesunder Körper'}
                  className="rooted-input w-full text-sm px-3.5 py-2.5 font-medium"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                  {isEn ? 'Why does this matter to me? (Meaning & emotional core)' : isLv ? 'Kāpēc tas man ir svarīgi?' : 'Warum ist mir das wichtig? (Bedeutung & emotionaler Kern)'}
                </label>
                <textarea
                  rows={3}
                  value={whyItMatters}
                  onChange={(e) => setWhyItMatters(e.target.value)}
                  placeholder={isEn ? 'Why am I really doing this? What does it give me when this goal is alive?' : isLv ? 'Kāpēc es to patiesībā daru?' : 'Warum mache ich das wirklich? Was gibt es mir, wenn dieses Ziel lebendig ist?'}
                  className="rooted-input w-full text-xs px-3 py-2 leading-relaxed"
                />
              </div>

              {identityValues.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1.5">
                    {isEn ? 'Linked Core Values (nourished by routines for this goal)' : isLv ? 'Piesaistītās pamatvērtības' : 'Verknüpfte Kernwerte (werden durch Routinen mitgestärkt)'}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {identityValues.map((val) => {
                      const active = selectedValueIds.includes(val);
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setSelectedValueIds((prev) =>
                              prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
                            )
                          }
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2E4736] text-white border-[#2E4736]'
                              : 'bg-[#FAF7F2] text-stone-700 border-[#DDD6C8] hover:border-[#2E4736]/50'
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Visual Image URL or Upload */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> {isEn ? 'Visual Motivation Image (URL or file upload)' : isLv ? 'Vizuālās motivācijas attēls (URL vai augšupielāde)' : 'Visuelles Motivationsbild (URL oder Datei-Upload)'}
                </label>
                <div className="space-y-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder={isEn ? 'https://images.unsplash.com/... or image URL' : isLv ? 'https://images.unsplash.com/... vai attēla URL' : 'https://images.unsplash.com/... oder Bild-URL'}
                    className="rooted-input w-full text-xs px-3 py-2"
                  />
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-semibold text-[#1C261F] bg-[#EDE8DE] hover:bg-[#E2DBD0] px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
                      {isEn ? 'Upload image from computer' : isLv ? 'Augšupielādēt attēlu no datora' : 'Bild von Computer hochladen'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="text-[11px] text-red-700 hover:underline cursor-pointer"
                      >
                        {t.removeImage}
                      </button>
                    )}
                  </div>
                  {imageUrl && (
                    <div className="relative h-28 rounded-xl overflow-hidden border border-[#DDD6C8]">
                      <img
                        src={imageUrl}
                        alt={isEn ? 'Preview' : isLv ? 'Priekšskatījums' : 'Vorschau'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#DDD6C8]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#556358] hover:text-[#1C261F] rounded-xl hover:bg-[#EDE8DE] cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold shadow-sm cursor-pointer"
                >
                  {editingGoal ? t.save : (isEn ? 'Create Goal' : isLv ? 'Izveidot mērķi' : 'Ziel anlegen')}
                </button>
              </div>
            </form>
          </div>
        </div>
        </RootedSheet>
      )}
    </div>
  );
};
