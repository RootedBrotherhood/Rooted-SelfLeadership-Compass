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
  LernweltUserState,
} from '../types';
import { getLocalDateString } from './date';
import { migrateLegacyFocusToTodos } from './dayTodos';
import { sanitizeCustomDays, sanitizeTimeSlot } from './habitSchedule';
import { DEFAULT_LANGUAGE, resolveLanguage } from './i18n';
import { normalizeValuePath } from './valuePath';

const STORAGE_KEY = 'rooted_state_v1';
const BACKUP_PREFIX = 'rooted_backup_';

export function listLocalBackups(): string[] {
  return Object.keys(localStorage).filter((key) => key.startsWith(BACKUP_PREFIX)).sort().reverse();
}

export function backupRootedState(state: RootedState, login = false): string {
  const { apiKey: _apiKey, whisperApiKey: _whisperApiKey, ...aiSettings } =
    state.aiSettings || { provider: 'openrouter' as const };
  const { anonKey: _anonKey, ...supabaseSettings } = state.supabaseSettings || { connected: false };
  const json = JSON.stringify({ ...state, aiSettings, supabaseSettings });
  const backups = listLocalBackups();
  const oldestLogin = [...backups].reverse().find((key) => /_login(?:_\d+)?$/.test(key));
  const existing = backups.find((key) => localStorage.getItem(key) === json);
  const retained = new Set([...backups.slice(0, 3), ...(oldestLogin ? [oldestLogin] : [])]);
  if (existing && retained.has(existing) && (!login || oldestLogin || /_login(?:_\d+)?$/.test(existing))) {
    for (const key of backups) {
      if (!retained.has(key)) localStorage.removeItem(key);
    }
    return existing;
  }
  const keep = new Set([...backups.slice(0, 2), ...(oldestLogin ? [oldestLogin] : [])]);
  for (const key of backups) {
    if (!keep.has(key)) localStorage.removeItem(key);
  }
  const prefix = `${BACKUP_PREFIX}${new Date().toISOString()}${login && !oldestLogin ? '_login' : ''}`;
  let key = prefix;
  let suffix = 0;
  while (localStorage.getItem(key) !== null) key = `${prefix}_${++suffix}`;
  localStorage.setItem(key, json);
  if (localStorage.getItem(key) !== json) throw new Error('Backup konnte nicht gespeichert werden.');
  return key;
}

export function hasOverwrittenData(original: RootedState, merged: RootedState): boolean {
  const ignored = new Set(['updatedAt', 'lastModifiedAt', 'fieldModifiedAt', 'supabaseSettings']);
  const keyOf = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined;
    const record = value as Record<string, unknown>;
    if (typeof record.id === 'string') return `id:${record.id}`;
    if (typeof record.date === 'string') return `date:${record.date}`;
    return undefined;
  };
  const lost = (before: unknown, after: unknown, root = false): boolean => {
    if (before === undefined || before === null || before === '') return false;
    if (Array.isArray(before)) {
      if (!Array.isArray(after)) return before.length > 0;
      return before.some((entry) => {
        const id = keyOf(entry);
        const match = id ? after.find((item) => keyOf(item) === id) : after.find((item) => JSON.stringify(item) === JSON.stringify(entry));
        return match === undefined || lost(entry, match);
      });
    }
    if (typeof before === 'object') {
      if (!after || typeof after !== 'object' || Array.isArray(after)) return true;
      return Object.entries(before).some(([key, value]) =>
        !(key === 'updatedAt' || key === 'apiKey' || key === 'whisperApiKey' || (root && ignored.has(key))) &&
        lost(value, (after as Record<string, unknown>)[key])
      );
    }
    return before !== after;
  };
  return lost(original, merged, true);
}

export function backupIfOverwritten(original: RootedState, merged: RootedState, login = false): void {
  if (hasOverwrittenData(original, merged)) backupRootedState(original, login);
}

export function readLocalBackup(key: string): RootedState | null {
  if (!key.startsWith(BACKUP_PREFIX)) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || data.version !== 1) return null;
    for (const key of ['items', 'goals', 'habits', 'commitments', 'visionItems', 'activeDays']) {
      if (data[key] !== undefined && !Array.isArray(data[key])) return null;
    }
    for (const key of ['identity', 'aiSettings', 'checkIns', 'reviews']) {
      if (data[key] !== undefined &&
          (!data[key] || typeof data[key] !== 'object' || Array.isArray(data[key]))) return null;
    }
    return { ...INITIAL_EMPTY_STATE, ...data } as RootedState;
  } catch {
    return null;
  }
}

