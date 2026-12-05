import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = {
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  onAuthStateChange: vi.fn(),
};

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ auth }),
}));

import {
  requestPasswordReset,
  updatePassword,
  onSupabaseAuthStateChange,
} from './supabaseClient';
import { mapAuthError, validateNewPassword } from './authErrors';

beforeEach(() => {
  vi.stubGlobal('window', { location: { origin: 'https://rooted.example' } });
  Object.values(auth).forEach((fn) => fn.mockReset());
});

describe('requestPasswordReset', () => {
  it('calls resetPasswordForEmail with trimmed email and origin redirect', async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
    const res = await requestPasswordReset('  a@b.de ');
    expect(res.success).toBe(true);
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('a@b.de', {
      redirectTo: 'https://rooted.example',
    });
  });

  it('returns the error on failure', async () => {
    const error = { code: 'over_email_send_rate_limit', message: 'x' };
    auth.resetPasswordForEmail.mockResolvedValue({ data: null, error });
    const res = await requestPasswordReset('a@b.de');
    expect(res.success).toBe(false);
    expect(res.error).toBe(error);
  });
});

describe('recovery flow', () => {
  it('forwards PASSWORD_RECOVERY and updates the password', async () => {
    let handler: (event: string, session: unknown) => void = () => {};
    auth.onAuthStateChange.mockImplementation((cb) => {
      handler = cb;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
    const cb = vi.fn();
    onSupabaseAuthStateChange(cb);
    handler('PASSWORD_RECOVERY', { user: { id: 'u1' } });
    expect(cb).toHaveBeenCalledWith('PASSWORD_RECOVERY', { user: { id: 'u1' } });

    auth.updateUser.mockResolvedValue({
      data: { user: { id: 'u1', email: 'a@b.de' } },
      error: null,
    });
    const res = await updatePassword('secret1');
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'secret1' });
    expect(res).toEqual({ success: true, user: { id: 'u1', email: 'a@b.de' } });
  });

  it('reports updateUser errors', async () => {
    const error = { code: 'weak_password', message: 'weak' };
    auth.updateUser.mockResolvedValue({ data: { user: null }, error });
    const res = await updatePassword('123456');
    expect(res.success).toBe(false);
    expect(mapAuthError(res.error, 'de')).toMatch(/schwach/);
  });

  it('validates length and match', () => {
    expect(validateNewPassword('12345', '12345', 'de')).toBe('Mindestens 6 Zeichen.');
    expect(validateNewPassword('123456', '1234567', 'en')).toBe('Passwords do not match.');
    expect(validateNewPassword('123456', '123456', 'de')).toBeNull();
  });
});

describe('mapAuthError', () => {
  it('maps known codes to German and English', () => {
    expect(mapAuthError({ code: 'invalid_credentials' }, 'de')).toBe('E-Mail oder Passwort stimmt nicht.');
    expect(mapAuthError({ code: 'invalid_credentials' }, 'en')).toBe('Email or password is incorrect.');
    expect(mapAuthError({ code: 'email_not_confirmed' }, 'de')).toMatch(/nicht bestätigt/);
    expect(mapAuthError({ code: 'over_email_send_rate_limit' }, 'de')).toMatch(/Zu viele/);
    expect(mapAuthError({ message: 'Too many requests' }, 'en')).toMatch(/Too many/);
    expect(mapAuthError({ status: 429 }, 'de')).toMatch(/Zu viele/);
    expect(mapAuthError({ code: 'weak_password' }, 'en')).toMatch(/too weak/);
  });

  it('falls back to a generic text', () => {
    expect(mapAuthError({ message: 'boom' }, 'de')).toBe('Etwas ist schiefgelaufen. Bitte versuche es erneut.');
    expect(mapAuthError(undefined, 'en')).toBe('Something went wrong. Please try again.');
  });
});
