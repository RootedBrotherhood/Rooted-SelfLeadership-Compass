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
} from 'lucide-react';
import { Language, AppMode, RootedState, SupabaseSettings } from '../types';
import {
  signUpWithEmail,
  signInWithEmail,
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
    { num: 1, name: isDe ? 'Wahrnehmen' : isLv ? 'Uztvert' : 'Notice' },
    { num: 2, name: isDe ? 'Spiegeln' : isLv ? 'Spoguļot' : 'Mirror' },
    { num: 3, name: isDe ? 'Ausrichten' : isLv ? 'Nolīdzināt' : 'Align' },
    { num: 4, name: isDe ? 'Handeln & Pausieren' : isLv ? 'Rīkoties & Pauzēt' : 'Act & Pause' },
    { num: 5, name: isDe ? 'Lernen' : isLv ? 'Mācīties' : 'Learn' },
    { num: 6, name: isDe ? 'Anpassen & Start' : isLv ? 'Pielāgot & Sākt' : 'Adjust & Start' },
  ];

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
      aria-label="Rooted Spiegel & Kompass Einführung"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#1C261F]/70 backdrop-blur-xs animate-in fade-in duration-200 pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))]"
    >
      <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-2xl sm:rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh]">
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
          {/* STATION 1: WAHRNEHMEN */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>Station 1 — Ankommen</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '1. Wahrnehmen: Was ist gerade da?'
                    : isLv
                    ? '1. Uztvert: Kas šobrīd ir klātesošs?'
                    : '1. Notice: What is present right now?'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed max-w-md mx-auto">
                  {isDe
                    ? 'Kein Leistungsdruck, kein Selbstoptimierungs-Wahn. Dein Körper, deine Energie und dein Fokus zählen – genau so, wie sie heute sind.'
                    : isLv
                    ? 'Bez spiediena un liekiem vērtējumiem. Tavs ķermenis, enerģija un fokuss – tieši tādi, kādi tie ir šodien.'
                    : 'No performance anxiety, no toxic hustle. Your body, your energy, and your presence – exactly as they are right now.'}
                </p>
              </div>

              {/* Sprachauswahl */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-stone-700">
                  {isDe ? 'Wähle deine Begleitsprache:' : 'Choose your language:'}
                </label>
                {[
                  {
                    code: 'de' as const,
                    name: 'Deutsch',
                    flag: '🇩🇪',
                    desc: 'Verwurzelte Klarheit, täglicher Fokus & Selbstführung',
                  },
                  {
                    code: 'en' as const,
                    name: 'English',
                    flag: '🇬🇧',
                    desc: 'Rooted clarity, daily focus & self-leadership',
                  },
                  {
                    code: 'lv' as const,
                    name: 'Latviešu',
                    flag: '🇱🇻',
                    desc: 'Sakņota skaidrība, ikdienas fokuss un pašvadība',
                  },
                ].map((lang) => {
                  const isSelected = selectedLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setSelectedLang(lang.code)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                          : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{lang.flag}</span>
                        <div>
                          <div className="text-xs font-bold text-[#1C261F]">{lang.name}</div>
                          <div className="text-[10px] text-stone-600">{lang.desc}</div>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                          isSelected
                            ? 'bg-[#2E4736] border-[#2E4736] text-white'
                            : 'border-stone-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Die drei Säulen von Rooted */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-left">
                <div className="p-2.5 rounded-xl bg-white border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                    <Flame className="w-3.5 h-3.5 text-[#8E644D]" />
                    <span>1. 10-Tage-Reset</span>
                  </div>
                  <p className="text-[10px] text-stone-600 leading-tight">
                    {isDe
                      ? 'Evergreen & im eigenen Tempo. Dein persönlicher Neustart ohne festes Datum.'
                      : 'Evergreen & self-paced. Your personal reset without a rigid group start.'}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                    <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>2. Compass-App</span>
                  </div>
                  <p className="text-[10px] text-stone-600 leading-tight">
                    {isDe
                      ? 'Täglicher Halt, Fokus, Gewohnheiten & schamfreie Reflexion – auch nach Tag 10.'
                      : 'Daily focus, grounding, habits & calm reflection – beyond Day 10.'}
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-[#DDD6C8] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#2E4736] font-bold text-xs">
                    <span>🛡️</span>
                    <span>3. Skool Community</span>
                  </div>
                  <p className="text-[10px] text-stone-600 leading-tight">
                    {isDe
                      ? 'Optionaler Ort für Videos & Austausch. Deine privaten App-Daten bleiben strikt privat.'
                      : 'Optional space for videos & community. App data stays strictly private.'}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 leading-relaxed text-center">
                {isDe
                  ? '„Es geht nicht darum, mehr Zeit in der App zu verbringen – sondern sich im echten Leben mit dem zu verbinden, was zählt.“'
                  : isLv
                  ? '„Mērķis nav pavadīt vairāk laika lietotnē, bet gan reālajā dzīvē saistīties ar to, kas patiešām svarīgs.“'
                  : '"The point is not to spend more time in the app – it is to remember what matters and act in real life."'}
              </div>
            </div>
          )}

          {/* STATION 2: SPIEGELN */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Station 2 — Ehrlichkeit ohne Urteil</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '2. Spiegeln: Muster erkennen ohne Bewertung'
                    : isLv
                    ? '2. Spoguļot: Atpazīt modeļus bez vērtējuma'
                    : '2. Mirror: Recognize patterns without judgment'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Der Spiegel zeigt nüchtern die Fakten: Was tue ich tatsächlich? Was lasse ich liegen? Wo verliere ich Energie?'
                    : isLv
                    ? 'Spogulis rāda faktus: Ko es patiesībā daru? Kas paliek malā? Kur zūd mana enerģija?'
                    : 'The mirror reflects pure facts: What am I actually doing? What gets postponed? Where does energy leak?'}
                </p>
              </div>

              {/* Transparenz-Box: Eigene Worte vs. KI / Keine Scham */}
              <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2E4736]">
                  <Info className="w-4 h-4 text-[#2E4736]" />
                  <span>
                    {isDe
                      ? 'Das Spiegel-Prinzip: Eigene Worte vs. Interpretation'
                      : 'The Mirror Principle: Your Words vs. Interpretation'}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-stone-700 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">Deine eigene Formulierung:</strong>{' '}
                      {isDe
                        ? 'Alles, was du einträgst, bleibt deine ungeschminkte Stimme. Keine App erfindet deine Werte oder Gefühle.'
                        : 'Everything you log remains your unfiltered voice. No app invents your values or feelings.'}
                    </p>
                  </div>

                  <div className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">Keine Fake-KI & Kein heimliches Profiling:</strong>{' '}
                      {isDe
                        ? 'Optionale KI-Hilfen (Whisper Diktat oder Coach) sind Werkzeuge auf Abruf – keine Diagnose, kein medizinisches oder therapeutisches Versprechen.'
                        : 'Optional AI tools (Whisper dictation or coach) are on-demand helpers – no diagnosis, no medical or therapeutic claims.'}
                    </p>
                  </div>

                  <div className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0" />
                    <p>
                      <strong className="text-[#1C261F]">Inaktivität ist kein Versagen:</strong>{' '}
                      {isDe
                        ? 'Wenn du Tage auslässt, ist das im System schlicht „unbekannt“. Keine roten Warnsignale, keine Schuldgefühle, keine gebrochenen Streak-Strafen.'
                        : 'Skipped days are simply logged as "unknown". No red failure alerts, no guilt, no broken streak shaming.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#EAF0EB]/80 border border-[#BFD4C3] rounded-2xl text-[11px] text-[#203626] leading-relaxed text-center">
                {isDe
                  ? 'Fakten statt Urteile schaffen Raum für echte Selbstverantwortung.'
                  : 'Clear facts without judgment create room for genuine self-responsibility.'}
              </div>
            </div>
          )}

          {/* STATION 3: AUSRICHTEN */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Station 3 — Der Kompass</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '3. Ausrichten: Was ist jetzt wesentlich?'
                    : isLv
                    ? '3. Nolīdzināt: Kas ir patiesi būtisks?'
                    : '3. Align: What is essential right now?'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Der Lebensbaum symbolisiert deine Selbstführung auf drei klaren Ebenen – ohne Scham und ohne Druck.'
                    : isLv
                    ? 'Dzīves koks simbolizē tavu pašvadību trīs skaidros līmeņos – bez kauna un bez spiediena.'
                    : 'The living tree symbolizes your self-leadership on three clear levels.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? '1. Wurzeln (State & Identität)' : '1. Roots (State & Identity)'}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed mt-0.5">
                      {isDe
                        ? 'Wer bin ich in meiner vollen Kraft? Deine Grundwerte und Anker, die dich halten, wenn das Leben stürmisch wird.'
                        : 'Who am I in my power? Your core values and anchors that ground you.'}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 shrink-0">
                    <Repeat className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? '2. Stamm (Rhythmus & Routinen)' : '2. Trunk (Rhythm & Routines)'}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed mt-0.5">
                      {isDe
                        ? 'Deine tägliche Stabilität: Morgen-Erdung, Körper, Geist und bewusste Übergänge.'
                        : 'Your daily foundation: morning grounding, body, mind, and calm focus.'}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-800 shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? '3. Krone (Vision & schöpferisches Wirken)' : '3. Crown (Vision & Creation)'}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed mt-0.5">
                      {isDe
                        ? 'Wohin wächst du? Buch, Brotherhood, schöpferischer Ausdruck und echte Zeit für dich selbst.'
                        : 'Where are you growing? Book, community, creative expression, and genuine self-care.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 text-center">
                {isDe
                  ? 'Der Baum wächst mit deiner Rückkehr, bricht aber nie ab. Du fängst nie bei Null an.'
                  : 'The tree grows with your return. You never have to restart from zero.'}
              </div>
            </div>
          )}

          {/* STATION 4: HANDELN & PAUSIEREN */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Target className="w-3.5 h-3.5" />
                  <span>Station 4 — Echte Umsetzung</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '4. Handeln & Pausieren: Ein machbarer Schritt'
                    : isLv
                    ? '4. Rīkoties & Pauzēt: Viens reāls solis'
                    : '4. Act & Pause: One manageable step'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Die vier echten Werkzeuge in Rooted – ausgelegt auf Entlastung statt Überforderung.'
                    : isLv
                    ? 'Četri reāli rīki Rooted lietotnē – paredzēti atvieglojumam, nevis pārslodzei.'
                    : 'The four real-world areas in Rooted – built for relief, not overwhelm.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <CalendarCheck className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Heute-Fokus' : 'Today Focus'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Ein einzelner machbarer Schritt für den Tag. Keine überladene 20-Punkte-Liste.'
                      : 'One single achievable step today. No overwhelmed 20-item checklist.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Shield className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Commitments & Mini-Version' : 'Commitments & Mini-Version'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Schwere Tage haben Schutz: Eine definierte Mini-Version (2 Min.) gilt als voller Erfolg.'
                      : 'Tough days are protected: defined mini-versions (2 min) count as 100% success.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Coffee className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Schuldlose Pause' : 'Guilt-Free Pause'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Bewusst pausieren ist eine reife Entscheidung, kein Scheitern.'
                      : 'Pausing consciously is an intentional choice, never a failure.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Heart className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Zeit für mich selbst' : 'Time for Myself'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Selbstfürsorge ist das Fundament, keine Belohnung nach Erschöpfung.'
                      : 'Self-care is your foundation, not an afterthought.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STATION 5: LERNEN */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Station 5 — Der Reflexions-Kreislauf</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '5. Lernen: Was darf morgen einfacher sein?'
                    : isLv
                    ? '5. Mācīties: Kam rīt jābūt vienkāršākam?'
                    : '5. Learn: What can be easier tomorrow?'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Jeder Abend schließt den Kreis in 90 Sekunden mit vier einfachen Impulsen:'
                    : isLv
                    ? 'Katrs vakars noslēdz ciklu 90 sekundēs ar četriem skaidriem jautājumiem:'
                    : 'Every evening closes the loop in 90 seconds with four calm prompts:'}
                </p>
              </div>

              {/* Loop Visual */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 text-center">
                  Der 6-Stationen-Kreislauf
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#2E4736] bg-[#FAF7F2] p-2.5 rounded-xl border border-[#DDD6C8]/60 overflow-x-auto">
                  <span>Wahrnehmen</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Spiegeln</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Ausrichten</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Handeln</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span>Lernen</span>
                  <span className="text-stone-400">&rarr;</span>
                  <span className="font-bold">Anpassen</span>
                </div>
              </div>

              {/* Die 3 Abend-Impulse */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2.5 text-xs">
                <div className="font-bold text-[#1C261F]">
                  {isDe ? 'Der Abend-Rückblick in der App:' : 'Evening Review Prompts:'}
                </div>
                <ul className="space-y-1.5 text-stone-700 text-[11px]">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    <span><strong>1. Was hat heute geholfen?</strong> (Ressourcen & Stützen)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    <span><strong>2. Was habe ich beobachtet?</strong> (Widerstände & Energie)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                    <span><strong>3. Was darf morgen einfacher sein?</strong> (Reibung abbauen)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-600" />
                    <span><strong>4. Impuls für morgen:</strong> 🌱 Beibehalten · 🔄 Ändern · ☕ Pausieren</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* STATION 6: ANPASSEN & START */}
          {step === 6 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Station 6 — Dein Start</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {isDe
                    ? '6. Anpassen: Dein sicherer Startpunkt'
                    : isLv
                    ? '6. Pielāgot: Tavs drošais sākuma punkts'
                    : '6. Adjust: Your safe starting ground'}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {isDe
                    ? 'Wähle deinen Modus und deine Speicherhoheit. Du kannst beides jederzeit in den Einstellungen ändern.'
                    : isLv
                    ? 'Izvēlies režīmu un datu krātuvi. To jebkurā brīdī var mainīt iestatījumos.'
                    : 'Choose your mode and data sovereignty. You can change both anytime in settings.'}
                </p>
              </div>

              {/* Optionaler erster Schritt */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-1.5">
                <label className="text-xs font-bold text-[#1C261F] block">
                  {isDe
                    ? 'Dein wichtigster Fokus-Schritt für heute (optional):'
                    : 'Your main focus step for today (optional):'}
                </label>
                <input
                  type="text"
                  value={todayFocusInput}
                  onChange={(e) => setTodayFocusInput(e.target.value)}
                  placeholder={
                    isDe
                      ? 'z.B. 1 Seite im Buch schreiben, 2 Min Video aufnehmen, Spaziergang...'
                      : 'e.g. Write 1 page, record 2 min video, take a walk...'
                  }
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              {/* Erfahrungspfad: Compass frei nutzen vs 10-Tage-Reset */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-stone-700">
                  {isDe ? 'Wähle deinen Erfahrungspfad:' : 'Choose your journey:'}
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
                          {isDe ? '10-Tage-Reset entdecken' : '10-Day Reset'}
                        </span>
                      </div>
                      {startResetTrack && <Check className="w-3.5 h-3.5 text-[#2E4736]" />}
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#8E644D] bg-amber-100 px-1.5 py-0.2 rounded inline-block mb-1">
                      {isDe ? 'Brotherhood' : 'Brotherhood'}
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      {isDe
                        ? '10 begleitete Tage: Abstinenz, Tagesimpuls, Brotherhood & Skool.'
                        : '10 guided days: abstinence, daily impulse, Brotherhood & Skool.'}
                    </p>
                  </button>
                </div>
              </div>

              {/* Modus-Auswahl */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-semibold text-stone-700">
                  {isDe ? 'Wähle deinen Einstiegsmodus:' : 'Choose your starting mode:'}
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
                      Empfohlen
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      Reiner Tages-Cockpit, Kernschritt und Abendreflexion.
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
                      Vollständig
                    </span>
                    <p className="text-[10px] text-stone-600 leading-tight">
                      Alle Tabs: Timeline, Vision Board, Ziele und Baum.
                    </p>
                  </button>
                </div>
              </div>

              {/* Speicherort: Cloud Account oder Gast */}
              <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1C261F]">
                    {isDe ? 'Speicherhoheit' : 'Data Storage'}
                  </span>
                  <span className="text-[10px] text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full font-medium">
                    {loggedInUser ? 'Cloud Sync aktiv' : '100% Lokal'}
                  </span>
                </div>

                {loggedInUser ? (
                  <p className="text-[11px] text-stone-600">
                    Angemeldet als <strong>{loggedInUser}</strong>. Deine Daten synchronisieren automatisch.
                  </p>
                ) : (
                  <details className="text-xs">
                    <summary className="text-[11px] text-[#2E4736] hover:underline cursor-pointer font-medium">
                      {isDe ? 'Optional: Mit Supabase Cloud-Account verknüpfen' : 'Optional: Connect with Supabase Cloud'}
                    </summary>
                    <form onSubmit={handleAuthSubmit} className="space-y-2 pt-2 mt-2 border-t border-stone-200">
                      {authError && (
                        <div className="p-2 bg-red-50 border border-red-200 text-red-800 rounded-xl text-[11px]">
                          {authError}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="E-Mail"
                          className="px-2.5 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs"
                        />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Passwort (min. 6)"
                          className="px-2.5 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('signup');
                          }}
                          className={`flex-1 py-1.5 text-xs font-medium rounded-xl border ${
                            authTab === 'signup' ? 'bg-[#2E4736] text-white' : 'bg-white text-stone-700'
                          }`}
                        >
                          Account erstellen
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('login');
                          }}
                          className={`flex-1 py-1.5 text-xs font-medium rounded-xl border ${
                            authTab === 'login' ? 'bg-[#2E4736] text-white' : 'bg-white text-stone-700'
                          }`}
                        >
                          Einloggen
                        </button>
                      </div>
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        {authLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Bestätigen</span>
                      </button>
                    </form>
                  </details>
                )}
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
