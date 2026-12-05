import { Language } from '../types';
import { getT } from './i18n';

interface AuthErrorLike {
  code?: string;
  status?: number;
  message?: string;
}

/** Maps a Supabase auth error to a friendly text in the given language. */
export function mapAuthError(error: unknown, language: Language): string {
  const t = getT(language);
  const err = (error && typeof error === 'object' ? error : {}) as AuthErrorLike;
  const code = (err.code || '').toLowerCase();
  const message = (err.message || (typeof error === 'string' ? error : '')).toLowerCase();

  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return t.authErrInvalidCredentials;
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return t.authErrEmailNotConfirmed;
  }
  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    err.status === 429 ||
    message.includes('rate limit') ||
    message.includes('too many requests')
  ) {
    return t.authErrRateLimit;
  }
  if (code === 'weak_password' || message.includes('weak password')) {
    return t.authErrWeakPassword;
  }
  return t.authErrGeneric;
}
