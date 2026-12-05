import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  User,
  RefreshCw,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { Language, RootedState, SupabaseSettings } from '../types';
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  downloadStateFromSupabase,
  requestPasswordReset,
} from '../utils/supabaseClient';
import { mapAuthError } from '../utils/authErrors';
import { getT } from '../utils/i18n';

export interface RootedAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  initialTab?: 'signup' | 'login';
  supabaseSettings?: SupabaseSettings;
  syncStatus?: 'idle' | 'syncing' | 'synced' | 'error';
  onSyncNow?: () => void;
  onSignOut?: () => void;
  onSuccess: (
    user: { email: string; id: string },
    downloadedState?: RootedState | null
  ) => void;
  onContinueAsGuest?: () => void;
}

export const RootedAuthModal: React.FC<RootedAuthModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  initialTab = 'signup',
  supabaseSettings,
  syncStatus = 'idle',
  onSyncNow,
  onSignOut,
  onSuccess,
  onContinueAsGuest,
}) => {
  const [tab, setTab] = useState<'signup' | 'login'>(initialTab);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [showPrivacyDetails, setShowPrivacyDetails] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncingNow, setSyncingNow] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [forgotMode, setForgotMode] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setForgotMode(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const isLoggedIn = Boolean(supabaseSettings?.userEmail) && !isSwitchingAccount;
  const currentUserEmail = supabaseSettings?.userEmail || '';
  const currentUserId = supabaseSettings?.userId || '';

  const t = {
    modalTitle: isDe ? 'Rooted Account' : isLv ? 'Rooted Konts' : 'Rooted Account',
    modalSub: isDe
      ? 'Ohne Anmeldung bleibt dein Stand auf diesem Gerät. Mit einem Konto wird er in der EU (Frankfurt) synchronisiert; optionale KI-/Sprachdienste (OpenRouter, OpenAI, Groq) werden nur mit eigenem API-Schlüssel und Einwilligung genutzt.'
      : isLv
      ? 'Bez pieteikšanās stāvoklis paliek šajā ierīcē. Ar kontu tas tiek sinhronizēts ES (Frankfurte); izvēles AI/balss pakalpojumi (OpenRouter, OpenAI, Groq) tiek izmantoti tikai ar savu API atslēgu un piekrišanu.'
      : 'Without an account, your state stays on this device. With an account, it syncs in the EU (Frankfurt); optional AI/voice services (OpenRouter, OpenAI, Groq) are only used with your own API key and consent.',
    tabSignup: isDe ? 'Account erstellen' : isLv ? 'Izveidot kontu' : 'Create Account',
    tabLogin: isDe ? 'Anmelden' : isLv ? 'Pieslēgties' : 'Log In',
    emailLabel: isDe ? 'E-Mail-Adresse' : isLv ? 'E-pasta adrese' : 'Email address',
    passLabel: isDe ? 'Passwort' : isLv ? 'Parole' : 'Password',
    passHint: isDe ? 'Mindestens 6 Zeichen' : isLv ? 'Vismaz 6 zīmes' : 'At least 6 characters',
    btnSignup: isDe ? 'Kostenlos registrieren' : isLv ? 'Izveidot bezmaksas kontu' : 'Create Free Account',
    btnLogin: isDe ? 'Bei Rooted anmelden' : isLv ? 'Pieslēgties Rooted' : 'Log In to Rooted',
    btnGoogle: isDe ? 'Mit Google fortfahren' : isLv ? 'Turpināt ar Google' : 'Continue with Google',
    googleRecommended: isDe ? '(Empfohlen)' : isLv ? '(Ieteikts)' : '(Recommended)',
    googleSub: isDe
      ? 'Sofortiger 1-Klick-Zugang – kein Passwort nötig'
      : isLv
      ? 'Tūlītēja 1 klikšķa piekļuve – parole nav vajadzīga'
      : 'Instant 1-click access – no password needed',
    orDivider: isDe ? 'oder mit E-Mail' : isLv ? 'vai ar e-pastu' : 'or with email',
    orGuest: isDe ? 'oder als Gast fortfahren' : isLv ? 'vai turpināt kā viesis' : 'or continue as guest',
    guestBtn: isDe
      ? 'Ohne Account fortfahren — dein Stand bleibt auf diesem Gerät'
      : isLv
      ? 'Turpināt bez konta — stāvoklis paliek šajā ierīcē'
      : 'Continue without an account — your state stays on this device',
    alreadyHaveAccount: isDe ? 'Bereits registriert? Hier anmelden' : isLv ? 'Jau ir konts? Pieslēgties' : 'Already have an account? Log in',
    dontHaveAccount: isDe ? 'Noch kein Account? Jetzt erstellen' : isLv ? 'Vēl nav konta? Reģistrēties' : "Don't have an account? Sign up",
    signupSuccess: isDe
      ? 'Account erfolgreich erstellt! Willkommen bei Rooted.'
      : isLv
      ? 'Konts veiksmīgi izveidots! Laipni lūdzam Rooted.'
      : 'Account created successfully! Welcome to Rooted.',
    loginSuccess: isDe ? 'Erfolgreich angemeldet!' : isLv ? 'Veiksmīgi pieslēdzies!' : 'Logged in successfully!',
    // Logged in view translations
    accountOverview: isDe ? 'Dein Profil & Sync' : isLv ? 'Tavs profils & sinhronizācija' : 'Profile & Cloud Sync',
    signedInAs: isDe ? 'Angemeldet als' : isLv ? 'Pieteicies kā' : 'Signed in as',
    syncActive: isDe ? 'Cloud-Sync aktiv' : isLv ? 'Mākoņa sinhronizācija aktīva' : 'Cloud Sync Active',
    syncDesc: isDe
      ? 'Dein Stand wird auf den Supabase-Server in der EU (Frankfurt) übertragen (API-Schlüssel bleiben lokal auf diesem Gerät). Optionale KI-Impulse/Coach (OpenRouter, OpenAI) und Whisper-Diktat (Groq, OpenAI) senden Daten nur mit eigenem Schlüssel und Einwilligung; ohne Schlüssel bleiben Impulse lokal und Spracheingaben nutzen die Web Speech API.'
      : isLv
      ? 'Tavs stāvoklis tiek sūtīts uz Supabase serveri ES (Frankfurte) (API atslēgas paliek lokāli šajā ierīcē). Izvēles AI impulsi/koučs (OpenRouter, OpenAI) un Whisper diktāts (Groq, OpenAI) datus sūta tikai ar savu atslēgu un piekrišanu; bez atslēgas impulsi paliek lokāli un balss ievade izmanto Web Speech API.'
      : 'Your state is synced to the Supabase server in the EU (Frankfurt) (personal API keys stay local on this device). Optional AI impulses/coach (OpenRouter, OpenAI) and Whisper dictation (Groq, OpenAI) only send data with your own key and consent; without a key, impulses stay local and voice input uses the Web Speech API.',
    btnSyncNow: isDe ? 'Jetzt synchronisieren' : isLv ? 'Sinhronizēt tagad' : 'Sync Now',
    btnSwitchAccount: isDe ? 'Anderes Konto' : isLv ? 'Pārslēgt kontu' : 'Switch Account',
    btnSignOut: isDe ? 'Abmelden' : isLv ? 'Izrakstīties' : 'Log Out',
    lastSync: isDe ? 'Zuletzt synchronisiert' : isLv ? 'Pēdējā sinhronizācija' : 'Last synchronized',
    privacyToggleLabel: isDe
      ? 'Datenschutz & KI-Hinweise'
      : isLv
      ? 'Privātuma un AI norādes'
      : 'Privacy & AI Notice',
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await signInWithGoogle(supabaseSettings);
      if (!res.success) {
        setErrorMsg(res.message || (isDe ? 'Google Login konnte nicht gestartet werden.' : 'Google Login could not be started.'));
        setLoading(false);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || (isDe ? 'Fehler beim Google-Login.' : 'Error during Google sign-in.'));
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    if (onSyncNow) {
      setSyncingNow(true);
      try {
        await onSyncNow();
        setSuccessMsg(isDe ? 'Erfolgreich synchronisiert!' : 'Successfully synchronized!');
        setTimeout(() => setSuccessMsg(null), 2500);
      } finally {
        setSyncingNow(false);
      }
    }
  };

  const handleSignOutClick = () => {
    if (onSignOut) {
      onSignOut();
      setIsSwitchingAccount(false);
      onClose();
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(
        isDe
          ? 'Bitte gib eine gültige E-Mail-Adresse ein.'
          : isLv
          ? 'Lūdzu, ievadiet derīgu e-pasta adresi.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    setLoading(true);
    const res = await requestPasswordReset(cleanEmail, supabaseSettings);
    setLoading(false);
    // Nur Rate-Limit-Fehler melden, damit nicht sichtbar wird, ob die Adresse existiert
    const code = (res.error as { code?: string } | undefined)?.code;
    if (!res.success && code && /rate_limit/.test(code)) {
      setErrorMsg(mapAuthError(res.error, language));
      return;
    }
    setInfoMsg(getT(language).authForgotSent);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(
        isDe
          ? 'Bitte gib eine gültige E-Mail-Adresse ein.'
          : isLv
          ? 'Lūdzu, ievadiet derīgu e-pasta adresi.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg(
        isDe
          ? 'Das Passwort muss mindestens 6 Zeichen lang sein.'
          : isLv
          ? 'Parolei jābūt vismaz 6 zīmēm.'
          : 'Password must have at least 6 characters.'
      );
      return;
    }

    setLoading(true);

    try {
      if (tab === 'signup') {
        const res = await signUpWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setErrorMsg(mapAuthError(res.error, language));
          setLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

        // Wenn Supabase Email-Bestätigung verlangt, ist session null
        if (!res.session) {
          setInfoMsg(
            isDe
              ? 'Account erstellt! Bitte bestätige die E-Mail in deinem Posteingang (oder nutze Google SSO für direkten Sofort-Zugang).'
              : isLv
              ? 'Konts izveidots! Lūdzu, apstipriniet saiti savā e-pastā (vai izmantojiet Google SSO tūlītējai piekļuvei).'
              : 'Account created! Please check your email to confirm your account (or use Google SSO for instant access).'
          );
          setLoading(false);
          return;
        }

        setSuccessMsg(t.signupSuccess);
        setTimeout(() => {
          onSuccess({ email: cleanEmail, id: userId }, null);
          onClose();
        }, 600);
      } else {
        const res = await signInWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setErrorMsg(mapAuthError(res.error, language));
          setLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        setSuccessMsg(t.loginSuccess);

        // Versuche vorhandene Cloud-Daten dieses Nutzers zu laden
        const syncKey = `user_${userId}`;
        let downloadedState: RootedState | null = null;
        try {
          const dlRes = await downloadStateFromSupabase(syncKey, supabaseSettings);
          if (dlRes.success && dlRes.state) {
            downloadedState = dlRes.state;
          }
        } catch {
          // Keine vorhandenen Daten ist okay
        }

        setTimeout(() => {
          onSuccess({ email: cleanEmail, id: userId }, downloadedState);
          onClose();
        }, 600);
      }
    } catch (err: any) {
      setErrorMsg(err.message || (isDe ? 'Ein unerwarteter Fehler ist aufgetreten.' : 'An unexpected error occurred.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-[#1C261F]/65 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] border-t sm:border border-[#DDD6C8] rounded-t-3xl sm:rounded-3xl max-w-md w-full shadow-2xl overflow-y-auto max-h-[92dvh] sm:max-h-[90vh] flex flex-col pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#DDD6C8]/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#2E4736] text-white">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold font-serif text-[#1C261F]">
                {isLoggedIn ? t.accountOverview : t.modalTitle}
              </h3>
              <p className="text-[11px] text-stone-500">
                {isLoggedIn ? t.syncDesc : t.modalSub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#EDE8DE] text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* LOGGED IN VIEW: PROFILE & SYNC DASHBOARD */}
        {isLoggedIn ? (
          <div className="p-6 space-y-4">
            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* User Account Card */}
            <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#EAF0EB] border border-[#BFD4C3] flex items-center justify-center text-[#2E4736] font-bold text-sm">
                    {currentUserEmail ? currentUserEmail.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-medium block">
                      {t.signedInAs}
                    </span>
                    <span className="text-sm font-bold text-[#1C261F] break-all">
                      {currentUserEmail}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF0EB] text-[#2E4736] text-[10px] font-semibold border border-[#BFD4C3]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{t.syncActive}</span>
                </div>
              </div>

              {currentUserId && (
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500">
                  <span>ID: <code className="font-mono text-stone-700">{currentUserId.slice(0, 12)}...</code></span>
                  {supabaseSettings?.lastSyncedAt && (
                    <span>
                      {t.lastSync}: {new Date(supabaseSettings.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Sync Now Action */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncingNow || syncStatus === 'syncing'}
                className="flex-1 py-2.5 px-4 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-2xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingNow || syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span>{syncingNow || syncStatus === 'syncing' ? (isDe ? 'Synchronisiere...' : 'Syncing...') : t.btnSyncNow}</span>
              </button>
            </div>

            {/* Account Switch & Logout */}
            <div className="pt-3 border-t border-[#DDD6C8]/60 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsSwitchingAccount(true);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-xs text-[#2E4736] hover:underline font-semibold cursor-pointer inline-flex items-center gap-1 py-1"
              >
                <span>{t.btnSwitchAccount}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {onSignOut && (
                <button
                  type="button"
                  onClick={handleSignOutClick}
                  className="px-3 py-1.5 text-xs text-stone-600 hover:text-red-700 hover:bg-red-50 rounded-xl border border-stone-200 transition-colors cursor-pointer inline-flex items-center gap-1.5 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.btnSignOut}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* AUTH / LOGIN FORM */
          <>
            {isSwitchingAccount && (
              <div className="px-6 pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsSwitchingAccount(false)}
                  className="text-xs text-stone-600 hover:text-[#2E4736] font-medium cursor-pointer"
                >
                  {isDe ? '← Zurück zum Profil' : '← Back to Profile'}
                </button>
              </div>
            )}

            {/* Tab Selector */}
            <div className="px-6 pt-3">
              <div className="p-1 bg-[#EDE8DE] rounded-2xl flex">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    tab === 'signup'
                      ? 'bg-white text-[#1C261F] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {t.tabSignup}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    tab === 'login'
                      ? 'bg-white text-[#1C261F] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {t.tabLogin}
                </button>
              </div>
            </div>

            {/* Form Body */}
            {forgotMode && tab === 'login' ? (
              <form onSubmit={handleForgotSubmit} className="p-6 space-y-4">
                <p className="text-xs text-stone-600">{getT(language).authForgotPrompt}</p>
                {errorMsg && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs">
                    {errorMsg}
                  </div>
                )}
                {infoMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs">
                    {infoMsg}
                  </div>
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  aria-label={t.emailLabel}
                  className="w-full px-3 py-2.5 bg-white border border-[#DDD6C8] rounded-2xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] transition-colors"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-2xl shadow-md flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : getT(language).authForgotSend}
                </button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="text-xs text-[#2E4736] hover:underline font-semibold cursor-pointer"
                  >
                    {getT(language).authForgotBack}
                  </button>
                </div>
              </form>
            ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Google SSO Button */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 border border-[#DDD6C8] text-[#1C261F] text-xs font-bold rounded-2xl shadow-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 active:scale-[0.99]"
                >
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
                  <span>{t.btnGoogle} {t.googleRecommended}</span>
                </button>
                <div className="text-[10px] text-stone-500 text-center font-medium">
                  {t.googleSub}
                </div>
              </div>

              <div className="relative flex items-center justify-center py-1">
                <div className="border-t border-[#DDD6C8]/80 w-full" />
                <span className="bg-[#FAF7F2] px-3 text-[10px] uppercase tracking-wider font-semibold text-stone-500 absolute">
                  {t.orDivider}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 block">
                  {t.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-[#DDD6C8] rounded-2xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 block">
                  {t.passLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-[#DDD6C8] rounded-2xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] transition-colors"
                  />
                </div>
                <span className="text-[10px] text-stone-500 block">
                  {t.passHint}
                </span>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setErrorMsg(null);
                      setInfoMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-[11px] text-[#2E4736] hover:underline font-semibold cursor-pointer"
                  >
                    {getT(language).authForgotLink}
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 active:scale-[0.99]"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                    <span>{tab === 'signup' ? t.btnSignup : t.btnLogin}</span>
                  </>
                )}
              </button>

              {/* Toggle between Login and Signup */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab(tab === 'signup' ? 'login' : 'signup');
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-xs text-[#2E4736] hover:underline font-semibold cursor-pointer"
                >
                  {tab === 'signup' ? t.alreadyHaveAccount : t.dontHaveAccount}
                </button>
              </div>

              {/* Guest Option */}
              {onContinueAsGuest && (
                <div className="pt-3 border-t border-[#DDD6C8]/60 text-center">
                  <button
                    type="button"
                    onClick={onContinueAsGuest}
                    className="text-xs text-stone-600 hover:text-stone-900 underline font-medium cursor-pointer"
                  >
                    {t.guestBtn}
                  </button>
                </div>
              )}

              {/* Clickable Datenschutz & KI-Hinweise Toggle Box (#34 & #52) */}
              <div className="pt-2 border-t border-[#DDD6C8]/50">
                <button
                  type="button"
                  onClick={() => setShowPrivacyDetails((prev) => !prev)}
                  aria-expanded={showPrivacyDetails}
                  className="w-full flex items-center justify-between text-[11px] font-semibold text-[#2E4736] hover:underline py-1 cursor-pointer"
                >
                  <span>{t.privacyToggleLabel}</span>
                  <span>{showPrivacyDetails ? '−' : '+'}</span>
                </button>
                {showPrivacyDetails && (
                  <div className="mt-2 p-3 rounded-xl bg-white border border-[#DDD6C8] text-[11px] text-stone-600 space-y-1.5 leading-relaxed">
                    <p>
                      <strong className="text-[#1C261F]">
                        {isDe ? 'Lokal vs. EU-Cloud:' : isLv ? 'Lokāli vai ES mākonis:' : 'Local vs. EU Cloud:'}
                      </strong>{' '}
                      {isDe
                        ? 'Als Gast bleibt dein gesamter Stand lokal auf diesem Gerät (localStorage). Mit Konto (Google/E-Mail) wird er auf einen Supabase-Server in der EU (Frankfurt) synchronisiert.'
                        : isLv
                        ? 'Kā viesim viss stāvoklis paliek lokāli šajā ierīcē (localStorage). Ar kontu tas tiek sinhronizēts ar Supabase serveri ES (Frankfurte).'
                        : 'As a guest, your entire state stays locally on this device (localStorage). With an account (Google/email), it syncs to a Supabase server in the EU (Frankfurt).'}
                    </p>
                    <p>
                      <strong className="text-[#1C261F]">
                        {isDe ? 'KI & Spracheingabe:' : isLv ? 'AI un balss ievade:' : 'AI & Voice Input:'}
                      </strong>{' '}
                      {isDe
                        ? 'Eigene API-Schlüssel bleiben ausschließlich auf diesem Gerät (werden vor dem Cloud-Sync entfernt). Optionale KI-Impulse/Coach (OpenRouter, OpenAI) und Whisper-Diktat (Groq, OpenAI) senden Daten nur bei hinterlegtem Schlüssel und Einwilligung; ohne Schlüssel bleiben Impulse lokal und Spracheingaben nutzen die Web Speech API deines Browsers.'
                        : isLv
                        ? 'Personīgās API atslēgas paliek tikai šajā ierīcē (pirms mākoņa sinhronizācijas tiek izfiltrētas). Izvēles AI impulsi/koučs (OpenRouter, OpenAI) un Whisper diktāts (Groq, OpenAI) sūta datus tikai ar atslēgu un piekrišanu; bez atslēgas impulsi paliek lokāli un balss ievade izmanto pārlūka Web Speech API.'
                        : 'Personal API keys stay strictly on this device (stripped before cloud sync). Optional AI impulses/coach (OpenRouter, OpenAI) and Whisper dictation (Groq, OpenAI) only send data when a key is configured and consented to; without a key, impulses stay local and voice input uses your browser’s Web Speech API.'}
                    </p>
                  </div>
                )}
              </div>
            </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};
