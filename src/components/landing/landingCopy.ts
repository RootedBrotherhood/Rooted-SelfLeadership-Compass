import { days } from '../compassV2/catalog';

export type LandingLanguage = 'de' | 'en';

export const LANDING_LANGUAGE_STORAGE_KEY = 'rooted_landing_lang';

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
  brand: string;
  menu: string;
  sections: string[];
  headline: [string, string];
  lead: string;
  primaryCta: string;
  signInLink: string;
  openApp: string;
  begin: string;
  listen: string;
  silence: string;
  soundError: string;
  motion: [string, string];
  explore: string;
  origin: string;
  reflection: [string, string];
  founder: string;
  author: string;
  book: string;
  tryHere: string;
  demoNote: string;
  prompt: string;
  choices: [string, string, string];
  reset: string;
  viewTree: string;
  step: string;
  treeTitle: string;
  treeIntro: string;
  compareTrees: string;
  treeNames: [string, string, string, string];
  branches: { name: string; skill: string; routine: string; action: string }[];
  journeyTitle: string;
  journeyIntro: string;
  day: string;
  forWhom: string;
  audience: string;
  previews: { number: number; question: string; action: string }[];
  goUp: string;
  faqTitle: string;
  faqItems: [LandingFaqItem, LandingFaqItem, LandingFaqItem];
  footerPrivacyLink: string;
  languageToggleDe: string;
  languageToggleEn: string;
  ariaChooseLanguage: string;
  ariaCurrentLanguage: string;
  ariaHeaderNav: string;
  ariaFooterNav: string;
  privacyModal: LandingPrivacyCopy;
}

/**
 * Detects the initial landing language without any IP geolocation or external network calls.
 * Priority:
 * 1. Stored app state language (`'de'` / `'en'`; `'lv'` displays English without changing app state)
 * 2. Explicit landing language choice stored in localStorage
 * 3. Browser language: any entry starting with `'de'` -> `'de'`, else `'en'`
 */
