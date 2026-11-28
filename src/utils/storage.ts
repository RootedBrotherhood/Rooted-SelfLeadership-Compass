import {
  RootedState,
  TimelineItem,
  Goal,
  Habit,
  Commitment,
  VisionItem,
  IdentityProfile,
  AiSettings,
  SupabaseSettings,
  ResetSettings,
} from '../types';
import { getLocalDateString } from './date';

const STORAGE_KEY = 'rooted_state_v1';

export const DEFAULT_IDENTITY: IdentityProfile = {
  name: 'Lasse',
  values: ['Authentizität', 'Mut', 'Präsenz', 'Freiheit', 'Schöpferkraft'],
  targetIdentity: 'Ein bewusster, mutiger Schöpfer und geerdeter Leader, der aus innerer Ruhe handelt.',
  currentIdentity: 'Viele Ideen und bedeutungsvolle Projekte, zeitweise Überforderung durch den Wechsel zwischen Themen.',
  empoweringBeliefs: 'Ich gehe einen echten, machbaren Schritt nach dem anderen. Qualität und Präsenz schlagen blinde Hektik.',
  limitingBeliefs: 'Dass ich alles heute erledigen muss, um gut genug zu sein.',
  longTermVision: 'Rooted Brotherhood aufbauen, das Buch vollenden, authentische Werte teilen und tiefe Verbindungen leben.',
};

export const DEFAULT_COMMITMENTS: Commitment[] = [
  {
    id: 'commitment-stillness',
    title: 'Tägliche Ausrichtung & Stille (15–20 Min)',
    description: 'Innere Klarheit, Zentrierung und bewusste Verbindung mit meinem Kern vor dem Trubel des Tages.',
    reasonWhy: 'Innere Klarheit, emotionale Stabilität und Erdung als Fundament all meines Handelns.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: '5 Minuten bewusstes Atmen im Sitzen',
    returnPlan: 'Ohne Vorwurf oder schlechtes Gewissen am nächsten Tag einfach mit der Mini-Version wieder starten.',
    nextConcreteAction: 'Kissen bereitlegen, Wecker stellen und 15 Minuten in die Stille gehen',
    logs: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'commitment-book',
    title: 'Am Buch schreiben',
    description: 'An meinem Buch und der Philosophie der Selbstführung arbeiten.',
    reasonWhy: 'Meine Erkenntnisse und das Fundament von Rooted Brotherhood in die Welt bringen.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: 'Einen einzigen Absatz oder eine Kern-These notieren',
    returnPlan: 'Den roten Faden spüren und ohne Leistungsdruck eine Notiz verfassen.',
    nextConcreteAction: 'Dokument öffnen und 15 Minuten ungestört schreiben',
    logs: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'commitment-men',
    title: 'Mit Männern sprechen & verbunden bleiben',
    description: 'Direkte Gespräche führen und echte Verbindungen pflegen.',
    reasonWhy: 'Echte Brotherhood leben, Austausch schaffen und Männer auf ihrem Weg unterstützen.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: 'Eine kurze, ehrliche Sprachnachricht an einen Bruder senden',
    returnPlan: 'Einfach heute einer Person schreiben und nachfragen, wie es ihr geht.',
    nextConcreteAction: 'Eine Sprachnachricht oder kurze Nachricht versenden',
    logs: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'commitment-selfcare',
    title: 'Zeit für mich selbst',
    description: 'Raum für mich selbst als festes Fundament — keine Belohnung, die erst nach getaner Arbeit verdient werden muss.',
    reasonWhy: 'Ich bin das Fundament meiner Arbeit. Echte Erdung entsteht durch bewusste Ruhe und Präsenz.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: '5 Minuten still am Fenster sitzen oder tief durchatmen',
    returnPlan: 'Mich daran erinnern: Zeit für mich ist mein Fundament, kein Luxus.',
    nextConcreteAction: '20 Minuten Spaziergang ohne Handy oder Zeit in Stille verbringen',
    logs: {},
    createdAt: new Date().toISOString(),
  },
];

export const DEFAULT_COMMITMENT: Commitment = DEFAULT_COMMITMENTS[0];

