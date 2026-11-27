import React, { useState } from 'react';
import {
  RootedState,
  Commitment,
  CommitmentLog,
  DailyReview,
  TimelineItem,
} from '../types';
import {
  formatHumanDate,
  shiftDateString,
  getLocalDateString,
} from '../utils/date';
import {
  Anchor,
  Sparkles,
  Video,
  Upload,
  BookOpen,
  Users,
  Heart,
  Check,
  CheckCircle2,
  ArrowRight,
  Maximize2,
  Bot,
  Timer,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Copy,
  Edit3,
  Calendar,
  CalendarDays,
  Compass,
  Smile,
  CheckSquare,
  Plus,
  Clock,
  Trash2,
  RotateCcw,
  ListTodo,
} from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';

interface MinimalisticModeViewProps {
  state: RootedState;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onToggleCommitmentAction: (
    commitmentId: string,
    action: 'recorded' | 'published' | 'smallVersion' | 'completedSmallVersion',
    date?: string
  ) => void;
  onToggleCompleteItem: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onMoveItemDate: (itemId: string, newDate: string) => void;
  onSaveItem: (item: Partial<TimelineItem>) => void;
  onRestoreSampleItems: (targetDate?: string) => void;
  onSaveCheckInKeyStep: (keyStep: string) => void;
  onSaveReview: (review: DailyReview) => void;
  onSwitchToDashboard: () => void;
  onOpenTodayTimeline: () => void;
  onOpenAiChat: () => void;
  onOpenFocusTimer: () => void;
  onCopyNotion: () => void;
}