export function stampChangedEntries(previous: RootedState, next: RootedState, timestamp: string): RootedState {
  if (previous === next) return next;
  const result = { ...next } as RootedState;
  const laterThan = (old?: string) => {
    const oldTime = old ? Date.parse(old) : NaN;
    return new Date(Math.max(Date.parse(timestamp), Number.isNaN(oldTime) ? 0 : oldTime + 1)).toISOString();
  };
  const ignored = new Set(['lastModifiedAt', 'fieldModifiedAt', 'supabaseSettings', 'googleCalendar',
    'aiSettings', 'activeDays', 'theme', 'language', 'appMode', 'hasSeenAccountPrompt', 'seenGuides']);
  const entryKey = (value: unknown) => {
    if (!value || typeof value !== 'object') return undefined;
    const record = value as Record<string, unknown>;
    if (typeof record.id === 'string') return `id:${record.id}`;
    if (typeof record.date === 'string') return `date:${record.date}`;
    return undefined;
  };
  const stampEntries = (old: unknown, value: unknown): unknown => {
    if (JSON.stringify(old) === JSON.stringify(value)) return value;
    if (Array.isArray(value)) {
      const oldArray = Array.isArray(old) ? old : [];
      const byId = new Map(oldArray.map((entry) => [entryKey(entry), entry]));
      return value.map((entry, index) => stampEntries(
        entryKey(entry) ? byId.get(entryKey(entry)) : oldArray[index], entry
      ));
    }
    if (!value || typeof value !== 'object') return value;
    const record = value as Record<string, unknown>;
    const oldRecord = old && typeof old === 'object' && !Array.isArray(old)
      ? old as Record<string, unknown> : {};
    const updated = Object.fromEntries(Object.keys(record).map((key) => [
      key, stampEntries(oldRecord[key], record[key]),
    ]));
    if (entryKey(value)) {
      updated.updatedAt = laterThan(typeof oldRecord.updatedAt === 'string' ? oldRecord.updatedAt : undefined);
    }
    return updated;
  };
  const fields = { ...next.fieldModifiedAt };
  const stampFields = (old: unknown, value: unknown, path: string) => {
    if (Array.isArray(value)) return;
    if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      if (typeof record.id === 'string' || typeof record.date === 'string') return;
      const oldRecord = old && typeof old === 'object' && !Array.isArray(old)
        ? old as Record<string, unknown> : {};
      for (const key of Object.keys(record)) {
        stampFields(oldRecord[key], record[key], `${path}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`);
      }
    } else {
      if (JSON.stringify(old) !== JSON.stringify(value)) {
        fields[path] = laterThan(previous.fieldModifiedAt?.[path]);
      } else if (old !== undefined && !fields[path]) {
        fields[path] = previous.lastModifiedAt || '1970-01-01T00:00:00.000Z';
      }
    }
  };
  const oldRecord = previous as unknown as Record<string, unknown>;
  const newRecord = next as unknown as Record<string, unknown>;
  const keysChanged = Object.keys(next).some((key) =>
    !ignored.has(key) && JSON.stringify(oldRecord[key]) !== JSON.stringify(newRecord[key])
  );
  for (const key of Object.keys(next)) {
    if (!ignored.has(key)) {
      stampFields(oldRecord[key], newRecord[key], `/${key}`);
      (result as unknown as Record<string, unknown>)[key] = stampEntries(oldRecord[key], newRecord[key]);
    }
  }
  if (Object.keys(fields).length) result.fieldModifiedAt = fields;
  result.lastModifiedAt = keysChanged ? laterThan(previous.lastModifiedAt) : previous.lastModifiedAt;
  return result;
}

function normalizeStoredHabit(habit: Habit): Habit {
  const frequency =
    habit.frequency === 'weekdays' || habit.frequency === 'weekends' || habit.frequency === 'custom'
      ? habit.frequency
      : 'daily';
  const customDays = sanitizeCustomDays(habit.customDays);
  const timeSlot = sanitizeTimeSlot(habit.timeSlot);
  return {
    ...habit,
    routineType: habit.routineType || 'personal',
    frequency,
    completedDates: Array.isArray(habit.completedDates) ? habit.completedDates : [],
    ...(Array.isArray(habit.steps) ? { steps: habit.steps } : {}),
    ...(habit.stepCompletions && typeof habit.stepCompletions === 'object'
      ? { stepCompletions: habit.stepCompletions }
      : {}),
    ...(Array.isArray(habit.miniCompletedDates) ? { miniCompletedDates: habit.miniCompletedDates } : {}),
    ...(customDays ? { customDays } : {}),
    ...(timeSlot ? { timeSlot } : {}),
  };
}

