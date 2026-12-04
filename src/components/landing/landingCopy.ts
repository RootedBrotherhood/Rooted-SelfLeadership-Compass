export type LandingLanguage = 'de' | 'en';

export const LANDING_LANGUAGE_STORAGE_KEY = 'rooted_landing_lang';

export interface LandingStep {
  number: string;
  title: string;
  question: string;
}

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface LandingPrivacyItem {
  heading: string;
  body: string;
}

export interface LandingPrivacyCopy {
  title: string;
  intro: string;
  items: LandingPrivacyItem[];
  closeLabel: string;
  ariaClose: string;
}

export interface LandingCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  lead: string;
  primaryCta: string;
  createAccountLink: string;
  signInLink: string;
  whatRootedIsTitle: string;
  whatRootedIsParagraphs: [string, string, string];
  howItWorksTitle: string;
  howItWorksSteps: [LandingStep, LandingStep, LandingStep];
  howItWorksClosing: string;
  whoItIsForTitle: string;
  whoItIsForText: string;
  faqTitle: string;
  faqItems: [LandingFaqItem, LandingFaqItem, LandingFaqItem];
  footerPrivacyLink: string;
  languageToggleDe: string;
  languageToggleEn: string;
  languageSeparator: string;
  ariaChooseLanguage: string;
  ariaCurrentLanguage: string;
  ariaHeaderNav: string;
  ariaFooterNav: string;
  privacyModal: LandingPrivacyCopy;
}

/**
 * Detects the initial landing language without any IP geolocation or external network calls.
 * Priority:
 * 1. Explicit landing language choice stored in localStorage (`rooted_landing_lang`: `'de'` | `'en'`)
 * 2. Stored app state language if `'de'` or `'en'` (never overwrites `'lv'`)
 * 3. Browser language (`navigator.languages` / `navigator.language`): any entry starting with `'de'` -> `'de'`, else `'en'`
 */
export function detectInitialLandingLanguage(storedStateLang?: string): LandingLanguage {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(LANDING_LANGUAGE_STORAGE_KEY);
      if (saved === 'de' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted/incognito contexts
    }
  }

  if (storedStateLang === 'de' || storedStateLang === 'en') {
    return storedStateLang;
  }

  if (typeof navigator !== 'undefined') {
    const candidates: readonly string[] =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : [];

    for (const entry of candidates) {
      if (typeof entry === 'string' && entry.trim().toLowerCase().startsWith('de')) {
        return 'de';
      }
    }
  }

  return 'en';
}

export function persistLandingLanguage(lang: LandingLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANDING_LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage quota / security errors
  }
}

