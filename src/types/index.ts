export type EnergyLevel = 'low' | 'medium' | 'high';
export type Language = 'de' | 'en' | 'lv';
export type AppTheme = 'natural' | 'high-contrast' | 'dark';

export interface Goal {
  id: string;
  updatedAt?: string;
  title: string;
  whyItMatters: string; // Was mir daran wichtig ist
  color?: string;
  imageUrl?: string; // Bild-URL oder Base64 Daten
  linkedValueIds?: string[]; // Verknüpfte Kernwerte
  linkedSkillId?: string; // Verknüpfter Skill im Skill Tree
  createdAt: string;
}

export interface TimelineItem {
  id: string;
  updatedAt?: string;
  title: string;
  type: 'task' | 'appointment'; // Aufgabe oder fester Termin
  date: string; // Format YYYY-MM-DD
  startTime?: string; // Format HH:MM (z.B. "09:30")
  endTime?: string; // Format HH:MM
  isCompleted: boolean;
  goalId?: string; // Optional verknüpftes Ziel
  notes?: string;
  isKeyFocus?: boolean; // Aus dem Tages-Check-in übernommen
  createdAt: string;
}

export interface DailyCheckIn {
  date: string; // YYYY-MM-DD
  energyLevel?: EnergyLevel;
  presentAndNeeded: string; // "Was ist gerade präsent und was brauche ich heute?"
  keyStep: string; // "Was ist heute mein wichtigster machbarer Schritt?"
  keyStepTransferred?: boolean;
  gratitude?: string; // "Wofür bin ich heute dankbar?"
  feeling?: string; // "Wie fühle ich mich gerade?"
  aiAdvice?: string; // Individueller Ratschlag der KI
  morningPagesDone?: boolean;
  morningRoutineDone?: boolean;
  workoutDone?: boolean;
  updatedAt: string;
}

export interface DailyReview {
  date: string; // YYYY-MM-DD
  whatHelped: string; // "Was hat heute geholfen?"
  whatObserved: string; // "Was habe ich beobachtet?"
  whatCouldBeEasier: string; // "Was darf morgen einfacher sein?"
  learned?: string; // "Was habe ich heute gelernt / beobachtet?"
  eveningGratitude?: string; // "Abendliche Dankbarkeit"
  nextChoice?: 'beibehalten' | 'aendern' | 'pausieren'; // Spiegel & Kompass Impuls für morgen
  updatedAt: string;
}

export type AppMode = 'minimal' | 'dashboard';

export interface VisionItem {
  id: string;
  updatedAt?: string;
  title: string;
  description?: string;
  imageUrl: string; // Base64 Data-URL oder Link
  category: 'vision' | 'identity' | 'goal' | 'value';
  relatedGoalId?: string;
  isDailyAnchor?: boolean; // Als täglicher Identitäts-/Vision-Anker im Minimalistic Mode
  order: number;
  createdAt: string;
}

export interface CommitmentLog {
  date: string; // YYYY-MM-DD
  updatedAt?: string;
  completed?: boolean; // Allgemeine Umsetzung für den Tag
  recorded?: boolean; // Optionaler Alias für historische Einträge
  published?: boolean; // Optionaler Alias für historische Einträge
  completedSmallVersion?: boolean; // Mini-Version für schwere Tage genutzt
  smallVersion?: boolean; // Rückwärtskompatibilität für ältere lokale Daten
  notes?: string;
}

export interface Commitment {
  id: string;
  updatedAt?: string;
  title: string;
  description?: string;
  reasonWhy: string; // Warum mir dieses Commitment am Herzen liegt (Intention)
  frequency: 'daily' | 'weekdays' | 'custom';
  status: 'active' | 'paused' | 'completed';
  category?: string; // z.B. 'wellbeing', 'work', 'home', 'connection'
  
  // Optional / Legacy
  isYouTubeCommitment?: boolean;
  
  // Historische Mini-Form bleibt lesbar, wird nicht mehr angezeigt oder neu erzeugt.
  smallVersion?: string;
  returnPlan: string; // "Sanfter Wiedereinstieg nach Unterbrechung"
  nextConcreteAction?: string; // Nächster machbarer Schritt
  
