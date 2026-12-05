import React, { useState } from 'react';
import { Commitment, CommitmentLog, Language } from '../types';
import { getT } from '../utils/i18n';
import { RootedSheet } from './RootedSheet';
import {
  Compass,
  CheckCircle2,
  Clock,
  Sparkles,
  RotateCcw,
  Plus,
  Play,
  Pause,
  X,
  Check,
  Edit2,
  Trash2,
} from 'lucide-react';

interface CommitmentsViewProps {
  commitments: Commitment[];
  selectedDate: string;
  language?: Language;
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
  language = 'en',
  onSaveCommitment,
  onDeleteCommitment,
  onToggleCommitmentAction,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';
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

  const openCreateModal = () => {
    setEditingCommitment(null);
    setTitle('');
    setDescription('');
    setReasonWhy('');
    setSmallVersion('');
    setReturnPlan('');
    setNextConcreteAction('');
    setFrequency('daily');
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
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reasonWhy.trim()) {
      alert(
        isEn
          ? 'Please fill in at least the Title and Reason Why.'
          : isLv
          ? 'Lūdzu, aizpildiet vismaz nosaukumu un iemeslu.'
          : 'Bitte fülle mindestens Titel und den Grund (Warum mir das wichtig ist) aus.'
      );
      return;
    }

