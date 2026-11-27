import React, { useState } from 'react';
import { Commitment, CommitmentLog } from '../types';
import { getLocalDateString } from '../utils/date';
import {
  Video,
  CheckCircle2,
  Clock,
  Sparkles,
  RotateCcw,
  Plus,
  Play,
  Pause,
  AlertCircle,
  HelpCircle,
  X,
  Check,
  Edit2,
  Trash2,
  Upload,
} from 'lucide-react';

interface CommitmentsViewProps {
  commitments: Commitment[];
  selectedDate: string;
  onSaveCommitment: (commitment: Partial<Commitment>) => void;
  onDeleteCommitment: (id: string) => void;
  onToggleCommitmentAction: (
    commitmentId: string,
    date: string,
    action: 'recorded' | 'published' | 'completedSmallVersion'
  ) => void;
}

export const CommitmentsView: React.FC<CommitmentsViewProps> = ({
  commitments,
  selectedDate,
  onSaveCommitment,
  onDeleteCommitment,
  onToggleCommitmentAction,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCommitment, setEditingCommitment] = useState<Commitment | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reasonWhy, setReasonWhy] = useState('');
  const [smallVersion, setSmallVersion] = useState('');
  const [returnPlan, setReturnPlan] = useState('');
  const [nextConcreteAction, setNextConcreteAction] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'custom'>('daily');
  const [isYouTube, setIsYouTube] = useState(false);

  const openCreateModal = () => {
    setEditingCommitment(null);
    setTitle('');
    setDescription('');
    setReasonWhy('');
    setSmallVersion('');
    setReturnPlan('');
    setNextConcreteAction('');
    setFrequency('daily');
    setIsYouTube(false);
    setIsModalOpen(true);
  };

  const openEditModal = (c: Commitment) => {
    setEditingCommitment(c);
    setTitle(c.title);
    setDescription(c.description || '');
    setReasonWhy(c.reasonWhy);
    setSmallVersion(c.smallVersion);
    setReturnPlan(c.returnPlan);
    setNextConcreteAction(c.nextConcreteAction || '');
    setFrequency(c.frequency);
    setIsYouTube(Boolean(c.isYouTubeCommitment));
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reasonWhy.trim()) {
      alert('Bitte fülle mindestens Titel und den Grund (Warum mir das wichtig ist) aus.');
      return;
    }

    onSaveCommitment({
      id: editingCommitment?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      reasonWhy: reasonWhy.trim(),
      smallVersion: smallVersion.trim() || 'Eine 2-Minuten-Version für schwere Tage',
      returnPlan:
        returnPlan.trim() ||
        'Nach einer Unterbrechung am nächsten Tag ohne Vorwurf mit der Mini-Version wieder starten.',
      nextConcreteAction: nextConcreteAction.trim() || undefined,
      frequency,
      status: editingCommitment ? editingCommitment.status : 'active',
      isYouTubeCommitment: isYouTube,
      logs: editingCommitment ? editingCommitment.logs : {},
    });

    setIsModalOpen(false);
  };

  const handleToggleStatus = (c: Commitment) => {
    const nextStatus = c.status === 'active' ? 'paused' : 'active';
    onSaveCommitment({
      ...c,
      status: nextStatus,
    });
  };

  // 7 Tage Rückschau für Konsistenzpunkte
  const last7Days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    last7Days.push(d.toISOString().split('T')[0]);
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Intro Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD6C8] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-800" />
            <h2 className="text-xl font-serif font-bold text-[#1C261F]">
              Commitments & Tägliche Handlungen
            </h2>
          </div>
          <p className="text-xs text-[#556358] mt-1 max-w-xl">
            Verbinde deine Vision mit verbindlichen, echten Schritten in der Wirklichkeit. 
            Mit separatem Tracking für <strong>Aufnehmen & Veröffentlichen</strong>, geschützten Mini-Versionen für schwere Tage und schamfreien Wiedereinstiegs-Plänen.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rooted-btn-primary px-4 py-2.5 text-xs font-semibold rounded-2xl inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Weiteres Commitment anlegen</span>
        </button>
      </div>

      {/* Liste der Commitments */}
      <div className="space-y-6">
        {commitments.map((c) => {
          const todayLog: CommitmentLog = c.logs[selectedDate] || {};
          const isTodayRecorded = Boolean(todayLog.recorded);
          const isTodayPublished = Boolean(todayLog.published);
          const isSmallVersionUsed = Boolean(todayLog.completedSmallVersion);

          return (
            <div
              key={c.id}
              className={`rooted-card p-6 space-y-6 transition-all ${
                c.status === 'paused' ? 'opacity-70 bg-stone-100/60' : 'bg-[#FAF7F2]'
              }`}
            >
              {/* Header des Commitments */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#DDD6C8]/60 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {c.isYouTubeCommitment ? '🎬 YouTube Commitment' : '🌱 Verbindliches Commitment'}
                    </span>
                    <span className="text-[11px] text-[#556358] font-medium">
                      Frequenz: {c.frequency === 'daily' ? 'Täglich' : 'Werktage'}
                    </span>
                    {c.status === 'paused' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-stone-200 text-stone-600">
                        Pausiert
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-serif font-bold text-[#1C261F]">
                    {c.title}
                  </h3>

                  {c.description && (
                    <p className="text-xs text-[#556358]">{c.description}</p>
                  )}
                </div>

                {/* Status-Umschalter & Bearbeiten */}
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(c)}
                    className="p-1.5 text-xs text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                    title={c.status === 'active' ? 'Commitment pausieren' : 'Commitment fortsetzen'}
                  >
                    {c.status === 'active' ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span className="text-[11px]">Pausieren</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="text-[11px] text-emerald-700 font-semibold">Fortsetzen</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(c)}
                    className="p-1.5 text-xs text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    title="Bearbeiten"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {commitments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Möchtest du das Commitment „${c.title}“ wirklich löschen?`)) {
                          onDeleteCommitment(c.id);
                        }
                      }}
                      className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Löschen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* HEUTIGER CHECK-IN FÜR DIESES COMMITMENT */}
              <div className="bg-white/90 p-4 sm:p-5 rounded-2xl border border-[#DDD6C8]/70 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C261F] uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-700" />
                    <span>Aktion für heute ({selectedDate}):</span>
                  </span>
                  <span className="text-[11px] text-[#556358]">
                    Nicht erfasst = Pause, kein Fehlschlag
                  </span>
                </div>

                {c.isYouTubeCommitment ? (
                  /* YouTube Spezifisch: Aufnehmen vs. Veröffentlichen */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* 1. Aufgenommen */}
                    <button
                      type="button"
                      onClick={() =>
                        onToggleCommitmentAction(c.id, selectedDate, 'recorded')
                      }
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        isTodayRecorded
                          ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                          : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-emerald-300'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                          <Video className="w-4 h-4 text-emerald-700" />
                          <span>1. Video aufgenommen</span>
                        </div>
                        <p className="text-[11px] text-[#556358]">
                          Gedanken & Prozess dokumentiert
                        </p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                          isTodayRecorded
                            ? 'bg-emerald-600 text-white'
                            : 'border border-stone-300'
                        }`}
                      >
                        {isTodayRecorded && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                    </button>

                    {/* 2. Veröffentlicht */}
                    <button
                      type="button"
                      onClick={() =>
                        onToggleCommitmentAction(c.id, selectedDate, 'published')
                      }
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        isTodayPublished
                          ? 'bg-sky-50 border-sky-400 shadow-sm'
                          : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-sky-300'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                          <Upload className="w-4 h-4 text-sky-700" />
                          <span>2. Video veröffentlicht</span>
                        </div>
                        <p className="text-[11px] text-[#556358]">
                          Auf YouTube / Community hochgeladen
                        </p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                          isTodayPublished
                            ? 'bg-sky-600 text-white'
                            : 'border border-stone-300'
                        }`}
                      >
                        {isTodayPublished && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                    </button>
                  </div>
                ) : (
                  /* Standard Commitment Checkbox */
                  <button
                    type="button"
                    onClick={() =>
                      onToggleCommitmentAction(c.id, selectedDate, 'recorded')
                    }
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between w-full ${
                      isTodayRecorded
                        ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                        : 'bg-[#FAF7F2] border-[#DDD6C8] hover:border-emerald-300'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>Heute umgesetzt</span>
                      </div>
                      <p className="text-[11px] text-[#556358]">
                        {c.nextConcreteAction || 'Schritt in die Realität gebracht'}
                      </p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                        isTodayRecorded
                          ? 'bg-emerald-600 text-white'
                          : 'border border-stone-300'
                      }`}
                    >
                      {isTodayRecorded && <Check className="w-4 h-4 stroke-[3]" />}
                    </div>
                  </button>
                )}

                {/* Optionale Mini-Version für schwere Tage */}
                <div className="pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#556358]">
                      Wenig Energie heute?
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleCommitmentAction(c.id, selectedDate, 'completedSmallVersion')
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        isSmallVersionUsed
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-stone-100 text-[#556358] hover:bg-stone-200'
                      }`}
                    >
                      {isSmallVersionUsed ? (
                        <>
                          <Check className="w-3 h-3 text-amber-700" />
                          <span>Mini-Version aktiviert</span>
                        </>
                      ) : (
                        <span>Mini-Version nutzen: „{c.smallVersion}“</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* DREI ANKER-BOXEN: Bedeutung, Mini-Version & Return-Plan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {/* 1. Bedeutung / Reason Why */}
                <div className="p-3.5 rounded-xl bg-white/60 border border-[#DDD6C8]/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8E644D]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Warum mir das wichtig ist</span>
                  </div>
                  <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
                    {c.reasonWhy}
                  </p>
                </div>

                {/* 2. Mini-Version für schwierige Tage */}
                <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/50 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Kleine Version (Low-Energy)</span>
                  </div>
                  <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
                    {c.smallVersion}
                  </p>
                </div>

                {/* 3. Return-Plan nach Pause */}
                <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/50 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Sanfter Return-Plan</span>
                  </div>
                  <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
                    {c.returnPlan}
                  </p>
                </div>
              </div>

              {/* Letzte 7 Tage Kontinuität (Kein Versagen, nur Beobachtung) */}
              <div className="pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs text-[#556358]">
                <span className="text-[11px] font-medium">
                  Rhythmus der letzten 7 Tage:
                </span>
                <div className="flex items-center gap-1.5">
                  {last7Days.map((d) => {
                    const log = c.logs[d];
                    const rec = Boolean(log?.recorded);
                    const pub = Boolean(log?.published);
                    const isSelected = d === selectedDate;

                    return (
                      <div
                        key={d}
                        title={`${d}: ${
                          rec
                            ? pub
                              ? 'Aufgenommen & Veröffentlicht'
                              : 'Aufgenommen'
                            : 'Pause / Nicht erfasst'
                        }`}
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono transition-transform ${
                          isSelected ? 'ring-2 ring-emerald-700 scale-110' : ''
                        } ${
                          rec
                            ? pub
                              ? 'bg-sky-600 text-white font-bold'
                              : 'bg-emerald-600 text-white font-bold'
                            : 'bg-stone-200 text-stone-400'
                        }`}
                      >
                        {rec ? (pub ? '✓✓' : '✓') : '·'}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Platzhalter-Karten für die 2 weiteren Plätze (wie vom User gewünscht, nicht vorbefüllt!) */}
        {commitments.length < 3 && (
          <div className="p-6 border-2 border-dashed border-[#DDD6C8] rounded-2xl text-center space-y-3 bg-[#FAF7F2]/40">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#556358]">
              Freier Platz für dein nächstes Commitment ({commitments.length} von 3)
            </h4>
            <p className="text-xs text-[#556358] max-w-sm mx-auto">
              Du hast 3 zentrale Lebens-Commitments erwähnt. Nur YouTube ist aktiv vorbefüllt – die anderen beiden Plätze bleiben frei, bis du sie selbst definierst.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer mt-1"
            >
              <Plus className="w-4 h-4" />
              <span>Commitment festlegen</span>
            </button>
          </div>
        )}
      </div>

      {/* Modal zum Anlegen / Bearbeiten */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="rooted-card w-full max-w-lg p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-[#DDD6C8] pb-3">
              <h3 className="text-base font-serif font-bold text-[#1C261F]">
                {editingCommitment ? 'Commitment anpassen' : 'Neues Commitment anlegen'}
              </h3>
              <p className="text-xs text-[#556358]">
                Vision → Identity → Goal → Commitment → Action
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  Titel des Commitments *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="z. B. Tägliches YouTube-Video aufnehmen"
                  className="rooted-input w-full text-xs px-3.5 py-2.5 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  Warum mir das wichtig ist (Bedeutung / Reason Why) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={reasonWhy}
                  onChange={(e) => setReasonWhy(e.target.value)}
                  placeholder="Welche Wirkung hat dieses Commitment auf mein Leben und meine Identität?"
                  className="rooted-input w-full text-xs px-3.5 py-2 rounded-xl font-medium"
                />
              </div>

              {/* YouTube Schalter */}
              <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#1C261F] block">
                    YouTube-Tracking aktivieren?
                  </span>
                  <span className="text-[11px] text-[#556358]">
                    Trennt „Aufgenommen“ und „Veröffentlicht“ in separate Checkboxen
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isYouTube}
                  onChange={(e) => setIsYouTube(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    Mini-Version für schwere Tage *
                  </label>
                  <input
                    type="text"
                    required
                    value={smallVersion}
                    onChange={(e) => setSmallVersion(e.target.value)}
                    placeholder="z. B. 60-Sekunden Short oder 1 Stichpunkt"
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    Nächster machbarer Schritt
                  </label>
                  <input
                    type="text"
                    value={nextConcreteAction}
                    onChange={(e) => setNextConcreteAction(e.target.value)}
                    placeholder="z. B. Kamera aufstellen & Mikrofon anstecken"
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  Sanfter Return-Plan (nach einer Pause / Unterbrechung) *
                </label>
                <input
                  type="text"
                  required
                  value={returnPlan}
                  onChange={(e) => setReturnPlan(e.target.value)}
                  placeholder="Wie finde ich ohne Schuldgefühle zurück in den Rhythmus?"
                  className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#DDD6C8]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#556358] hover:bg-[#EDE8DE] rounded-xl cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>Speichern</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
