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
} from 'lucide-react';
import { Language, RootedState, SupabaseSettings } from '../types';
import {
  signUpWithEmail,
  signInWithEmail,
  downloadStateFromSupabase,
} from '../utils/supabaseClient';

interface RootedAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  supabaseSettings?: SupabaseSettings;
  onSuccess: (
    user: { email: string; id: string },
    downloadedState?: RootedState | null
  ) => void;
  onContinueAsGuest?: () => void;
}

export const RootedAuthModal: React.FC<RootedAuthModalProps> = ({
  isOpen,
  onClose,
  language = 'de',
  supabaseSettings,
  onSuccess,
  onContinueAsGuest,
}) => {
  const [tab, setTab] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isEn = language === 'en';
  const isLv = language === 'lv';

  const t = {
    modalTitle: isEn ? 'Rooted Account' : isLv ? 'Rooted Konts' : 'Rooted Account',
    modalSub: isEn
      ? 'Sync your progress seamlessly across your devices'
      : isLv
      ? 'Sinhronizē savu progresu starp visām ierīcēm'
      : 'Synchronisiere deinen Fortschritt nahtlos zwischen allen deinen Geräten',
    tabSignup: isEn ? 'Create Account' : isLv ? 'Izveidot kontu' : 'Account erstellen',
    tabLogin: isEn ? 'Log In' : isLv ? 'Pieslēgties' : 'Anmelden',
    emailLabel: isEn ? 'Email address' : isLv ? 'E-pasta adrese' : 'E-Mail-Adresse',
    passLabel: isEn ? 'Password' : isLv ? 'Parole' : 'Passwort',
    passHint: isEn ? 'At least 6 characters' : isLv ? 'Vismaz 6 zīmes' : 'Mindestens 6 Zeichen',
    btnSignup: isEn ? 'Create Free Account' : isLv ? 'Izveidot kontu' : 'Kostenlos registrieren',
    btnLogin: isEn ? 'Log In to Rooted' : isLv ? 'Ieiet sistēmā' : 'Bei Rooted anmelden',
    orGuest: isEn ? 'or continue as guest' : isLv ? 'vai turpināt kā viesis' : 'oder als Gast fortfahren',
    guestBtn: isEn ? 'Continue without account' : isLv ? 'Turpināt bez konta' : 'Ohne Account fortfahren (Lokal)',
    alreadyHaveAccount: isEn ? 'Already have an account? Log in' : isLv ? 'Jau ir konts? Pieslēgties' : 'Bereits registriert? Hier anmelden',
    dontHaveAccount: isEn ? "Don't have an account? Sign up" : isLv ? 'Vēl nav konta? Reģistrēties' : 'Noch kein Account? Jetzt erstellen',
    signupSuccess: isEn
      ? 'Account created! Welcome to Rooted.'
      : isLv
      ? 'Konts izveidots! Laipni lūdzam Rooted.'
      : 'Account erfolgreich erstellt! Willkommen bei Rooted.',
    loginSuccess: isEn ? 'Logged in successfully!' : isLv ? 'Veiksmīgi pieslēdzies!' : 'Erfolgreich angemeldet!',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(
        isEn
          ? 'Please enter a valid email address.'
          : isLv
          ? 'Lūdzu, ievadiet derīgu e-pasta adresi.'
          : 'Bitte gib eine gültige E-Mail-Adresse ein.'
      );
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg(
        isEn
          ? 'Password must have at least 6 characters.'
          : isLv
          ? 'Parolei jābūt vismaz 6 zīmēm.'
          : 'Das Passwort muss mindestens 6 Zeichen lang sein.'
      );
      return;
    }

    setLoading(true);

    try {
      if (tab === 'signup') {
        const res = await signUpWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setErrorMsg(res.message || 'Registrierung fehlgeschlagen.');
          setLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        setSuccessMsg(t.signupSuccess);

        setTimeout(() => {
          onSuccess({ email: cleanEmail, id: userId }, null);
          onClose();
        }, 800);
      } else {
        const res = await signInWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setErrorMsg(res.message || 'Anmeldung fehlgeschlagen. Bitte Zugangsdaten prüfen.');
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
        }, 800);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
      <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-2xl sm:rounded-3xl max-w-md w-full shadow-2xl overflow-y-auto max-h-full flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#DDD6C8]/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#2E4736] text-white">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold font-serif text-[#1C261F]">
                {t.modalTitle}
              </h3>
              <p className="text-[11px] text-stone-500">
                {t.modalSub}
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

        {/* Tab Selector */}
        <div className="px-6 pt-4">
          <div className="p-1 bg-[#EDE8DE] rounded-2xl flex">
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setErrorMsg(null);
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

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
                placeholder="deine.email@beispiel.de"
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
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
                setSuccessMsg(null);
              }}
              className="text-xs text-[#2E4736] hover:underline font-medium cursor-pointer"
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
                className="text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
              >
                {t.guestBtn}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
