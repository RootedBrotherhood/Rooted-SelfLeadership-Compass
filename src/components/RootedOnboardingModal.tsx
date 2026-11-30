import React, { useState, useEffect } from 'react';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Minimize2,
  Maximize2,
  Sprout,
  Sparkles,
  Loader2,
  Compass,
  Shield,
  Target,
  Repeat,
  RotateCcw,
  Coffee,
  Heart,
  CalendarCheck,
  X,
  Info,
  Flame,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { Language, AppMode, RootedState, SupabaseSettings } from '../types';
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  downloadStateFromSupabase,
} from '../utils/supabaseClient';

interface RootedOnboardingModalProps {
  isOpen: boolean;
  initialLanguage?: Language;
  initialMode?: AppMode;
  supabaseSettings?: SupabaseSettings;
  onAuthSuccess?: (
    user: { email: string; id: string },
    downloadedState?: RootedState | null
  ) => void;
  onComplete: (
    language: Language,
    mode: AppMode,
    initialTodayStep?: string,
    startReset?: boolean
  ) => void;
  onClose?: () => void;
}

type Station = 1 | 2 | 3 | 4 | 5 | 6;

export const RootedOnboardingModal: React.FC<RootedOnboardingModalProps> = ({
  isOpen,
  initialLanguage = 'en',
  initialMode = 'minimal',
  supabaseSettings,
  onAuthSuccess,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<Station>(1);
  const [selectedLang, setSelectedLang] = useState<Language>(initialLanguage);
  const [selectedMode, setSelectedMode] = useState<AppMode>(initialMode);
  const [todayFocusInput, setTodayFocusInput] = useState<string>('');
  const [startResetTrack, setStartResetTrack] = useState<boolean>(false);
  const [treeZoneFilter, setTreeZoneFilter] = useState<'all' | 'crown' | 'trunk' | 'roots'>('all');

  // Auth State (für Station 6)
  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<string | null>(
    supabaseSettings?.userEmail || null
  );

  useEffect(() => {
    setSelectedLang(initialLanguage);
  }, [initialLanguage]);

  useEffect(() => {
    setSelectedMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDe = selectedLang === 'de';
  const isLv = selectedLang === 'lv';

  const t = {
    skip: isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close',
    btnBack: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    btnNext: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
    btnStart: isDe ? 'Reise beginnen' : isLv ? 'Sākt ceļojumu' : 'Begin Journey',
    guestBtn: isDe
      ? 'Als Gast fortfahren (100% lokal & ohne Account)'
      : isLv
      ? 'Turpināt kā viesis (100% lokāli bez konta)'
      : 'Continue as guest (100% local, no account)',
  };

  const stationsMeta = [
    { num: 1, name: isDe ? 'Willkommen' : isLv ? 'Sveiciens' : 'Welcome' },
    { num: 2, name: isDe ? 'Spiegel-Prinzip' : isLv ? 'Spoguļa princips' : 'Mirror Principle' },
    { num: 3, name: isDe ? 'Der Lebensbaum' : isLv ? 'Dzīves koks' : 'Tree of Life' },
    { num: 4, name: isDe ? 'Handeln & Pausieren' : isLv ? 'Rīkoties & Pauzēt' : 'Act & Pause' },
    { num: 5, name: isDe ? 'Reflexions-Kreislauf' : isLv ? 'Refleksijas cikls' : 'Reflection Loop' },
    { num: 6, name: isDe ? 'Start & Account' : isLv ? 'Sākums & Konts' : 'Start & Account' },
  ];

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setGoogleLoading(true);
    try {
      const res = await signInWithGoogle(supabaseSettings);
      if (!res.success) {
        setAuthError(
          res.message ||
            (isDe
              ? 'Google Login fehlgeschlagen.'
              : isLv
              ? 'Google pieteikšanās neizdevās.'
              : 'Google Login failed.')
        );
        setGoogleLoading(false);
      }
      // Bei Erfolg leitet Supabase den Browser automatisch zu Google weiter
    } catch (err: any) {
      setAuthError(
        err.message ||
          (isDe
            ? 'Google Login Fehler.'
            : isLv
            ? 'Google pieteikšanās kļūda.'
            : 'Google Login error.')
      );
      setGoogleLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError(
        isDe
          ? 'Bitte gib eine gültige E-Mail-Adresse ein.'
          : isLv
          ? 'Lūdzu, ievadiet derīgu e-pasta adresi.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (!password || password.length < 6) {
      setAuthError(
        isDe
          ? 'Das Passwort muss mindestens 6 Zeichen lang sein.'
          : isLv
          ? 'Parolei jābūt vismaz 6 rakstzīmes garai.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }

    setAuthLoading(true);

    try {
      if (authTab === 'signup') {
        const res = await signUpWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setAuthError(
            res.message ||
              (isDe
                ? 'Registrierung fehlgeschlagen.'
                : isLv
                ? 'Reģistrācija neizdevās.'
                : 'Sign up failed.')
          );
          setAuthLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        setLoggedInUser(cleanEmail);
        if (onAuthSuccess) {
          onAuthSuccess({ email: cleanEmail, id: userId }, null);
        }
      } else {
        const res = await signInWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setAuthError(
            res.message ||
              (isDe
                ? 'Anmeldung fehlgeschlagen.'
                : isLv
                ? 'Pieslēgšanās neizdevās.'
                : 'Sign in failed.')
          );
          setAuthLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        setLoggedInUser(cleanEmail);

        let remoteState: RootedState | null = null;
        try {
          const dlRes = await downloadStateFromSupabase(cleanEmail, supabaseSettings);
          if (dlRes.success && dlRes.state) {
            remoteState = dlRes.state;
          }
        } catch {
          // Fallback lokal
        }

        if (onAuthSuccess) {
          onAuthSuccess({ email: cleanEmail, id: userId }, remoteState);
        }
      }
    } catch (err: any) {
      setAuthError(
        err.message ||
          (isDe
            ? 'Ein unerwarteter Fehler ist aufgetreten.'
            : isLv
            ? 'Radās negaidīta kļūda.'
            : 'An unexpected error occurred.')
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleFinish = () => {
    onComplete(
      selectedLang,
      selectedMode,
      todayFocusInput.trim() || undefined,
      startResetTrack
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isDe ? 'Rooted Onboarding & Einführung' : 'Rooted Onboarding & Orientation'}
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-[#1C261F]/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-[#FAF7F2] border-t sm:border border-[#DDD6C8] rounded-t-3xl sm:rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[88vh] h-[92dvh] sm:h-auto">
        {/* Progress & Header */}
        <div className="px-4 sm:px-6 py-3 border-b border-[#DDD6C8]/60 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-xl bg-[#EAF0EB] text-[#2E4736]">
              <Compass className="w-5 h-5 text-[#2E4736]" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold font-serif text-[#1C261F]">Rooted</span>
                <span className="text-[10px] font-semibold text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                  {isDe ? 'Spiegel & Kompass' : isLv ? 'Spogulis & Kompass' : 'Mirror & Compass'}
                </span>
              </div>
              <span className="text-[10px] text-stone-500 block">
                {isDe
                  ? `Station ${step} von 6: ${stationsMeta[step - 1].name}`
                  : isLv
                  ? `${step}. stacija no 6: ${stationsMeta[step - 1].name}`
                  : `Station ${step} of 6: ${stationsMeta[step - 1].name}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Step Dots */}
            <div className="flex items-center gap-1">
              {stationsMeta.map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num as Station)}
                  title={`${s.num}. ${s.name}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    s.num === step
                      ? 'w-5 bg-[#2E4736]'
                      : s.num < step
                      ? 'w-2.5 bg-[#BFD4C3]'
                      : 'w-1.5 bg-[#DDD6C8]'
                  }`}
                />
              ))}
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#EDE8DE] transition-colors cursor-pointer ml-1"
                title={t.skip}
                aria-label={t.skip}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-4 sm:space-y-5 flex-1 min-h-0 text-[#1C261F]">
          {/* STATION 1: WILLKOMMEN & SPRACHE UPFRONT */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              {/* Sprache ganz oben */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-700 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>{isDe ? 'Wähle deine Sprache:' : isLv ? 'Izvēlies valodu:' : 'Select language:'}</span>
                  </span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    {selectedLang.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'de' as const, flag: '🇩🇪', label: 'Deutsch' },
                    { code: 'en' as const, flag: '🇬🇧', label: 'English' },
                    { code: 'lv' as const, flag: '🇱🇻', label: 'Latviešu' },
                  ].map((lang) => {
                    const isSelected = selectedLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setSelectedLang(lang.code)}
                        className={`py-2 px-2.5 rounded-xl border text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs font-semibold ${
                          isSelected
                            ? 'border-[#2E4736] bg-[#EAF0EB] text-[#2E4736] shadow-xs'
                            : 'border-[#DDD6C8] bg-[#FAF7F2] text-stone-600 hover:border-[#BFD4C3]'
                        }`}
                      >
                        <span className="text-sm">{lang.flag}</span>
                        <span>{lang.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sanftes Willkommen */}
              <div className="text-center space-y-1.5 pt-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>
                    {isDe
                      ? 'Station 1 — Willkommen im Sanctuary'
                      : isLv
                      ? '1. stacija — Laipni lūgti Sanctuary'
                      : 'Station 1 — Welcome to the Sanctuary'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Rooted Self-Leadership Compass'
                    : isLv
                    ? 'Rooted Pašvadības Kompass'
                    : 'Rooted Self-Leadership Compass'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed max-w-md mx-auto">
                  {isDe
                    ? 'Ein geschützter Raum für Männer. Kein Leistungsdruck, kein Selbstoptimierungs-Wahn – sondern echte Verwurzelung, tägliche Ausrichtung und souveränes Handeln im echten Leben.'
                    : isLv
                    ? 'Aizsargāta telpa vīriešiem. Bez spiediena un liekas skriešanas – tikai sakņota skaidrība, ikdienas fokuss un patiesa pašvadība.'
                    : 'A grounded sanctuary for men. No toxic hustle, no guilt – pure alignment, daily clarity, and sovereign action in real life.'}
                </p>
              </div>

              {/* Die drei Säulen von Rooted */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 text-center">
                  {isDe ? 'Die 3 Säulen von Rooted' : isLv ? 'Rooted 3 pīlāri' : 'The 3 Pillars of Rooted'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left">
                  <div className="p-3 rounded-2xl bg-white border border-[#DDD6C8] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                      <Flame className="w-3.5 h-3.5 text-[#8E644D]" />
                      <span>{isDe ? '1. 10-Tage-Reset' : isLv ? '1. 10 dienu resets' : '1. 10-Day Reset'}</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {isDe
                        ? 'Evergreen & im eigenen Tempo. Dein persönlicher Neustart ohne festes Gruppen-Datum.'
                        : isLv
                        ? 'Mūžzaļš un savā ritmā. Tavs personīgais restarts bez stingra grupas datuma.'
                        : 'Evergreen & self-paced. Your personal reset container with no rigid schedule.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-[#DDD6C8] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                      <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                      <span>{isDe ? '2. Compass-App' : isLv ? '2. Kompasa lietotne' : '2. Compass App'}</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {isDe
                        ? 'Täglicher Halt, Fokus, Gewohnheiten & schamfreie Reflexion – auch nach Tag 10.'
                        : isLv
                        ? 'Ikdienas fokuss, paradumi un mierīga refleksija – arī pēc 10. dienas.'
                        : 'Daily grounding, habits, single key step & guilt-free reflection – far beyond Day 10.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-[#DDD6C8] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
                      <span>{isDe ? '3. Skool Community' : isLv ? '3. Skool kopiena' : '3. Skool Community'}</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {isDe
                        ? 'Optionaler Ort für Videos & Austausch. Deine persönlichen App-Daten bleiben strikt privat.'
                        : isLv
                        ? 'Izvēles vieta video un kopienas sarunām. Lietotnes dati paliek pilnībā privāti.'
                        : 'Optional space for video teachings & community exchange. App data stays strictly private.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Zitat */}
              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 leading-relaxed text-center">
                {isDe
                  ? '„Es geht nicht darum, mehr Zeit in der App zu verbringen – sondern sich im echten Leben mit dem zu verbinden, was zählt.“'
                  : isLv
                  ? '„Mērķis nav pavadīt vairāk laika lietotnē, bet gan reālajā dzīvē saistīties ar to, kas patiešām svarīgs.“'
                  : '"The point is not to spend more time in the app – it is to remember what matters and act in real life."'}
              </div>
            </div>
          )}

          {/* STATION 2: DAS SPIEGEL-PRINZIP */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Shield className="w-3.5 h-3.5" />
                  <span>
                    {isDe
                      ? 'Station 2 — Das Spiegel-Prinzip'
                      : isLv
                      ? '2. stacija — Spoguļa princips'
                      : 'Station 2 — The Mirror Principle'}
                  </span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '2. Wertungsfreie Fakten statt Verurteilung'
                    : isLv
                    ? '2. Fakti bez pašpārmetumiem'
                    : '2. Clear Facts without Judgment'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Ein Spiegel urteilt nicht. Er zeigt nüchtern: Was tue ich tatsächlich? Was lasse ich liegen? Wo verliere ich Energie?'
                    : isLv
                    ? 'Spogulis netiesā. Tas rāda faktus: Ko es daru? Kas paliek malā? Kur zūd enerģija?'
                    : 'A mirror never judges. It plainly reflects: What am I doing? What is ignored? Where does energy leak?'}
                </p>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2E4736]">
                  <Info className="w-4 h-4 text-[#2E4736]" />
                  <span>
                    {isDe
                      ? 'Die 3 Grundsätze der Ehrlichkeit'
                      : isLv
                      ? '3 patiesuma pamatprincipi'
                      : 'The 3 Tenets of Grounded Honesty'}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs text-stone-700 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">
                        {isDe ? 'Deine ungeschminkte Stimme:' : isLv ? 'Tava patiesā balss:' : 'Your authentic voice:'}
                      </strong>{' '}
                      {isDe
                        ? 'Alles, was du festhältst, gehört dir. Keine vorgefertigten Phrasen, keine Manipulation deiner Gefühle.'
                        : isLv
                        ? 'Viss, ko tu piefiksē, pieder tev. Nekādu samākslotu frāžu vai emociju manipulāciju.'
                        : 'Everything you record is yours. No canned phrases, no emotional manipulation.'}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">
                        {isDe
                          ? 'Keine Streak-Schuld & Kein Scheitern:'
                          : isLv
                          ? 'Bez vainas sajūtas & bez neveiksmes:'
                          : 'No streak guilt & no failure:'}
                      </strong>{' '}
                      {isDe
                        ? 'Wenn du Tage auslässt, ist das schlicht „unbekannt“. Keine roten Fehlerbalken, kein Schuldgefühl. Du musst nie von vorne anfangen – du setzt einfach fort.'
                        : isLv
                        ? 'Izlaistās dienas ir vienkārši „nezināmas“. Nekādu sarkanu kļūdu joslu vai kauna. Tu nekad nesāc no nulles – tu vienkārši turpini.'
                        : 'Skipped days are simply logged as "unknown". No failure bars, no broken streak shame. You never restart from scratch – you just continue.'}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">
                        {isDe ? 'Fakten schaffen Freiheit:' : isLv ? 'Fakti rada brīvību:' : 'Facts create freedom:'}
                      </strong>{' '}
                      {isDe
                        ? 'Wenn du siehst, was wirklich ist, brauchst du keine Willenskraft-Kämpfe mehr. Echte Selbstführung entsteht aus ruhiger Klarheit.'
                        : isLv
                        ? 'Redzot lietas patiesajā gaismā, zūd vajadzība pēc mokošas piespiešanās. Mierīga skaidrība dod spēku.'
                        : 'Seeing what is truly there removes exhausting willpower struggles. Clarity breeds quiet power.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#EAF0EB]/80 border border-[#BFD4C3] rounded-2xl text-[11px] text-[#203626] leading-relaxed text-center">
                {isDe
                  ? '„Wahrheit ohne Härte schafft Raum für Würde und Wandel.“'
                  : '"Truth without harshness creates space for dignity and transformation."'}
              </div>
            </div>
          )}

          {/* STATION 3: DER SELF-LEADERSHIP-BAUM (Visual & Interactive) */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>
                    {isDe
                      ? 'Station 3 — Der Lebensbaum'
                      : isLv
                      ? '3. stacija — Dzīves koks'
                      : 'Station 3 — Tree of Life'}
                  </span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '3. Der Self-Leadership-Baum'
                    : isLv
                    ? '3. Pašvadības koks'
                    : '3. The Self-Leadership Tree'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Deine innere Stärke wächst wie ein lebendiger Baum von unten nach oben – sturmfest in den Wurzeln, beständig im Stamm, mutig in der Krone.'
                    : isLv
                    ? 'Tavs iekšējais spēks aug kā koks no saknēm līdz vainagam – iezemēts, stabils un drosmīgs rīcībā.'
                    : 'Your inner strength rises like a living tree from roots to crown — grounded in presence, steady in rhythm, courageous in action.'}
                </p>
              </div>

              {/* Visuelle Baum-Aufbereitung (Interactive Diagram) */}
              <div className="bg-gradient-to-b from-[#FAF7F2] to-[#F1EBE0] rounded-2xl border border-[#DDD6C8] p-3 sm:p-4 text-center shadow-xs space-y-3">
                <div className="relative w-full max-w-xs sm:max-w-sm mx-auto h-36 flex items-center justify-center">
                  <svg
                    viewBox="0 0 320 150"
                    className="w-full h-full select-none drop-shadow-xs"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Himmel & Sonnen-Licht */}
                    <rect x="10" y="8" width="300" height="92" rx="14" fill="#EAF0EB" opacity="0.5" />
                    <circle cx="260" cy="30" r="13" fill="#FDE68A" opacity="0.65" />

                    {/* Erde & Horizont */}
                    <path
                      d="M 10 100 Q 160 96 310 100 L 310 144 L 10 144 Z"
                      fill="#DDD3C1"
                      opacity="0.85"
                    />
                    <path
                      d="M 10 100 Q 160 96 310 100"
                      stroke="#8E644D"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* KRONE (Top Zone) - Interaktiv */}
                    <g
                      className={`transition-all duration-300 cursor-pointer ${
                        treeZoneFilter === 'crown'
                          ? 'opacity-100'
                          : treeZoneFilter === 'all'
                          ? 'opacity-90 hover:opacity-100'
                          : 'opacity-35 hover:opacity-75'
                      }`}
                      onClick={() => setTreeZoneFilter(treeZoneFilter === 'crown' ? 'all' : 'crown')}
                    >
                      {/* Krone Laub-Cluster */}
                      <circle cx="134" cy="46" r="21" fill="#3D5A45" />
                      <circle cx="186" cy="44" r="21" fill="#3D5A45" />
                      <circle cx="160" cy="34" r="26" fill="#2E4736" />
                      <circle cx="148" cy="42" r="16" fill="#4B6E54" opacity="0.9" />
                      <circle cx="172" cy="40" r="16" fill="#5A7D65" opacity="0.9" />

                      {/* Frucht- / Funken-Knotenpunkte (Wirken & Handlung) */}
                      <circle cx="140" cy="34" r="2.8" fill="#D97706" />
                      <circle cx="178" cy="32" r="2.8" fill="#D97706" />
                      <circle cx="160" cy="20" r="2.8" fill="#D97706" />
                      <circle cx="160" cy="48" r="2.8" fill="#D97706" />

                      {/* Hover / Active Indikator */}
                      {treeZoneFilter === 'crown' && (
                        <circle cx="160" cy="36" r="32" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
                      )}
                    </g>

                    {/* STAMM (Middle Zone) - Interaktiv */}
                    <g
                      className={`transition-all duration-300 cursor-pointer ${
                        treeZoneFilter === 'trunk'
                          ? 'opacity-100'
                          : treeZoneFilter === 'all'
                          ? 'opacity-90 hover:opacity-100'
                          : 'opacity-35 hover:opacity-75'
                      }`}
                      onClick={() => setTreeZoneFilter(treeZoneFilter === 'trunk' ? 'all' : 'trunk')}
                    >
                      {/* Solider Holz-Stamm */}
                      <path
                        d="M 154 100 L 155 60 L 165 60 L 166 100 Z"
                        fill="#543B2B"
                      />
                      <path
                        d="M 155 76 Q 140 68 132 60"
                        stroke="#543B2B"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 165 72 Q 180 64 188 56"
                        stroke="#543B2B"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      {treeZoneFilter === 'trunk' && (
                        <rect x="146" y="58" width="28" height="44" rx="6" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
                      )}
                    </g>

                    {/* WURZELN (Bottom Zone) - Interaktiv */}
                    <g
                      className={`transition-all duration-300 cursor-pointer ${
                        treeZoneFilter === 'roots'
                          ? 'opacity-100'
                          : treeZoneFilter === 'all'
                          ? 'opacity-90 hover:opacity-100'
                          : 'opacity-35 hover:opacity-75'
                      }`}
                      onClick={() => setTreeZoneFilter(treeZoneFilter === 'roots' ? 'all' : 'roots')}
                    >
                      {/* Tiefwurzeln */}
                      <path
                        d="M 160 100 Q 158 120 160 140"
                        stroke="#543B2B"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 156 102 Q 134 114 116 130"
                        stroke="#6E4C38"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 164 102 Q 186 114 204 130"
                        stroke="#6E4C38"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 142 110 Q 124 124 104 138"
                        stroke="#8E644D"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 178 110 Q 196 124 216 138"
                        stroke="#8E644D"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      {treeZoneFilter === 'roots' && (
                        <rect x="100" y="100" width="120" height="42" rx="6" stroke="#B45309" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
                      )}
                    </g>

                    {/* Beschriftungen im SVG (Seitlich) */}
                    <text x="22" y="44" fill="#1E3A8A" fontSize="9" fontWeight="bold">
                      {isDe ? '3. KRONE' : isLv ? '3. VAINAGS' : '3. CROWN'}
                    </text>
                    <text x="22" y="80" fill="#065F46" fontSize="9" fontWeight="bold">
                      {isDe ? '2. STAMM' : isLv ? '2. STUMBRS' : '2. TRUNK'}
                    </text>
                    <text x="22" y="124" fill="#78350F" fontSize="9" fontWeight="bold">
                      {isDe ? '1. WURZELN' : isLv ? '1. SAKNES' : '1. ROOTS'}
                    </text>
                  </svg>
                </div>

                {/* Filter / Fokus Pills */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('all')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      treeZoneFilter === 'all'
                        ? 'bg-[#2E4736] text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {isDe ? 'Alle 3 Ebenen' : isLv ? 'Visi 3 līmeņi' : 'All 3 Levels'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('crown')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                      treeZoneFilter === 'crown'
                        ? 'bg-blue-800 text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Target className="w-3 h-3 text-blue-600" />
                    <span>{isDe ? 'Krone (Wirken)' : isLv ? 'Vainags (Rīcība)' : 'Crown (Action)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('trunk')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                      treeZoneFilter === 'trunk'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Repeat className="w-3 h-3 text-emerald-600" />
                    <span>{isDe ? 'Stamm (Rhythmus)' : isLv ? 'Stumbrs (Ritmi)' : 'Trunk (Rhythm)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('roots')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                      treeZoneFilter === 'roots'
                        ? 'bg-amber-800 text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Shield className="w-3 h-3 text-amber-600" />
                    <span>{isDe ? 'Wurzeln (Sein)' : isLv ? 'Saknes (Būtība)' : 'Roots (Identity)'}</span>
                  </button>
                </div>
              </div>

              {/* Die 3 verbundenen Ebenen-Karten (Von oben nach unten wie der Baum) */}
              <div className="space-y-2.5">
                {/* 3. KRONE */}
                <div
                  onClick={() => setTreeZoneFilter(treeZoneFilter === 'crown' ? 'all' : 'crown')}
                  className={`p-3.5 bg-white rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    treeZoneFilter === 'crown'
                      ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-500/30 shadow-xs'
                      : 'border-[#DDD6C8] hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-800 shrink-0 mt-0.5">
                    <Target className="w-4 h-4" />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe
                          ? '3. Krone — Handlung, Schöpferkraft & Wirken'
                          : isLv
                          ? '3. Vainags — Rīcība, Vīzija & Meistarība'
                          : '3. Crown — Action, Vision & Sovereignty'}
                      </h4>
                      <span className="text-[10px] text-blue-700 italic font-serif">
                        {isDe ? '„Wohin wirkt meine Kraft?“' : isLv ? '„Kur es virzu savu spēku?“' : '"Where do I direct my power?"'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Klare Grenzen, dein täglicher Kernschritt und mutiges Handeln im echten Leben. Schöpferkraft entfalten, ohne dich in Ablenkung zu zerstreuen.'
                        : isLv
                        ? 'Skaidras robežas, viens galvenais dienas solis un drosmīga rīcība reālajā dzīvē. Radoša ietekme bez enerģijas izšķiešanas.'
                        : 'Clear boundaries, your single daily key step, and courageous action in real life. Directing your creative power without scattering your focus.'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <span className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🎯 Täglicher Kernschritt' : isLv ? '🎯 Galvenais solis' : '🎯 Daily Key Step'}
                      </span>
                      <span className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🛡️ Klare Grenzen' : isLv ? '🛡️ Skaidras robežas' : '🛡️ Clear Boundaries'}
                      </span>
                      <span className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '✨ Schöpferkraft & Vision' : isLv ? '✨ Vīzija & meistarība' : '✨ Creative Vision'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. STAMM */}
                <div
                  onClick={() => setTreeZoneFilter(treeZoneFilter === 'trunk' ? 'all' : 'trunk')}
                  className={`p-3.5 bg-white rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    treeZoneFilter === 'trunk'
                      ? 'border-emerald-700 bg-emerald-50/40 ring-1 ring-emerald-600/30 shadow-xs'
                      : 'border-[#DDD6C8] hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 shrink-0 mt-0.5">
                    <Repeat className="w-4 h-4" />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe
                          ? '2. Stamm — Rhythmus & Tägliche Gewohnheiten'
                          : isLv
                          ? '2. Stumbrs — Ritmi & Ikdienas Paradumi'
                          : '2. Trunk — Rhythms & Daily Habits'}
                      </h4>
                      <span className="text-[10px] text-emerald-800 italic font-serif">
                        {isDe ? '„Was trägt mich im Alltag?“' : isLv ? '„Kas mani ikdienā notur?“' : '"What holds me daily?"'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Das verlässliche Gefäß, das emotionalen Stürmen standhält. Morgen-Erdung, körperliche Vitalität, bewusste Abstinenz und der 90-Sekunden Abend-Abschluss.'
                        : isLv
                        ? 'Uzticama struktūra emocionālām vētrām. Rīta iezemējums, fiziskā enerģija, apzināta abstinence un 90 sekunžu vakara noslēgums.'
                        : 'The steady vessel that holds through emotional storms. Morning stillness, physical vitality, conscious clean shield, and honest evening closure.'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '☕ Morgen-Stille' : isLv ? '☕ Rīta miers' : '☕ Morning Stillness'}
                      </span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🏃 Körperliche Vitalität' : isLv ? '🏃 Fiziskā kustība' : '🏃 Vitality & Movement'}
                      </span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🛡️ Sauberer Schild (Abstinenz)' : isLv ? '🛡️ Tīrs vairogs' : '🛡️ Clean Shield'}
                      </span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🌙 90-Sek. Abendreflexion' : isLv ? '🌙 Vakara pārskats' : '🌙 Evening Review'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 1. WURZELN */}
                <div
                  onClick={() => setTreeZoneFilter(treeZoneFilter === 'roots' ? 'all' : 'roots')}
                  className={`p-3.5 bg-white rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    treeZoneFilter === 'roots'
                      ? 'border-amber-700 bg-amber-50/40 ring-1 ring-amber-600/30 shadow-xs'
                      : 'border-[#DDD6C8] hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0 mt-0.5">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe
                          ? '1. Wurzeln — State, Identität & Werte'
                          : isLv
                          ? '1. Saknes — Stāvoklis, Identitāte & Vērtības'
                          : '1. Roots — Identity, State & Core Values'}
                      </h4>
                      <span className="text-[10px] text-amber-800 italic font-serif">
                        {isDe ? '„Wer bin ich in meiner Kraft?“' : isLv ? '„Kas es esmu savā spēkā?“' : '"Who am I in my power?"'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Dein unerschütterlicher Kern. Echte Werte, geerdete Präsenz und der Mut zur schamfreien Rückkehr, wann immer du den Faden verloren hast.'
                        : isLv
                        ? 'Tavs nesatricināmais pamats. Patiesās vērtības, iezemēta klātbūtne un drosme atgriezties bez kauna, kad dzīve novirza no ceļa.'
                        : 'Your unshakeable foundation. Grounded presence, authentic core values, and the courage to return without shame whenever life knocks you off course.'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🌱 Geerdete Präsenz' : isLv ? '🌱 Klātbūtne' : '🌱 Grounded Presence'}
                      </span>
                      <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '💎 Echte Werte' : isLv ? '💎 Pamatvērtības' : '💎 Core Values'}
                      </span>
                      <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                        {isDe ? '🔄 Schamfreie Rückkehr' : isLv ? '🔄 Atgriešanās bez kauna' : '🔄 Guilt-Free Return'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Erdende Abschluss-Notiz */}
              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 text-center">
                {isDe
                  ? 'Der Baum wächst mit jeder Rückkehr – er bricht nie ab. Du fängst nie bei Null an.'
                  : isLv
                  ? 'Koks aug ar katru atgriešanos – tas nekad nenolūzt. Tu nekad nesāc no nulles.'
                  : 'The tree grows with every return — it never breaks. You never restart at zero.'}
              </div>
            </div>
          )}

          {/* STATION 4: HANDELN & PAUSIEREN */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Target className="w-3.5 h-3.5" />
                  <span>
                    {isDe
                      ? 'Station 4 — Reale Umsetzung'
                      : isLv
                      ? '4. stacija — Reāla rīcība'
                      : 'Station 4 — Real-World Action'}
                  </span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '4. Handeln & Pausieren: Reale Schritte'
                    : isLv
                    ? '4. Rīkoties & Pauzēt: Reāli soļi'
                    : '4. Action & Sovereign Pause: Real Steps'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Rooted entlastet dein Nervensystem: Weniger Punkte, dafür echte Wirksamkeit.'
                    : isLv
                    ? 'Rooted nomierina tavu nervu sistēmu: mazāk punktu, lielāka patiesa ietekme.'
                    : 'Rooted calms your nervous system: fewer items, genuine depth.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <CalendarCheck className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Ein Kernschritt heute' : isLv ? 'Viens galvenais solis' : 'One Key Step Today'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Keine überladene 20-Punkte-Liste. Ein einzelner machbarer Schritt schafft echtes Momentum.'
                      : isLv
                      ? 'Nekāda pārslogota 20 punktu saraksta. Viens jēgpilns solis rada patiesu inerci.'
                      : 'No overwhelming 20-item checklist. A single meaningful step creates genuine momentum.'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Shield className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Die 2-Minuten-Version' : isLv ? '2 minūšu versija' : 'The 2-Minute Version'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'An schweren Tagen gilt die Mini-Version als 100% voller Erfolg. Stetigkeit schlägt Perfektion.'
                      : isLv
                      ? 'Grūtās dienās mini versija ir 100% pilnvērtīgs panākums. Regularitāte pārspēj perfekciju.'
                      : 'On demanding days, the mini-version counts as 100% full success. Consistency beats perfection.'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Coffee className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Die schuldlose Pause' : isLv ? 'Pauze bez vainas sajūtas' : 'Guilt-Free Pause'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Bewusst zu pausieren ist eine souveräne Führungsentscheidung, kein Scheitern.'
                      : isLv
                      ? 'Apzināta pauze ir suverēns vadības lēmums, nevis kļūda.'
                      : 'Pausing consciously is a sovereign leadership decision, never failure.'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Heart className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Selbstfürsorge als Basis' : isLv ? 'Pašrūpe kā pamats' : 'Self-Care First'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Aus einem leeren Gefäß kannst du nichts geben. Deine Stabilität ist das Fundament.'
                      : isLv
                      ? 'No tukša trauka neko nevar ieliet. Tava stabilitāte ir pamats.'
                      : 'You cannot pour from an empty cup. Your inner stability is the foundation.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STATION 5: REFLEXIONS-KREISLAUF */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {isDe
                      ? 'Station 5 — Der Reflexions-Kreislauf'
                      : isLv
                      ? '5. stacija — Refleksijas cikls'
                      : 'Station 5 — The Reflection Loop'}
                  </span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '5. Der 90-Sekunden Abend-Kreislauf'
                    : isLv
                    ? '5. 90 sekunžu vakara cikls'
                    : '5. The 90-Second Evening Loop'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Jeder Tag schließt in 90 Sekunden ab – schamfrei, friedlich und mit klarem Blick auf morgen.'
                    : isLv
                    ? 'Katra diena noslēdzas 90 sekundēs – bez kauna, mierīgi un ar skaidru skatu uz rītdienu.'
                    : 'Every day closes in 90 seconds – peaceful, guilt-free, and clear on tomorrow.'}
                </p>
              </div>

              {/* Loop Visual */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 text-center">
                  {isDe ? 'Der natürliche Kreislauf' : isLv ? 'Dabiskais cikls' : 'The Natural Loop'}
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#2E4736] bg-[#FAF7F2] p-2.5 rounded-xl border border-[#DDD6C8]/60 overflow-x-auto gap-1">
                  <span>{isDe ? 'Wahrnehmen' : isLv ? 'Uztvert' : 'Notice'}</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>{isDe ? 'Spiegeln' : isLv ? 'Spoguļot' : 'Mirror'}</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>{isDe ? 'Ausrichten' : isLv ? 'Salāgot' : 'Align'}</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>{isDe ? 'Handeln' : isLv ? 'Rīkoties' : 'Act'}</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span className="font-bold">{isDe ? 'Lernen' : isLv ? 'Mācīties' : 'Integrate'}</span>
                </div>
              </div>

              {/* Die 4 Abend-Impulse */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2.5 text-xs">
                <div className="font-bold text-[#1C261F]">
                  {isDe ? 'Die 4 Impulse im Abend-Rückblick:' : isLv ? '4 vakara pārskata impulsi:' : 'The 4 Evening Review Prompts:'}
                </div>
                <ul className="space-y-2 text-stone-700 text-[11px]">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1 shrink-0" />
                    <span>
                      <strong>
                        {isDe ? '1. Was hat heute geholfen?' : isLv ? '1. Kas šodien palīdzēja?' : '1. What helped today?'}
                      </strong>{' '}
                      {isDe
                        ? 'Deine Stützen, Ressourcen und guten Momente.'
                        : isLv
                        ? 'Tavi balsti, resursi un labie brīži.'
                        : 'Your anchors, resources, and grounded moments.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 shrink-0" />
                    <span>
                      <strong>
                        {isDe ? '2. Was habe ich beobachtet?' : isLv ? '2. Ko es novēroju?' : '2. What did I observe?'}
                      </strong>{' '}
                      {isDe
                        ? 'Widerstände, Energieräuber und Ablenkungen ohne Urteil.'
                        : isLv
                        ? 'Iekšējā pretestība, enerģijas zudumi un uzmanības novērsēji bez nosodījuma.'
                        : 'Frictions, energy leaks, and distractions without judgment.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                    <span>
                      <strong>
                        {isDe ? '3. Was darf morgen einfacher sein?' : isLv ? '3. Kam rīt jābūt vienkāršākam?' : '3. What could be simpler tomorrow?'}
                      </strong>{' '}
                      {isDe
                        ? 'Reibung verringern, Erwartungen klären.'
                        : isLv
                        ? 'Samazināt berzi, precizēt gaidas.'
                        : 'Reduce friction, clarify expectations.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736] mt-1 shrink-0" />
                    <span>
                      <strong>
                        {isDe ? '4. Impuls für morgen:' : isLv ? '4. Impulss rītdienai:' : '4. Direction for tomorrow:'}
                      </strong>{' '}
                      {isDe
                        ? '🌱 Beibehalten · 🔄 Anpassen · ☕ Bewusst pausieren'
                        : isLv
                        ? '🌱 Saglabāt · 🔄 Pielāgot · ☕ Apzināti iepauzēt'
                        : '🌱 Keep · 🔄 Adapt · ☕ Consciously pause'}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* STATION 6: START & ACCOUNT */}
          {step === 6 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {isDe
                      ? 'Station 6 — Dein Start'
                      : isLv
                      ? '6. stacija — Tavs sākums'
                      : 'Station 6 — Your Start'}
                  </span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '6. Dein persönlicher Einstieg'
                    : isLv
                    ? '6. Tavs personīgais sākums'
                    : '6. Your Personal Start'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Wähle deinen Erfahrungspfad und wie du deine Daten speichern möchtest.'
                    : isLv
                    ? 'Izvēlies savu ceļu un kā vēlies saglabāt savus datus.'
                    : 'Choose your journey and how you want to keep your data.'}
                </p>
              </div>

              {/* 1. Erfahrungspfad: Compass frei nutzen vs 10-Tage-Reset */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-700">
                  {isDe ? '1. Wähle deinen Erfahrungspfad:' : isLv ? '1. Izvēlies savu ceļu:' : '1. Choose your journey:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStartResetTrack(false)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      !startResetTrack
                        ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                        : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                        <span className="text-xs font-bold text-[#1C261F]">
                          {isDe ? 'Compass frei nutzen' : isLv ? 'Brīvs Compass režīms' : 'Free Compass'}
                        </span>
                      </div>
                      {!startResetTrack && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Standard' : isLv ? 'Noklusējums' : 'Default'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Freie Alltags-Selbstführung, Fokus & Reflexion in deinem Tempo.'
                        : isLv
                        ? 'Elastīga ikdienas pašvadība un refleksija tavā tempā.'
                        : 'Flexible everyday self-leadership and reflection at your pace.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStartResetTrack(true)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      startResetTrack
                        ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                        : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-[#8E644D]" />
                        <span className="text-xs font-bold text-[#1C261F]">
                          {isDe ? '10-Tage-Reset starten' : isLv ? 'Sākt 10 dienu reset' : '10-Day Reset'}
                        </span>
                      </div>
                      {startResetTrack && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#8E644D] bg-amber-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Evergreen Begleiter' : isLv ? 'Evergreen ceļvedis' : 'Evergreen Companion'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? '10 begleitete Tage: Abstinenz, Tagesimpuls, Brotherhood & Skool.'
                        : isLv
                        ? '10 vadītas dienas: abstinence, dienas impulss, Brotherhood un Skool.'
                        : '10 guided days: abstinence, daily impulse, Brotherhood & Skool.'}
                    </p>
                  </button>
                </div>
              </div>

              {/* 2. Modus-Auswahl */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-700">
                  {isDe ? '2. Wähle deinen Ansichtsmodus:' : isLv ? '2. Izvēlies skata režīmu:' : '2. Choose your view mode:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMode('minimal')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedMode === 'minimal'
                        ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                        : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <Minimize2 className="w-3.5 h-3.5 text-[#2E4736]" />
                        <span className="text-xs font-bold text-[#1C261F]">
                          {isDe ? 'Minimal-Fokus' : isLv ? 'Minimālais fokuss' : 'Minimal Focus'}
                        </span>
                      </div>
                      {selectedMode === 'minimal' && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Empfohlen' : isLv ? 'Ieteikts' : 'Recommended'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Reines Tages-Cockpit, Kernschritt und Abendreflexion.'
                        : isLv
                        ? 'Dienas kokpits, galvenais solis un vakara pārskats.'
                        : 'Clean daily cockpit, key step, and evening review.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMode('dashboard')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedMode === 'dashboard'
                        ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                        : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <Maximize2 className="w-3.5 h-3.5 text-[#2E4736]" />
                        <span className="text-xs font-bold text-[#1C261F]">
                          {isDe ? 'Dashboard' : isLv ? 'Pilns panelis' : 'Full Dashboard'}
                        </span>
                      </div>
                      {selectedMode === 'dashboard' && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-stone-500 bg-stone-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Vollständig' : isLv ? 'Pilnīgs' : 'Complete'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Alle Bereiche: Timeline, Vision Board, Ziele und Baum.'
                        : isLv
                        ? 'Visas sadaļas: laika līnija, vīzijas dēlis, mērķi un koks.'
                        : 'All sections: timeline, vision board, goals, and tree.'}
                    </p>
                  </button>
                </div>
              </div>

              {/* 3. Account & Datenspeicherung mit prominentem Google SSO */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C261F]">
                    {isDe ? '3. Account & Datenspeicherung' : isLv ? '3. Konts un datu glabāšana' : '3. Account & Data Storage'}
                  </span>
                  <span className="text-[10px] text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full font-medium">
                    {loggedInUser
                      ? (isDe ? 'Sync Aktiv' : isLv ? 'Sinhronizācija aktīva' : 'Sync Active')
                      : (isDe ? 'Lokal / Cloud' : isLv ? 'Lokāli / Mākonis' : 'Local / Cloud')}
                  </span>
                </div>

                {loggedInUser ? (
                  <div className="p-2.5 bg-[#EAF0EB] rounded-xl border border-[#BFD4C3] flex items-center justify-between text-xs text-[#203626]">
                    <div>
                      <span>
                        {isDe ? 'Angemeldet als' : isLv ? 'Pieteicies kā' : 'Signed in as'}{' '}
                        <strong>{loggedInUser}</strong>
                      </span>
                      <div className="text-[10px] text-stone-600 mt-0.5">
                        {isDe
                          ? 'Deine Daten werden automatisch sicher synchronisiert.'
                          : isLv
                          ? 'Tavi dati tiek automātiski droši sinhronizēti.'
                          : 'Your data is automatically and securely synchronized.'}
                      </div>
                    </div>
                    <Check className="w-4 h-4 text-[#2E4736]" />
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {authError && (
                      <div className="p-2 bg-red-50 border border-red-200 text-red-800 rounded-xl text-[11px]">
                        {authError}
                      </div>
                    )}

                    {/* Prominenter Google SSO Button */}
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={googleLoading}
                      className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-xs active:scale-[0.99] disabled:opacity-50"
                    >
                      {googleLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-stone-500" />
                      ) : (
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                      )}
                      <span>
                        {googleLoading
                          ? (isDe ? 'Verbinde mit Google...' : isLv ? 'Savienojas ar Google...' : 'Connecting to Google...')
                          : (isDe ? 'Mit Google fortfahren (Empfohlen)' : isLv ? 'Turpināt ar Google (Ieteikts)' : 'Continue with Google (Recommended)')}
                      </span>
                    </button>

                    {/* Collapsible für E-Mail / Passwort */}
                    <details className="text-xs group">
                      <summary className="text-[11px] text-stone-600 hover:text-[#2E4736] cursor-pointer font-medium py-1">
                        {isDe ? 'Oder mit E-Mail & Passwort anmelden' : isLv ? 'Vai pieteikties ar e-pastu un paroli' : 'Or sign in with Email & Password'}
                      </summary>
                      <form onSubmit={handleAuthSubmit} className="space-y-2 pt-2 border-t border-stone-200 mt-1">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={isDe ? 'E-Mail' : isLv ? 'E-pasts' : 'Email'}
                            className="px-2.5 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                          />
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={isDe ? 'Passwort (min. 6)' : isLv ? 'Parole (vismaz 6)' : 'Password (min. 6)'}
                            className="px-2.5 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setAuthTab('signup')}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                              authTab === 'signup' ? 'bg-[#2E4736] text-white' : 'bg-white text-stone-700'
                            }`}
                          >
                            {isDe ? 'Account erstellen' : isLv ? 'Reģistrēties' : 'Sign Up'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthTab('login')}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                              authTab === 'login' ? 'bg-[#2E4736] text-white' : 'bg-white text-stone-700'
                            }`}
                          >
                            {isDe ? 'Einloggen' : isLv ? 'Pieslēgties' : 'Log In'}
                          </button>
                        </div>
                        <button
                          type="submit"
                          disabled={authLoading}
                          className="w-full py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>
                            {authTab === 'signup'
                              ? (isDe ? 'Registrieren' : isLv ? 'Izveidot kontu' : 'Create Account')
                              : (isDe ? 'Anmelden' : isLv ? 'Ieiet' : 'Log In')}
                          </span>
                        </button>
                      </form>
                    </details>

                    <div className="text-[10px] text-stone-500 text-center pt-0.5">
                      {isDe
                        ? '🛡️ Ohne Account bleiben alle Daten zu 100% lokal auf deinem Gerät.'
                        : isLv
                        ? '🛡️ Bez konta visi dati paliek 100% lokāli tavā ierīcē.'
                        : '🛡️ Without an account, all data remains 100% locally on your device.'}
                    </div>
                  </div>
                )}
              </div>

              {/* Optionaler erster Fokus-Schritt */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-1.5">
                <label className="text-xs font-bold text-[#1C261F] block">
                  {isDe
                    ? 'Dein Fokus-Schritt für heute (optional):'
                    : isLv
                    ? 'Tavs šodienas fokusa solis (neobligāti):'
                    : 'Your focus step for today (optional):'}
                </label>
                <input
                  type="text"
                  value={todayFocusInput}
                  onChange={(e) => setTodayFocusInput(e.target.value)}
                  placeholder={
                    isDe
                      ? 'z.B. 1 Seite schreiben, 2 Min Spaziergang, Fokus-Block...'
                      : isLv
                      ? 'piem., uzrakstīt 1 lapaspusi, 2 min pastaiga, fokusa bloks...'
                      : 'e.g. Write 1 page, 2 min walk, focus block...'
                  }
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-4 sm:px-6 pt-3 pb-[max(1.125rem,env(safe-area-inset-bottom))] sm:py-3.5 bg-white/98 backdrop-blur-xs border-t border-[#DDD6C8] flex items-center justify-between shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] z-20">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as Station)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.btnBack}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as Station)}
                className="px-4 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
              >
                <span>{t.btnNext}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="px-5 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.btnStart}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
