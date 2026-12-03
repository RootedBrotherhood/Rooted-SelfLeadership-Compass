import React, { useState } from 'react';
import {
  Flame,
  Shield,
  Check,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  Compass,
  Users,
  Calendar,
  HeartHandshake,
} from 'lucide-react';
import { Language, Habit, Commitment } from '../types';
import {
  getResetHabitTemplates,
  getResetCommitments,
} from '../utils/resetKickoff';
import { getLocalDateString } from '../utils/date';

interface ResetKickoffModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  currentLevel?: 1 | 2;
  existingHabitsCount?: number;
  onOpenGuidelines?: () => void;
  onConfirmKickoff: (
    level: 1 | 2,
    habitsToApply: Habit[],
    commitmentsToApply: Commitment[]
  ) => void;
}

export const ResetKickoffModal: React.FC<ResetKickoffModalProps> = ({
  isOpen,
  onClose,
  language,
  currentLevel = 1,
  existingHabitsCount = 0,
  onOpenGuidelines,
  onConfirmKickoff,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLevel, setSelectedLevel] = useState<1 | 2>(currentLevel);
  const [planType, setPlanType] = useState<'lasse' | 'custom'>('lasse');
  const [selectedHabitIds, setSelectedHabitIds] = useState<Set<string>>(() => {
    const templates = getResetHabitTemplates(language);
    // By default, select habits appropriate for selectedLevel
    return new Set(templates.filter((t) => t.minLevel <= currentLevel).map((t) => t.id));
  });
  const [includeCommitment, setIncludeCommitment] = useState<boolean>(true);
  const [acknowledgedSafety, setAcknowledgedSafety] = useState<boolean>(true);

  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';

  const habitTemplates = getResetHabitTemplates(language);
  const resetCommitmentTemplates = getResetCommitments(language);

  const applyHabitSelectionForPlan = (plan: 'lasse' | 'custom', lvl: 1 | 2) => {
    setPlanType(plan);
    const updated = new Set<string>();
    habitTemplates.forEach((t) => {
      if (t.minLevel <= lvl) {
        updated.add(t.id);
      }
    });
    setSelectedHabitIds(updated);
  };

  const handleLevelChange = (newLevel: 1 | 2) => {
    setSelectedLevel(newLevel);
    const updated = new Set<string>();
    habitTemplates.forEach((t) => {
      if (t.minLevel <= newLevel) {
        updated.add(t.id);
      }
    });
    setSelectedHabitIds(updated);
  };

  const toggleHabit = (id: string) => {
    const next = new Set(selectedHabitIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedHabitIds(next);
    // Switching to custom plan when manually deselecting/selecting
    setPlanType('custom');
  };

  const handleFinish = () => {
    const todayStr = getLocalDateString();
    const createdDate = new Date().toISOString();

    // Build habits from selected templates
    const chosenHabits: Habit[] = habitTemplates
      .filter((t) => selectedHabitIds.has(t.id))
      .map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        routineType: t.routineType,
        category: t.category,
        frequency: t.frequency,
        completedDates: [],
        abstinenceStartDate: t.isAbstinenceTracker ? todayStr : undefined,
        cleanDaysTarget: t.isAbstinenceTracker ? 10 : undefined,
        reasonWhy: t.description,
        smallVersion: t.smallVersion,
        returnPlan: t.returnPlan,
        createdAt: createdDate,
      }));

    const chosenCommitments: Commitment[] = includeCommitment
      ? resetCommitmentTemplates
      : [];

    onConfirmKickoff(selectedLevel, chosenHabits, chosenCommitments);
    onClose();
  };

  const t = {
    modalTitle: isDe
      ? '10-Tage Self-Leadership Reset'
      : isLv
      ? '10 dienu pašvadības resets'
      : '10-Day Self-Leadership Reset',
    kickoffSubtitle: isDe
      ? 'Auftakt & bestätigte Einrichtung'
      : isLv
      ? 'Starts un apstiprinātā struktūra'
      : 'Kickoff & verified setup',
    step1Title: isDe
      ? '1. Der gemeinsame Rahmen'
      : isLv
      ? '1. Kopīgais rāmis'
      : '1. The Shared Framework',
    step1Desc: isDe
      ? 'Ein Programm für alle: 10 aktive Tage über 2 Wochen, Samstag Lockerungsoption, Sonntag Männerkreis.'
      : isLv
      ? 'Viena programma visiem: 10 aktīvas dienas 2 nedēļās, sestdien atslodze, svētdien vīru aplis.'
      : 'One united program: 10 active days over 2 weeks, Saturday loosening option, Sunday men’s circle.',
    step2Title: isDe
      ? '2. Standard & Plan wählen'
      : isLv
      ? '2. Standarts & Plāna izvēle'
      : '2. Choose Standard & Plan',
    step2Desc: isDe
      ? 'Übernimm Lasses erprobte Vorlage oder passe die Gewohnheiten frei an dein Leben an.'
      : isLv
      ? 'Pārņem Lasses pārbaudītos standartus vai pielāgo tos brīvi savam ritmam.'
      : 'Adopt Lasse’s proven standards or adapt the routines to fit your life reality.',
    step3Title: isDe
      ? '3. Prüfen, Schützen & Starten'
      : isLv
      ? '3. Pārskats, Drošība & Starts'
      : '3. Review, Safety & Activation',
    step3Desc: isDe
      ? 'Keine stillen Überschreibungen: Deine bestehenden Gewohnheiten bleiben vollständig erhalten.'
      : isLv
      ? 'Nekas netiek pārrakstīts: tavi esošie ieradumi paliek neskarti.'
      : 'Zero silent overwrites: your existing routines and personal data are fully preserved.',
    btnStart: isDe
      ? 'Reset starten & Routinen anlegen'
      : isLv
      ? 'Sākt resetu & izveidot rutīnas'
      : 'Activate Reset & Pre-fill Routines',
    btnBack: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    btnNext: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.modalTitle}
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-[#1C261F]/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-[#FAF7F2] border-t sm:border border-[#DDD6C8] rounded-t-3xl sm:rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[88vh] h-[92dvh] sm:h-auto">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#DDD6C8]/60 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
              <Flame className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold font-serif text-[#1C261F]">
                  {t.modalTitle}
                </span>
                <span className="text-[10px] font-semibold text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                  {isDe ? 'Dauerhaft' : isLv ? 'Pastāvīgi' : 'Evergreen'}
                </span>
              </div>
              <p className="text-[11px] text-[#556358]">{t.kickoffSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Steps indicator */}
            <div className="flex items-center gap-1.5 mr-1">
              {[1, 2, 3].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStep(s as 1 | 2 | 3)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    s === step
                      ? 'w-5 bg-[#2E4736]'
                      : s < step
                      ? 'w-2.5 bg-[#BFD4C3]'
                      : 'w-1.5 bg-[#DDD6C8]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#EDE8DE] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4 flex-1 min-h-0 text-[#1C261F]">
          {/* STEP 1: GEMEINSAMER RAHMEN & ZEITMODELL */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t.step1Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Das 2-Wochen-Zeitmodell'
                    : isLv
                    ? '2 nedēļu laika modelis'
                    : 'The 2-Week Time Model'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed max-w-md mx-auto">
                  {t.step1Desc}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {/* 1. Montag bis Freitag */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#2E4736] shrink-0 mt-0.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Mo–Fr: 10 aktive Tage' : isLv ? 'Pr–Pk: 10 aktīvas dienas' : 'Mon–Fri: 10 Active Days'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-[#2E4736]">
                        {isDe ? 'Fokus' : isLv ? 'Fokuss' : 'Focus'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? '10 aktive Tage verteilt auf 2 Arbeitswochen. Täglicher Check-in in der Gruppe (Text, Audio oder Video frei wählbar; kein Zwang zu intimen Details).'
                        : isLv
                        ? '10 aktīvas dienas divās darba nedēļās. Ikdienas čekins grupā (teksts, audio vai video pēc izvēles; nekādas intīmas detaļas nav obligātas).'
                        : '10 active days across two work weeks. Daily brotherhood check-in (text, audio, or video at your choice; zero obligation for intimate details).'}
                    </p>
                  </div>
                </div>

                {/* 2. Samstag Lockerung */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Samstag: Bewusste Lockerung' : isLv ? 'Sestdiena: Apzināta atslodze' : 'Saturday: Conscious Loosening'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                        {isDe ? 'Balance' : isLv ? 'Līdzsvars' : 'Balance'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Morgens darf jeder eine persönliche Verzichtsregel wählen und für Samstag bewusst lockern. Die Wahl wird vertraulich in der Brotherhood geteilt.'
                        : isLv
                        ? 'No rīta katrs drīkst izvēlēties vienu atturības noteikumu un to sestdienai apzināti atslābināt. Izvēle paliek konfidenciāla Brotherhood iekšienē.'
                        : 'In the morning, choose one personal fasting rule to consciously loosen for Saturday. Shared confidentially within brotherhood.'}
                    </p>
                  </div>
                </div>

                {/* 3. Sonntag Männerkreis */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-800 shrink-0 mt-0.5">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Sonntag: Ruhe & Männerkreis' : isLv ? 'Svētdiena: Miers un vīru aplis' : 'Sunday: Stillness & Men’s Circle'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800">
                        {isDe ? 'Kreis' : isLv ? 'Aplis' : 'Circle'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Verzichtsregeln gelten wieder; Rituale sind freiwillig. Sonntagabend findet der Online-Männerkreis statt.'
                        : isLv
                        ? 'Atturības noteikumi atkal ir spēkā; rituāli ir brīvprātīgi. Svētdienas vakarā notiek tiešsaistes vīru aplis.'
                        : 'Abstinence rules apply again; daily rituals voluntary. Sunday evening hosts the online men’s circle.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Link zu Richtlinien */}
              {onOpenGuidelines && (
                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={onOpenGuidelines}
                    className="text-xs font-semibold text-[#2E4736] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>
                      {isDe
                        ? 'Vollständige Reset-Richtlinien & Schutzgrenzen ansehen'
                        : isLv
                        ? 'Skatīt pilnās reset vadlīnijas un drošības robežas'
                        : 'View full reset guidelines & safety boundaries'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: LASSES STANDARDS VS PERSÖNLICHER PLAN & LEVEL */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.step2Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Wie möchtest du starten?'
                    : isLv
                    ? 'Kā vēlies sākt?'
                    : 'How do you want to start?'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step2Desc}
                </p>
              </div>

              {/* Plan-Wahl: Lasses Standards vs Persönlich */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => applyHabitSelectionForPlan('lasse', selectedLevel)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    planType === 'lasse'
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-amber-700" />
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Lasses Standards' : isLv ? 'Lasses standarti' : 'Lasse’s Standards'}
                      </span>
                    </div>
                    {planType === 'lasse' && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                  </div>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded inline-block mb-1">
                    {isDe ? 'Bewährte Vorlage' : isLv ? 'Pārbaudīta sagatave' : 'Proven Template'}
                  </span>
                  <p className="text-[10px] text-stone-600 leading-tight">
                    {isDe
                      ? '2×15 Min. Stille, Morgenseiten, bewusste Abstinenz und Tagesimpuls direkt übernommen.'
                      : isLv
                      ? '2×15 min klusums, rīta lappuses, apzināta atturība un dienas impulss jau atlasīti.'
                      : '2×15 min stillness, morning pages, Clean Shield and daily impulse pre-selected.'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPlanType('custom')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    planType === 'custom'
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-[#2E4736]" />
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Persönlicher Plan' : isLv ? 'Personīgais plāns' : 'Personal Plan'}
                      </span>
                    </div>
                    {planType === 'custom' && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                  </div>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1">
                    {isDe ? 'Volle Freiheit' : isLv ? 'Pilna brīvība' : 'Full Autonomy'}
                  </span>
                  <p className="text-[10px] text-stone-600 leading-tight">
                    {isDe
                      ? 'Wähle im nächsten Schritt deine eigenen Gewohnheiten passend zu deinem Alltag.'
                      : isLv
                      ? 'Nākamajā solī izvēlies ieradumus, kas der tavai ikdienai.'
                      : 'Freely pick and customize habits in the next step to match your rhythm.'}
                  </p>
                </button>
              </div>

              {/* Level-Wahl (Level 1 vs Level 2) */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-stone-700">
                  {isDe ? 'Intensitätsstufe:' : isLv ? 'Intensitātes līmenis:' : 'Intensity Level:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleLevelChange(1)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedLevel === 1
                        ? 'border-[#2E4736] bg-[#FAF7F2] shadow-2xs'
                        : 'border-[#DDD6C8] bg-white opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Stufe 1 (Kern)' : isLv ? '1. līmenis (pamats)' : 'Level 1 (Core)'}
                      </span>
                      {selectedLevel === 1 && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Fundament: Stille, Morgenseiten, bewusste Abstinenz.'
                        : isLv
                        ? 'Pamats: klusums, rīta lappuses, apzināta atturība.'
                        : 'Foundation: stillness, morning pages, clean shield.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLevelChange(2)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedLevel === 2
                        ? 'border-[#8E644D] bg-[#FAF7F2] shadow-2xs'
                        : 'border-[#DDD6C8] bg-white opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Stufe 2 (Vertieft)' : isLv ? '2. līmenis (dziļāks)' : 'Level 2 (Deepened)'}
                      </span>
                      {selectedLevel === 2 && <Check className="w-3.5 h-3.5 text-[#8E644D]" />}
                    </div>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? '+ Kaltes Wasser, bildschirmfreier Abend, Ernährung.'
                        : isLv
                        ? '+ Auksts ūdens, vakars bez ekrāna, uzturs.'
                        : '+ Cold water, screen-free evening, clean fuel.'}
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: ROUTINEN PRÜFEN, SCHUTZGRENZEN & BESTÄTIGUNG */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.step3Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Einrichtung prüfen & bestätigen'
                    : isLv
                    ? 'Pārbaudīt un apstiprināt'
                    : 'Review & Confirm Setup'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step3Desc}
                </p>
              </div>

              {/* Routine Checklist */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-stone-700 flex items-center justify-between">
                  <span>
                    {isDe
                      ? 'Ausgewählte Reset-Gewohnheiten:'
                      : isLv
                      ? 'Izvēlētie reset ieradumi:'
                      : 'Selected Reset Habits:'}
                  </span>
                  <span className="text-[10px] text-stone-500 font-normal">
                    {selectedHabitIds.size} {isDe ? 'ausgewählt' : isLv ? 'izvēlēti' : 'selected'}
                  </span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {habitTemplates.map((template) => {
                    const isSelected = selectedHabitIds.has(template.id);
                    return (
                      <div
                        key={template.id}
                        onClick={() => toggleHabit(template.id)}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-white border-[#2E4736]/70 shadow-2xs'
                            : 'bg-stone-50 border-[#DDD6C8]/60 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#2E4736] border-[#2E4736] text-white'
                                  : 'border-stone-400 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <h4 className="text-xs font-bold text-[#1C261F] truncate">
                              {template.title}
                            </h4>
                            {template.minLevel === 2 && (
                              <span className="text-[8px] font-semibold px-1 py-0.2 rounded bg-amber-100 text-amber-800">
                                {isDe ? 'Stufe 2' : isLv ? '2. līm.' : 'L2'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-stone-600 leading-tight pl-5.5 line-clamp-1">
                            {template.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Core Commitment Pre-fill */}
              <div className="pt-1">
                <div
                  onClick={() => setIncludeCommitment(!includeCommitment)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                    includeCommitment
                      ? 'bg-white border-[#2E4736]/70 shadow-2xs'
                      : 'bg-stone-50 border-[#DDD6C8]/60 opacity-60'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      includeCommitment
                        ? 'bg-[#2E4736] border-[#2E4736] text-white'
                        : 'border-stone-400 bg-white'
                    }`}
                  >
                    {includeCommitment && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <div className="text-xs font-bold text-[#1C261F] flex-1">
                    {isDe
                      ? 'Kernversprechen: 10 Tage radikale Ehrlichkeit'
                      : isLv
                      ? 'Galvenā apņemšanās: 10 dienas radikāla godīguma'
                      : 'Core Commitment: 10 Days Radical Honesty'}
                  </div>
                </div>
              </div>

              {/* DATENERHALT & SCHUTZGRENZEN REVIEW BOX */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-950 font-bold uppercase tracking-wider text-[10px]">
                  <Shield className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>
                    {isDe
                      ? 'Deine Routinen bleiben'
                      : isLv
                      ? 'Tavas rutīnas paliek'
                      : 'Your routines stay'}
                  </span>
                </div>
                <ul className="space-y-1 text-[11px] text-stone-700 leading-snug">
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? `Deine ${existingHabitsCount} bestehenden Gewohnheiten bleiben beim Start des Resets erhalten. Sie werden nicht überschrieben.`
                        : isLv
                        ? `Tavi ${existingHabitsCount} esošie ieradumi, sākot resetu, paliek. Tie netiek pārrakstīti.`
                        : `Your ${existingHabitsCount} existing habits stay when the reset starts. They are not overwritten.`}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? 'Medizinische Grenze: Verschriebene Medikamente nicht eigenmächtig absetzen; kein unbegleiteter Entzug.'
                        : isLv
                        ? 'Medicīniskā robeža: izrakstītās zāles nemainīt pašam; nekāda neuzraudzīta atmešana.'
                        : 'Medical boundary: Never alter medication independently; no unsupervised withdrawal.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? 'Keine automatischen Posts an Skool und kein Videozwang. Ohne Anmeldung bleibt dein Stand auf diesem Gerät; mit Konto wird er in der EU (Frankfurt) synchronisiert.'
                        : isLv
                        ? 'Nav automātisku ierakstu Skool un nav video spiediena. Bez konta stāvoklis paliek šajā ierīcē; ar kontu tas tiek sinhronizēts ES (Frankfurte).'
                        : 'No automatic posts to Skool, and no pressure to be on video. Without an account your state stays on this device; with an account it syncs in the EU (Frankfurt).'}
                    </span>
                  </li>
                </ul>

                {/* Bestätigungs-Checkbox */}
                <div
                  onClick={() => setAcknowledgedSafety(!acknowledgedSafety)}
                  className="pt-1.5 flex items-center gap-2 cursor-pointer border-t border-emerald-200/60"
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      acknowledgedSafety
                        ? 'bg-[#2E4736] border-[#2E4736] text-white'
                        : 'border-stone-400 bg-white'
                    }`}
                  >
                    {acknowledgedSafety && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-950">
                    {isDe
                      ? 'Ich habe den Rahmen und die Schutzgrenzen verstanden.'
                      : isLv
                      ? 'Es saprotu ietvaru un drošības robežas.'
                      : 'I understand the framework and safety boundaries.'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-5 py-3.5 bg-white/98 backdrop-blur-xs border-t border-[#DDD6C8] flex items-center justify-between shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] z-20">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="px-3.5 py-2 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.btnBack}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
                className="px-4 py-2 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <span>{t.btnNext}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={!acknowledgedSafety}
                className={`px-5 py-2.5 rounded-xl text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer ${
                  acknowledgedSafety
                    ? 'bg-[#2E4736] hover:bg-[#24382B]'
                    : 'bg-stone-400 cursor-not-allowed opacity-60'
                }`}
              >
                <Flame className="w-4 h-4" />
                <span>{t.btnStart}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetKickoffModal;