function normalizeStoredTodos(
  rawTodos: unknown,
  today: string,
  todayFocusStep: string | undefined,
  checkIns: RootedState['checkIns'],
  items: RootedState['items']
) {
  return migrateLegacyFocusToTodos({
    todos: rawTodos,
    today,
    todayFocusStep,
    checkIns,
    items,
  });
}

export function hasStoredRootedState(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export const DEFAULT_IDENTITY: IdentityProfile = {
  name: '',
  values: ['Präsenz', 'Mut', 'Klarheit', 'Integrität'],
  needs: ['Stille & Rückzug', 'Klare Grenzen', 'Zeit in der Natur', 'Bewegung & Sport', 'Echte Verbindung'],
  targetIdentity: 'Ein geerdeter, bewusster Schöpfer, der aus innerer Ruhe und klarer Ausrichtung handelt.',
  currentIdentity: 'Ich gestalte meinen Alltag Schritt für Schritt mit mehr Präsenz, Klarheit und Fokus.',
  empoweringBeliefs: 'Ein einziger echter, geerdeter Schritt am Tag genügt. Präsenz und Qualität schlagen blinde Hektik.',
  limitingBeliefs: 'Das Gefühl, alles gleichzeitig erledigen zu müssen, um genug zu sein.',
  longTermVision: 'Aus verwurzelten Werten leben, echte Verbindungen pflegen und mit ruhiger Klarheit wirken.',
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
    returnPlan: 'Return the next morning and do the practice itself, without judgment.',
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
    title: 'Geerdete Präsenz & klare Selbstführung',
    description: 'Aus innerer Stille handeln, mit Klarheit sprechen und in herausfordernden Momenten ruhig verankert bleiben.',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    category: 'identity',
    isDailyAnchor: true,
    order: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-2',
    title: 'Tiefe Stille & Gelassenheit',
    description: 'Mit ruhiger Intention handeln – verwurzelt wie eine Eiche im Sturm.',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    category: 'vision',
    isDailyAnchor: false,
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'vision-3',
    title: 'Bewusste Gemeinschaft & echte Verbindung',
    description: 'Ehrliche Gespräche, gegenseitiger Rückhalt und Teilen ohne Maske.',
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
    title: 'Morgenstille & 3 bewusste Atemzüge',
    description: 'Vor dem Blick aufs Smartphone: 2 Minuten ruhig im Körper ankommen.',
    routineType: 'personal',
    frequency: 'daily',
    category: 'grounding',
    goalId: 'sample-goal-1',
    linkedSkillId: 'skill-grounding',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-2',
    title: '20 Min Spaziergang & Bewegung',
    description: 'Frische Luft und ruhiges Gehen ohne Eile.',
    routineType: 'personal',
    frequency: 'daily',
    category: 'body',
    goalId: 'sample-goal-2',
    linkedSkillId: 'skill-selfcare',
    completedDates: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-3',
    title: 'Fokus-Block & 3 echte Verbindungen',
    description: 'Bewusster Kontakt mit Menschen, Projekten oder Wegbegleitern.',
    routineType: 'business',
    frequency: 'weekdays',
    category: 'focus',
    linkedSkillId: 'skill-focus-action',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-4',
    title: '1 Gedanke oder Erkenntnis festhalten',
    description: 'Einen ehrlichen Impuls des Tages notieren oder reflektieren.',
    routineType: 'business',
    frequency: 'weekdays',
    category: 'focus',
    linkedSkillId: 'skill-book',
    completedDates: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-5',
    title: 'Digitale Klarheit & bewusster Medienumgang',
    description: 'Kein zielloses Scrollen – bewusste Entscheidung statt Autopilot.',
    routineType: 'abstinence',
    frequency: 'daily',
    category: 'mind',
    linkedSkillId: 'skill-return',
    abstinenceStartDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
    cleanDaysTarget: 30,
    reasonWhy: 'Klarer Kopf, ruhiges Nervensystem und volle schöpferische Kraft.',
    completedDates: [getLocalDateString()],
    createdAt: new Date().toISOString(),
  },
];

