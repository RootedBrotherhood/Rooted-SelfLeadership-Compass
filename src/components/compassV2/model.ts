import type { DailyCheckIn, DailyReview, Habit, RootedState, SkillNode } from '../../types';
import { days, defaultFigure, firstJourney, questions, skills, type Figure } from './catalog';
import { parseLocalDate } from '../../utils/date';

export interface Props {
  state: RootedState;
  userId?: string;
  tree: SkillNode[];
  onEditHabit: (id: string, patch: Partial<Omit<Habit, 'id' | 'completedDates' | 'miniCompletedDates' | 'stepCompletions'>>) => void;
  onAccount: () => void;
  onLanguage: (language: 'de' | 'en') => void;
  onValues: (values: string[]) => void;
  onToggleItem: (id: string) => void;
  onUpdateTodo: (id: string, text: string) => void;
  onSaveHabit: (habit: Partial<Habit>) => void;
  onToggleHabit: (id: string, date: string) => void;
  onToggleTodo: (id: string, date: string) => void;
  onAddTodo: (text: string, date: string) => void;
  onToggleMini: (id: string, date: string) => void;
  onToggleStep: (id: string, date: string, stepId: string) => void;
  onCheckIn: (entry: DailyCheckIn) => void;
  onReview: (entry: DailyReview) => void;
}

export type Task =
  | { kind: 'habit'; id: string }
  | { kind: 'focus' }
  | { kind: 'day'; index: number; original?: boolean }
  | { kind: 'skill' | 'guide' | 'story'; index: number };

export interface Log {
  task: Task;
  skillId?: string;
  mini?: boolean;
  outcome?: number;
}

export interface Visit {
  station: number;
  question: number;
  task?: Task;
  mini?: boolean;
  paused?: boolean;
  logs: Log[];
}

export interface Note {
  prompt?: string;
  date: string;
  question: number;
  text: string;
}

// Only data unique to V2 lives here. Core records always come from App.
export interface Extras {
  journeyEdition?: 2;
  visits: Record<string, Visit>;
  notes: Note[];
  explored?: string[];
  bookmarks: number[];
  figure: Figure;
  gifts: number[];
  landscape?: number;
  music?: { track: number; level: number };
  meditation?: { track: number; level: number; minutes: number; guided: boolean };
  start?: string;
  presence?: Record<string, number>;
  meetings?: { times: string[]; booked: string[] };

}

export const extrasKey = (userId?: string) => 'rooted.compass.extras.1.' + (userId || 'guest');

export function loadExtras(key: string) {
  const empty: Extras = { journeyEdition: 2, visits: {}, notes: [], bookmarks: [], figure: defaultFigure, gifts: [0] };
  try {
    const source = localStorage.getItem(key);
    if (!source) return { data: empty, writable: true };
    const data: Extras = JSON.parse(source);
    if (!data.visits || !data.figure || !Array.isArray(data.notes) ||
        !Array.isArray(data.bookmarks) || !Array.isArray(data.gifts)) throw new Error();
    if (!data.journeyEdition) {
      // Indexes in the original calendar referred to different questions and actions.
      const savedQuestion = (index: number) => questions.indexOf(firstJourney[index].question);
      for (const note of data.notes) note.question = savedQuestion(note.question);
      data.bookmarks = data.bookmarks.map(savedQuestion);
      for (const visit of Object.values(data.visits)) {
        if (visit.task?.kind === 'day') visit.task.original = true;
        for (const log of visit.logs) if (log.task.kind === 'day') log.task.original = true;
      }
      data.journeyEdition = 2;
    }
    return { data, writable: true };
  } catch {
    // Don't overwrite an unreadable record with an empty one.
    return { data: empty, writable: false };
  }
}

export function visitFor(extras: Extras, date: string): Visit {
  if (extras.visits[date]) return extras.visits[date];
  const previousDate = Object.keys(extras.visits).filter(d => d < date).sort().pop();
  const previous = previousDate && extras.visits[previousDate];
  const offset = extras.start ? Math.round((Date.parse(date) - Date.parse(extras.start)) / 86400000) : -1;
  const station = offset >= 0 ? offset : previous ? previous.station + 1 : 0;
  return { station, question: station % days.length, logs: [] };
}

const byId = new Map(skills.map(skill => [skill.id, skill]));

// Fixed skills follow the V2 tree. Personal skills keep their own names and use their zone's motif.
export function skillDisplay(node: SkillNode, catalog = byId) {
  const skill = catalog.get(node.id);
  return {
    id: node.id,
    title: node.custom || node.scope === 'personal' ? node.title : skill?.title ?? node.title,
    zone: skill?.zone ?? (node.zone === 'crown' ? 2 : node.zone === 'trunk' ? 1 : 0),
    icon: skill?.icon,
    detail: skill ? (skill.value === skill.title ? undefined : skill.value) : node.category,
  };
}

export function related(habit: Habit, skillId: string) {
  return habit.linkedSkillId === skillId || habit.linkedSkillIds?.includes(skillId);
}

export const taskId = (task: Task) =>
  task.kind + ('index' in task ? task.index : 'id' in task ? task.id : '');

export function skillFor(habit: Habit) {
  return habit.linkedSkillId || habit.linkedSkillIds?.[0];
}

export const weekOf = (station: number) => Math.min(4, Math.floor(station / 7));
export const dayLabel = (date: string, locale = 'de-DE') => parseLocalDate(date).toLocaleDateString(locale, {
  weekday: 'long', month: 'long', day: 'numeric',
});

export const skillId = (index: number) => skills[index].id;

export type Panel =
  | { kind: 'journal' | 'profile' | 'feedback' | 'routines' | 'all' | 'prologue' | 'story' | 'outcome' | 'checkIn'
      | 'review' | 'task' | 'pause' | 'done' | 'plan' | 'name' | 'week' | 'about' | 'landscapes' | 'presence' | 'game' | 'cohort' | 'meetings' | 'values' | 'music' }
  | { kind: 'voice'; starts: string }
  | { kind: 'habit' | 'history' | 'value'; id: string }
  | { kind: 'editHabit'; id: string; seed?: {skill:string;title:string} }
  | { kind: 'reading'; index: number }
  | { kind: 'accompaniment' }
  | { kind: 'lesson'; index:number; stage?:number; choice?:number }
  | { kind: 'lenses'; index:number }
  | { kind: 'note' | 'deleteNote'; date: string; question: number }
  | { kind: 'branch' | 'guide' | 'room' | 'person'; index: number };