export function detectInitialLandingLanguage(storedStateLang?: string): LandingLanguage {
  if (storedStateLang === 'de' || storedStateLang === 'en') {
    return storedStateLang;
  }
  if (storedStateLang === 'lv') {
    return 'en';
  }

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
    metaTitle: 'Rooted Compass — Dein Weg zurück zu dir',
    metaDescription: 'Entdecke Rooted Compass. Eine tägliche Frage, kleine Routinen und eine 30-Tage-Reise für die Beziehung zu dir selbst.',
    brand: 'Rooted Compass',
    menu: 'Menü',
    sections: ['Die App', 'Lebensbaum', '30-Tage-Reise', 'Fragen'],
    headline: ['Dein Weg', 'zurück zu dir.'],
    lead: 'Eine Frage am Tag hilft dir, auf dich zu hören und zu spüren, was du brauchst.',
    primaryCta: 'App ausprobieren',
    signInLink: 'Anmelden',
    openApp: 'App öffnen',
    begin: 'Reise beginnen',
    listen: 'Klang an',
    silence: 'Klang aus',
    soundError: 'Ton nicht verfügbar',
    motion: ['Bewegung pausieren', 'Bewegung fortsetzen'],
    explore: 'Weiter entdecken',
    origin: 'Ich kündigte meinen Job als Softwareentwickler und ging nach Indien. In Rishikesh lernte ich, Yoga zu unterrichten.',
    reflection: ['Mir selbst zuzuhören,', 'das übe ich bis heute.'],
    founder: 'Lasse, Gründer von Rooted',
    author: 'Autor von',
    book: '„Die vergessene Beziehung“',
    tryHere: 'Teste die App direkt hier',
    demoNote: 'Deine Auswahl bleibt in dieser Vorschau.',
    prompt: 'Was brauchst du gerade?',
    choices: ['Einen Moment Ruhe', 'Einen neuen Anfang', 'Nähe zu jemandem'],
    reset: 'Anders wählen',
    viewTree: 'Im Baum ansehen',
    step: 'Dein Schritt für heute',
    treeTitle: 'Eine Verabredung mit dir selbst.',
    compareTrees: 'Baumvarianten vergleichen',
    treeNames: ['Morgenlicht', 'Kompass', 'Mondlicht', 'Original'],
    treeIntro: 'Wie schenkst du dir heute liebevolle Aufmerksamkeit? Wähle eine Routine am Baum.',
    branches: [
      { name: 'Wurzeln', skill: 'Innere Verwurzelung', routine: 'Bevor du morgens zum Handy greifst, spürst du für einen Atemzug beide Füße auf dem Boden.', action: 'Stell beide Füße auf den Boden. Spür für einen Atemzug, was dich trägt.' },
      { name: 'Stamm', skill: 'Wiederkommen', routine: 'Nach einer Pause schlägst du beim ersten Kaffee dein Journal auf. Ein Satz genügt.', action: 'Denk an etwas, das dir früher gutgetan hat. Nimm dir heute eine Minute dafür.' },
      { name: 'Krone', skill: 'Verbundenheit', routine: 'Freitags auf dem Heimweg rufst du einen Freund an, den du selten siehst.', action: 'Schick jemandem, den du vermisst, einen kurzen Gruß. Ein „Ich denke an dich“ reicht.' },
    ],
    journeyTitle: '30 Tage. In deinem Tempo.',
    journeyIntro: 'Vier Wochen, vier Begleiter. Die letzten zwei Tage gehören der Präsenz.',
    day: 'Tag',
    forWhom: 'Für wen ist Rooted Compass gedacht?',
    audience: 'Wir entwickeln Rooted zunächst für Männer, die sich im Alltag mehr liebevolle Aufmerksamkeit schenken möchten. Die App ersetzt keine Therapie.',
    previews: [1, 8, 15, 22, 30].map(number => ({ number, ...days[number - 1] })),
    goUp: 'Zurück nach oben',
    faqTitle: 'Fragen & Antworten',
    faqItems: [
      {
        question: 'Brauche ich ein Konto?',
        answer:
          'Für diese Vorschau brauchst du kein Konto. Für die App meldest du dich mit Google oder per E-Mail-Link an. Mehr zum Speichern deines Fortschritts findest du unter Datenschutz.',
      },
      {
        question: 'Verliere ich etwas, wenn ich einen Tag auslasse?',
        answer:
          'Nein. Ein Tag ohne Eintrag heißt „nicht erfasst“, nicht „gescheitert“. Du setzt einfach wieder an.',
      },
      {
        question: 'Was ist mit der Community?',
        answer:
          'Du kannst die Reise für dich machen. Am Feuer gibt es um 8 und 20 Uhr Berliner Zeit jeweils acht Plätze. Mit einem Konto siehst du, ob der Sprachraum verfügbar ist.',
      },
    ],
    footerPrivacyLink: 'Datenschutz',
    languageToggleDe: 'DE',
    languageToggleEn: 'EN',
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
          heading: 'Lokaler Speicher',
          body: 'Nicht synchronisierte Änderungen bleiben im lokalen Speicher deines Browsers auf diesem Gerät.',
        },
        {
          heading: 'Mit Konto: Synchronisation in der EU (Frankfurt)',
          body: 'Wenn du dich mit Google oder E-Mail anmeldest, wird dein Stand (Gewohnheiten, Ziele, Check-ins, Reflexionen, Zusagen, Vision, Identität, Reset und Notizen) über HTTPS auf einen Supabase-Server in der EU (Region Frankfurt) synchronisiert, damit er auf deinen anderen Geräten verfügbar ist. Die automatische Synchronisation lässt sich in den Einstellungen jederzeit ausschalten.',
        },
        {
          heading: 'Reise und Sprachkreis',
          body: 'Reisefortschritt und Spiegeltexte bleiben in diesem Browser. Für Reservierungen speichert Supabase Zeitpunkt und Konto-ID bis zur nächsten Buchungsänderung nach Ende der Runde. Andere Mitglieder sehen die Belegung. Beim Beitritt verarbeitet Daily deinen Anzeigenamen, eine Kennung pro Runde, Verbindungsdaten und bei aktivem Mikrofon deine Stimme. Rooted zeichnet die Runde nicht auf.',
        },
        {
          heading: 'Lokale API-Schlüssel bleiben auf dem Gerät',
          body: 'Eigene API-Schlüssel für optionale KI- und Vorlese-Funktionen werden ausschließlich lokal auf deinem Gerät gespeichert und vor einer Cloud-Synchronisation aus dem übertragenen Stand herausgefiltert.',
        },
        {
          heading: 'Optionale KI- und Vorlese-Funktionen nur mit Einwilligung',
          body: 'Ohne eigenen Schlüssel bleiben Tagesimpulse lokal in der App. Erst wenn du optionale KI- und Vorlese-Funktionen (KI-Impuls, KI-Coach, Vorlesen) ausdrücklich aktivierst und einen Schlüssel hinterlegst, werden die jeweiligen Eingaben an den gewählten Anbieter (OpenRouter, OpenAI oder ElevenLabs) gesendet.',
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
    metaTitle: 'Rooted Compass — Find your way back to yourself',
    metaDescription: 'Discover Rooted Compass. A daily question, small routines and a 30-day journey to reconnect with yourself.',
    brand: 'Rooted Compass',
    menu: 'Menu',
    sections: ['The app', 'Tree of life', '30-day journey', 'Questions'],
    headline: ['Find your way', 'back to yourself.'],
    lead: 'One question a day helps you listen to yourself and notice what you need.',
    primaryCta: 'Try the app',
    signInLink: 'Sign in',
    openApp: 'Open app',
    begin: 'Begin your journey',
    listen: 'Sound on',
    silence: 'Sound off',
    soundError: 'Sound unavailable',
    motion: ['Pause motion', 'Resume motion'],
    explore: 'Keep exploring',
    origin: 'I left my job as a software developer and went to India. In Rishikesh, I learned to teach yoga.',
    reflection: ['Listening to myself', 'is still a daily practice.'],
    founder: 'Lasse, founder of Rooted',
    author: 'Author of',
    book: '“The Forgotten Relationship”',
    tryHere: 'Try the app right here',
    demoNote: 'Your choice stays in this preview.',
    prompt: 'What do you need right now?',
    choices: ['A moment of calm', 'A fresh start', 'Time with someone'],
    reset: 'Choose again',
    viewTree: 'See it on the tree',
    step: 'Your step for today',
    treeTitle: 'A little time for yourself.',
    compareTrees: 'Compare tree designs',
    treeNames: ['First light', 'Compass', 'Moonlight', 'Original'],
    treeIntro: 'How could you show yourself some kindness today? Pick a small ritual on the tree.',
    branches: [
      { name: 'Roots', skill: 'Grounding', routine: 'Before reaching for your phone in the morning, feel both feet on the floor for one breath.', action: 'Put both feet on the floor. For one breath, feel the ground supporting you.' },
      { name: 'Trunk', skill: 'Coming back', routine: 'After a break, open your journal with your first coffee. One sentence is enough.', action: 'Think of something you used to enjoy. Give it one minute today.' },
      { name: 'Crown', skill: 'Connection', routine: 'On your way home each Friday, call a friend you rarely see.', action: 'Send a short note to someone you miss. A simple “Thinking of you” is enough.' },
    ],
    journeyTitle: '30 days. At your pace.',
    journeyIntro: 'Four weeks, four companions. The last two days bring them together in presence.',
    day: 'Day',
    forWhom: 'Who is Rooted Compass for?',
    audience: 'We’re building Rooted initially for men who want to give themselves more care and attention in everyday life. It does not replace therapy.',
    previews: [
      { number: 1, question: 'How are you, really?', action: 'Find one honest word after your first sip in the morning.' },
      { number: 8, question: 'What does your hand do when you have to wait?', action: 'Leave a short wait unfilled. What do you want to do first?' },
      { number: 15, question: 'When did you last say “It’s fine” and mean something else?', action: 'Put what you really wanted into one sentence for yourself.' },
      { number: 22, question: 'What promise to yourself do you keep putting off?', action: 'Take two minutes to start. Then decide whether to keep going.' },
      { number: 30, question: 'What would you like to keep in an ordinary week?', action: 'Be still. Feel what helps you. Notice when you miss it. Choose one small practice and do it now.' },
    ],
    goUp: 'Back to top',
    faqTitle: 'Questions & answers',
    faqItems: [
      {
        question: 'Do I need an account?',
        answer:
          'You can try this preview without an account. Sign in to the app with Google or an email link. See Privacy for details about saving your progress.',
      },
      {
        question: 'Do I lose something if I skip a day?',
        answer:
          'No. A day without an entry means “not recorded”, not “failed”. You simply continue.',
      },
      {
        question: 'What about the community?',
        answer:
          'You can take the journey on your own. There are eight campfire seats at 8 am and 8 pm Berlin time. Sign in to check voice chat availability.',
      },
    ],
    footerPrivacyLink: 'Privacy',
    languageToggleDe: 'DE',
    languageToggleEn: 'EN',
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
          heading: 'Local storage',
          body: 'Unsynced changes remain in your browser’s local storage on this device.',
        },
        {
          heading: 'With an account: Sync in the EU (Frankfurt)',
          body: 'When you sign in with Google or email, your state (habits, goals, check-ins, reflections, commitments, vision, identity, reset, and notes) is synced over HTTPS to a Supabase server in the EU (Frankfurt region) so it is available on your other devices. Automatic sync can be turned off at any time in settings.',
        },
        {
          heading: 'Journey and voice circles',
          body: 'Journey progress and Mirror entries stay in this browser. Supabase stores your reservation time and account ID until the next booking change after the session. Members see how many seats are taken. When you join, Daily processes your display name, a per-session ID, connection data and audio when your mic is on. Rooted does not record sessions.',
        },
        {
          heading: 'Local API keys stay on your device',
          body: 'Personal API keys for optional AI and read-aloud features are stored strictly on your local device and are stripped out before any cloud sync payload is sent.',
        },
        {
          heading: 'Optional AI and read-aloud features only with explicit consent',
          body: 'Without an API key, daily prompts stay local inside the app. Only if you explicitly enable optional AI and read-aloud features (AI prompt, AI coach, read-aloud) and provide a key are the relevant inputs sent to your chosen provider (OpenRouter, OpenAI, or ElevenLabs).',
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