export const DEFAULT_SUPABASE_SETTINGS: SupabaseSettings = {
  url: 'https://axkpfryqauxuxxtdzrxa.supabase.co',
  anonKey: 'sb_publishable_S0XvNKP7iQu70ec5wNev_Q_cEv9eqeg',
  autoSync: false,
  connected: false,
};

function soloResetMode(mode: unknown): 'solo' | undefined {
  return mode === 'solo' ? 'solo' : undefined;
}

export const DEFAULT_RESET_SETTINGS: ResetSettings = {
  enabled: false,
  currentDay: 0,
  level: 1,
  completedDays: [],
  lastActiveDate: getLocalDateString(),
  hasDismissedPauseBanner: false,
};

export const DEFAULT_LERNWELT_STATE: LernweltUserState = {
  lessonProgress: {},
  collectedTopicIds: [],
  videoProgress: {},
};

export function normalizeLernweltState(raw?: Partial<LernweltUserState> | null): LernweltUserState {
  if (!raw || typeof raw !== 'object') {
    return {
      lessonProgress: {},
      collectedTopicIds: [],
      videoProgress: {},
    };
  }
  return {
    lessonProgress:
      raw.lessonProgress && typeof raw.lessonProgress === 'object' ? raw.lessonProgress : {},
    collectedTopicIds: Array.isArray(raw.collectedTopicIds)
      ? Array.from(new Set(raw.collectedTopicIds.filter((id): id is string => typeof id === 'string')))
      : [],
    videoProgress:
      raw.videoProgress && typeof raw.videoProgress === 'object' ? raw.videoProgress : {},
    ...(typeof raw.lastActiveWorldId === 'string' ? { lastActiveWorldId: raw.lastActiveWorldId } : {}),
    ...(typeof raw.lastActiveLessonId === 'string' ? { lastActiveLessonId: raw.lastActiveLessonId } : {}),
    ...(typeof raw.dismissedTodayHint === 'boolean' ? { dismissedTodayHint: raw.dismissedTodayHint } : {}),
  };
}

export const INITIAL_EMPTY_STATE: RootedState = {
  version: 1,
  theme: 'natural',
  language: DEFAULT_LANGUAGE,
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
  bookProgress: {},
  lernwelt: DEFAULT_LERNWELT_STATE,
  seenGuides: {},
  shadowPatterns: [],
  shadowObservations: [],
};

export const SAMPLE_GOALS: Goal[] = [
  {
    id: 'sample-goal-1',
    title: 'Innere Ruhe & Klarheit im Alltag',
    whyItMatters: 'Ich möchte geerdet statt gehetzt in den Tag starten und aus innerer Präsenz klare Entscheidungen treffen.',
    color: '#5A7D65', // Soft sage
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-goal-2',
    title: 'Körperliche Vitalität & Bewegung',
    whyItMatters: 'Ein gesunder, wacher Körper schenkt mir Ausdauer, Balance und schöpferische Energie.',
    color: '#8E644D', // Warm earth
    imageUrl: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
  },
];

export const SAMPLE_ITEMS: TimelineItem[] = [
  {
    id: 'sample-item-1',
    title: 'Morgenspaziergang an der frischen Luft',
    type: 'appointment',
    date: getLocalDateString(),
    startTime: '08:00',
    endTime: '08:30',
    isCompleted: true,
    goalId: 'sample-goal-2',
    notes: 'Ruhiges Gehen ohne Kopfhörer, um den Kopf zu klären.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-2',
    title: 'Fokus-Block: Wichtigster Schritt des Tages',
    type: 'appointment',
    date: getLocalDateString(),
    startTime: '10:00',
    endTime: '11:30',
    isCompleted: false,
    goalId: 'sample-goal-1',
    isKeyFocus: true,
    notes: 'Kein Multitasking, Smartphone im Flugmodus.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-3',
    title: '15 Minuten Stille & bewusster Atem',
    type: 'task',
    date: getLocalDateString(),
    isCompleted: false,
    goalId: 'sample-goal-1',
    notes: 'Einfach atmen, wahrnehmen und im Körper ankommen.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-item-4',
    title: 'Wochenprioritäten ruhig ordnen',
    type: 'task',
    date: getLocalDateString(),
    isCompleted: false,
    notes: 'Mentalen Ballast loslassen und klare Richtung wählen.',
    createdAt: new Date().toISOString(),
  },
];

