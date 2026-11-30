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
  Feather,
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
  onConfirmKickoff,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLevel, setSelectedLevel] = useState<1 | 2>(currentLevel);
  const [selectedHabitIds, setSelectedHabitIds] = useState<Set<string>>(() => {
    const templates = getResetHabitTemplates(language);
    // By default, select habits appropriate for selectedLevel
    return new Set(templates.filter((t) => t.minLevel <= currentLevel).map((t) => t.id));
  });
  const [includeCommitment, setIncludeCommitment] = useState<boolean>(true);

  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';

  const habitTemplates = getResetHabitTemplates(language);
  const resetCommitmentTemplates = getResetCommitments(language);

  const handleLevelChange = (newLevel: 1 | 2) => {
    setSelectedLevel(newLevel);
    // Dynamically adjust default selected habits when level changes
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
      ? 'Kickoff & automatische Routinen'
      : isLv
      ? 'Starts & automātiskās rutīnas'
      : 'Kickoff & Pre-filled Routines',
    step1Title: isDe
      ? '1. Die 3 Säulen von Rooted'
      : isLv
      ? '1. Trīs Rooted pīlāri'
      : '1. The 3 Pillars of Rooted',
    step1Desc: isDe
      ? 'Ein erprobtes Evergreen-Format: Du bestimmst dein Tempo. Kein Gruppendruck, kein Reset auf Null bei Unterbrechung.'
      : isLv
      ? 'Pārbaudīts Evergreen formāts: Tu nosaki savu tempu. Nekāda spiediena, nekāda atgriešanās uz nulli.'
      : 'A battle-tested evergreen framework: You set your pace. No group rush, zero shame or reset to zero if you pause.',
    step2Title: isDe
      ? '2. Wähle deinen Standard'
      : isLv
      ? '2. Izvēlies savu standartu'
      : '2. Choose Your Standard Level',
    step2Desc: isDe
      ? 'Wähle den Rahmen, der zu deiner aktuellen Lebensphase passt. Du kannst den Level jederzeit anpassen.'
      : isLv
      ? 'Izvēlies rāmi, kas atbilst tavai dzīves situācijai. Jebkurā laikā vari to mainīt.'
      : 'Select the framework that fits your current season. You can adjust this anytime.',
    step3Title: isDe
      ? '3. Deine vorausgewählten Routinen'
      : isLv
      ? '3. Tavs sagatavotais rutīnu komplekts'
      : '3. Your Pre-filled Routines & Focus',
    step3Desc: isDe
      ? 'Wir richten dir die empfohlenen Gewohnheiten und Absichten direkt im Cockpit ein. Du behältst volle Freiheit.'
      : isLv
      ? 'Mēs sagatavojam ieteiktos ieradumus tavā ikdienas panelī. Tev ir pilnīga izvēles brīvība.'
      : 'We will pre-populate recommended routines directly into your cockpit. You retain complete autonomy.',
    btnStart: isDe
      ? 'Reset starten & Routinen anlegen'
      : isLv
      ? 'Sākt resetu & izveidot rutīnas'
      : 'Start Reset & Pre-fill Routines',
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
                  Evergreen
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
          {/* STEP 1: DIE 3 SÄULEN & EVERGREEN VORTEIL */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t.step1Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Dein Begleiter für echte Selbstführung'
                    : isLv
                    ? 'Tavs pavadonis patiesai pašvadībai'
                    : 'Your Compass for Grounded Self-Leadership'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed max-w-md mx-auto">
                  {t.step1Desc}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {/* Säule 1 */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0 mt-0.5">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? '1. Der 10-Tage Reset' : '1. The 10-Day Reset'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                        Container
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? '10 Tage bewusste Reizreduktion, Stille, Morgen- und Abendpraxis. Ein klarer Schnitt im eigenen Rhythmus.'
                        : '10 days of sensory grounding, stillness, and honest baseline. A decisive container at your own rhythm.'}
                    </p>
                  </div>
                </div>

                {/* Säule 2 */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 shrink-0 mt-0.5">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? '2. Die Compass App' : '2. The Compass App'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                        Alltags-Anker
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Dein tägliches Cockpit: Morgen-Impuls, ein einziger Kernschritt und die 90-Sekunden-Abendreflexion – auch nach dem Reset.'
                        : 'Your daily cockpit: morning impulse, one single key step, and the 90-second evening closure – during and beyond the reset.'}
                    </p>
                  </div>
                </div>

                {/* Säule 3 */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-800 shrink-0 mt-0.5">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? '3. Rooted Brotherhood (Skool)' : '3. Rooted Brotherhood (Skool)'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800">
                        Community
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Freiwillige Begleitung: Kursmaterialien, Austausch mit Brüdern & Buddy-System. Deine privaten App-Notizen bleiben zu 100% geschützt.'
                        : 'Optional community support: course materials, brotherly accountability & buddy check-ins. Your private app notes remain strictly private.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sanfter Wiedereinstieg Hinweis */}
              <div className="p-3 bg-[#EAF0EB] rounded-2xl border border-[#BFD4C3] text-xs text-[#2E4736] flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0 text-[#2E4736]" />
                <span className="text-[11px] leading-snug">
                  {isDe
                    ? 'Kein Druck: Wenn das Leben dazwischenkommt, machst du einfach am nächsten Tag weiter. Du fängst nie bei Null an.'
                    : 'Calm principle: If life happens, pause without shame and resume right where you left off. You never restart from zero.'}
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: LEVEL AUSWAHL */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.step2Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Level 1 (Kern) oder Level 2 (Vertieft)'
                    : 'Level 1 (Core) or Level 2 (Deepened)'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step2Desc}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-1">
                {/* Level 1 Option */}
                <button
                  type="button"
                  onClick={() => handleLevelChange(1)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedLevel === 1
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-emerald-100 text-emerald-800">
                        <Feather className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Level 1: Fundament & Kernstandards' : 'Level 1: Core Foundation'}
                      </span>
                    </div>
                    {selectedLevel === 1 && <Check className="w-4 h-4 text-[#2E4736]" />}
                  </div>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mb-2">
                    {isDe ? 'Empfohlen für den Einstieg' : 'Recommended for first reset'}
                  </span>
                  <ul className="text-[11px] text-stone-600 space-y-1">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? '2x 15 Min Stille / Meditation & Morgen-Seiten' : '2x 15 min stillness & morning pages'}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Bewusste Abstinenz (Clean Shield) & Ehrlichkeit' : 'Conscious abstinence & radical honesty'}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Tagesimpuls & 90-Sekunden Abend-Check' : 'Daily reset impulse & 90-second evening review'}</span>
                    </li>
                  </ul>
                </button>

                {/* Level 2 Option */}
                <button
                  type="button"
                  onClick={() => handleLevelChange(2)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedLevel === 2
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-amber-100 text-amber-900">
                        <Flame className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Level 2: Vertiefte Meisterschaft' : 'Level 2: Deepened Mastery'}
                      </span>
                    </div>
                    {selectedLevel === 2 && <Check className="w-4 h-4 text-[#2E4736]" />}
                  </div>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full inline-block mb-2">
                    {isDe ? 'Fokussierte Intensität' : 'Deepened Focus'}
                  </span>
                  <ul className="text-[11px] text-stone-600 space-y-1">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Alle Standards aus Level 1' : 'All standards from Level 1'}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Kaltes Wasser (60s kalte Dusche / Kalt-Impuls)' : 'Cold water (60s cold shower / nervous system reset)'}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Digital Sunset (60 Min vor Schlaf bildschirmfrei)' : 'Digital Sunset (screen-free 60 min before sleep)'}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Klare Ernährung: Kein raffinierter Zucker & kein Alkohol' : 'Clean nutrition: Whole foods, zero alcohol or refined sugar'}</span>
                    </li>
                  </ul>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: VORAUSGEWÄHLTE ROUTINEN & FREIHEIT */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.step3Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Automatisches Setup für dein Cockpit'
                    : 'Pre-filled for your Daily Cockpit'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step3Desc}
                </p>
              </div>

              {/* Routine Checklist */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-stone-700 flex items-center justify-between">
                  <span>{isDe ? 'Empfohlene Reset-Gewohnheiten:' : 'Recommended Reset Habits:'}</span>
                  <span className="text-[10px] text-stone-500 font-normal">
                    {selectedHabitIds.size} {isDe ? 'ausgewählt' : 'selected'}
                  </span>
                </div>

                <div className="space-y-2">
                  {habitTemplates.map((template) => {
                    const isSelected = selectedHabitIds.has(template.id);
                    return (
                      <div
                        key={template.id}
                        onClick={() => toggleHabit(template.id)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                          isSelected
                            ? 'bg-white border-[#2E4736]/70 shadow-xs'
                            : 'bg-stone-50 border-[#DDD6C8]/60 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#2E4736] border-[#2E4736] text-white'
                                  : 'border-stone-400 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <h4 className="text-xs font-bold text-[#1C261F]">
                              {template.title}
                            </h4>
                            {template.minLevel === 2 && (
                              <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                                L2
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-600 leading-snug pl-6">
                            {template.description}
                          </p>
                          <div className="text-[10px] text-[#2E4736] pl-6 font-medium">
                            {isDe ? 'Mini-Version:' : 'Mini version:'} {template.smallVersion}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Core Commitment Pre-fill */}
              <div className="pt-2 border-t border-[#DDD6C8]">
                <div
                  onClick={() => setIncludeCommitment(!includeCommitment)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    includeCommitment
                      ? 'bg-white border-[#2E4736]/70 shadow-xs'
                      : 'bg-stone-50 border-[#DDD6C8]/60 opacity-60'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          includeCommitment
                            ? 'bg-[#2E4736] border-[#2E4736] text-white'
                            : 'border-stone-400 bg-white'
                        }`}
                      >
                        {includeCommitment && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe
                          ? 'Kern-Commitment: 10 Tage radikale Ehrlichkeit'
                          : 'Core Commitment: 10 Days Radical Honesty'}
                      </h4>
                      <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                        Intention
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug pl-6">
                      {isDe
                        ? 'Wird als übergeordnete Absicht in deine Commitments eingetragen.'
                        : 'Added as an overarching anchor to your commitments.'}
                    </p>
                  </div>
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
                className="px-5 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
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