export const LANDING_COPY: Record<LandingLanguage, LandingCopy> = {
  de: {
    metaTitle: 'Rooted — Dein persönlicher Raum für Klarheit & Ausrichtung',
    metaDescription:
      'Ein Kompass für Klarheit und Ausrichtung. Wahrnehmen, eine Richtung wählen, einen machbaren Schritt gehen. Ohne Druck, ohne Streaks.',
    eyebrow: 'Rooted',
    headline: 'Dein Kompass für Klarheit und Ausrichtung',
    lead: 'Rooted hilft dir wahrzunehmen, was gerade da ist, eine eigene Richtung zu wählen und sie in einen machbaren Schritt im echten Leben zu übersetzen. Kein Leistungsdruck, keine Streaks, kein Vergleich.',
    primaryCta: 'Als Gast starten',
    createAccountLink: 'Konto erstellen',
    signInLink: 'Ich habe schon ein Konto',
    whatRootedIsTitle: 'Was Rooted ist',
    whatRootedIsParagraphs: [
      'Der Self-Leadership Compass ist dein persönlicher Raum für den Alltag: innehalten, ausrichten, einen nächsten Schritt gehen — und nach einer Pause ohne Scham zurückkehren.',
      'Rooted ist kein weiteres Selbstoptimierungs-System, das dich bewertet. Es ist ein Werkzeug für Klarheit, Selbstmitgefühl und ehrliche Reflexion.',
      'Wenn du einen strukturierten Einstieg willst, gibt es den 10-Tage-Reset im eigenen Tempo. Danach bleibt der Compass als täglicher Halt.',
    ],
    howItWorksTitle: 'Wie es funktioniert',
    howItWorksSteps: [
      {
        number: '1.',
        title: 'Wahrnehmen',
        question: 'Wie geht es mir gerade?',
      },
      {
        number: '2.',
        title: 'Ausrichten',
        question: 'Was ist mir wichtig?',
      },
      {
        number: '3.',
        title: 'Handeln oder pausieren',
        question: 'Welcher kleine Schritt passt heute — oder brauche ich Ruhe?',
      },
    ],
    howItWorksClosing:
      'Es geht nicht darum, mehr Zeit in der App zu verbringen, sondern im echten Leben bei dem zu bleiben, was zählt.',
    whoItIsForTitle: 'Für wen',
    whoItIsForText:
      'Für Männer, die den Kontakt zu sich selbst wiederfinden und im Alltag verwurzelt bleiben wollen — in der Rooted Brotherhood und für alle, die diesen Weg suchen. Rooted ist keine Therapie und kein Entzugsprogramm.',
    faqTitle: 'Fragen & Antworten',
    faqItems: [
      {
        question: 'Brauche ich ein Konto?',
        answer:
          'Nein. Als Gast bleibt dein Stand auf diesem Gerät. Mit Google oder E-Mail wird er auf einen Server in der EU (Frankfurt) synchronisiert, damit er auf deinen anderen Geräten da ist. Mehr dazu unter Datenschutz.',
      },
      {
        question: 'Verliere ich etwas, wenn ich einen Tag auslasse?',
        answer:
          'Nein. Ein Tag ohne Eintrag heißt „nicht erfasst“, nicht „gescheitert“. Du setzt einfach wieder an.',
      },
      {
        question: 'Was ist mit der Community?',
        answer:
          'Menschliche Verbindung ist freiwillig und findet gegebenenfalls außerhalb der App statt. Die App schickt nichts von selbst dorthin.',
      },
    ],
    footerPrivacyLink: 'Datenschutz',
    languageToggleDe: 'DE',
    languageToggleEn: 'EN',
    languageSeparator: '|',
    ariaChooseLanguage: 'Sprache wählen',
    ariaCurrentLanguage: 'Deutsch',
    ariaHeaderNav: 'Kopfbereich und Sprachauswahl',
    ariaFooterNav: 'Fußbereich',
    privacyModal: {
      title: 'Datenschutz & Datenhaltung',
      intro:
        'Rooted verzichtet auf Werbe-Tracking und versteckte Analysen. Hier siehst du transparent, wo dein Stand liegt und wann externe Dienste einbezogen werden.',
      items: [
        {
          heading: 'Ohne Konto: Auf diesem Gerät',
          body: 'Wenn du als Gast startest, bleibt dein gesamter Stand im lokalen Speicher deines Browsers (localStorage) auf diesem Gerät. Es wird kein Konto angelegt und nichts an einen Server übertragen.',
        },
        {
          heading: 'Mit Konto: Synchronisation in der EU (Frankfurt)',
          body: 'Wenn du dich mit Google oder E-Mail anmeldest, wird dein Stand (Gewohnheiten, Ziele, Check-ins, Reflexionen, Zusagen, Vision, Identität, Reset und Notizen) über HTTPS auf einen Supabase-Server in der EU (Region Frankfurt) synchronisiert, damit er auf deinen anderen Geräten verfügbar ist. Die automatische Synchronisation lässt sich in den Einstellungen jederzeit ausschalten.',
        },
        {
          heading: 'Lokale API-Schlüssel bleiben auf dem Gerät',
          body: 'Eigene API-Schlüssel für optionale KI- oder Sprachfunktionen werden ausschließlich lokal auf deinem Gerät gespeichert und vor einer Cloud-Synchronisation aus dem übertragenen Stand herausgefiltert.',
        },
        {
          heading: 'Optionale KI- und Sprachfunktionen nur mit Einwilligung',
          body: 'Ohne eigenen Schlüssel bleiben Tagesimpulse lokal in der App. Erst wenn du optionale KI-Funktionen (KI-Impuls, KI-Coach oder Whisper-Transkription) ausdrücklich aktivierst und einen Schlüssel hinterlegst, werden die jeweiligen Eingaben an den gewählten Anbieter (OpenRouter, OpenAI oder Groq) gesendet. Für Spracheingaben ohne Whisper-Schlüssel kann die Web Speech API deines Browsers genutzt werden.',
        },
        {
          heading: 'Keine automatische Weitergabe an Dritte oder Community',
          body: 'Die App sendet nichts automatisch an Skool, WhatsApp oder andere Plattformen. Du entscheidest selbst, was du außerhalb der App teilst.',
        },
      ],
      closeLabel: 'Schließen',
      ariaClose: 'Datenschutz-Hinweise schließen',
    },
  },
  en: {
    metaTitle: 'Rooted — Your personal space for clarity and direction',
    metaDescription:
      'A compass for clarity and direction. Notice what is present, choose a path, take a workable step. No pressure, no streaks.',
    eyebrow: 'Rooted',
    headline: 'Your compass for clarity and direction',
    lead: 'Rooted helps you notice what is present, choose a direction of your own, and turn it into a workable step in real life. No performance pressure, no streaks, no comparison.',
    primaryCta: 'Start as a guest',
    createAccountLink: 'Create an account',
    signInLink: 'I already have an account',
    whatRootedIsTitle: 'What Rooted is',
    whatRootedIsParagraphs: [
      'The Self-Leadership Compass is your personal space for everyday life: pause, find your bearing, take a next step — and return without shame after a break.',
      'Rooted is not another self-optimization system that scores you. It is a tool for clarity, self-compassion, and honest reflection.',
      'If you want a structured start, there is a 10-day Reset at your own pace. After that, the Compass stays as a daily anchor.',
    ],
    howItWorksTitle: 'How it works',
    howItWorksSteps: [
      {
        number: '1.',
        title: 'Notice',
        question: 'How am I right now?',
      },
      {
        number: '2.',
        title: 'Choose direction',
        question: 'What matters to me?',
      },
      {
        number: '3.',
        title: 'Act or pause',
        question: 'What small step fits today — or do I need rest?',
      },
    ],
    howItWorksClosing:
      'The point is not to spend more time in the app, but to stay with what counts in real life.',
    whoItIsForTitle: 'Who it is for',
    whoItIsForText:
      'For men who want to find their way back to themselves and stay grounded in daily life — in the Rooted Brotherhood and for anyone walking this path. Rooted is not therapy and not a withdrawal program.',
    faqTitle: 'Questions & answers',
    faqItems: [
      {
        question: 'Do I need an account?',
        answer:
          'No. As a guest, your state stays on this device. With Google or email it is synced to a server in the EU (Frankfurt) so it is available on your other devices. More in Privacy.',
      },
      {
        question: 'Do I lose something if I skip a day?',
        answer:
          'No. A day without an entry means “not recorded”, not “failed”. You simply continue.',
      },
      {
        question: 'What about the community?',
        answer:
          'Human connection is voluntary and, if at all, happens outside the app. The app does not send anything there on its own.',
      },
    ],
    footerPrivacyLink: 'Privacy',
    languageToggleDe: 'DE',
    languageToggleEn: 'EN',
    languageSeparator: '|',
    ariaChooseLanguage: 'Choose language',
    ariaCurrentLanguage: 'English',
    ariaHeaderNav: 'Header and language selection',
    ariaFooterNav: 'Footer',
    privacyModal: {
      title: 'Privacy & Data Handling',
      intro:
        'Rooted does not use ad tracking or hidden analytics. Here is a transparent overview of where your state lives and when external services are involved.',
      items: [
        {
          heading: 'Without an account: On this device',
          body: 'When you start as a guest, your entire state remains in your browser’s local storage (localStorage) on this device. No account is created and nothing is transmitted to a server.',
        },
        {
          heading: 'With an account: Sync in the EU (Frankfurt)',
          body: 'When you sign in with Google or email, your state (habits, goals, check-ins, reflections, commitments, vision, identity, reset, and notes) is synced over HTTPS to a Supabase server in the EU (Frankfurt region) so it is available on your other devices. Automatic sync can be turned off at any time in settings.',
        },
        {
          heading: 'Local API keys stay on your device',
          body: 'Personal API keys for optional AI or voice features are stored strictly on your local device and are stripped out before any cloud sync payload is sent.',
        },
        {
          heading: 'Optional AI and voice features only with explicit consent',
          body: 'Without an API key, daily prompts stay local inside the app. Only if you explicitly enable optional AI features (AI prompt, AI coach, or Whisper transcription) and provide a key are the relevant inputs sent to your chosen provider (OpenRouter, OpenAI, or Groq). For voice input without a Whisper key, your browser’s Web Speech API can be used.',
        },
        {
          heading: 'No automatic sharing to third parties or community',
          body: 'The app never sends anything automatically to Skool, WhatsApp, or other platforms. You decide what you share outside the app.',
        },
      ],
      closeLabel: 'Close',
      ariaClose: 'Close privacy notice',
    },
  },
};