export function loadRootedState(): RootedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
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

    const rawIdentity = parsed.identity || DEFAULT_IDENTITY;
    const isUntouchedEnIdentity =
      rawIdentity.targetIdentity ===
      'A grounded, conscious creator leading from inner stillness and clear intention.';
    const normalizedIdentity: IdentityProfile = isUntouchedEnIdentity
      ? {
          ...DEFAULT_IDENTITY,
          name: rawIdentity.name || '',
          needs: Array.isArray(rawIdentity.needs) && rawIdentity.needs.length > 0
            ? rawIdentity.needs
            : DEFAULT_IDENTITY.needs,
        }
      : {
          ...DEFAULT_IDENTITY,
          ...rawIdentity,
          needs: Array.isArray(rawIdentity.needs) ? rawIdentity.needs : DEFAULT_IDENTITY.needs,
        };

    const valuePath = normalizeValuePath(parsed.valuePath);

    const state: RootedState = {
      version: 1,
      theme: parsed.theme || 'natural',
      language: resolveLanguage(parsed.language),
      appMode: parsed.appMode || 'minimal',
      items: Array.isArray(parsed.items) ? parsed.items : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits.map((h) => normalizeStoredHabit(h)) : [],
      commitments: Array.isArray(parsed.commitments) ? parsed.commitments : [],
      visionItems: Array.isArray(parsed.visionItems) ? parsed.visionItems : [],
      identity: normalizedIdentity,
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
      customSkills: Array.isArray(parsed.customSkills) ? parsed.customSkills : [],
      ...(valuePath ? { valuePath } : {}),
      hasCompletedOnboarding:
        parsed.hasCompletedOnboarding !== undefined
          ? Boolean(parsed.hasCompletedOnboarding)
          : false,
      ...(typeof parsed.hasSeenAccountPrompt === 'boolean'
        ? { hasSeenAccountPrompt: parsed.hasSeenAccountPrompt }
        : {}),
      ...(parsed.marketingConsent &&
      typeof parsed.marketingConsent.granted === 'boolean' &&
      typeof parsed.marketingConsent.at === 'string'
        ? { marketingConsent: parsed.marketingConsent }
        : {}),
      ...(typeof parsed.todayFocusStep === 'string' ? { todayFocusStep: parsed.todayFocusStep } : {}),
      todos: normalizeStoredTodos(
        parsed.todos,
        today,
        typeof parsed.todayFocusStep === 'string' ? parsed.todayFocusStep : undefined,
        parsed.checkIns || {},
        Array.isArray(parsed.items) ? parsed.items : []
      ),
      resetSettings: parsed.resetSettings
        ? {
            ...DEFAULT_RESET_SETTINGS,
            ...parsed.resetSettings,
            skoolCommunityUrl: parsed.resetSettings.skoolCommunityUrl || undefined,
            mode: soloResetMode(parsed.resetSettings.mode),
          }
        : DEFAULT_RESET_SETTINGS,
      bookProgress:
        parsed.bookProgress && typeof parsed.bookProgress === 'object'
          ? parsed.bookProgress
          : {},
      lernwelt: normalizeLernweltState(parsed.lernwelt),
      seenGuides: parsed.seenGuides || {},
      shadowPatterns: Array.isArray(parsed.shadowPatterns)
        ? parsed.shadowPatterns.filter((p) => p && typeof p.id === 'string' && typeof p.title === 'string')
        : [],
      shadowObservations: Array.isArray(parsed.shadowObservations)
        ? parsed.shadowObservations.filter((o) => o && typeof o.id === 'string' && typeof o.patternId === 'string')
        : [],
      ...(Array.isArray(parsed.sportLogs)
        ? {
            sportLogs: parsed.sportLogs.filter(
              (log) =>
                log &&
                typeof log.id === 'string' &&
                typeof log.date === 'string' &&
                ['walking', 'running', 'yoga', 'other'].includes(log.type)
            ),
          }
        : {}),
      ...(Array.isArray(parsed.bodyPhotos)
        ? {
            bodyPhotos: parsed.bodyPhotos.filter(
              (photo) =>
                photo &&
                typeof photo.id === 'string' &&
                typeof photo.date === 'string' &&
                typeof photo.storagePath === 'string' &&
                !photo.storagePath.includes('://') &&
                !photo.storagePath.startsWith('/') &&
                !photo.storagePath.split('/').some((part) => !part || part === '.' || part === '..')
            ),
          }
        : {}),
      ...(typeof parsed.lastModifiedAt === 'string' ? { lastModifiedAt: parsed.lastModifiedAt } : {}),
      ...(parsed.fieldModifiedAt && typeof parsed.fieldModifiedAt === 'object'
        ? { fieldModifiedAt: parsed.fieldModifiedAt } : {}),
      ...(parsed.aiConsent &&
      typeof parsed.aiConsent === 'object' &&
      typeof parsed.aiConsent.provider === 'string' &&
      typeof parsed.aiConsent.consentedAt === 'string'
        ? { aiConsent: parsed.aiConsent }
        : {}),
      ...(Array.isArray(parsed.aiFeedbackLog) ? { aiFeedbackLog: parsed.aiFeedbackLog } : {}),
    };

    saveRootedState(state);
    return state;
  } catch (e) {
    console.error('Fehler beim Laden aus localStorage:', e);
    return INITIAL_EMPTY_STATE;
  }
}

