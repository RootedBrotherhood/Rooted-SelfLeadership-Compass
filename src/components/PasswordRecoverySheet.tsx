import React, { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Language, SupabaseSettings } from '../types';
import { updatePassword } from '../utils/supabaseClient';
import { mapAuthError, validateNewPassword } from '../utils/authErrors';
import { getT } from '../utils/i18n';

export interface PasswordRecoverySheetProps {
  isOpen: boolean;
  language: Language;
  supabaseSettings?: SupabaseSettings;
  onClose: () => void;
  onSuccess: (user: { email: string; id: string }) => void;
}

export const PasswordRecoverySheet: React.FC<PasswordRecoverySheetProps> = ({
  isOpen,
  language,
  supabaseSettings,
  onClose,
  onSuccess,
}) => {
  const t = getT(language);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNewPassword(password, repeat, language);
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    setLoading(true);
    const res = await updatePassword(password, supabaseSettings);
    setLoading(false);
    if (!res.success) {
      setError(mapAuthError(res.error, language));
      return;
    }
    setDone(true);
    setPassword('');
    setRepeat('');
    if (res.user?.email && res.user?.id) {
      onSuccess({ email: res.user.email, id: res.user.id });
    }
    setTimeout(() => {
      setDone(false);
      onClose();
    }, 1500);
  };

  const inputClass =
    'w-full px-3 py-2.5 bg-white border border-[#DDD6C8] rounded-2xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] transition-colors';

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-[#1C261F]/65 backdrop-blur-xs">
      <div className="bg-[#FAF7F2] border-t sm:border border-[#DDD6C8] rounded-t-3xl sm:rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <h3 className="text-base font-bold font-serif text-[#1C261F]">{t.recoveryTitle}</h3>
        {done ? (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{t.recoverySuccess}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.recoveryNewLabel}
              aria-label={t.recoveryNewLabel}
              className={inputClass}
            />
            <input
              type="password"
              autoComplete="new-password"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              placeholder={t.recoveryRepeatLabel}
              aria-label={t.recoveryRepeatLabel}
              className={inputClass}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-2xl shadow-md flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t.recoverySave}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
