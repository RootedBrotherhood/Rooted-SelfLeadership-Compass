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
  initialLanguage = 'de',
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
        setAuthError(res.message || (isDe ? 'Google Login fehlgeschlagen.' : 'Google Login failed.'));
        setGoogleLoading(false);
      }
      // Bei Erfolg leitet Supabase den Browser automatisch zu Google weiter
    } catch (err: any) {
      setAuthError(err.message || 'Google Login Fehler.');
      setGoogleLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError(isDe ? 'Bitte gib eine gültige E-Mail-Adresse ein.' : 'Please enter a valid email.');
      return;
    }
    if (!password || password.length < 6) {
      setAuthError(
        isDe
          ? 'Das Passwort muss mindestens 6 Zeichen lang sein.'
          : 'Password must be at least 6 characters.'
      );
      return;
    }

    setAuthLoading(true);

    try {
      if (authTab === 'signup') {
        const res = await signUpWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setAuthError(res.message || 'Registrierung fehlgeschlagen.');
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
          setAuthError(res.message || 'Anmeldung fehlgeschlagen.');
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
      setAuthError(err.message || 'Ein unerwarteter Fehler ist aufgetreten.');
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
      aria-label="Rooted Onboarding & Einführung"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#1C261F]/70 backdrop-blur-xs animate-in fade-in duration-200 pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))]"
    >
      <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-2xl sm:rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[88vh]">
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
                  Spiegel & Kompass
                </span>
              </div>
              <span className="text-[10px] text-stone-500 block">
                Station {step} von 6: {stationsMeta[step - 1].name}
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
                  <span>Station 1 — Willkommen im Sanctuary</span>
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
                  {isDe ? 'Die 3 Säulen von Rooted' : 'The 3 Pillars of Rooted'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left">
                  <div className="p-3 rounded-2xl bg-white border border-[#DDD6C8] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                      <Flame className="w-3.5 h-3.5 text-[#8E644D]" />
                      <span>1. 10-Tage-Reset</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {isDe
                        ? 'Evergreen & im eigenen Tempo. Dein persönlicher Neustart ohne festes Gruppen-Datum.'
                        : 'Evergreen & self-paced. Your personal reset without a rigid group start.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-[#DDD6C8] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                      <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                      <span>2. Compass-App</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {isDe
                        ? 'Täglicher Halt, Fokus, Gewohnheiten & schamfreie Reflexion – auch nach Tag 10.'
                        : 'Daily grounding, habits & calm reflection – far beyond Day 10.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-[#DDD6C8] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
                      <span>3. Skool Community</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-snug">
                      {isDe
                        ? 'Optionaler Ort für Videos & Austausch. Deine persönlichen App-Daten bleiben strikt privat.'
                        : 'Optional space for videos & community. App data stays strictly private.'}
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
                  <span>Station 2 — Das Spiegel-Prinzip</span>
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
                      : 'The 3 Tenets of Grounded Honesty'}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs text-stone-700 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">Deine ungeschminkte Stimme:</strong>{' '}
                      {isDe
                        ? 'Alles, was du festhältst, gehört dir. Keine vorgefertigten Phrasen, keine Manipulation deiner Gefühle.'
                        : 'Everything you record is yours. No canned phrases, no emotional manipulation.'}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">Keine Streak-Schuld & Kein Scheitern:</strong>{' '}
                      {isDe
                        ? 'Wenn du Tage auslässt, ist das schlicht „unbekannt“. Keine roten Fehlerbalken, kein Schuldgefühl. Du musst nie von vorne anfangen – du setzt einfach fort.'
                        : 'Skipped days are simply logged as "unknown". No failure bars, no broken streak shame. You never restart from scratch – you just continue.'}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">Fakten schaffen Freiheit:</strong>{' '}
                      {isDe
                        ? 'Wenn du siehst, was wirklich ist, brauchst du keine Willenskraft-Kämpfe mehr. Echte Selbstführung entsteht aus ruhiger Klarheit.'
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

          {/* STATION 3: DER LEBENSBAUM */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>Station 3 — Der Lebensbaum</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '3. Die drei Ebenen deiner Selbstführung'
                    : isLv
                    ? '3. Pašvadības trīs līmeņi'
                    : '3. Three Levels of Self-Leadership'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Wie ein alter Baum wächst deine Stärke von unten nach oben – sturmfest in den Wurzeln, beständig im Stamm, lebendig in der Krone.'
                    : isLv
                    ? 'Kā koks tava stabilitāte aug no apakšas uz augšu – saknes, stumbrs un vainags.'
                    : 'Like an ancient tree, your strength rises from roots to crown.'}
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Wurzeln */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0 mt-0.5">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? '1. Wurzeln (State & Identität)' : '1. Roots (State & Identity)'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                        Reset-Basis
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Wer bin ich in meiner Kraft? Deine Werte, dein innerer Halt und der Mut zur schamfreien Rückkehr, wenn du den Faden verloren hast.'
                        : 'Who am I in my power? Core values, inner grounding, and the courage to return without shame.'}
                    </p>
                  </div>
                </div>

                {/* Stamm */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 shrink-0 mt-0.5">
                    <Repeat className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? '2. Stamm (Rhythmus & Gewohnheiten)' : '2. Trunk (Rhythms & Habits)'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                        Reset-Basis
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Was tue ich täglich? Morgen-Erdung, körperliche Vitalität, bewusste Abstinenz und der 90-Sekunden Abend-Abschluss.'
                        : 'What do I practice daily? Morning grounding, physical energy, clean rhythms, and evening closure.'}
                    </p>
                  </div>
                </div>

                {/* Krone */}
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-800 shrink-0 mt-0.5">
                    <Target className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#1C261F]">
                        {isDe ? '3. Krone (Handlung, Vision & Schöpferkraft)' : '3. Crown (Action & Vision)'}
                      </h4>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800">
                        Erweiterbar
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Wohin wirke ich? Klare Grenzen & Fokus-Schritte für jeden Mann – plus optionale Meisterschafts-Zweige (wie Buch, Brotherhood oder eigene Visionen).'
                        : 'Where do I act? Clear focus & boundaries – plus optional mastery branches (book, brotherhood, or custom goals).'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 text-center">
                {isDe
                  ? 'Der Baum wächst mit deiner Rückkehr, bricht aber nie ab. Du fängst nie bei Null an.'
                  : 'The tree grows with your return. You never restart from zero.'}
              </div>
            </div>
          )}

          {/* STATION 4: HANDELN & PAUSIEREN */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Target className="w-3.5 h-3.5" />
                  <span>Station 4 — Reale Umsetzung</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '4. Handeln & Pausieren: Reale Schritte'
                    : isLv
                    ? '4. Rīkoties & Pauzēt: Reāli soļi'
                    : '4. Act & Pause: Manageable Steps'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Rooted entlastet dein Nervensystem: Weniger Punkte, dafür echte Wirksamkeit.'
                    : 'Rooted relaxes your nervous system: fewer items, genuine depth.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <CalendarCheck className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Ein Kernschritt heute' : 'One Key Step'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Keine überladene 20-Punkte-Liste. Ein einzelner machbarer Schritt schafft echtes Momentum.'
                      : 'No overwhelmed 20-item checklist. One manageable step creates genuine momentum.'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Shield className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Die 2-Minuten-Version' : 'The 2-Minute Version'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'An schweren Tagen gilt die Mini-Version als 100% voller Erfolg. Stetigkeit schlägt Perfektion.'
                      : 'On hard days, the mini-version counts as 100% success. Consistency beats perfection.'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Coffee className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Die schuldlose Pause' : 'Guilt-Free Pause'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Bewusst zu pausieren ist eine souveräne Führungsentscheidung, kein Scheitern.'
                      : 'Pausing consciously is sovereign self-leadership, never failure.'}
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Heart className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Selbstfürsorge als Basis' : 'Self-Care First'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Aus einem leeren Gefäß kannst du nichts geben. Deine Stabilität ist das Fundament.'
                      : 'You cannot pour from an empty cup. Grounded presence is your foundation.'}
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
                  <span>Station 5 — Der Reflexions-Kreislauf</span>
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
                    : 'Every day closes in 90 seconds – peaceful, guilt-free, and clear.'}
                </p>
              </div>

              {/* Loop Visual */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 text-center">
                  {isDe ? 'Der natürliche Kreislauf' : 'The Natural Loop'}
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#2E4736] bg-[#FAF7F2] p-2.5 rounded-xl border border-[#DDD6C8]/60 overflow-x-auto gap-1">
                  <span>Wahrnehmen</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Spiegeln</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Ausrichten</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Handeln</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span className="font-bold">Lernen</span>
                </div>
              </div>

              {/* Die 4 Abend-Impulse */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2.5 text-xs">
                <div className="font-bold text-[#1C261F]">
                  {isDe ? 'Die 4 Impulse im Abend-Rückblick:' : 'The 4 Evening Review Prompts:'}
                </div>
                <ul className="space-y-2 text-stone-700 text-[11px]">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1 shrink-0" />
                    <span><strong>1. Was hat heute geholfen?</strong> Deine Stützen, Ressourcen und guten Momente.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 shrink-0" />
                    <span><strong>2. Was habe ich beobachtet?</strong> Widerstände, Energieräuber und Ablenkungen ohne Urteil.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                    <span><strong>3. Was darf morgen einfacher sein?</strong> Reibung verringern, Erwartungen klären.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736] mt-1 shrink-0" />
                    <span><strong>4. Impuls für morgen:</strong> 🌱 Beibehalten · 🔄 Anpassen · ☕ Bewusst pausieren</span>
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
                  <span>Station 6 — Dein Start</span>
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
                    : 'Choose your journey and how you want to keep your data.'}
                </p>
              </div>

              {/* 1. Erfahrungspfad: Compass frei nutzen vs 10-Tage-Reset */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-700">
                  {isDe ? '1. Wähle deinen Erfahrungspfad:' : '1. Choose your journey:'}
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
                          {isDe ? 'Compass frei nutzen' : 'Free Compass'}
                        </span>
                      </div>
                      {!startResetTrack && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Standard' : 'Default'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Freie Alltags-Selbstführung, Fokus & Reflexion in deinem Tempo.'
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
                          {isDe ? '10-Tage-Reset starten' : '10-Day Reset'}
                        </span>
                      </div>
                      {startResetTrack && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#8E644D] bg-amber-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Evergreen Begleiter' : 'Evergreen'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? '10 begleitete Tage: Abstinenz, Tagesimpuls, Brotherhood & Skool.'
                        : '10 guided days: abstinence, daily impulse, Brotherhood & Skool.'}
                    </p>
                  </button>
                </div>
              </div>

              {/* 2. Modus-Auswahl */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-stone-700">
                  {isDe ? '2. Wähle deinen Ansichtsmodus:' : '2. Choose your view mode:'}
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
                        <span className="text-xs font-bold text-[#1C261F]">Minimal-Fokus</span>
                      </div>
                      {selectedMode === 'minimal' && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Empfohlen' : 'Recommended'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Reines Tages-Cockpit, Kernschritt und Abendreflexion.'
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
                        <span className="text-xs font-bold text-[#1C261F]">Dashboard</span>
                      </div>
                      {selectedMode === 'dashboard' && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-stone-500 bg-stone-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Vollständig' : 'Complete'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? 'Alle Bereiche: Timeline, Vision Board, Ziele und Baum.'
                        : 'All sections: timeline, vision board, goals, and tree.'}
                    </p>
                  </button>
                </div>
              </div>

              {/* 3. Account & Datenspeicherung mit prominentem Google SSO */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C261F]">
                    {isDe ? '3. Account & Datenspeicherung' : '3. Account & Data Storage'}
                  </span>
                  <span className="text-[10px] text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full font-medium">
                    {loggedInUser ? 'Sync Aktiv' : 'Lokal / Cloud'}
                  </span>
                </div>

                {loggedInUser ? (
                  <div className="p-2.5 bg-[#EAF0EB] rounded-xl border border-[#BFD4C3] flex items-center justify-between text-xs text-[#203626]">
                    <div>
                      <span>Angemeldet als <strong>{loggedInUser}</strong></span>
                      <div className="text-[10px] text-stone-600 mt-0.5">
                        Deine Daten werden automatisch sicher synchronisiert.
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
                          ? (isDe ? 'Verbinde mit Google...' : 'Connecting to Google...')
                          : (isDe ? 'Mit Google fortfahren (Empfohlen)' : 'Continue with Google')}
                      </span>
                    </button>

                    {/* Collapsible für E-Mail / Passwort */}
                    <details className="text-xs group">
                      <summary className="text-[11px] text-stone-600 hover:text-[#2E4736] cursor-pointer font-medium py-1">
                        {isDe ? 'Oder mit E-Mail & Passwort anmelden' : 'Or sign in with Email & Password'}
                      </summary>
                      <form onSubmit={handleAuthSubmit} className="space-y-2 pt-2 border-t border-stone-200 mt-1">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="E-Mail"
                            className="px-2.5 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                          />
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Passwort (min. 6)"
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
                            {isDe ? 'Account erstellen' : 'Sign Up'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthTab('login')}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                              authTab === 'login' ? 'bg-[#2E4736] text-white' : 'bg-white text-stone-700'
                            }`}
                          >
                            {isDe ? 'Einloggen' : 'Log In'}
                          </button>
                        </div>
                        <button
                          type="submit"
                          disabled={authLoading}
                          className="w-full py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>{authTab === 'signup' ? 'Registrieren' : 'Anmelden'}</span>
                        </button>
                      </form>
                    </details>

                    <div className="text-[10px] text-stone-500 text-center pt-0.5">
                      {isDe
                        ? '🛡️ Ohne Account bleiben alle Daten zu 100% lokal auf deinem Gerät.'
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
                    : 'Your focus step for today (optional):'}
                </label>
                <input
                  type="text"
                  value={todayFocusInput}
                  onChange={(e) => setTodayFocusInput(e.target.value)}
                  placeholder={
                    isDe
                      ? 'z.B. 1 Seite schreiben, 2 Min Spaziergang, Fokus-Block...'
                      : 'e.g. Write 1 page, 2 min walk, focus block...'
                  }
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5 bg-white/95 backdrop-blur-xs border-t border-[#DDD6C8] flex items-center justify-between shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] z-10">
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
