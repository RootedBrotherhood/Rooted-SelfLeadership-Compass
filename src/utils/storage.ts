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
  name: '',
  values: ['Presence', 'Courage', 'Clarity', 'Integrity'],
  targetIdentity: 'A grounded, conscious creator leading from inner stillness and clear intention.',
  currentIdentity: 'Navigating daily responsibilities while cultivating deep presence and focused action.',
  empoweringBeliefs: 'I take one grounded, meaningful step at a time. Quality and presence overcome rush.',
  limitingBeliefs: 'Feeling the urge to rush everything at once to feel enough.',
  longTermVision: 'Living from rooted values, cultivating meaningful connection and work, and acting with clarity.',
};

export const DEFAULT_COMMITMENTS: Commitment[] = [
  {
    id: 'commitment-stillness',
    title: 'Daily Grounding & Stillness (15–20 min)',
    description: 'Cultivating inner stillness, breath awareness, and conscious presence before the day begins.',
    reasonWhy: 'Clarity, emotional groundedness, and calmness as the root of conscious leadership.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: '5 minutes of conscious breathing',
    returnPlan: 'Simply return the next morning with the 5-minute version without judgment.',
    nextConcreteAction: 'Set up cushion, set timer, and sit in quiet stillness',
    logs: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'commitment-focus',
    title: 'Dedicated Focus Block',
    description: 'Deep uninterrupted work on the single most vital priority of the day.',
    reasonWhy: 'Meaningful progress requires focused attention over fragmented multitasking.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: '15 minutes of uninterrupted focus on one single task',
    returnPlan: 'Identify the next smallest action and begin without pressure.',
    nextConcreteAction: 'Open the document or workspace and engage for 15 minutes',
    logs: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'commitment-body',
    title: 'Physical Grounding & Movement',
    description: 'Daily walk, training, or conscious movement to reconnect with the body.',
    reasonWhy: 'A healthy, grounded body is essential for clarity and calm decision making.',
    frequency: 'daily',
    status: 'active',
    isYouTubeCommitment: false,
    smallVersion: '5-10 minute gentle walk or stretching',
    returnPlan: 'Take a short walk outside and take 5 deep breaths.',
    nextConcreteAction: 'Put on shoes and step outside for a 15-minute walk',
    logs: {},
    createdAt: new Date().toISOString(),
  },
];

export const DEFAULT_COMMITMENT: Commitment = DEFAULT_COMMITMENTS[0];

export const SAMPLE_VISION_ITEMS: VisionItem[] = [
  {
    id: 'vision-1',
    title: 'Rooted Presence & Grounded Leadership',
    description: 'Leading from stillness, speaking with clarity, and remaining anchored in challenging moments.',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    category: 'identity',
    isDailyAnchor: true,
    order: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-2',
    title: 'Deep Stillness & Equanimity',
    description: 'Acting with calm intention — grounded like an oak in the storm.',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    category: 'vision',
    isDailyAnchor: false,
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-3',
    title: 'Conscious Brotherhood & Genuine Connection',
    description: 'Authentic conversations, deep mutual support, and sharing without pretense.',
    imageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    category: 'identity',
    isDailyAnchor: false,
    order: 2,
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
    title: 'Morning Stillness & 3 Conscious Breaths',
    description: 'Before touching the phone: arrive in your body for 2 minutes.',
    routineType: 'personal',
    frequency: 'daily',
    category: 'grounding',
    goalId: 'sample-goal-1',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-2',
    title: '20 Min Walk & Physical Movement',
    description: 'Fresh air, gentle walking without rushing.',
    routineType: 'personal',
    frequency: 'daily',
    category: 'body',
    goalId: 'sample-goal-2',
    completedDates: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-3',
    title: 'Daily Outreach / 3 Genuine Connections',
    description: 'Proactively connect with clients, partners, or brothers.',
    routineType: 'business',
    frequency: 'weekdays',
    category: 'focus',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-4',
    title: '1 Content Reflection or Key Insight',
    description: 'Capture learnings or deliver value for the community.',
    routineType: 'business',
    frequency: 'weekdays',
    category: 'focus',
    completedDates: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-5',
    title: 'Digital Clarity & Mindful Media',
    description: 'No mindless scrolling — intentional connection only.',
    routineType: 'abstinence',
    frequency: 'daily',
    category: 'mind',
    abstinenceStartDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0], // 7 days ago
    cleanDaysTarget: 30,
    reasonWhy: 'Clear mind, calm nervous system, and full creative power.',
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
  syncKey: '',
  autoSync: false,
  connected: false,
};

