import { describe, expect, it } from 'vitest';
import { mapAuthError } from './authErrors';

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