export const SAMPLE_VISION_ITEMS: VisionItem[] = [
  {
    id: 'vision-1',
    title: 'Authentischer Creator & Community Leader',
    description: 'Frei sprechen, eigene Erkenntnisse teilen und einen geschützten Raum für Wachstum bieten.',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    category: 'identity',
    isDailyAnchor: true,
    order: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-2',
    title: 'Tiefe Verwurzelung & Gelassenheit',
    description: 'Aus der Ruhe handeln – wie eine alte Eiche im Sturm fest stehen.',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    category: 'vision',
    isDailyAnchor: false,
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-3',
    title: 'Buch & klare Gedanken',
    description: 'Die vergessene Beziehung in ruhiger, ehrlicher Sprache zu Ende bringen.',
    imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
    category: 'goal',
    isDailyAnchor: false,
    order: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-4',
    title: 'Bewegung & Selbstfürsorge',
    description: 'Erdung durch frische Luft, Körperlichkeit und bewusste Pausen.',
    imageUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    category: 'value',
    isDailyAnchor: false,
    order: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-5',
    title: 'Rooted Brotherhood',
    description: 'Männer begleiten, echte Gespräche führen und Gemeinschaft ohne Vergleich leben.',
    imageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    category: 'identity',
    isDailyAnchor: false,
    order: 4,
    createdAt: new Date().toISOString(),
  },
];

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'openrouter',
  model: 'google/gemini-2.0-flash-001',
  whisperProvider: 'groq',
};

export const SAMPLE_HABITS: Habit[] = [
  {
    id: 'habit-1',
    title: 'Morgen-Ruhe & 3 bewusste Atemzüge',
    description: 'Bevor das Smartphone berührt wird: 2 Minuten im Körper ankommen.',
    routineType: 'personal',
    frequency: 'daily',
    category: 'grounding',
    goalId: 'sample-goal-1',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-2',
    title: '20 Min Bewegung / Spaziergang',
    description: 'Frische Luft, sanftes Gehen ohne Hektik.',
    routineType: 'personal',
    frequency: 'daily',
    category: 'body',
    goalId: 'sample-goal-2',
    completedDates: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-3',
    title: 'Täglicher Outreach / 3 echte Kontakte knüpfen',
    description: 'Proaktiv auf Kunden, Partner oder Community-Mitglieder zugehen.',
    routineType: 'business',
    frequency: 'weekdays',
    category: 'focus',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-4',
    title: '1 Content-Impuls oder Dokumentation erstellen',
    description: 'Erkenntnisse festhalten oder Wert für die Community stiften.',
    routineType: 'business',
    frequency: 'weekdays',
    category: 'focus',
    completedDates: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-5',
    title: 'Digitale Klarheit & Social Media Fasten',
    description: 'Kein gedankenloses Scrollen – bewusste Nutzung nur für aktive Verbindung.',
    routineType: 'abstinence',
    frequency: 'daily',
    category: 'mind',
    abstinenceStartDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0], // 7 Tage her
    cleanDaysTarget: 30,
    reasonWhy: 'Freier Kopf, ruhiges Nervensystem und volle kreative Schaffenskraft.',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
];