export function saveRootedState(state: RootedState): boolean {
  try {
    const stateToPersist: RootedState = state.lastModifiedAt
      ? state
      : { ...state, lastModifiedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToPersist));
    return true;
  } catch (e) {
    console.error('Fehler beim Speichern in localStorage:', e);
    return false;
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
      const valuePath = normalizeValuePath(data.valuePath);
      return {
        version: 1,
        theme: data.theme || 'natural',
        language: resolveLanguage(data.language),
        appMode: data.appMode || 'dashboard',
        items: data.items,
        goals: data.goals,
        habits: Array.isArray(data.habits)
          ? data.habits.map((h: Habit) => normalizeStoredHabit(h))
          : SAMPLE_HABITS,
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
        ...(typeof data.todayFocusStep === 'string' ? { todayFocusStep: data.todayFocusStep } : {}),
        todos: normalizeStoredTodos(
          data.todos,
          today,
          typeof data.todayFocusStep === 'string' ? data.todayFocusStep : undefined,
          data.checkIns,
          Array.isArray(data.items) ? data.items : []
        ),
        ...(data.resetSettings && typeof data.resetSettings === 'object'
          ? {
              resetSettings: {
                ...DEFAULT_RESET_SETTINGS,
                ...data.resetSettings,
                skoolCommunityUrl: data.resetSettings.skoolCommunityUrl || undefined,
                mode: soloResetMode(data.resetSettings.mode),
              },
            }
          : {}),
        bookProgress:
          data.bookProgress && typeof data.bookProgress === 'object'
            ? data.bookProgress
            : {},
        lernwelt: normalizeLernweltState(data.lernwelt),
        shadowPatterns: Array.isArray(data.shadowPatterns)
          ? data.shadowPatterns.filter((p: any) => p && typeof p.id === 'string' && typeof p.title === 'string')
          : [],
        shadowObservations: Array.isArray(data.shadowObservations)
          ? data.shadowObservations.filter((o: any) => o && typeof o.id === 'string' && typeof o.patternId === 'string')
          : [],
        ...(Array.isArray(data.sportLogs)
          ? {
              sportLogs: data.sportLogs.filter(
                (log: { id?: string; date?: string; type?: string }) =>
                  log &&
                  typeof log.id === 'string' &&
                  typeof log.date === 'string' &&
                  ['walking', 'running', 'yoga', 'other'].includes(log.type || '')
              ),
            }
          : {}),
        ...(Array.isArray(data.bodyPhotos)
          ? {
              bodyPhotos: data.bodyPhotos.filter(
                (photo: { id?: string; date?: string; storagePath?: string }) =>
                  photo &&
                  typeof photo.id === 'string' &&
                  typeof photo.date === 'string' &&
                  typeof photo.storagePath === 'string' &&
                  !photo.storagePath.includes('://') &&
                  !photo.storagePath.startsWith('/') &&
                  !photo.storagePath.split('/').some((part) => !part || part === '.' || part === '..')
              ),
            }
          : {}),
        ...(typeof data.lastModifiedAt === 'string' ? { lastModifiedAt: data.lastModifiedAt } : {}),
        ...(data.fieldModifiedAt && typeof data.fieldModifiedAt === 'object'
          ? { fieldModifiedAt: data.fieldModifiedAt } : {}),
        ...(data.aiConsent &&
        typeof data.aiConsent === 'object' &&
        typeof data.aiConsent.provider === 'string' &&
        typeof data.aiConsent.consentedAt === 'string'
          ? { aiConsent: data.aiConsent }
          : {}),
        ...(Array.isArray(data.aiFeedbackLog) ? { aiFeedbackLog: data.aiFeedbackLog } : {}),
        ...(valuePath ? { valuePath } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}