export const DEFAULT_RESET_SETTINGS: ResetSettings = {
  enabled: false,
  currentDay: 0,
  level: 1,
  completedDays: [],
  skoolCommunityUrl: 'https://www.skool.com/rooted-brotherhood-9664/about',
  lastActiveDate: getLocalDateString(),
  hasDismissedPauseBanner: false,
};

export const INITIAL_EMPTY_STATE: RootedState = {
  version: 1,
  theme: 'natural',
  language: 'en',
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
  seenGuides: {},
  shadowPatterns: [],
  shadowObservations: [],
};

export const SAMPLE_GOALS: Goal[] = [
  {
    id: 'sample-goal-1',
    title: 'Inner Calm & Clarity in Daily Life',
    whyItMatters: 'I want to start the day grounded rather than rushed, staying anchored in presence to make clear decisions.',
    color: '#5A7D65', // Soft sage
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-goal-2',
    title: 'Physical Vitality & Movement',
    whyItMatters: 'A healthy, active body grants me stamina, balance, and creative energy.',
    color: '#8E644D', // Warm earth
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
  },
];

export const SAMPLE_ITEMS: TimelineItem[] = [
  {
    id: 'sample-item-1',
    title: 'Morning Walk in Fresh Air',
    type: 'appointment',
    date: getLocalDateString(),
    startTime: '08:00',
    endTime: '08:30',
    isCompleted: true,
    goalId: 'sample-goal-2',
    notes: 'Peaceful walking without headphones to clear the mind.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-2',
    title: 'Focus Block: Core Priority of the Day',
    type: 'appointment',
    date: getLocalDateString(),
    startTime: '10:00',
    endTime: '11:30',
    isCompleted: false,
    goalId: 'sample-goal-1',
    isKeyFocus: true,
    notes: 'No multitasking, phone on airplane mode.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-3',
    title: '15 Minutes Stillness & Breathwork',
    type: 'task',
    date: getLocalDateString(),
    isCompleted: false,
    goalId: 'sample-goal-1',
    notes: 'Simply breathe, notice, and anchor in presence.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-4',
    title: 'Organize Weekly Priorities',
    type: 'task',
    date: getLocalDateString(),
    isCompleted: false,
    notes: 'Clear mental clutter and set calm direction.',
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
      language: parsed.language || 'en',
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
            skoolCommunityUrl:
              parsed.resetSettings.skoolCommunityUrl ||
              DEFAULT_RESET_SETTINGS.skoolCommunityUrl,
          }
        : DEFAULT_RESET_SETTINGS,
      seenGuides: parsed.seenGuides || {},
      shadowPatterns: Array.isArray(parsed.shadowPatterns)
        ? parsed.shadowPatterns.filter((p) => p && typeof p.id === 'string' && typeof p.title === 'string')
        : [],
      shadowObservations: Array.isArray(parsed.shadowObservations)
        ? parsed.shadowObservations.filter((o) => o && typeof o.id === 'string' && typeof o.patternId === 'string')
        : [],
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
    language: 'en',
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
        presentAndNeeded: 'Grounded and ready for focused action. I need a clear plan and fresh air.',
        keyStep: 'Focus Block: Tackle the core priority of the day',
        keyStepTransferred: true,
        updatedAt: new Date().toISOString(),
      },
    },
    reviews: {
      [today]: {
        date: today,
        whatHelped: 'The short morning walk brought immediate clarity.',
        whatObserved: 'Focus dipped around 2 PM – taking a tea break works much better than pushing through.',
        whatCouldBeEasier: 'Set only 1 primary objective tomorrow to maintain focus.',
        updatedAt: new Date().toISOString(),
      },
    },
    activeDays: [today],
    shadowPatterns: [],
    shadowObservations: [],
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
        language: data.language || 'en',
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
        shadowPatterns: Array.isArray(data.shadowPatterns)
          ? data.shadowPatterns.filter((p: any) => p && typeof p.id === 'string' && typeof p.title === 'string')
          : [],
        shadowObservations: Array.isArray(data.shadowObservations)
          ? data.shadowObservations.filter((o: any) => o && typeof o.id === 'string' && typeof o.patternId === 'string')
          : [],
      };
    }
    return null;
  } catch {
    return null;
  }
}