  logs: Record<string, CommitmentLog>; // Datum (YYYY-MM-DD) -> Log
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  updatedAt?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface IdentityProfile {
  name: string;
  values: string[];
  needs?: string[]; // Grundbedürfnisse (Stille, Grenzen, Natur, Bewegung, Verbindung...)
  targetIdentity: string; // "Wer bin ich in meiner vollen Kraft? / Identity Shift"
  currentIdentity: string; // "Aktuelle Wahrnehmung & Herausforderungen"
  empoweringBeliefs: string; // "Stärkende Glaubenssätze"
  limitingBeliefs: string; // "Alte Überzeugungen, die ich loslasse"
  longTermVision: string; // "Langfristige Ausrichtung & Vision"
}

export interface AiSettings {
  apiKey?: string;
  provider: 'openrouter' | 'openai';
  model?: string;
  whisperApiKey?: string; // Für hochpräzises Diktat via Whisper
  whisperProvider?: 'groq' | 'openai';
  consentGivenProvider?: string;
}

export type RoutineType =
  | 'personal'
  | 'business'
  | 'abstinence'
  | 'wellbeing'
  | 'work'
  | 'grounding'
  | 'connection'
  | 'clarity';

export interface HabitStep {
  id: string;
  updatedAt?: string;
  title: string;
  order: number;
}

export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'custom';
export type HabitTimeSlot = 'morning' | 'day' | 'evening';

export interface DayTodo {
  id: string;
  text: string;
  createdOn: string; // YYYY-MM-DD
  done: boolean;
  completedOn?: string; // YYYY-MM-DD, Tag des Abhakens
}

export interface Habit {
  id: string;
  updatedAt?: string;
  title: string;
  description?: string;
  routineType?: RoutineType; // Lebensbereiche & Typen
  frequency: HabitFrequency;
  customDays?: number[]; // 1 = Montag … 7 = Sonntag, nur bei frequency 'custom'
  timeSlot?: HabitTimeSlot; // Sortierhilfe, wenn keine Uhrzeit gesetzt ist
  category?: 'grounding' | 'body' | 'mind' | 'focus';
  goalId?: string; // Optional verknüpftes Ziel
  linkedValueIds?: string[]; // Verknüpfte Kernwerte (Identity Core Values)
  linkedSkillId?: string; // Verknüpfter Baum-/Skill-Tree-Knoten (Legacy / primär)
  linkedSkillIds?: string[]; // Mehrere verknüpfte Baum-/Skill-Tree-Knoten
  completedDates: string[]; // Liste von Daten (YYYY-MM-DD)
  steps?: HabitStep[]; // #9 editierbare Teilschritte
  stepCompletions?: Record<string, string[]>; // #9 Datum (YYYY-MM-DD) -> abgeschlossene Step-IDs
  miniCompletedDates?: string[]; // #12 Daten (YYYY-MM-DD), an denen die 2-Minuten-Mini-Version erledigt wurde
  anchorHabitId?: string; // #10 Habit Stacking: ID einer Gewohnheit, an die diese gekoppelt ist
  anchorMoment?: string; // #10 Habit Stacking: Freitext-Ankermoment im Alltag
  plannedTime?: string; // #11 Implementation Intention: Geplante Uhrzeit (HH:MM)
  plannedPlace?: string; // #11 Implementation Intention: Geplanter Ort
  abstinenceStartDate?: string; // YYYY-MM-DD für Abstinenz-/Klarheits-Tracker
  cleanDaysTarget?: number; // optionales Meilenstein-Ziel (z.B. 30, 90)
  reasonWhy?: string; // Was schenkt mir dieses Freisein?
  smallVersion?: string; // 2-Minuten-Version für schwere Tage
  returnPlan?: string; // Sanfter Wiedereinstieg nach Unterbrechung
  createdAt: string;
}

export interface ValueVitality {
  value: string;
  completions7d: number;
  completions30d: number;
  totalCompletions: number;
  lastNourishedDate?: string;
  linkedHabits: Habit[];
  vitalityScore: number; // 0 - 100
  status: 'blooming' | 'growing' | 'resting';
}

export interface GoogleCalendarSettings {
  clientId?: string;
  connected: boolean;
  userEmail?: string;
  autoSync?: boolean;
}

export interface SupabaseSettings {
  url?: string;
  anonKey?: string;
  syncKey?: string; // Legacy field; authenticated sync uses auth.uid()
  connected: boolean;
  lastSyncedAt?: string;
  autoSync?: boolean;
  userEmail?: string;
  userId?: string;
}

export type TreeZone = 'roots' | 'trunk' | 'crown';

export interface SkillNode {
  id: string;
  updatedAt?: string;
  zone: TreeZone;
  title: string;
  category: string;
  description: string;
  level: number; // 1 - 5
  progress: number; // 0 - 100
  unlocked: boolean;
  iconName?: string;
  reflectionPrompt?: string;
  valueIds?: string[];
  linkedPillar?: 'book' | 'brotherhood' | 'youtube' | 'selfcare' | 'identity' | 'habits';
  custom?: boolean;
  scope?: 'reset' | 'expansion' | 'personal';
}

export interface ResetSettings {
  enabled: boolean; // true = 10-Tage-Reset aktiv, false = Compass frei nutzen
  currentDay: number; // 0 bis 10
  startDate?: string; // YYYY-MM-DD
  level: 1 | 2; // Level 1 (Kern) oder Level 2 (Vertieft)
  skoolCommunityUrl?: string; // Manuell hinterlegter Skool Classroom Link
  completedDays: number[]; // Tage, die der Nutzer abgehakt hat [0, 1, ...]
  lastActiveDate?: string; // Für sanfte Pause-Erkennung ("Schön, dass du wieder da bist...")
  closingLetterSnippet?: string; // Freiwilliger Satz für den Abschlusskreis (Tag 10)
  hasDismissedPauseBanner?: boolean; // Für diesen Besuch ausgeblendet
  hasDismissedPreKickoffBanner?: boolean; // Pre-Kickoff Banner ausgeblendet
  mode?: 'solo'; // Allein starten. Gruppen folgen erst nach späterer Freigabe.
  day1Intention?: string; // Tag 1: Intention & erstes Leitbild
  day1LinkedGoalId?: string; // Tag 1: Verknüpftes Ziel oder Vision
  day5WorkingWell?: string; // Tag 5: Halbzeit-Spiegel (Was funktioniert)
  day5SimplifyNote?: string; // Tag 5: Halbzeit-Spiegel (Was darf einfacher sein)
  day10IdentityVision?: string; // Tag 10: Reset-Abschluss & Vision für das Weitergehen
  day10AnchoredPractice?: string; // Tag 10: Der eine Anker für die nächsten 30 Tage
  selectedChallengeIds?: string[];
  customChallenges?: ResetCustomChallenge[];
  gameProgress?: ResetGameProgress;
  awardedHabitXp?: Record<string, number>;
}

export type ResetGameStat = 'body' | 'mind' | 'discipline' | 'connection';

export interface ResetCustomChallenge {
  id: string;
  title: string;
  stat: ResetGameStat;
}

export interface ResetGameProgress {
  xp: Record<ResetGameStat, number>;
  awardedMissions: string[];
  completedMissionsByDate: Record<string, string[]>;
  sportXpAwardedDates?: string[];
}

export type SportActivityType = 'walking' | 'running' | 'yoga' | 'other';

export interface SportLog {
  id: string;
  date: string;
  type: SportActivityType;
  durationMinutes?: number;
  distanceKm?: number;
  note?: string;
  linkedValueId?: string;
  linkedSkillId?: string;
  resetMissionId?: string;
}

export interface BodyPhoto {
  id: string;
  date: string;
  storagePath: string;
}

export interface ShadowPattern {
  id: string;
  title: string;
  signs?: string;
  direction?: string;
  situations?: string;
  helpfulFunction?: string;
  beliefHypothesis?: string;
  supportNeed?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShadowObservation {
  id: string;
  patternId: string;
  date: string; // YYYY-MM-DD
  situation?: string;
  noticedExperience?: string;
  helpfulFunctionOrCost?: string;
  beliefHypothesis?: string;
  nextStep?: string;
  reflection?: string;
  transferredToTodayDate?: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

/** Aufgenommener Wert und Light Skill. Beide starten auf Stufe 1. */
export interface ValuePathAdoption {
  lessonId: string;
  valueId: string;
  skillId: string;
  adoptedAt: string;
  valueLevel: number;
  skillLevel: number;
}

export interface ValuePathState {
  adopted: ValuePathAdoption[];
  /** Karte auf „Später“ gelegt. Der Samen wartet, ohne Mahnung. */
  deferredLessonIds?: string[];
}

export interface RootedState {
  version: number;
  theme: AppTheme;
  language: Language;
  appMode?: AppMode; // 'minimal' | 'dashboard'
  items: TimelineItem[];
  goals: Goal[];
  habits: Habit[];
  commitments: Commitment[]; // Neues Commitments-System
  visionItems: VisionItem[]; // Vision & Identity Board
  identity: IdentityProfile;
  aiSettings: AiSettings;
  chatMessages?: ChatMessage[];
  googleCalendar?: GoogleCalendarSettings;
  supabaseSettings?: SupabaseSettings;
  checkIns: Record<string, DailyCheckIn>;
  reviews: Record<string, DailyReview>;
  activeDays: string[]; // Liste besuchter Tage (YYYY-MM-DD) für das Baumwachstum
  hasCompletedOnboarding?: boolean;
  hasSeenAccountPrompt?: boolean;
  marketingConsent?: { granted: boolean; at: string };
  todayFocusStep?: string;
  todos?: DayTodo[];
  customSkills?: SkillNode[];
  /** Optional Werte-Pfad. Fehlt bei älteren Ständen. Version bleibt 1. */
  valuePath?: ValuePathState;
  resetSettings?: ResetSettings; // 10-Tage-Reset Begleitung
  bookProgress?: Record<string, import('./book').ReadingProgress>; // Fortschritt im Buch & Quests
  lernwelt?: import('./lernwelt').LernweltUserState; // Lernwelt: Lektionen, Themen-Regal & Reset-Videos
  seenGuides?: Record<string, boolean>; // Status der seitenbezogenen Willkommens-Touren (today, reset, habits, goals, tree, book)
  shadowPatterns?: ShadowPattern[];
  shadowObservations?: ShadowObservation[];
  sportLogs?: SportLog[];
  bodyPhotos?: BodyPhoto[];
  lastModifiedAt?: string;
  fieldModifiedAt?: Record<string, string>;
  aiConsent?: { provider: string; consentedAt: string; whisperConsented?: boolean };
  aiFeedbackLog?: Array<{ id: string; date: string; reason: string; updatedAt?: string }>;
}

export * from './book';
export * from './lernwelt';