export const MinimalisticModeView: React.FC<MinimalisticModeViewProps> = ({
  state,
  selectedDate,
  onSelectDate,
  onToggleCommitmentAction,
  onToggleCompleteItem,
  onDeleteItem,
  onMoveItemDate,
  onSaveItem,
  onRestoreSampleItems,
  onSaveCheckInKeyStep,
  onSaveReview,
  onSwitchToDashboard,
  onOpenTodayTimeline,
  onOpenAiChat,
  onOpenFocusTimer,
  onCopyNotion,
}) => {
  const [isEditingKeyStep, setIsEditingKeyStep] = useState(false);
  const [keyStepInput, setKeyStepInput] = useState('');
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isTasksOpen, setIsTasksOpen] = useState(true);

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

  // 3. Heutiger Key Step
  const keyStepItem = state.items.find(
    (it) => it.date === selectedDate && it.isKeyFocus
  );
  const checkIn = state.checkIns[selectedDate];
  const displayStepText = keyStepItem?.title || checkIn?.keyStep || '';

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

  const handleReviewChange = (field: keyof DailyReview, val: string) => {
    onSaveReview({
      ...currentReview,
      date: selectedDate,
      [field]: val,
      updatedAt: new Date().toISOString(),
    });
  };

  // Helper für Commitment Icon
  const getCommitmentIcon = (c: Commitment) => {
    if (c.isYouTubeCommitment) return <Video className="w-4 h-4 text-emerald-800" />;
    if (c.id.includes('book') || c.title.toLowerCase().includes('buch')) {
      return <BookOpen className="w-4 h-4 text-amber-800" />;
    }
    if (c.id.includes('men') || c.title.toLowerCase().includes('männer')) {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDD6C8]/70 pb-4">
        {/* Datumswechsler */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(shiftDateString(selectedDate, -1))}
            className="p-1.5 rounded-lg border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#556358] transition-colors cursor-pointer"
            title="Vorheriger Tag"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#2E4736]" />
            <span className="font-serif font-bold text-sm sm:text-base text-[#1C261F]">
              {formatHumanDate(selectedDate)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectDate(shiftDateString(selectedDate, 1))}
            className="p-1.5 rounded-lg border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#556358] transition-colors cursor-pointer"
            title="Nächster Tag"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {!isViewingToday && (
            <button
              type="button"
              onClick={() => onSelectDate(todayStr)}
              className="text-[11px] font-semibold text-[#2E4736] bg-[#EAF0EB] hover:bg-[#D5E3D8] px-2 py-0.5 rounded-full transition-colors cursor-pointer"
            >
              Zu Heute
            </button>
          )}
        </div>

        {/* Schnelle Aktionen & Navigation */}
        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={onCopyNotion}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-[#556358] hover:text-[#1C261F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Tag für Notion-Journal als Markdown kopieren"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Notion</span>
          </button>

          <button
            type="button"
            onClick={onOpenFocusTimer}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Achtsamen Fokus-Timer starten"
          >
            <Timer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Timer</span>
          </button>

          <button
            type="button"
            onClick={onOpenAiChat}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#EAF0EB] hover:bg-[#D5E3D8] text-[#203626] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="KI Self-Leadership Coach öffnen"
          >
            <Bot className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">KI Coach</span>
          </button>

          {/* Direkt zum Tagesplan (Timeline & To-Dos) */}
          <button
            type="button"
            onClick={onOpenTodayTimeline}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-stone-100 hover:bg-stone-200 text-[#1C261F] border border-[#DDD6C8] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Zur vollständigen Tagesübersicht und To-Dos"
          >
            <CalendarDays className="w-3.5 h-3.5 text-[#2E4736]" />
            <span className="hidden md:inline">Tagesplan</span>
          </button>

          {/* Zum großen Dashboard */}
          <button
            type="button"
            onClick={onSwitchToDashboard}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            title="Zum großen Dashboard wechseln"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* 2. WARUM & WER BIN ICH? (Visions- & Identitäts-Anker) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#556358] px-1">
          <span className="flex items-center gap-1.5">
            <Anchor className="w-3.5 h-3.5 text-emerald-800" />
            <span>1. Warum & Wer bin ich?</span>
          </span>
          <button
            onClick={onSwitchToDashboard}
            className="text-stone-500 hover:text-emerald-800 text-[10px] font-medium transition-colors cursor-pointer"
          >
            Vision Board anpassen &rarr;
          </button>
        </div>

        {dailyAnchor ? (
          <div className="rooted-card overflow-hidden shadow-xs relative group border border-[#DDD6C8]/80 bg-white">
            <div className="relative aspect-[16/7] sm:aspect-[21/8] w-full overflow-hidden bg-stone-900">
              <img
                src={dailyAnchor.imageUrl}
                alt={dailyAnchor.title}
                className="w-full h-full object-cover opacity-85 group-hover:scale-101 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-5 text-white space-y-1">
                <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-300">
                  Täglicher Visions-Anker
                </span>
                <h2 className="text-base sm:text-lg font-serif font-bold text-white leading-tight drop-shadow-sm">
                  {dailyAnchor.title}
                </h2>
                {dailyAnchor.description && (
                  <p className="text-xs text-stone-200 line-clamp-2 drop-shadow-sm">
                    {dailyAnchor.description}
                  </p>
                )}
              </div>
            </div>

            {/* Identitäts-Leitsatz & Werte */}
            <div className="p-4 bg-[#FAF7F2] border-t border-[#DDD6C8]/60 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-emerald-800 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-serif italic text-stone-800 text-xs sm:text-sm">
                    „{identity.targetIdentity || 'Ein bewusster, mutiger Schöpfer und geerdeter Leader, der aus innerer Ruhe handelt.'}“
                  </p>
                  {identity.values && identity.values.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {identity.values.map((val, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3]/60"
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
          <div className="rooted-card p-5 space-y-3 bg-white border border-[#DDD6C8]">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <Compass className="w-4 h-4" />
              <span>Dein Identitäts-Anker</span>
            </div>
            <p className="font-serif italic text-sm text-stone-800">
              „{identity.targetIdentity || 'Ein bewusster, mutiger Schöpfer und geerdeter Leader, der aus innerer Ruhe handelt.'}“
            </p>
            {identity.values && identity.values.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {identity.values.map((val, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0EB] text-[#203626]"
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
              Eigenes Bild im Vision Board anlegen &rarr;
            </button>
          </div>
        )}

        {/* Aktuelles Übergeordnetes Ziel */}
        {focusGoal && (
          <div className="px-4 py-2.5 rounded-xl bg-[#EDE8DE]/40 border border-[#DDD6C8]/60 flex items-center justify-between text-xs">
            <span className="text-[#556358] font-medium">Fokus-Richtung:</span>
            <span className="font-semibold text-[#1C261F] text-right truncate ml-2">
              {focusGoal.title}
            </span>
          </div>
        )}
      </section>

      {/* 3. WAS HEUTE? — DEINE PRIORITÄTEN & COMMITMENTS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#556358] px-1">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-800" />
            <span>2. Was heute? — Deine Prioritäten</span>
          </span>
          <span className="text-[10px] font-normal lowercase tracking-normal text-stone-500">
            Nicht erfasst = Pause, kein Versagen
          </span>
        </div>

        {activeCommitments.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-[#DDD6C8] text-center space-y-2">
            <p className="text-xs text-stone-500">Noch keine aktiven Commitments festgelegt.</p>
            <button
              onClick={onSwitchToDashboard}
              className="text-xs font-semibold text-emerald-800 underline cursor-pointer"
            >
              Commitments im Dashboard einrichten &rarr;
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeCommitments.map((c) => {
              const log: CommitmentLog = c.logs[selectedDate] || {};
              const isRecorded = Boolean(log.recorded);
              const isPublished = Boolean(log.published);
              const isSmallUsed = Boolean(log.completedSmallVersion);

              return (
                <div
                  key={c.id}
                  className="rooted-card p-4 sm:p-5 space-y-3 bg-white border border-[#DDD6C8]/90 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/60 mt-0.5">
                        {getCommitmentIcon(c)}
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-sm sm:text-base text-[#1C261F] leading-snug">
                          {c.title}
                        </h3>
                        {c.description && (
                          <p className="text-[11px] text-[#556358] mt-0.5 line-clamp-1">
                            {c.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="text-[10px] font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full shrink-0">
                      {c.frequency === 'daily' ? 'Täglich' : 'Rhythmus'}
                    </span>
                  </div>

                  {/* Aktionen je nach Typ */}
                  {c.isYouTubeCommitment ? (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* 1. Aufgenommen (5-10 Min) */}
                        <button
                          type="button"
                          onClick={() =>
                            onToggleCommitmentAction(c.id, 'recorded', selectedDate)
                          }
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                            isRecorded
                              ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                              : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-emerald-300'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                              <Video className="w-3.5 h-3.5 text-emerald-800" />
                              <span>1. Video aufgenommen</span>
                            </div>
                            <span className="text-[11px] text-[#556358]">
                              5–10 Min Gedanken geteilt
                            </span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                              isRecorded
                                ? 'bg-emerald-600 text-white'
                                : 'border border-stone-300 bg-white'
                            }`}
                          >
                            {isRecorded && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </button>

                        {/* 2. Veröffentlicht (Separater Schritt) */}
                        <button
                          type="button"
                          onClick={() =>
                            onToggleCommitmentAction(c.id, 'published', selectedDate)
                          }
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                            isPublished
                              ? 'bg-sky-50 border-sky-400 shadow-xs'
                              : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-sky-300'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5 text-sky-800" />
                              <span>2. Video veröffentlicht</span>
                            </div>
                            <span className="text-[11px] text-[#556358]">
                              Hochgeladen & live (optional)
                            </span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                              isPublished
                                ? 'bg-sky-600 text-white'
                                : 'border border-stone-300 bg-white'
                            }`}
                          >
                            {isPublished && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </button>
                      </div>
                      <p className="text-[10px] text-stone-500 italic">
                        Hinweis: Aufnehmen und Veröffentlichen sind getrennt. Kein Druck, täglich zu veröffentlichen.
                      </p>
                    </div>
                  ) : (
                    /* Standard-Commitment Toggle */
                    <button
                      type="button"
                      onClick={() =>
                        onToggleCommitmentAction(c.id, 'recorded', selectedDate)
                      }
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between w-full ${
                        isRecorded
                          ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                          : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-emerald-300'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                          <span>Heute umgesetzt</span>
                        </div>
                        <p className="text-[11px] text-[#556358]">
                          {c.nextConcreteAction || 'Echter Schritt getan'}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center transition-colors ${
                          isRecorded
                            ? 'bg-emerald-600 text-white'
                            : 'border border-stone-300 bg-white'
                        }`}
                      >
                        {isRecorded && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  )}

                  {/* Mini-Version für schwierige Tage */}
                  {c.smallVersion && (
                    <div className="pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-[#556358]">Wenig Energie?</span>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleCommitmentAction(c.id, 'completedSmallVersion', selectedDate)
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                          isSmallUsed
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-stone-100 text-[#556358] hover:bg-stone-200'
                        }`}
                      >
                        {isSmallUsed ? (
                          <>
                            <Check className="w-3 h-3 text-amber-700" />
                            <span>Mini-Version gewählt: „{c.smallVersion}“</span>
                          </>
                        ) : (
                          <span>Mini-Version nutzen: „{c.smallVersion}“</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. EIN KONKRETER NÄCHSTER SCHRITT (KERNFOKUS) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between text-[11px] uppercase font-bold tracking-wider text-[#556358] px-1">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#8E644D]" />
            <span>3. Konkrete machbare Handlung (Kernfokus)</span>
          </span>
          {keyStepItem && (
            <span className="text-[10px] text-stone-500 font-normal">
              {keyStepItem.isCompleted ? '✓ Erledigt' : 'Offen'}
            </span>
          )}
        </div>

        {displayStepText && !isEditingKeyStep ? (
          <div
            className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition-all ${
              keyStepItem?.isCompleted
                ? 'bg-emerald-50/70 border-emerald-300 text-stone-500'
                : 'bg-white border-[#DDD6C8] hover:border-[#8E644D] text-[#1C261F]'
            }`}
          >
            <div
              className="space-y-0.5 flex-1 cursor-pointer"
              onClick={() => {
                if (keyStepItem) onToggleCompleteItem(keyStepItem.id);
                else handleKeyStepSubmit(displayStepText);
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
                {keyStepItem?.isCompleted ? 'Vollbracht' : 'Klicke zum Abhaken'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setKeyStepInput(displayStepText);
                  setIsEditingKeyStep(true);
                }}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
                title="Schritt bearbeiten"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (keyStepItem) onToggleCompleteItem(keyStepItem.id);
                  else handleKeyStepSubmit(displayStepText);
                }}
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 cursor-pointer ${
                  keyStepItem?.isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'border border-stone-300 bg-white hover:border-emerald-500'
                }`}
              >
                {keyStepItem?.isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-white border border-[#DDD6C8] space-y-2">
            <p className="text-xs text-[#556358]">
              Was ist der eine machbare Schritt, der heute wirklich einen Unterschied macht?
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="z. B. Kamera aufstellen & 5 Min frei über Buch-Kapitel sprechen..."
                value={keyStepInput}
                onChange={(e) => setKeyStepInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleKeyStepSubmit(keyStepInput);
                  }
                }}
                className="rooted-input flex-1 text-xs px-3.5 py-2.5 rounded-xl font-medium"
                autoFocus
              />
              <VoiceInputButton
                onTranscript={(text) => handleKeyStepSubmit(text)}
                whisperApiKey={state.aiSettings?.whisperApiKey || state.aiSettings?.apiKey}
                whisperProvider={state.aiSettings?.whisperProvider || 'groq'}
              />
              <button
                type="button"
                onClick={() => handleKeyStepSubmit(keyStepInput)}
                disabled={!keyStepInput.trim()}
                className="px-3.5 py-2 bg-[#2E4736] text-white text-xs font-semibold rounded-xl disabled:opacity-40 cursor-pointer"
              >
                Festlegen
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5. HEUTIGE AUFGABEN & TAGESPLAN (TO-DOS & TIMELINE) */}
      <section className="rooted-card overflow-hidden bg-white border border-[#DDD6C8]/90 shadow-xs">
        <div className="w-full px-5 py-3.5 flex items-center justify-between border-b border-[#DDD6C8]/60 bg-[#FAF7F2]/60">
          <button
            type="button"
            onClick={() => setIsTasksOpen(!isTasksOpen)}
            className="flex items-center gap-2 text-left cursor-pointer group"
          >
            <ListTodo className="w-4 h-4 text-[#2E4736]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F] group-hover:text-[#2E4736] transition-colors">
              4. Heutige Aufgaben & Tagesplan
            </span>
            <span className="text-[11px] font-semibold text-[#556358] bg-[#EDE8DE] px-2 py-0.5 rounded-full ml-1">
              {completedItemsCount}/{todayItems.length}
            </span>
            {isTasksOpen ? (
              <ChevronUp className="w-4 h-4 text-stone-400 group-hover:text-stone-700 ml-1" />
            ) : (
              <ChevronDown className="w-4 h-4 text-stone-400 group-hover:text-stone-700 ml-1" />
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenTodayTimeline}
              className="text-xs text-[#2E4736] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
              title="Vollständigen Tagesplan mit Uhrzeiten öffnen"
            >
              <span>Vollansicht</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {isTasksOpen && (
          <div className="p-4 sm:p-5 space-y-4">
            {/* Wenn noch keine Aufgaben für heute existieren */}
            {todayItems.length === 0 ? (
              <div className="text-center py-5 px-3 space-y-3 bg-[#FAF7F2] rounded-2xl border border-dashed border-[#DDD6C8]">
                <div className="w-10 h-10 rounded-full bg-white border border-[#DDD6C8] flex items-center justify-center mx-auto text-[#2E4736]">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-[#1C261F]">
                    Noch keine Aufgaben für diesen Tag angelegt
                  </h4>
                  <p className="text-xs text-[#556358] max-w-sm mx-auto">
                    Möchtest du eine neue Aufgabe eintragen oder deine gewohnte Tagesstruktur als Vorlage laden?
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onRestoreSampleItems(selectedDate)}
                    className="px-3 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Beispiel-Tagesablauf laden</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddingTask(true)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-xs font-medium text-[#1C261F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>Aufgabe hinzufügen</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Aufgaben-Liste */
              <div className="space-y-2">
                {sortedTodayItems.map((item) => {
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
                          onClick={() => onToggleCompleteItem(item.id)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer ${
                            item.isCompleted
                              ? 'bg-[#2E4736] text-white'
                              : 'border border-stone-300 bg-white hover:border-[#2E4736]'
                          }`}
                        >
                          {item.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>

                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center flex-wrap gap-1.5">
                            <span
                              onClick={() => onToggleCompleteItem(item.id)}
                              className={`text-xs sm:text-sm font-medium leading-tight cursor-pointer ${
                                item.isCompleted ? 'line-through text-stone-400' : 'text-[#1C261F]'
                              }`}
                            >
                              {item.title}
                            </span>

                            {item.isKeyFocus && (
                              <span className="text-[10px] font-semibold bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded-md">
                                ★ Fokus
                              </span>
                            )}
                          </div>

                          {/* Zusatzinfos (Uhrzeit, Ziel, Notiz) */}
                          <div className="flex items-center flex-wrap gap-2 text-[11px] text-[#7C8B80]">
                            {item.startTime && (
                              <span className="flex items-center gap-1 text-[#2E4736] font-medium bg-[#EAF0EB] px-1.5 py-0.2 rounded">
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
                              <span className="truncate max-w-[150px] italic">
                                {item.notes}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Aktionen pro Aufgabe: Verschieben & Löschen */}
                      <div className="flex items-center gap-1 shrink-0">
                        {!item.isCompleted && (
                          <button
                            type="button"
                            onClick={() => onMoveItemDate(item.id, tomorrowDate)}
                            className="p-1 rounded text-stone-400 hover:text-[#2E4736] hover:bg-stone-100 text-[10px] font-medium transition-colors"
                            title="Auf morgen verschieben"
                          >
                            <span className="hidden sm:inline">Morgen &rarr;</span>
                            <ArrowRight className="w-3.5 h-3.5 sm:hidden" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1 rounded text-stone-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Löschen"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Schnelleingabe / Formular für neue Aufgabe */}
            {isAddingTask ? (
              <form
                onSubmit={handleQuickAddTask}
                className="p-3 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-2.5 animate-fade-in"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Neue Aufgabe oder To-Do..."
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
                    title="Optionale Uhrzeit"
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
                    Abbrechen
                  </button>
                  <button
                    type="submit"
                    disabled={!newTaskTitle.trim()}
                    className="px-3 py-1 rounded-lg bg-[#2E4736] text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    Hinzufügen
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
                  <span>Aufgabe / Termin eintragen</span>
                </button>

                {todayItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onRestoreSampleItems(selectedDate)}
                    className="text-[11px] text-[#7C8B80] hover:text-[#2E4736] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    title="Gewohnte Tagesablauf-Vorlage anhängen"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Vorlage ergänzen</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 6. TAGESRÜCKBLICK & NOTION EXPORT (OPTIONAL) */}
      <section className="rooted-card overflow-hidden bg-white border border-[#DDD6C8]/80">
        <button
          type="button"
          onClick={() => setIsReviewOpen(!isReviewOpen)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Smile className="w-4 h-4 text-emerald-800" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
              5. Kurzer Tagesrückblick (Optional)
            </span>
            {currentReview.whatHelped && (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium">
                Ausgefüllt
              </span>
            )}
          </div>
          <span className="text-xs text-stone-400">
            {isReviewOpen ? 'Einklappen' : 'Öffnen'}
          </span>
        </button>

        {isReviewOpen && (
          <div className="p-5 pt-2 border-t border-[#DDD6C8]/60 space-y-3 bg-[#FAF7F2]">
            <p className="text-xs text-[#556358]">
              Keine Bewertung, kein schlechtes Gewissen. Ein schlichter, ehrlicher Raum zum Wahrnehmen.
            </p>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block font-medium text-[#1C261F] mb-1">
                  Was hat heute geholfen?
                </label>
                <input
                  type="text"
                  value={currentReview.whatHelped || ''}
                  onChange={(e) => handleReviewChange('whatHelped', e.target.value)}
                  placeholder="z.B. Klare Mini-Version, Spaziergang in der Sonne..."
                  className="rooted-input w-full text-xs px-3 py-2 bg-white"
                />
              </div>

              <div>
                <label className="block font-medium text-[#1C261F] mb-1">
                  Was habe ich beobachtet?
                </label>
                <input
                  type="text"
                  value={currentReview.whatObserved || ''}
                  onChange={(e) => handleReviewChange('whatObserved', e.target.value)}
                  placeholder="z.B. Widerstand vor der Kamera nach 2 Minuten verflogen..."
                  className="rooted-input w-full text-xs px-3 py-2 bg-white"
                />
              </div>

              <div>
                <label className="block font-medium text-[#1C261F] mb-1">
                  Was darf morgen einfacher sein?
                </label>
                <input
                  type="text"
                  value={currentReview.whatCouldBeEasier || ''}
                  onChange={(e) => handleReviewChange('whatCouldBeEasier', e.target.value)}
                  placeholder="z.B. Handy morgens erst nach der Zeit für mich selbst anschalten..."
                  className="rooted-input w-full text-xs px-3 py-2 bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onCopyNotion}
                className="px-3.5 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-xs font-semibold text-[#2E4736] flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Tag für Notion kopieren</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 7. SCHUTZ VOR SCHULDGEFÜHLEN / GENTLE RETURN BANNER */}
      <div className="p-4 rounded-2xl bg-[#EDE8DE]/40 border border-[#DDD6C8]/70 text-xs text-[#556358] flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-[#1C261F]">
            Sanfter Wiedereinstieg nach Unterbrechungen
          </p>
          <p className="leading-relaxed text-[11px]">
            Wenn du einen Tag aussetzt, verlierst du keinen Fortschritt. Die Kette reißt nicht ab — du machst morgen einfach mit deiner Mini-Version weiter.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MinimalisticModeView;
