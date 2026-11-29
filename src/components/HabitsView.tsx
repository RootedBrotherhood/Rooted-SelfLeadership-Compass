import React, { useState } from 'react';
import { Habit, Goal, Language, RoutineType } from '../types';
import { getLocalDateString } from '../utils/date';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  Compass,
  Heart,
  Brain,
  Flame,
  X,
  Briefcase,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

interface HabitsViewProps {
  habits: Habit[];
  goals: Goal[];
  language?: Language;
  onSaveHabit: (habit: Partial<Habit>) => void;
  onDeleteHabit: (habitId: string) => void;
  onToggleHabitDate: (habitId: string, date: string) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  goals,
  language = 'de',
  onSaveHabit,
  onDeleteHabit,
  onToggleHabitDate,
}) => {
  type HabitTab = 'all' | 'wellbeing' | 'work' | 'grounding' | 'connection' | 'clarity';
  const [activeTab, setActiveTab] = useState<HabitTab>('all');
  const [historyMode, setHistoryMode] = useState<'7days' | '4weeks'>('7days');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [routineType, setRoutineType] = useState<RoutineType>('wellbeing');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekends'>('daily');
  const [category, setCategory] = useState<'grounding' | 'body' | 'mind' | 'focus'>('grounding');
  const [goalId, setGoalId] = useState<string>('');
  const [abstinenceStartDate, setAbstinenceStartDate] = useState(getLocalDateString());
  const [cleanDaysTarget, setCleanDaysTarget] = useState<string>('30');
  const [reasonWhy, setReasonWhy] = useState('');

  const today = getLocalDateString();

  // Die letzten 7 Tage berechnen für die Konsistenz-Historie
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const weekdayName = d.toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', {
      weekday: 'narrow',
    });
    return { dateStr, weekdayName, isToday: dateStr === today };
  });

  // Die letzten 28 Tage (4 Wochen) für die sanfte Monatsübersicht
  const past28Days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const dayNum = d.getDate();
    return { dateStr, dayNum, isToday: dateStr === today };
  });

  const handleOpenAddModal = (initialType: RoutineType = 'wellbeing') => {
    setEditingHabit(null);
    setTitle('');
    setDescription('');
    setRoutineType(initialType);
    setFrequency('daily');
    setCategory(initialType === 'work' ? 'focus' : 'grounding');
    setGoalId('');
    setAbstinenceStartDate(today);
    setCleanDaysTarget('30');
    setReasonWhy('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (h: Habit) => {
    setEditingHabit(h);
    setTitle(h.title);
    setDescription(h.description || '');
    setRoutineType(h.routineType || 'wellbeing');
    setFrequency(h.frequency);
    setCategory(h.category || 'grounding');
    setGoalId(h.goalId || '');
    setAbstinenceStartDate(h.abstinenceStartDate || today);
    setCleanDaysTarget(h.cleanDaysTarget ? String(h.cleanDaysTarget) : '');
    setReasonWhy(h.reasonWhy || '');
    setIsModalOpen(true);
  };

  const handleResetAbstinence = (h: Habit) => {
    const confirmed = confirm(
      `Möchtest du einen sanften Neuanfang für "${h.title}" setzen?\n\nKeine Scham, kein Vorwurf – jeder Tag ist ein neuer Schritt des Wachstums. Dein Zähler startet ab heute sanft von vorn.`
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

    onSaveHabit({
      id: editingHabit?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      routineType,
      frequency,
      category,
      goalId: goalId || undefined,
      abstinenceStartDate: routineType === 'abstinence' ? abstinenceStartDate : undefined,
      cleanDaysTarget:
        routineType === 'abstinence' && cleanDaysTarget ? parseInt(cleanDaysTarget, 10) : undefined,
      reasonWhy: routineType === 'abstinence' && reasonWhy.trim() ? reasonWhy.trim() : undefined,
      completedDates: editingHabit ? editingHabit.completedDates : [today],
      createdAt: editingHabit ? editingHabit.createdAt : new Date().toISOString(),
    });

    setIsModalOpen(false);
  };

  const categoryMeta: Record<
    string,
    { label: string; icon: React.ReactNode; color: string }
  > = {
    grounding: { label: 'Erdung & Zuhause', icon: <Compass className="w-3.5 h-3.5" />, color: '#2E4736' },
    body: { label: 'Körper & Vitalität', icon: <Heart className="w-3.5 h-3.5" />, color: '#8E644D' },
    mind: { label: 'Geist & Seele', icon: <Brain className="w-3.5 h-3.5" />, color: '#4A6B82' },
    focus: { label: 'Fokus & Tun', icon: <Flame className="w-3.5 h-3.5" />, color: '#C27D38' },
    wellbeing: { label: 'Wellbeing & Body', icon: <Heart className="w-3.5 h-3.5" />, color: '#2E4736' },
    work: { label: 'Work & Focus', icon: <Briefcase className="w-3.5 h-3.5" />, color: '#8E644D' },
    connection: { label: 'Connection & Brotherhood', icon: <Compass className="w-3.5 h-3.5" />, color: '#4A6B82' },
    clarity: { label: 'Clarity & Freedom', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: '#2E4736' },
  };

  // Gefilterte Gewohnheiten unter Berücksichtigung von Rückwärtskompatibilität
  const filteredHabits = habits.filter((h) => {
    if (activeTab === 'all') return true;
    const type = h.routineType || 'personal';
    if (activeTab === 'wellbeing') return type === 'wellbeing' || type === 'personal';
    if (activeTab === 'work') return type === 'work' || type === 'business';
    if (activeTab === 'grounding') return type === 'grounding' || h.category === 'grounding';
    if (activeTab === 'connection') return type === 'connection';
    if (activeTab === 'clarity') return type === 'clarity' || type === 'abstinence';
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Karte */}
      <div className="rooted-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🌱</span>
            <h2 className="text-xl font-serif font-bold text-[#1C261F]">
              Rituale, Routinen & Lebensbereiche
            </h2>
          </div>
          <p className="text-xs text-[#556358] mt-1.5 max-w-xl leading-relaxed">
            Deine Gewohnheiten geben dir Halt. Aufgeteilt in <strong>Wellbeing</strong>, 
            <strong>Work & Fokus</strong>, <strong>Erdung</strong>, <strong>Connection</strong> und 
            achtsame <strong>Tage in Klarheit</strong> – stets ohne Versagensdruck oder Schuldgefühle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenAddModal(activeTab === 'all' ? 'wellbeing' : (activeTab as RoutineType))}
          className="rooted-btn-primary px-4 py-2.5 text-xs font-semibold rounded-xl inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer shadow-sm flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Eintrag hinzufügen</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'all'
              ? 'bg-[#2E4736] text-white shadow-sm'
              : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          Alle ({habits.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('wellbeing')}
          className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === 'wellbeing'
              ? 'bg-[#2E4736] text-white shadow-sm'
              : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Wellbeing & Body</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('work')}
          className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === 'work'
              ? 'bg-[#2E4736] text-white shadow-sm'
              : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Work & Focus</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('grounding')}
          className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === 'grounding'
              ? 'bg-[#2E4736] text-white shadow-sm'
              : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Home & Grounding</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('connection')}
          className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === 'connection'
              ? 'bg-[#2E4736] text-white shadow-sm'
              : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <span>🤝</span>
          <span>Connection & Brotherhood</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clarity')}
          className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === 'clarity'
              ? 'bg-[#2E4736] text-white shadow-sm'
              : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Clarity & Freedom</span>
        </button>
      </div>

      {/* Gewohnheiten Liste */}
      {filteredHabits.length === 0 ? (
        <div className="rooted-card p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#1C261F]">
            Keine Einträge in diesem Bereich.
          </p>
          <p className="text-xs text-[#556358] max-w-md mx-auto">
            {activeTab === 'business'
              ? 'Füge wiederkehrende Outreach-Schritte, Content-Erstellung oder Vertriebsroutinen hinzu.'
              : activeTab === 'abstinence'
              ? 'Tracke Tage in Klarheit (z.B. kein Social-Media Binge, kein Konsum, bewusstes Freisein) ohne Schuldgefühle.'
              : 'Wähle einfache Rituale, die dich erden und nähren.'}
          </p>
          <button
            type="button"
            onClick={() => handleOpenAddModal(activeTab === 'all' ? 'personal' : activeTab)}
            className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer mt-2"
          >
            <Plus className="w-4 h-4" />
            Neuen Eintrag anlegen
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHabits.map((habit) => {
            const isAbstinence = habit.routineType === 'abstinence';
            const isBusiness = habit.routineType === 'business';
            const isCompletedToday = habit.completedDates.includes(today);
            const totalDaysCompleted = habit.completedDates.length;
            const linkedGoal = goals.find((g) => g.id === habit.goalId);
            const meta = categoryMeta[habit.category || 'grounding'];

            // Tage in Klarheit berechnen
            const startDate = habit.abstinenceStartDate || today;
            const daysInClarity = Math.max(
              1,
              Math.floor(
                (new Date(today).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
              ) + 1
            );

            return (
              <div
                key={habit.id}
                className="rooted-card p-5 transition-all hover:border-[#2E4736]/40 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Linke Seite: Titel, Beschreibung, Tags */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-[#1C261F]">{habit.title}</h3>

                      {/* Typ-Badge */}
                      {isAbstinence ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#2E4736] text-white">
                          🕊️ Klarheits-Tracker
                        </span>
                      ) : isBusiness ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#8E644D] text-white">
                          <Briefcase className="w-3 h-3" /> Business-Routine
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#5A7D65] text-white">
                          🌱 Self-Care
                        </span>
                      )}

                      {meta && !isAbstinence && (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md text-white opacity-90"
                          style={{ backgroundColor: meta.color }}
                        >
                          {meta.icon}
                          {meta.label}
                        </span>
                      )}

                      {!isAbstinence && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#EDE8DE] text-[#556358]">
                          {habit.frequency === 'daily'
                            ? 'Täglich'
                            : habit.frequency === 'weekdays'
                            ? 'Mo–Fr'
                            : 'Wochenende'}
                        </span>
                      )}

                      {linkedGoal && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200">
                          🎯 {linkedGoal.title}
                        </span>
                      )}
                    </div>

                    {habit.description && (
                      <p className="text-xs text-[#556358]">{habit.description}</p>
                    )}

                    {/* Spezielle Anzeige für Abstinenz / Tage in Klarheit */}
                    {isAbstinence && (
                      <div className="pt-2 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-base font-bold text-[#2E4736]">
                            ✨ {daysInClarity} Tage in Klarheit
                          </span>
                          {habit.cleanDaysTarget && (
                            <span className="text-xs text-[#556358]">
                              (Meilenstein: {habit.cleanDaysTarget} Tage)
                            </span>
                          )}
                        </div>

                        {habit.reasonWhy && (
                          <p className="text-xs italic text-[#556358]">
                            „Wofür: {habit.reasonWhy}“
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Rechte Seite: Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                    {isAbstinence ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onToggleHabitDate(habit.id, today)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                            isCompletedToday
                              ? 'bg-[#2E4736] text-white shadow-sm'
                              : 'bg-[#EDE8DE] text-[#2E4736] hover:bg-[#DDD6C8]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>{isCompletedToday ? 'Heute klar geblieben ✨' : 'Heute bestätigen'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResetAbstinence(habit)}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-xl text-[#8E644D] bg-[#EDE8DE]/60 hover:bg-[#EDE8DE] inline-flex items-center gap-1 cursor-pointer"
                          title="Sanfter Neuanfang ohne Scham"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Neuanfang</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleHabitDate(habit.id, today)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                          isCompletedToday
                            ? 'bg-[#2E4736] text-white shadow-sm'
                            : 'bg-[#EDE8DE] text-[#2E4736] hover:bg-[#DDD6C8]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>{isCompletedToday ? 'Heute erledigt' : 'Heute abhaken'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(habit)}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] rounded-lg hover:bg-[#EDE8DE] transition-colors cursor-pointer"
                      title="Bearbeiten"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Möchtest du "${habit.title}" wirklich löschen?`)) {
                          onDeleteHabit(habit.id);
                        }
                      }}
                      className="p-1.5 text-[#556358] hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      title="Löschen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Untere Leiste: Historie (7 Tage oder 4 Wochen) */}
                <div className="pt-3 border-t border-[#DDD6C8]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 mr-1">
                      <span className="text-[11px] font-semibold text-[#556358]">
                        Übersicht:
                      </span>
                      <div className="inline-flex rounded-lg bg-[#EDE8DE] p-0.5 text-[10px]">
                        <button
                          type="button"
                          onClick={() => setHistoryMode('7days')}
                          className={`px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                            historyMode === '7days'
                              ? 'bg-[#2E4736] text-white shadow-xs'
                              : 'text-[#556358] hover:text-[#1C261F]'
                          }`}
                        >
                          7 Tage
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistoryMode('4weeks')}
                          className={`px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                            historyMode === '4weeks'
                              ? 'bg-[#2E4736] text-white shadow-xs'
                              : 'text-[#556358] hover:text-[#1C261F]'
                          }`}
                        >
                          4 Wochen
                        </button>
                      </div>
                    </div>

                    {historyMode === '7days' ? (
                      <div className="flex items-center gap-1.5">
                        {past7Days.map(({ dateStr, weekdayName, isToday }) => {
                          const done = habit.completedDates.includes(dateStr);
                          return (
                            <button
                              key={dateStr}
                              type="button"
                              onClick={() => onToggleHabitDate(habit.id, dateStr)}
                              className={`w-6 h-6 rounded-md flex flex-col items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${
                                done
                                  ? 'bg-[#2E4736] text-white shadow-xs'
                                  : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
                              } ${isToday ? 'ring-2 ring-[#2E4736]/40' : ''}`}
                              title={`${dateStr} - ${done ? 'Erledigt' : 'Ruhiger Tag'}`}
                            >
                              <span>{weekdayName}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 flex-wrap max-w-sm">
                        {past28Days.map(({ dateStr, dayNum, isToday }) => {
                          const done = habit.completedDates.includes(dateStr);
                          return (
                            <button
                              key={dateStr}
                              type="button"
                              onClick={() => onToggleHabitDate(habit.id, dateStr)}
                              className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] transition-all cursor-pointer ${
                                done
                                  ? 'bg-[#2E4736] text-white font-bold shadow-2xs'
                                  : 'bg-stone-100 border border-stone-200/50 text-stone-400 hover:border-stone-300'
                              } ${isToday ? 'ring-2 ring-[#2E4736]/40' : ''}`}
                              title={`${dateStr} - ${done ? 'Praxis getan' : 'Ruhiger Tag (schamfrei)'}`}
                            >
                              {done ? '✓' : dayNum}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-[#556358]">
                    <span>Insgesamt getan: </span>
                    <strong className="text-[#1C261F]">{totalDaysCompleted} Tage</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal zum Anlegen / Bearbeiten */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="rooted-card w-full max-w-md p-0 overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-[#DDD6C8]/60 bg-[#FAF7F2]">
              <h3 className="font-serif font-bold text-base text-[#1C261F]">
                {editingHabit ? 'Eintrag bearbeiten' : 'Neuen Eintrag anlegen'}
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
              {/* Bereich / Typ-Auswahl */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1.5">
                  Lebensbereich
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRoutineType('wellbeing')}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border ${
                      routineType === 'wellbeing' || routineType === 'personal'
                        ? 'bg-[#2E4736] text-white border-[#2E4736]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    🌱 Wellbeing
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoutineType('work')}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border ${
                      routineType === 'work' || routineType === 'business'
                        ? 'bg-[#8E644D] text-white border-[#8E644D]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    💼 Work & Focus
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoutineType('grounding')}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border ${
                      routineType === 'grounding'
                        ? 'bg-[#2E4736] text-white border-[#2E4736]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    🏡 Erdung
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoutineType('connection')}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border ${
                      routineType === 'connection'
                        ? 'bg-[#4A6B82] text-white border-[#4A6B82]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    🤝 Connection
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoutineType('abstinence')}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer border ${
                      routineType === 'abstinence' || routineType === 'clarity'
                        ? 'bg-[#2E4736] text-white border-[#2E4736]'
                        : 'bg-white text-[#556358] border-[#DDD6C8] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    🕊️ Klarheit
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                  Bezeichnung
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    routineType === 'business'
                      ? 'Z. B. 3 Outreach-Nachrichten versenden'
                      : routineType === 'abstinence'
                      ? 'Z. B. Social Media Fasten / Kein Endless Scrolling'
                      : 'Z. B. Morgendliche 3 tiefe Atemzüge'
                  }
                  className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                  Kurze Intention / Beschreibung (optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Z. B. Bevor das Smartphone berührt wird..."
                  className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                />
              </div>

              {/* Spezifische Felder für Abstinenz */}
              {routineType === 'abstinence' ? (
                <div className="space-y-3 p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8]">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                        Frei seit Datum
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
                        Meilenstein (Tage)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={cleanDaysTarget}
                        onChange={(e) => setCleanDaysTarget(e.target.value)}
                        placeholder="Z.B. 30"
                        className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                      Was schenkt mir dieses Freisein? (Intention)
                    </label>
                    <input
                      type="text"
                      value={reasonWhy}
                      onChange={(e) => setReasonWhy(e.target.value)}
                      placeholder="Z. B. Klarer Kopf, echtes Selbstvertrauen, innere Ruhe"
                      className="rooted-input w-full text-xs px-2.5 py-1.5 rounded-lg bg-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                      Kategorie
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="rooted-input w-full text-xs px-3 py-2 rounded-xl bg-white"
                    >
                      <option value="grounding">Erdung</option>
                      <option value="body">Körper & Vitalität</option>
                      <option value="mind">Geist & Seele</option>
                      <option value="focus">Fokus & Tun</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                      Rhythmus
                    </label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as any)}
                      className="rooted-input w-full text-xs px-3 py-2 rounded-xl bg-white"
                    >
                      <option value="daily">Täglich</option>
                      <option value="weekdays">Nur Wochentage (Mo–Fr)</option>
                      <option value="weekends">Nur Wochenende</option>
                    </select>
                  </div>
                </div>
              )}

              {goals.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
                    Mit persönlichem Ziel verknüpfen (optional)
                  </label>
                  <select
                    value={goalId}
                    onChange={(e) => setGoalId(e.target.value)}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl bg-white"
                  >
                    <option value="">Kein Ziel verknüpft</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-[#DDD6C8]/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#556358] hover:bg-[#EDE8DE] rounded-xl cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Speichern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
