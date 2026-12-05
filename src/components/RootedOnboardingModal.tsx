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
import { RootedSheet } from './RootedSheet';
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
  onLanguageChange?: (language: Language) => void;
  onClose?: () => void;
}

type Station = 1 | 2 | 3 | 4 | 5 | 6;

export const RootedOnboardingModal: React.FC<RootedOnboardingModalProps> = ({
  isOpen,
  initialLanguage = 'de',
  initialMode = 'minimal',
  supabaseSettings,
  onAuthSuccess,
  onComplete,
  onLanguageChange,
  onClose,
}) => {
  const [step, setStep] = useState<Station>(6);
  const [selectedLang, setSelectedLang] = useState<Language>(initialLanguage);
  const [selectedMode, setSelectedMode] = useState<AppMode>(initialMode);
  const [todayFocusInput, setTodayFocusInput] = useState<string>('');
  const [startResetTrack, setStartResetTrack] = useState<boolean>(false);
  const [treeZoneFilter, setTreeZoneFilter] = useState<'all' | 'crown' | 'trunk' | 'roots'>('all');
  const [showPrivacyDetails, setShowPrivacyDetails] = useState<boolean>(false);

  // Auth State (für Station 6)
  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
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
    if (isOpen) {
      setStep(6);
      setTreeZoneFilter('all');
      setAuthError(null);
      setAuthInfo(null);
    }
  }, [isOpen]);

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
    skip: isDe ? 'Überspringen / Schließen' : isLv ? 'Izlaist / Aizvērt' : 'Skip / Close',
    btnBack: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    btnNext: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
    btnStart: startResetTrack
      ? isDe
        ? 'Reset starten'
        : isLv
        ? 'Sākt resetu'
        : 'Start reset'
      : isDe
      ? 'Als Gast starten'
      : isLv
      ? 'Sākt kā viesis'
      : 'Start as guest',
    guestBtn: isDe
      ? 'Als Gast starten — Stand bleibt auf diesem Gerät'
      : isLv
      ? 'Sākt kā viesis — stāvoklis paliek šajā ierīcē'
      : 'Start as a guest — your state stays on this device',
  };

  const stationsMeta = [
    { num: 1, name: isDe ? 'Willkommen' : isLv ? 'Sveiciens' : 'Welcome' },
    { num: 2, name: isDe ? 'Spiegel-Prinzip' : isLv ? 'Spoguļa princips' : 'Mirror Principle' },
    { num: 3, name: isDe ? 'Der Lebensbaum' : isLv ? 'Dzīves koks' : 'Self-Leadership Tree' },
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
    setAuthError(null);
    setAuthInfo(null);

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

        // Falls Supabase E-Mail-Bestätigung verlangt, ist keine Session vorhanden
        if (!res.session && !res.user?.confirmed_at && !res.user?.email_confirmed_at) {
          setAuthInfo(
            isDe
              ? 'Konto erstellt! Bitte prüfe deine E-Mails und bestätige deine Adresse vor dem Login.'
              : isLv
              ? 'Konts izveidots! Lūdzu, pārbaudiet savu e-pastu un apstipriniet adresi pirms pieteikšanās.'
              : 'Account created! Please check your email to confirm your address before logging in.'
          );
          setAuthTab('login');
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
        const userSyncKey = `user_${userId}`;
        setLoggedInUser(cleanEmail);

        let remoteState: RootedState | null = null;
        try {
          const dlRes = await downloadStateFromSupabase(userSyncKey, supabaseSettings);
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
    <RootedSheet
      ariaLabel={isDe ? 'Rooted Einführung' : isLv ? 'Rooted ievads' : 'Rooted onboarding'}
      onClose={() => onClose?.()}
    >
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isDe
          ? 'Rooted Einführung'
          : isLv
          ? 'Rooted ievads'
          : 'Rooted onboarding'
      }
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
                        onClick={() => {
                          setSelectedLang(lang.code);
                          onLanguageChange?.(lang.code);
                        }}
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
                      ? 'Station 1 — Willkommen bei Rooted'
                      : isLv
                      ? '1. stacija — Laipni lūgti Rooted'
                      : 'Station 1 — Welcome to Rooted'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? 'Rooted – Dein persönlicher Raum für Klarheit und Ausrichtung'
                    : isLv
                    ? 'Rooted – Tava personīgā telpa skaidrībai un virzienam'
                    : 'Rooted – Your Personal Space for Clarity and Alignment'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed max-w-md mx-auto">
                  {isDe
                    ? 'Kein Leistungsdruck, kein Selbstoptimierungs-Wahn – sondern echte Verwurzelung, tägliche Ausrichtung und souveränes Handeln im echten Leben.'
                    : isLv
                    ? 'Bez spiediena un liekas skriešanas – tikai sakņota skaidrība, ikdienas fokuss un patiesa pašvadība.'
                    : 'No toxic hustle, no guilt – pure grounding, daily clarity, and sovereign action in real life.'}
                </p>
              </div>

              {/* Game of Life Prinzip */}
              <div className="p-3.5 rounded-2xl bg-[#EAF0EB]/70 border border-[#BFD4C3]/80 space-y-1.5 text-left">
                <div className="text-xs font-bold text-[#2E4736] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>
                    {isDe
                      ? 'Das „Game of Life“-Prinzip: Spieler statt Spielball'
                      : isLv
                      ? '„Game of Life“ princips: Apzināts spēlētājs savā dzīvē'
                      : 'The "Game of Life" Principle: Conscious Player, Not a Pawn'}
                  </span>
                </div>
                <p className="text-[11px] text-stone-700 leading-relaxed">
                  {isDe
                    ? 'Statt im Autopiloten nur auf den Alltag zu reagieren, gestaltest du dein Leben wie ein bewusstes Spiel: Deine Werte und deine Identität bilden das Fundament, deine Vision zeigt die Richtung und jede tägliche Routine lässt deinen persönlichen Wurzel-Baum im echten Leben wachsen.'
                    : isLv
                    ? 'Tā vietā, lai dzīvotu autopilotā, tu veido savu dzīvi apzināti: tavas vērtības un identitāte ir pamats, vīzija rāda virzienu, un ikdienas paradumi audzē tavu Dzīves koku.'
                    : 'Instead of reacting on autopilot, you design your life consciously: your values and identity form the roots, your vision sets the direction, and every daily routine grows your personal Skill Tree in real life.'}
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
                        ? 'Optionaler Ort für Videos und Austausch. Die App schickt nichts von selbst an Skool.'
                        : isLv
                        ? 'Izvēles vieta video un sarunām. Lietotne pati neko nesūta uz Skool.'
                        : 'An optional place for videos and conversation. The app does not send anything to Skool on its own.'}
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

              {/* Schneller Login-Link für bestehende Accounts */}
              <div className="pt-0.5 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep(6);
                    setAuthTab('login');
                  }}
                  className="text-xs text-[#2E4736] hover:text-[#1C261F] underline font-medium cursor-pointer transition-colors"
                >
                  {isDe
                    ? 'Bereits einen Account? Hier direkt anmelden →'
                    : isLv
                    ? 'Jau ir konts? Pieslēgties šeit →'
                    : 'Already have an account? Jump to Sign In →'}
                </button>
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
                      : 'Station 3 — Self-Leadership Tree'}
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

              {/* Visuelle Baum-Aufbereitung (Rich Interactive Vector Art) */}
              <div className="bg-gradient-to-b from-[#FAF7F2] via-[#F4EFE6] to-[#ECE5D8] rounded-2xl border border-[#DDD6C8] p-3 sm:p-4 text-center shadow-xs space-y-3">
                <div className="relative w-full max-w-md mx-auto h-52 sm:h-60 flex items-center justify-center">
                  <svg
                    viewBox="0 0 420 230"
                    className="w-full h-full select-none drop-shadow-xs overflow-visible"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      {/* Himmel-Gradient */}
                      <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FAF7F2" />
                        <stop offset="100%" stopColor="#EAF0EB" stopOpacity="0.8" />
                      </linearGradient>

                      {/* Sanfte Sonne */}
                      <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.9" />
                        <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
                      </radialGradient>

                      {/* Erdreich / Humus */}
                      <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#DDD3C1" />
                        <stop offset="40%" stopColor="#CEBFAB" />
                        <stop offset="100%" stopColor="#BAA993" />
                      </linearGradient>

                      {/* Tiefengestein / Bedrock */}
                      <linearGradient id="bedrockGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#BAA993" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#9C8B76" stopOpacity="0.8" />
                      </linearGradient>

                      {/* Holz Stamm */}
                      <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#432D1F" />
                        <stop offset="50%" stopColor="#5E3F2B" />
                        <stop offset="100%" stopColor="#3E291C" />
                      </linearGradient>
                    </defs>

                    {/* Hintergrund: Atmosphäre & Himmel */}
                    <rect x="8" y="6" width="404" height="136" rx="16" fill="url(#skyGrad)" />

                    {/* Sanfte Sonne im Hintergrund */}
                    <circle cx="340" cy="38" r="34" fill="url(#sunGlow)" />
                    <circle cx="340" cy="38" r="14" fill="#FDE68A" opacity="0.65" />

                    {/* Erdreich / Horizont & Schichten */}
                    <path
                      d="M 8 142 Q 130 137 210 140 Q 290 143 412 140 L 412 224 L 8 224 Z"
                      fill="url(#soilGrad)"
                    />
                    {/* Tiefengrund Schicht */}
                    <path
                      d="M 8 180 Q 210 174 412 182 L 412 224 L 8 224 Z"
                      fill="url(#bedrockGrad)"
                    />
                    {/* Horizont-Bodenlinie */}
                    <path
                      d="M 8 142 Q 130 137 210 140 Q 290 143 412 140"
                      stroke="#8E644D"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Feine Moos- & Grashalme an der Bodenlinie */}
                    <path d="M 188 141 L 186 136 M 192 141 L 193 135 M 228 141 L 227 135 M 233 141 L 235 136" stroke="#4B6E54" strokeWidth="1.4" strokeLinecap="round" />

                    {/* ================= 3. KRONE (Crown Zone) ================= */}
                    <g
                      className={`transition-all duration-300 cursor-pointer ${
                        treeZoneFilter === 'crown'
                          ? 'opacity-100 scale-[1.01] origin-center'
                          : treeZoneFilter === 'all'
                          ? 'opacity-95 hover:opacity-100'
                          : 'opacity-30 hover:opacity-70'
                      }`}
                      onClick={() => setTreeZoneFilter(treeZoneFilter === 'crown' ? 'all' : 'crown')}
                    >
                      {/* Krone Schatten-Basis */}
                      <circle cx="168" cy="56" r="30" fill="#1C2E22" />
                      <circle cx="252" cy="54" r="30" fill="#1C2E22" />
                      <circle cx="210" cy="40" r="38" fill="#182A1E" />

                      {/* Krone Hauptlaub-Körper */}
                      <circle cx="148" cy="48" r="23" fill="#2E4736" />
                      <circle cx="272" cy="46" r="23" fill="#2E4736" />
                      <circle cx="210" cy="34" r="30" fill="#2E4736" />
                      <circle cx="180" cy="32" r="25" fill="#3D5A45" />
                      <circle cx="240" cy="30" r="25" fill="#3D5A45" />

                      {/* Krone Sonnenlicht-Highlights */}
                      <circle cx="166" cy="36" r="17" fill="#4B6E54" opacity="0.85" />
                      <circle cx="254" cy="34" r="17" fill="#4B6E54" opacity="0.85" />
                      <circle cx="210" cy="20" r="19" fill="#5A7D65" opacity="0.9" />

                      {/* Frucht- & Funken-Knotenpunkte (Goldene Schöpferkraft & Wirksamkeit) */}
                      <g className="animate-pulse">
                        <circle cx="210" cy="14" r="3.6" fill="#F59E0B" />
                        <circle cx="210" cy="14" r="1.6" fill="#FFFBEB" />

                        <circle cx="152" cy="38" r="3.2" fill="#F59E0B" />
                        <circle cx="152" cy="38" r="1.4" fill="#FFFBEB" />

                        <circle cx="268" cy="36" r="3.2" fill="#F59E0B" />
                        <circle cx="268" cy="36" r="1.4" fill="#FFFBEB" />

                        <circle cx="186" cy="52" r="2.6" fill="#FBBF24" />
                        <circle cx="234" cy="50" r="2.6" fill="#FBBF24" />
                      </g>

                      {/* Aktiver Fokus-Ring für Krone */}
                      {treeZoneFilter === 'crown' && (
                        <ellipse cx="210" cy="44" rx="92" ry="42" stroke="#2563EB" strokeWidth="1.8" strokeDasharray="4 4" fill="none" />
                      )}
                    </g>

                    {/* ================= 2. STAMM (Trunk Zone) ================= */}
                    <g
                      className={`transition-all duration-300 cursor-pointer ${
                        treeZoneFilter === 'trunk'
                          ? 'opacity-100 scale-[1.01] origin-center'
                          : treeZoneFilter === 'all'
                          ? 'opacity-95 hover:opacity-100'
                          : 'opacity-30 hover:opacity-70'
                      }`}
                      onClick={() => setTreeZoneFilter(treeZoneFilter === 'trunk' ? 'all' : 'trunk')}
                    >
                      {/* Solider massiver Stamm */}
                      <path
                        d="M 196 142 C 199 116 201 94 198 80 L 222 80 C 219 94 221 116 224 142 Z"
                        fill="url(#woodGrad)"
                      />
                      {/* Rinden-Textur & Jahresringe */}
                      <path d="M 206 140 C 208 118 208 98 206 82" stroke="#3A2519" strokeWidth="1.2" strokeLinecap="round" />
                      <path d="M 214 140 C 212 118 212 98 214 82" stroke="#3A2519" strokeWidth="1.2" strokeLinecap="round" />

                      {/* Hauptäste in die Krone */}
                      <path
                        d="M 200 106 Q 168 92 146 76"
                        stroke="#4A3222"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 220 102 Q 252 88 274 72"
                        stroke="#4A3222"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 210 92 L 210 66"
                        stroke="#4A3222"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />

                      {/* Rhythmus-Knotenpunkte (Beständigkeit & täglicher Halt) */}
                      <circle cx="210" cy="124" r="3" fill="#059669" />
                      <circle cx="210" cy="102" r="3" fill="#059669" />
                      <circle cx="210" cy="84" r="3" fill="#059669" />

                      {/* Aktiver Fokus-Rahmen für Stamm */}
                      {treeZoneFilter === 'trunk' && (
                        <rect x="136" y="72" width="148" height="72" rx="10" stroke="#059669" strokeWidth="1.8" strokeDasharray="4 4" fill="none" />
                      )}
                    </g>

                    {/* ================= 1. WURZELN (Roots Zone) ================= */}
                    <g
                      className={`transition-all duration-300 cursor-pointer ${
                        treeZoneFilter === 'roots'
                          ? 'opacity-100 scale-[1.01] origin-center'
                          : treeZoneFilter === 'all'
                          ? 'opacity-95 hover:opacity-100'
                          : 'opacity-30 hover:opacity-70'
                      }`}
                      onClick={() => setTreeZoneFilter(treeZoneFilter === 'roots' ? 'all' : 'roots')}
                    >
                      {/* Tiefreichende Pfahlwurzel */}
                      <path
                        d="M 210 142 C 209 166 208 190 210 216"
                        stroke="#4A3222"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                      />
                      {/* Linke Haupt-Verwurzelung */}
                      <path
                        d="M 202 144 C 176 162 148 178 118 202"
                        stroke="#5A3D2A"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      {/* Rechte Haupt-Verwurzelung */}
                      <path
                        d="M 218 144 C 244 162 272 178 302 202"
                        stroke="#5A3D2A"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      {/* Feine Seitenwurzeln im Tiefengrund */}
                      <path
                        d="M 160 172 C 132 184 104 190 74 198"
                        stroke="#7A543D"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 260 172 C 288 184 316 190 346 198"
                        stroke="#7A543D"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 208 178 C 192 194 180 206 164 218"
                        stroke="#7A543D"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 212 178 C 228 194 240 206 256 218"
                        stroke="#7A543D"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />

                      {/* Fundament-Knotenpunkte (Geerdetes Sein, Werte & Würde) */}
                      <circle cx="210" cy="214" r="3.8" fill="#B45309" />
                      <circle cx="210" cy="214" r="1.6" fill="#FEF3C7" />

                      <circle cx="118" cy="202" r="3.4" fill="#D97706" />
                      <circle cx="118" cy="202" r="1.4" fill="#FEF3C7" />

                      <circle cx="302" cy="202" r="3.4" fill="#D97706" />
                      <circle cx="302" cy="202" r="1.4" fill="#FEF3C7" />

                      {/* Aktiver Fokus-Rahmen für Wurzeln */}
                      {treeZoneFilter === 'roots' && (
                        <rect x="62" y="146" width="296" height="76" rx="10" stroke="#B45309" strokeWidth="1.8" strokeDasharray="4 4" fill="none" />
                      )}
                    </g>

                    {/* Seitliche Ebenen-Beschriftungen */}
                    <g className="select-none font-sans font-bold text-[9px]">
                      <text x="20" y="46" fill="#1E40AF" opacity="0.9">
                        {isDe ? '3. KRONE' : isLv ? '3. VAINAGS' : '3. CROWN'}
                      </text>
                      <text x="20" y="58" fill="#475569" fontSize="8" fontWeight="normal">
                        {isDe ? 'Wirken & Handeln' : isLv ? 'Rīcība & Vīzija' : 'Action & Vision'}
                      </text>

                      <text x="20" y="102" fill="#065F46" opacity="0.9">
                        {isDe ? '2. STAMM' : isLv ? '2. STUMBRS' : '2. TRUNK'}
                      </text>
                      <text x="20" y="114" fill="#475569" fontSize="8" fontWeight="normal">
                        {isDe ? 'Rhythmus & Halt' : isLv ? 'Ritmi & Struktūra' : 'Rhythm & Habits'}
                      </text>

                      <text x="20" y="184" fill="#92400E" opacity="0.9">
                        {isDe ? '1. WURZELN' : isLv ? '1. SAKNES' : '1. ROOTS'}
                      </text>
                      <text x="20" y="196" fill="#78350F" fontSize="8" fontWeight="normal">
                        {isDe ? 'Werte & Präsenz' : isLv ? 'Vērtības & Būtība' : 'Identity & Values'}
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Filter / Fokus Pills */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('all')}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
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
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      treeZoneFilter === 'crown'
                        ? 'bg-blue-800 text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Target className="w-3.5 h-3.5 text-blue-600" />
                    <span>{isDe ? 'Krone (Wirken)' : isLv ? 'Vainags (Rīcība)' : 'Crown (Action)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('trunk')}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      treeZoneFilter === 'trunk'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isDe ? 'Stamm (Rhythmus)' : isLv ? 'Stumbrs (Ritmi)' : 'Trunk (Rhythm)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTreeZoneFilter('roots')}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      treeZoneFilter === 'roots'
                        ? 'bg-amber-800 text-white shadow-xs'
                        : 'bg-white border border-[#DDD6C8] text-stone-600 hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isDe ? 'Wurzeln (Sein)' : isLv ? 'Saknes (Būtība)' : 'Roots (Identity)'}</span>
                  </button>
                </div>
              </div>

              {/* Die 3 verbundenen Ebenen-Karten */}
              <div className="space-y-2.5">
                {/* 3. KRONE */}
                {(treeZoneFilter === 'all' || treeZoneFilter === 'crown') && (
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
                          : 'Clear boundaries, your single daily key step, and courageous action in the real world. Channelling your creative power without scattering your focus.'}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <span className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Täglicher Kernschritt' : isLv ? 'Galvenais solis' : 'Daily Key Step'}
                        </span>
                        <span className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Klare Grenzen' : isLv ? 'Skaidras robežas' : 'Clear Boundaries'}
                        </span>
                        <span className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Schöpferkraft & Vision' : isLv ? 'Vīzija & meistarība' : 'Creative Sovereignty'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. STAMM */}
                {(treeZoneFilter === 'all' || treeZoneFilter === 'trunk') && (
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
                          {isDe ? '„Was trägt mich im Alltag?“' : isLv ? '„Kas mani ikdienā notur?“' : '"What holds me through the storm?"'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        {isDe
                          ? 'Das verlässliche Gefäß, das emotionalen Stürmen standhält. Morgen-Erdung, körperliche Vitalität, bewusste Abstinenz und der 90-Sekunden Abend-Abschluss.'
                          : isLv
                          ? 'Uzticama struktūra emocionālām vētrām. Rīta iezemējums, fiziskā enerģija, apzināta abstinence un 90 sekunžu vakara noslēgums.'
                          : 'The steady, resilient vessel that anchors you through emotional storms and busy days. Morning stillness, physical vitality, a clean shield of abstinence, and an honest evening closure.'}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Morgen-Stille' : isLv ? 'Rīta miers' : 'Morning Stillness'}
                        </span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Körperliche Vitalität' : isLv ? 'Fiziskā kustība' : 'Physical Vitality'}
                        </span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Sauberer Schild (Abstinenz)' : isLv ? 'Tīrs vairogs' : 'Clean Shield'}
                        </span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? '90-Sek. Abendreflexion' : isLv ? 'Vakara pārskats' : '90-Sec Evening Review'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 1. WURZELN */}
                {(treeZoneFilter === 'all' || treeZoneFilter === 'roots') && (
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
                          {isDe ? '„Wer bin ich in meiner Kraft?“' : isLv ? '„Kas es esmu savā spēkā?“' : '"Who am I at my core?"'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        {isDe
                          ? 'Dein unerschütterlicher Kern. Echte Werte, geerdete Präsenz und der Mut zur schamfreien Rückkehr, wann immer du den Faden verloren hast.'
                          : isLv
                          ? 'Tavs nesatricināmais pamats. Patiesās vērtības, iezemēta klātbūtne un drosme atgriezties bez kauna, kad dzīve novirza no ceļa.'
                          : 'Your unshakeable bedrock. Grounded presence, authentic core values, and the masculine dignity to return home without shame whenever life knocks you off course.'}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Geerdete Präsenz' : isLv ? 'Klātbūtne' : 'Grounded Presence'}
                        </span>
                        <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Echte Werte' : isLv ? 'Pamatvērtības' : 'Core Values'}
                        </span>
                        <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                          {isDe ? 'Schamfreie Rückkehr' : isLv ? 'Atgriešanās bez kauna' : 'Guilt-Free Return'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Erdende Abschluss-Notiz */}
              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 text-center">
                {isDe
                  ? 'Der Baum wächst mit jeder Rückkehr – er bricht nie ab. Du fängst nie bei Null an.'
                  : isLv
                  ? 'Koks aug ar katru atgriešanos – tas nekad nenolūzt. Tu nekad nesāc no nulles.'
                  : 'The tree grows with every conscious return — it never breaks. You never restart at zero.'}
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
                        ? 'Beibehalten · Anpassen · Bewusst pausieren'
                        : isLv
                        ? 'Saglabāt · Pielāgot · Apzināti iepauzēt'
                        : 'Keep · Adapt · Consciously pause'}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* STATION 6: KURZER FUNKTIONALER START & ACCOUNT (#52 & #34) */}
          {step === 6 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              {/* Compact Language Bar */}
              <div className="flex items-center justify-between gap-2 p-2.5 bg-white rounded-2xl border border-[#DDD6C8]">
                <span className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>{isDe ? 'Sprache:' : isLv ? 'Valoda:' : 'Language:'}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {[
                    { code: 'de' as const, flag: '🇩🇪', label: 'DE' },
                    { code: 'en' as const, flag: '🇬🇧', label: 'EN' },
                    { code: 'lv' as const, flag: '🇱🇻', label: 'LV' },
                  ].map((lang) => {
                    const isSelected = selectedLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setSelectedLang(lang.code);
                          onLanguageChange?.(lang.code);
                        }}
                        className={`py-1 px-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                          isSelected
                            ? 'border-[#2E4736] bg-[#EAF0EB] text-[#2E4736]'
                            : 'border-[#DDD6C8] bg-[#FAF7F2] text-stone-600 hover:border-[#BFD4C3]'
                        }`}
                      >
                        <span>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="text-center space-y-1">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {isDe
                    ? 'Dein persönlicher Einstieg'
                    : isLv
                    ? 'Tavs personīgais sākums'
                    : 'Your Personal Start'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Wähle deinen Pfad und starte direkt als Gast auf diesem Gerät oder mit einem EU-Cloud-Konto.'
                    : isLv
                    ? 'Izvēlies savu ceļu un sāc uzreiz kā viesis šajā ierīcē vai ar ES mākoņa kontu.'
                    : 'Choose your path and start right away as a guest on this device or with an EU cloud account.'}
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

              {/* PROMINENT GUEST START CTA AT THE TOP/MIDDLE (#52) */}
              <div className="p-3.5 rounded-2xl bg-[#EAF0EB] border border-[#BFD4C3] space-y-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full py-3 px-4 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-[0.99]"
                >
                  <Sparkles className="w-4 h-4 text-emerald-200 shrink-0" />
                  <span>{t.guestBtn}</span>
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#203626] px-1">
                  <span>
                    {isDe
                      ? 'Kein Konto nötig. Sofort im Heute-Kompass starten.'
                      : isLv
                      ? 'Konts nav vajadzīgs. Sāciet uzreiz Šodienas kompasā.'
                      : 'No account required. Jump straight into Today.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-semibold text-[#2E4736] underline underline-offset-2 hover:text-[#1C261F] cursor-pointer"
                  >
                    {isDe
                      ? 'Mehr erfahren: Die 5 Prinzipien (Spiegel, Wurzel-Baum, Reflexion) →'
                      : isLv
                      ? 'Uzzināt vairāk: 5 principi (Spogulis, Koks, Refleksija) →'
                      : 'Learn more: The 5 Principles (Mirror, Tree, Reflection) →'}
                  </button>
                </div>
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
                          {isDe ? 'Gesamtansicht' : isLv ? 'Pilns panelis' : 'Full Dashboard'}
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

              {/* 3. Account & Datenspeicherung (Optional) */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C261F]">
                    {isDe
                      ? '3. Optional: Konto für Geräte-Sync (EU Frankfurt)'
                      : isLv
                      ? '3. Neobligāti: Konts ierīču sinhronizācijai (ES Frankfurte)'
                      : '3. Optional: Account for Device Sync (EU Frankfurt)'}
                  </span>
                  <span className="text-[10px] text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full font-medium">
                    {loggedInUser
                      ? (isDe ? 'Synchronisation aktiv' : isLv ? 'Sinhronizācija aktīva' : 'Sync active')
                      : (isDe ? 'Optional' : isLv ? 'Neobligāti' : 'Optional')}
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
                          ? 'Dein Stand geht auf den Supabase-Server in der EU (Frankfurt), damit er auf deinen anderen Geräten da ist.'
                          : isLv
                          ? 'Tavs stāvoklis nonāk Supabase serverī ES (Frankfurte), lai tas būtu arī citās ierīcēs.'
                          : 'Your state goes to the Supabase server in the EU (Frankfurt), so it is there on your other devices.'}
                      </div>
                    </div>
                    <Check className="w-4 h-4 text-[#2E4736]" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {authError && (
                      <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-[11px] leading-snug">
                        {authError}
                      </div>
                    )}
                    {authInfo && (
                      <div className="p-2.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-xl text-[11px] leading-snug">
                        {authInfo}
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
                          : (isDe ? 'Mit Google fortfahren' : isLv ? 'Turpināt ar Google' : 'Continue with Google')}
                      </span>
                    </button>

                    {/* Divider */}
                    <div className="relative flex py-0.5 items-center">
                      <div className="grow border-t border-stone-200"></div>
                      <span className="shrink mx-2 text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                        {isDe ? 'oder mit E-Mail' : isLv ? 'vai ar e-pastu' : 'or with email'}
                      </span>
                      <div className="grow border-t border-stone-200"></div>
                    </div>

                    {/* Tab Switcher & Form */}
                    <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#DDD6C8] space-y-2.5">
                      <div className="flex bg-[#EFECE6] p-0.5 rounded-lg text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('signup');
                            setAuthError(null);
                            setAuthInfo(null);
                          }}
                          className={`flex-1 py-1 rounded-md text-center transition-all cursor-pointer ${
                            authTab === 'signup'
                              ? 'bg-white text-[#1C261F] shadow-xs'
                              : 'text-stone-600 hover:text-[#1C261F]'
                          }`}
                        >
                          {isDe ? 'Konto erstellen' : isLv ? 'Izveidot kontu' : 'Create Account'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('login');
                            setAuthError(null);
                            setAuthInfo(null);
                          }}
                          className={`flex-1 py-1 rounded-md text-center transition-all cursor-pointer ${
                            authTab === 'login'
                              ? 'bg-white text-[#1C261F] shadow-xs'
                              : 'text-stone-600 hover:text-[#1C261F]'
                          }`}
                        >
                          {isDe ? 'Einloggen' : isLv ? 'Pieslēgties' : 'Log In'}
                        </button>
                      </div>

                      <form onSubmit={handleAuthSubmit} className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={isDe ? 'E-Mail-Adresse' : isLv ? 'E-pasta adrese' : 'Email address'}
                            required
                            className="px-3 py-1.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                          />
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={isDe ? 'Passwort (mind. 6 Zeichen)' : isLv ? 'Parole (vismaz 6 rakstzīmes)' : 'Password (min. 6)'}
                            required
                            minLength={6}
                            className="px-3 py-1.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={authLoading}
                          className="w-full py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                        >
                          {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>
                            {authTab === 'signup'
                              ? (isDe ? 'Account erstellen & Loslegen' : isLv ? 'Izveidot kontu un sākt' : 'Create Account & Get Started')
                              : (isDe ? 'Anmelden & Synchronisieren' : isLv ? 'Pieslēgties un sinhronizēt' : 'Log In & Sync')}
                          </span>
                        </button>
                      </form>
                    </div>

                    <div className="text-[10px] text-stone-500 text-center pt-0.5 leading-relaxed">
                      {isDe
                        ? 'Ohne Account bleibt dein Stand auf diesem Gerät. Mit Google oder E-Mail wird er auf den Supabase-Server in der EU (Frankfurt) synchronisiert. Optionale KI-Impulse/Coach (OpenRouter, OpenAI) und Whisper-Diktat (Groq, OpenAI) senden Daten nur mit eigenem API-Schlüssel und Einwilligung; ohne Schlüssel bleiben Impulse lokal und Spracheingaben nutzen die Web Speech API.'
                        : isLv
                        ? 'Bez konta stāvoklis paliek šajā ierīcē. Ar Google vai e-pastu tas tiek sinhronizēts ar Supabase serveri ES (Frankfurte). Izvēles AI impulsi/koučs (OpenRouter, OpenAI) un Whisper diktāts (Groq, OpenAI) datus sūta tikai ar savu API atslēgu un piekrišanu; bez atslēgas impulsi paliek lokāli un balss ievade izmanto Web Speech API.'
                        : 'Without an account, your state stays on this device. With Google or email it syncs to the Supabase server in the EU (Frankfurt). Optional AI impulses/coach (OpenRouter, OpenAI) and Whisper dictation (Groq, OpenAI) only send data with your own API key and consent; without a key, impulses stay local and voice input uses the Web Speech API.'}
                    </div>
                  </div>
                )}

                {/* Clickable Datenschutz & KI-Hinweise Toggle Box (#34 & #52) */}
                <div className="pt-2 border-t border-[#DDD6C8]/60">
                  <button
                    type="button"
                    onClick={() => setShowPrivacyDetails((prev) => !prev)}
                    aria-expanded={showPrivacyDetails}
                    className="w-full flex items-center justify-between text-[11px] font-semibold text-[#2E4736] hover:underline py-1 cursor-pointer"
                  >
                    <span>
                      {isDe
                        ? 'Datenschutz & KI-Hinweise'
                        : isLv
                        ? 'Privātuma un AI norādes'
                        : 'Privacy & AI Notice'}
                    </span>
                    <span>{showPrivacyDetails ? '−' : '+'}</span>
                  </button>
                  {showPrivacyDetails && (
                    <div className="mt-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] text-[11px] text-stone-600 space-y-1.5 leading-relaxed">
                      <p>
                        <strong className="text-[#1C261F]">
                          {isDe ? 'Ohne Konto (Lokal):' : isLv ? 'Bez konta (Lokāli):' : 'Without Account (Local):'}
                        </strong>{' '}
                        {isDe
                          ? 'Als Gast bleibt dein gesamter Stand lokal auf diesem Gerät (localStorage). Es wird nichts an einen Server übertragen.'
                          : isLv
                          ? 'Kā viesim viss stāvoklis paliek lokāli šajā ierīcē (localStorage). Nekas netiek sūtīts uz serveri.'
                          : 'As a guest, your entire state stays locally on this device (localStorage). Nothing is transmitted to any server.'}
                      </p>
                      <p>
                        <strong className="text-[#1C261F]">
                          {isDe ? 'Mit Konto (EU Frankfurt):' : isLv ? 'Ar kontu (ES Frankfurte):' : 'With Account (EU Frankfurt):'}
                        </strong>{' '}
                        {isDe
                          ? 'Bei Anmeldung mit Google oder E-Mail wird dein Stand auf einen Supabase-Server in der EU (Frankfurt) synchronisiert. Eigene API-Schlüssel werden vor dem Cloud-Sync entfernt und bleiben ausschließlich auf diesem Gerät.'
                          : isLv
                          ? 'Piesakoties ar Google vai e-pastu, stāvoklis tiek sinhronizēts ar Supabase serveri ES (Frankfurte). Personīgās API atslēgas tiek izfiltrētas pirms sinhronizācijas un paliek tikai šajā ierīcē.'
                          : 'When signed in with Google or email, your state syncs to a Supabase server in the EU (Frankfurt). Personal API keys are stripped before cloud sync and stay strictly on this device.'}
                      </p>
                      <p>
                        <strong className="text-[#1C261F]">
                          {isDe ? 'KI & Spracheingabe:' : isLv ? 'AI un balss ievade:' : 'AI & Voice Input:'}
                        </strong>{' '}
                        {isDe
                          ? 'Ohne API-Schlüssel bleiben Tagesimpulse komplett lokal auf diesem Gerät und Spracheingaben nutzen die Web Speech API des Browsers. Erst mit eigenem Schlüssel und deiner Einwilligung werden Eingaben an OpenRouter, OpenAI oder Groq (Whisper) gesendet.'
                          : isLv
                          ? 'Bez API atslēgas impulsi paliek lokāli šajā ierīcē un balss ievade izmanto pārlūka Web Speech API. Tikai ar savu atslēgu un piekrišanu dati tiek sūtīti uz OpenRouter, OpenAI vai Groq (Whisper).'
                          : 'Without an API key, daily impulses stay completely local on this device and voice input uses your browser’s Web Speech API. Only with your own key and consent are inputs sent to OpenRouter, OpenAI, or Groq (Whisper).'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-4 sm:px-6 pt-3 pb-[max(1.125rem,env(safe-area-inset-bottom))] sm:py-3.5 bg-white/98 backdrop-blur-xs border-t border-[#DDD6C8] flex items-center justify-between shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] z-20">
          {step === 6 ? (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-3 py-2 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>
                {isDe
                  ? '5 Prinzipien ansehen'
                  : isLv
                  ? 'Skatīt 5 principus'
                  : 'View 5 Principles'}
              </span>
            </button>
          ) : step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as Station)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.btnBack}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(6)}
              className="px-3 py-2 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#2E4736] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <span>{isDe ? 'Direkt zum Start →' : isLv ? 'Tieši uz sākumu →' : 'Jump to Start →'}</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            {step < 6 ? (
              <>
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(6)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-[#2E4736] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                  >
                    {isDe ? 'Zum Start' : isLv ? 'Uz sākumu' : 'To Start'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStep((s) => (s + 1) as Station)}
                  className="px-4 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  <span>{t.btnNext}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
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
    </RootedSheet>
  );
};