export function generateRandomSyncKey(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  for (let i = 0; i < 7; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `user-${id}`;
}

export const DEFAULT_SUPABASE_SETTINGS: SupabaseSettings = {
  url: 'https://axkpfryqauxuxxtdzrxa.supabase.co',
  anonKey: 'sb_publishable_S0XvNKP7iQu70ec5wNev_Q_cEv9eqeg',
  syncKey: 'lasse-rooted',
  autoSync: true,
  connected: true,
};

export const DEFAULT_RESET_SETTINGS: ResetSettings = {
  enabled: false,
  currentDay: 0,
  level: 1,
  completedDays: [],
  skoolCommunityUrl: '',
  lastActiveDate: getLocalDateString(),
  hasDismissedPauseBanner: false,
};

export const INITIAL_EMPTY_STATE: RootedState = {
  version: 1,
  theme: 'natural',
  language: 'de',
  appMode: 'minimal',
  items: [],
  goals: [],
  habits: [],
  commitments: [],
  visionItems: [],
  identity: DEFAULT_IDENTITY,
  aiSettings: DEFAULT_AI_SETTINGS,
  chatMessages: [],
  googleCalendar: { connected: false },
  supabaseSettings: DEFAULT_SUPABASE_SETTINGS,
  checkIns: {},
  reviews: {},
  activeDays: [getLocalDateString()],
  hasCompletedOnboarding: false,
  resetSettings: DEFAULT_RESET_SETTINGS,
};

export const SAMPLE_GOALS: Goal[] = [
  {
    id: 'sample-goal-1',
    title: 'Mehr innere Ruhe & Klarheit im Alltag',
    whyItMatters: 'Ich möchte den Tag nicht gehetzt beginnen, sondern achtsam und bei mir bleiben, um gute Entscheidungen zu treffen.',
    color: '#5A7D65', // Sanftes Salbei
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-goal-2',
    title: 'Körperliche Vitalität & Bewegung',
    whyItMatters: 'Ein gesunder, bewegter Körper schenkt mir Energie für meine kreativen Projekte und Ausgeglichenheit.',
    color: '#8E644D', // Warmes Erdbraun
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
  },
];

export const SAMPLE_ITEMS: TimelineItem[] = [
  {
    id: 'sample-item-1',
    title: 'Morgen-Spaziergang an der frischen Luft',
    type: 'appointment',
    date: getLocalDateString(),
    startTime: '08:00',
    endTime: '08:30',
    isCompleted: true,
    goalId: 'sample-goal-2',
    notes: 'Ruhiges Gehen ohne Kopfhörer, um den Kopf frei zu bekommen.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-2',
    title: 'Fokus-Block: Die wichtigste Aufgabe des Tages angehen',
    type: 'appointment',
    date: getLocalDateString(),
    startTime: '10:00',
    endTime: '11:30',
    isCompleted: false,
    goalId: 'sample-goal-1',
    isKeyFocus: true,
    notes: 'Kein Multitasking, Handy in den Flugmodus.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-3',
    title: '15 Minuten Atemübung oder stilles Sitzen',
    type: 'task',
    date: getLocalDateString(),
    isCompleted: false,
    goalId: 'sample-goal-1',
    notes: 'Einfach durchatmen und wahrnehmen.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-4',
    title: 'Notizen für die Woche sortieren',
    type: 'task',
    date: getLocalDateString(),
    isCompleted: false,
    notes: 'Kleine Entlastung für den Kopf.',
    createdAt: new Date().toISOString(),
  },
];

export function loadRootedState(): RootedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveRootedState(INITIAL_EMPTY_STATE);
      return INITIAL_EMPTY_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<RootedState>;
    if (!parsed || parsed.version !== 1) {
      return INITIAL_EMPTY_STATE;
    }

    // Sicherstellen, dass neue Felder bei Bestandsdaten existieren
    const today = getLocalDateString();
    const activeDays = Array.isArray(parsed.activeDays) ? [...parsed.activeDays] : [today];
    if (!activeDays.includes(today)) {
      activeDays.push(today);
    }

    const state: RootedState = {
      version: 1,
      theme: parsed.theme || 'natural',
      language: parsed.language || 'de',
      appMode: parsed.appMode || 'minimal',
      items: Array.isArray(parsed.items) ? parsed.items : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      habits: Array.isArray(parsed.habits)
        ? parsed.habits.map((h) => ({
            ...h,
            routineType: h.routineType || 'personal',
          }))
        : [],
      commitments: Array.isArray(parsed.commitments) ? parsed.commitments : [],
      visionItems: Array.isArray(parsed.visionItems) ? parsed.visionItems : [],
      identity: parsed.identity || DEFAULT_IDENTITY,
      aiSettings: parsed.aiSettings || DEFAULT_AI_SETTINGS,
      chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [],
      googleCalendar: parsed.googleCalendar || { connected: false },
      supabaseSettings: {
        ...DEFAULT_SUPABASE_SETTINGS,
        ...(parsed.supabaseSettings || {}),
        url: parsed.supabaseSettings?.url || DEFAULT_SUPABASE_SETTINGS.url,
        anonKey: parsed.supabaseSettings?.anonKey || DEFAULT_SUPABASE_SETTINGS.anonKey,
      },
      checkIns: parsed.checkIns || {},
      reviews: parsed.reviews || {},
      activeDays,
      hasCompletedOnboarding:
        parsed.hasCompletedOnboarding !== undefined
          ? Boolean(parsed.hasCompletedOnboarding)
          : false,
      resetSettings: parsed.resetSettings
        ? {
            ...DEFAULT_RESET_SETTINGS,
            ...parsed.resetSettings,
          }
        : DEFAULT_RESET_SETTINGS,
    };

    saveRootedState(state);
    return state;
  } catch (e) {
    console.error('Fehler beim Laden aus localStorage:', e);
    return INITIAL_EMPTY_STATE;
  }
}

