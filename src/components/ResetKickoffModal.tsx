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
      ? 'Gemeinsames Minimum & persönlicher Plan'
      : isLv
      ? 'Kopīgais minimums un personīgais plāns'
      : 'Shared minimum & personal plan',
    step1Title: isDe
      ? '1. Der gemeinsame Rahmen'
      : isLv
      ? '1. Kopīgais rāmis'
      : '1. The Shared Framework',
    step1Desc: isDe
      ? 'Ein Programm für alle: 10 aktive Tage über 2 Wochen, täglicher WhatsApp-Check-in, Samstag Lockerungsoption, Sonntag Männerkreis.'
      : isLv
      ? 'Viena programma visiem: 10 aktīvas dienas 2 nedēļās, ikdienas WhatsApp čekins, sestdien atslodze, svētdien vīru aplis.'
      : 'One united program: 10 active days over 2 weeks, daily WhatsApp check-in, Saturday loosening option, Sunday men’s circle.',
    step2Title: isDe
      ? '2. Gemeinsames Minimum & Plan'
      : isLv
      ? '2. Kopīgais minimums & Plāns'
      : '2. Shared Minimum & Plan',
    step2Desc: isDe
      ? 'Starte mit dem gemeinsamen Minimum für alle oder ergänze freiwillig Bausteine für deinen persönlichen Plan.'
      : isLv
      ? 'Sāc ar kopīgo minimumu visiem vai brīvprātīgi pievieno sava personīgā plāna elementus.'
      : 'Start with the shared minimum for everyone or voluntarily add optional modules for your personal plan.',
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
                  {isDe ? 'Dezember-Mischung' : isLv ? 'Decembra modelis' : 'December Mix'}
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
                        {isDe ? 'Mo–Fr: 10 aktive Reset-Tage' : isLv ? 'Pr–Pk: 10 aktīvas dienas' : 'Mon–Fri: 10 Active Reset Days'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-[#2E4736]">
                        {isDe ? 'Minimum' : isLv ? 'Minimums' : 'Minimum'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? '10 aktive Tage über 2 Wochen. Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder in einem stattfindenden Call – Tiefe und Video sind freiwillig, keine Skool-Pflicht).'
                        : isLv
                        ? '10 aktīvas dienas divās darba nedēļās. Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvana laikā — dziļums un video ir brīvprātīgi, bez Skool spiediena).'
                        : '10 active days across two work weeks. Daily check-in in the WhatsApp group (text, voice, video, or during a live call — depth and video are voluntary, no Skool obligation).'}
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
                        ? 'Samstags darf eine persönliche oder gemeinsame Verzichtssache bewusst gelockert und vertraulich in der Gruppe geteilt werden.'
                        : isLv
                        ? 'Sestdien drīkst apzināti atslābināt vienu personīgo vai kopīgo atturības lietu un padalīties ar to grupā.'
                        : 'On Saturday, one personal or shared abstinence item may be consciously loosened and shared confidentially within the group.'}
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
                        ? 'Sonntag gelten die Verzichtsregeln wieder; tägliche Rituale sind freiwillig. Abends findet der Online-Männerkreis statt.'
                        : isLv
                        ? 'Svētdien atturības noteikumi atkal ir spēkā; rituāli ir brīvprātīgi. Vakarā notiek tiešsaistes vīru aplis.'
                        : 'On Sunday, abstinence rules apply again; daily rituals are voluntary. Sunday evening hosts the online men’s circle.'}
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

          {/* STEP 2: GEMEINSAMES MINIMUM VS PERSÖNLICHER PLAN */}
          {step === 2 && (
            <div className="space-y-3.5 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.step2Title}</span>
                </span>
                <h3 className="text-lg font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Gemeinsames Minimum & Optionale Vertiefung'
                    : isLv
                    ? 'Kopīgais minimums un izvēles padziļinājums'
                    : 'Shared Minimum & Optional Deepening'}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step2Desc}
                </p>
              </div>

              {/* Übersicht: Das Gemeinsame Minimum (Basis für alle) */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#DDD6C8] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2E4736] uppercase tracking-wider">
                    {isDe
                      ? 'Gemeinsames Minimum (für alle aktiven Tage)'
                      : isLv
                      ? 'Kopīgais minimums (visām aktīvajām dienām)'
                      : 'Shared Minimum (for all active days)'}
                  </span>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#2E4736]">
                    {isDe ? 'Verbindliche Basis' : isLv ? 'Pamats visiem' : 'Core Base'}
                  </span>
                </div>
                <ul className="space-y-1.5 text-[11px] text-stone-700 leading-snug">
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? '2× 15 Min Meditation/Stille:' : isLv ? '2× 15 min meditācija/klusums:' : '2× 15 min Meditation/Stillness:'}</strong>{' '}
                      {isDe ? '15 Min morgens & 15 Min abends (Form darf sanft sein).' : isLv ? '15 min no rīta un 15 min vakarā (forma drīkst būt saudzīga).' : '15 min morning & 15 min evening (form may be gentle).'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Morning Pages jeden Morgen:' : isLv ? 'Morning Pages katru rītu:' : 'Morning Pages every morning:'}</strong>{' '}
                      {isDe ? 'Frei schreiben ohne Schönheitsdruck (3 Seiten als Empfehlung, 1 kurze Seite als sanfte Form).' : isLv ? 'Brīvi rakstīt bez perfekcionisma (ieteicamas 3 lappuses vai 1 īsa lappuse saudzīgā formā).' : 'Write freely without needing to make it pretty (3 pages recommended, 1 short page as gentle form).'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Kurzer Abend-Rückblick (3 Fragen):' : isLv ? 'Īss vakara atskats (3 jautājumi):' : 'Brief Evening Review (3 questions):'}</strong>{' '}
                      {isDe ? '1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?' : isLv ? '1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?' : '1. How am I feeling right now? · 2. What am I grateful for? · 3. What did I learn today?'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Täglicher Check-in in der WhatsApp-Gruppe:' : isLv ? 'Ikdienas čekins WhatsApp grupā:' : 'Daily WhatsApp Group Check-in:'}</strong>{' '}
                      {isDe ? 'Text, Sprache, Video oder im Call (Tiefe & Video freiwillig, keine Skool-Pflicht).' : isLv ? 'Teksts, balss, video vai zvana laikā (dziļums un video brīvprātīgi).' : 'Text, voice, video, or in a live call (depth & video voluntary, no Skool obligation).'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Schlanke Stimulationsgrenze (Clean Shield):' : isLv ? 'Kopīgā stimulu robeža (Clean Shield):' : 'Lean Stimulus Boundary (Clean Shield):'}</strong>{' '}
                      {isDe ? 'Kein Pornokonsum; kein privates Social-Media-Scrolling & keine Kurzvideos (Reels/Shorts/TikTok); kein Unterhaltungs-Streaming & keine Videospiele. Arbeit & Kursmaterial ausgenommen, Musik erlaubt.' : isLv ? 'Bez pornogrāfijas; bez privātas sociālo tīklu ritināšanas un Reels/Shorts/TikTok; bez izklaides straumēšanas un videospēlēm. Darbs un kursa materiāli ir izņēmums, mūzika atļauta.' : 'No porn; no private social media scrolling or short-form videos (Reels/Shorts/TikTok); no entertainment streaming or video games. Work & course material exempt, music allowed.'}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Auswahl: Gemeinsames Minimum (Basis für alle) vs Minimum + Persönlicher Plan */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-stone-700">
                  {isDe ? 'Wähle deinen Start-Umfang:' : isLv ? 'Izvēlies savu sākuma apjomu:' : 'Choose your starting scope:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleLevelChange(1)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedLevel === 1
                        ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                        : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-[#2E4736]" />
                        <span className="text-xs font-bold text-[#1C261F]">
                          {isDe
                            ? 'Gemeinsames Minimum (Basis für alle)'
                            : isLv
                            ? 'Kopīgais minimums (Pamats visiem)'
                            : 'Shared Minimum (Base for All)'}
                        </span>
                      </div>
                      {selectedLevel === 1 && <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#2E4736] bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Empfohlener Standard' : isLv ? 'Ieteicamais pamats' : 'Recommended Default'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? '2×15 Min Stille, Morning Pages, 3 Abendfragen, WhatsApp-Check-in & gemeinsame Stimulationsgrenze — ohne Zusatzballast.'
                        : isLv
                        ? '2×15 min klusums, Morning Pages, 3 vakara jautājumi, WhatsApp čekins un kopīgā stimulu robeža.'
                        : '2×15 min stillness, Morning Pages, 3 evening questions, WhatsApp check-in & shared stimulus boundary.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLevelChange(2)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedLevel === 2
                        ? 'border-[#8E644D] bg-[#FAF7F2] shadow-xs'
                        : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <HeartHandshake className="w-4 h-4 text-[#8E644D]" />
                        <span className="text-xs font-bold text-[#1C261F]">
                          {isDe
                            ? 'Minimum + Persönlicher Plan (Optionale Vertiefung)'
                            : isLv
                            ? 'Minimums + Personīgais plāns (Izvēles)'
                            : 'Minimum + Personal Plan (Optional Deepening)'}
                        </span>
                      </div>
                      {selectedLevel === 2 && <Check className="w-3.5 h-3.5 text-[#8E644D] shrink-0" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Freiwillige Bausteine' : isLv ? 'Brīvprātīgi elementi' : 'Optional Modules'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Ergänze optional: Alkohol-/Zuckerverzicht, Kälte, Digital Sunset, Lesen, Bewegung, Buddy-Kontakt, weniger Koffein/Nikotin — nur wenn es trägt und sicher ist.'
                        : isLv
                        ? 'Pievieno pēc izvēles: atteikšanos no alkohola/cukura, aukstu ūdeni, vakaru bez ekrāna, lasīšanu, kustību vai Buddy kontaktu — ja tas ir droši.'
                        : 'Optionally add: no alcohol/sugar, cold water, Digital Sunset, reading, movement, buddy check-in, less caffeine/nicotine — only if supportive and safe.'}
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
                      ? 'Ausgewählte Reset-Bausteine (einzeln anpassbar):'
                      : isLv
                      ? 'Izvēlētie reset elementi (individuāli pielāgojami):'
                      : 'Selected Reset Modules (individually customizable):'}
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
                            {template.minLevel === 1 ? (
                              <span className="text-[8px] font-semibold px-1.5 py-0.2 rounded bg-emerald-100 text-[#2E4736] shrink-0">
                                {isDe ? 'Minimum' : isLv ? 'Minimums' : 'Minimum'}
                              </span>
                            ) : (
                              <span className="text-[8px] font-semibold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 shrink-0">
                                {isDe ? 'Persönlicher Plan (Optional)' : isLv ? 'Personīgais plāns (Izvēles)' : 'Personal Plan (Optional)'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-stone-600 leading-tight pl-5.5 line-clamp-2">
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
                      ? 'Kernversprechen: Gemeinsames Minimum & ehrliche Selbstführung'
                      : isLv
                      ? 'Galvenā apņemšanās: Kopīgais minimums & godīga pašvadība'
                      : 'Core Commitment: Shared Minimum & Honest Self-Leadership'}
                  </div>
                </div>
              </div>

              {/* DATENERHALT & SCHUTZGRENZEN REVIEW BOX */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-950 font-bold uppercase tracking-wider text-[10px]">
                  <Shield className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>
                    {isDe
                      ? 'Deine Routinen & Schutzgrenzen'
                      : isLv
                      ? 'Tavas rutīnas un drošības robežas'
                      : 'Your routines & safety boundaries'}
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
                        ? 'Gesundheit: Keine Heilversprechen, keine eigenmächtigen Medikamenten-Änderungen, kein gefährlicher Kaltentzug.'
                        : isLv
                        ? 'Veselība: nekādu dziedināšanas solījumu, izrakstītās zāles nemainīt pašam, nekādas bīstamas straujas atmešanas.'
                        : 'Health: No healing claims, never alter prescribed medication independently, no dangerous cold-turkey withdrawal.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      {isDe
                        ? 'Täglicher Check-in in der WhatsApp-Gruppe (Tiefe und Video freiwillig, keine Skool-Pflicht, keine automatischen Posts). Ohne Konto bleibt dein Stand auf diesem Gerät; mit Konto synchronisiert er in der EU (Frankfurt). Optionale KI-Impulse/Coach (OpenRouter, OpenAI) oder Whisper-Diktat (Groq, OpenAI) senden Daten nur mit API-Schlüssel und Einwilligung; ohne Schlüssel bleiben Impulse lokal und Spracheingaben nutzen die Web Speech API.'
                        : isLv
                        ? 'Ikdienas čekins WhatsApp grupā (dziļums un video brīvprātīgi, bez Skool pienākuma, nav automātisku ierakstu). Bez konta stāvoklis paliek šajā ierīcē; ar kontu tas tiek sinhronizēts ES (Frankfurte). Izvēles AI impulsi/koučs (OpenRouter, OpenAI) vai Whisper diktāts (Groq, OpenAI) datus sūta tikai ar API atslēgu un piekrišanu; bez atslēgas impulsi paliek lokāli un balss ievade izmanto Web Speech API.'
                        : 'Daily check-in in the WhatsApp group (depth and video voluntary, no Skool obligation, no automatic posts). Without an account your state stays on this device; with an account it syncs in the EU (Frankfurt). Optional AI impulses/coach (OpenRouter, OpenAI) or Whisper dictation (Groq, OpenAI) only send data with an API key and consent; without a key, impulses stay local and voice input uses the Web Speech API.'}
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