    onSaveCommitment({
      id: editingCommitment?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      reasonWhy: reasonWhy.trim(),
      smallVersion:
        smallVersion.trim() ||
        (isEn
          ? 'A 2-minute version for tough days'
          : isLv
          ? '2 minūšu versija grūtām dienām'
          : 'Eine 2-Minuten-Version für schwere Tage'),
      returnPlan:
        returnPlan.trim() ||
        (isEn
          ? 'After a break, restart the next day with the mini-version without self-reproach.'
          : isLv
          ? 'Pēc pārtraukuma nākamajā dienā atsākt ar mini versiju bez pārmetumiem.'
          : 'Nach einer Unterbrechung am nächsten Tag ohne Vorwurf mit der Mini-Version wieder starten.'),
      nextConcreteAction: nextConcreteAction.trim() || undefined,
      frequency,
      status: editingCommitment ? editingCommitment.status : 'active',
      isYouTubeCommitment: false,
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
            <Compass className="w-5 h-5 text-emerald-800" />
            <h2 className="text-xl font-serif font-bold text-[#1C261F]">
              {t.commitmentsTitle}
            </h2>
          </div>
          <p className="text-xs text-[#556358] mt-1 max-w-xl">
            {t.commitmentsSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rooted-btn-primary px-4 py-2.5 text-xs font-semibold rounded-2xl inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addCommitmentBtn}</span>
        </button>
      </div>

      {/* Liste der Commitments */}
      <div className="space-y-6">
        {commitments.map((c) => {
          const todayLog: CommitmentLog = c.logs[selectedDate] || {};
          const isTodayRecorded = Boolean(todayLog.recorded);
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
                      {isEn ? 'Active Commitment' : isLv ? 'Apņemšanās' : 'Verbindliches Commitment'}
                    </span>
                    <span className="text-[11px] text-[#556358] font-medium">
                      {isEn ? 'Frequency:' : isLv ? 'Biežums:' : 'Frequenz:'}{' '}
                      {c.frequency === 'daily' ? t.frequencyDaily : t.frequencyWeekdays}
                    </span>
                    {c.status === 'paused' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-stone-200 text-stone-600">
                        {isEn ? 'Paused' : isLv ? 'Apturēts' : 'Pausiert'}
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

                {/* Status Toggle & Edit */}
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(c)}
                    className="p-1.5 text-xs text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                    title={c.status === 'active' ? t.pauseCommitment : t.resumeCommitment}
                  >
                    {c.status === 'active' ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span className="text-[11px]">{t.pauseCommitment}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="text-[11px] text-emerald-700 font-semibold">{t.resumeCommitment}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(c)}
                    className="p-1.5 text-xs text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    title={t.edit}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {commitments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            isEn
                              ? `Do you really want to delete the commitment "${c.title}"?`
                              : isLv
                              ? `Vai tiešām vēlaties dzēst apņemšanos „${c.title}“?`
                              : `Möchtest du das Commitment „${c.title}“ wirklich löschen?`
                          )
                        ) {
                          onDeleteCommitment(c.id);
                        }
                      }}
                      className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title={t.delete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* TODAY'S CHECK-IN FOR THIS COMMITMENT */}
              <div className="bg-white/90 p-4 sm:p-5 rounded-2xl border border-[#DDD6C8]/70 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C261F] uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-700" />
                    <span>{isEn ? `Action for today (${selectedDate}):` : isLv ? `Rīcība šodienai (${selectedDate}):` : `Aktion für heute (${selectedDate}):`}</span>
                  </span>
                  <span className="text-[11px] text-[#556358]">
                    {isEn ? 'Not logged = Pause, never failure' : isLv ? 'Nav atzīmēts = Pauze, nevis neveiksme' : 'Nicht erfasst = Pause, kein Fehlschlag'}
                  </span>
                </div>

                {/* Standard Commitment Checkbox */}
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
                      <span>{isEn ? 'Completed today' : isLv ? 'Izpildīts šodien' : 'Heute umgesetzt'}</span>
                    </div>
                    <p className="text-[11px] text-[#556358]">
                      {c.nextConcreteAction || (isEn ? 'Stepped into reality' : isLv ? 'Īstenots realitātē' : 'Schritt in die Realität gebracht')}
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

                {/* Optional Mini-Version for tough days */}
                <div className="pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#556358]">
                      {isEn ? 'Low energy today?' : isLv ? 'Maz enerģijas šodien?' : 'Wenig Energie heute?'}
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
                          <span>{isEn ? 'Mini-version active' : isLv ? 'Mini versija aktīva' : 'Mini-Version aktiviert'}</span>
                        </>
                      ) : (
                        <span>
                          {isEn ? `Use mini-version: "${c.smallVersion}"` : isLv ? `Izmantot mini versiju: „${c.smallVersion}“` : `Mini-Version nutzen: „${c.smallVersion}“`}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* THREE ANCHOR BOXES: Meaning, Mini-Version & Return Plan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {/* 1. Meaning / Reason Why */}
                <div className="p-3.5 rounded-xl bg-white/60 border border-[#DDD6C8]/60 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8E644D]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Why this matters to me' : isLv ? 'Kāpēc man tas ir svarīgi' : 'Warum mir das wichtig ist'}</span>
                  </div>
                  <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
                    {c.reasonWhy}
                  </p>
                </div>

                {/* 2. Mini-Version for tough days */}
                <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/50 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Small Version (Low-Energy)' : isLv ? 'Mazā versija (zemai enerģijai)' : 'Kleine Version (Low-Energy)'}</span>
                  </div>
                  <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
                    {c.smallVersion}
                  </p>
                </div>

                {/* 3. Gentle Return Plan */}
                <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/50 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Gentle Return Plan' : isLv ? 'Maigs atgriešanās plāns' : 'Sanfter Return-Plan'}</span>
                  </div>
                  <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
                    {c.returnPlan}
                  </p>
                </div>
              </div>

              {/* Last 7 days continuity */}
              <div className="pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs text-[#556358]">
                <span className="text-[11px] font-medium">
                  {isEn ? 'Rhythm over the last 7 days:' : isLv ? 'Pēdējo 7 dienu ritms:' : 'Rhythmus der letzten 7 Tage:'}
                </span>
                <div className="flex items-center gap-1.5">
                  {last7Days.map((d) => {
                    const log = c.logs[d];
                    const rec = Boolean(log?.recorded);
                    const isSelected = d === selectedDate;

                    return (
                      <div
                        key={d}
                        title={`${d}: ${
                          rec
                            ? isEn ? 'Completed' : isLv ? 'Izpildīts' : 'Umgesetzt'
                            : isEn ? 'Pause / Not logged' : isLv ? 'Pauze / Nav atzīmēts' : 'Pause / Nicht erfasst'
                        }`}
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono transition-transform ${
                          isSelected ? 'ring-2 ring-emerald-700 scale-110' : ''
                        } ${
                          rec
                            ? 'bg-emerald-600 text-white font-bold'
                            : 'bg-stone-200 text-stone-400'
                        }`}
                      >
                        {rec ? '' : '·'}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Placeholder cards for free slots */}
        {commitments.length < 3 && (
          <div className="p-6 border-2 border-dashed border-[#DDD6C8] rounded-2xl text-center space-y-3 bg-[#FAF7F2]/40">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#556358]">
              {isEn
                ? `Open slot for your next commitment (${commitments.length} of 3)`
                : isLv
                ? `Brīva vieta nākamajai apņemšanās (${commitments.length} no 3)`
                : `Freier Platz für dein nächstes Commitment (${commitments.length} von 3)`}
            </h4>
            <p className="text-xs text-[#556358] max-w-sm mx-auto">
              {isEn
                ? 'Define up to 3 core life commitments. Choose actions that embody your identity and direction (e.g., meditation, training, deep work, reading).'
                : isLv
                ? 'Nosakiet līdz 3 galvenajām dzīves apņemšanās reizēm (piem., meditācija, sports, dziļš darbs, lasīšana).'
                : 'Definiere bis zu 3 zentrale Lebens-Commitments. Wähle Handlungen, die deine Identität und Ausrichtung verkörpern (z. B. Meditation, Sport, Deep Work, Lesen).'}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer mt-1"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'Define commitment' : isLv ? 'Noteikt apņemšanos' : 'Commitment festlegen'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <RootedSheet
          ariaLabel={editingCommitment
            ? isEn ? 'Edit commitment' : isLv ? 'Rediģēt apņemšanos' : 'Commitment anpassen'
            : isEn ? 'Create commitment' : isLv ? 'Izveidot apņemšanos' : 'Commitment anlegen'}
          onClose={() => setIsModalOpen(false)}
        >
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
                {editingCommitment
                  ? isEn ? 'Edit Commitment' : isLv ? 'Rediģēt apņemšanos' : 'Commitment anpassen'
                  : isEn ? 'Create New Commitment' : isLv ? 'Izveidot jaunu apņemšanos' : 'Neues Commitment anlegen'}
              </h3>
              <p className="text-xs text-[#556358]">
                Vision → Identity → Goal → Commitment → Action
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {isEn ? 'Commitment Title *' : isLv ? 'Apņemšanās nosaukums *' : 'Titel des Commitments *'}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isEn ? 'e.g., Daily meditation & stillness (20 min)' : isLv ? 'piem., Ikdienas meditācija un klusums (20 min)' : 'z. B. Tägliche Meditation & Stille (20 Min)'}
                  className="rooted-input w-full text-xs px-3.5 py-2.5 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {isEn ? 'Why this matters to me (Reason Why) *' : isLv ? 'Kāpēc man tas ir svarīgi *' : 'Warum mir das wichtig ist (Bedeutung / Reason Why) *'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={reasonWhy}
                  onChange={(e) => setReasonWhy(e.target.value)}
                  placeholder={isEn ? 'What impact does this commitment have on my life and identity?' : isLv ? 'Kāda ir šīs apņemšanās ietekme uz manu dzīvi un identitāti?' : 'Welche Wirkung hat dieses Commitment auf mein Leben und meine Identität?'}
                  className="rooted-input w-full text-xs px-3.5 py-2 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    {isEn ? 'Mini-version for tough days *' : isLv ? 'Mini versija grūtām dienām *' : 'Mini-Version für schwere Tage *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={smallVersion}
                    onChange={(e) => setSmallVersion(e.target.value)}
                    placeholder={isEn ? 'e.g., 5 min mindful breathing seated' : isLv ? 'piem., 5 min apzināta elpošana' : 'z. B. 5 Min bewusstes Atmen im Sitzen'}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    {isEn ? 'Next doable step' : isLv ? 'Nākamais reālistiskais solis' : 'Nächster machbarer Schritt'}
                  </label>
                  <input
                    type="text"
                    value={nextConcreteAction}
                    onChange={(e) => setNextConcreteAction(e.target.value)}
                    placeholder={isEn ? 'e.g., Lay out cushion & set timer' : isLv ? 'piem., Sagatavot spilvenu un taimeri' : 'z. B. Kissen bereitlegen & Wecker stellen'}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {isEn ? 'Gentle return plan (after a pause / break) *' : isLv ? 'Maigs atgriešanās plāns (pēc pauzes) *' : 'Sanfter Return-Plan (nach einer Pause / Unterbrechung) *'}
                </label>
                <input
                  type="text"
                  required
                  value={returnPlan}
                  onChange={(e) => setReturnPlan(e.target.value)}
                  placeholder={isEn ? 'e.g., Restart the next day with the 5-min version without guilt.' : isLv ? 'piem., Nākamajā dienā atsākt ar 5 min versiju bez vainas apziņas.' : 'z. B. Am nächsten Tag ohne Vorwurf mit der 5-Min-Version wieder starten.'}
                  className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#DDD6C8]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#556358] hover:bg-[#EDE8DE] rounded-xl cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>{t.save}</span>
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