export function saveRootedState(state: RootedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Fehler beim Speichern in localStorage:', e);
  }
}

/**
 * Erzeugt Beispieldaten für einen schnellen Testlauf
 */
export function getSampleState(): RootedState {
  const today = getLocalDateString();
  return {
    version: 1,
    theme: 'natural',
    language: 'de',
    appMode: 'dashboard',
    items: SAMPLE_ITEMS,
    goals: SAMPLE_GOALS,
    habits: SAMPLE_HABITS,
    commitments: [DEFAULT_COMMITMENT],
    visionItems: SAMPLE_VISION_ITEMS,
    identity: DEFAULT_IDENTITY,
    aiSettings: DEFAULT_AI_SETTINGS,
    chatMessages: [],
    googleCalendar: { connected: false },
    checkIns: {
      [today]: {
        date: today,
        energyLevel: 'medium',
        presentAndNeeded: 'Etwas müde vom Vorabend, aber voller Wunsch nach Fokus. Ich brauche einen klaren Plan und frische Luft.',
        keyStep: 'Fokus-Block: Die wichtigste Aufgabe des Tages angehen',
        keyStepTransferred: true,
        updatedAt: new Date().toISOString(),
      },
    },
    reviews: {
      [today]: {
        date: today,
        whatHelped: 'Der kurze Spaziergang am Morgen hat sofort Klarheit gebracht.',
        whatObserved: 'Gegen 14 Uhr ist die Konzentration gesunken – hier ist eine Teepause besser als Weiterarbeiten.',
        whatCouldBeEasier: 'Morgen noch weniger vornehmen und nur 1 Hauptziel setzen.',
        updatedAt: new Date().toISOString(),
      },
    },
    activeDays: [today],
  };
}

/**
 * Lädt die Daten als JSON-Datei herunter
 */
export function downloadJsonBackup(state: RootedState): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  const today = getLocalDateString();
  downloadAnchor.setAttribute('download', `rooted-backup-${today}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Parst und validiert ein JSON-Backup
 */
export function validateAndParseBackup(jsonString: string): RootedState | null {
  try {
    const data = JSON.parse(jsonString);
    if (
      typeof data === 'object' &&
      data !== null &&
      data.version === 1 &&
      Array.isArray(data.items) &&
      Array.isArray(data.goals) &&
      typeof data.checkIns === 'object' &&
      typeof data.reviews === 'object'
    ) {
      const today = getLocalDateString();
      return {
        version: 1,
        theme: data.theme || 'natural',
        language: data.language || 'de',
        appMode: data.appMode || 'dashboard',
        items: data.items,
        goals: data.goals,
        habits: Array.isArray(data.habits) ? data.habits : SAMPLE_HABITS,
        commitments: Array.isArray(data.commitments) && data.commitments.length > 0
          ? data.commitments
          : [DEFAULT_COMMITMENT],
        visionItems: Array.isArray(data.visionItems) && data.visionItems.length > 0
          ? data.visionItems
          : SAMPLE_VISION_ITEMS,
        identity: data.identity || DEFAULT_IDENTITY,
        aiSettings: data.aiSettings || DEFAULT_AI_SETTINGS,
        chatMessages: Array.isArray(data.chatMessages) ? data.chatMessages : [],
        googleCalendar: data.googleCalendar || { connected: false },
        supabaseSettings: {
          ...DEFAULT_SUPABASE_SETTINGS,
          ...(data.supabaseSettings || {}),
          url: data.supabaseSettings?.url || DEFAULT_SUPABASE_SETTINGS.url,
          anonKey: data.supabaseSettings?.anonKey || DEFAULT_SUPABASE_SETTINGS.anonKey,
        },
        checkIns: data.checkIns,
        reviews: data.reviews,
        activeDays: Array.isArray(data.activeDays) ? data.activeDays : [today],
      };
    }
    return null;
  } catch {
    return null;
  }
}
