import { VALUE_PATH_CATALOG, type ValuePathEntry } from '../data/valuePathCatalog';
import type { ValuePathAdoption, ValuePathState } from '../types';

/** W3–W5 folgen später: Routinen-Vorschlag, Nachbar-Leuchten, Wachstum über Stufe 1. */

export const VALUE_PATH_START_LEVEL = 1;
export const VALUE_PATH_SEED_PREVIEW = 3;

/** A future day without a catalogue row uses one of these ids to show the calm follow state. */
const DAY_LESSON_ID = /^(?:reset-video-day|value-day)-\d+$/;

export interface LessonCompletion {
  lessonProgress?: Record<string, { isCompleted?: boolean } | undefined>;
  videoProgress?: Record<string, { isCompleted?: boolean } | undefined>;
}

export interface SpiegelungAdopted {
  entry: ValuePathEntry;
  valueLevel: number;
  skillLevel: number;
}

export interface SpiegelungModel {
  adopted: SpiegelungAdopted[];
  seeds: ValuePathEntry[];
  hiddenSeedCount: number;
  follows: boolean;
}

export type ValueOffer =
  | { kind: 'card'; lessonId: string }
  | { kind: 'follows' }
  | { kind: 'none' };

export function orderedValuePath(entries: readonly ValuePathEntry[]): ValuePathEntry[] {
  return [...entries].sort((a, b) => a.order - b.order || a.lessonId.localeCompare(b.lessonId));
}

export function entryByLessonId(
  entries: readonly ValuePathEntry[],
  lessonId: string
): ValuePathEntry | undefined {
  return entries.find((entry) => entry.lessonId === lessonId);
}

export function isLessonUnlocked(
  completion: LessonCompletion | undefined,
  lessonId: string
): boolean {
  if (!lessonId) return false;
  return Boolean(
    completion?.lessonProgress?.[lessonId]?.isCompleted ||
      completion?.videoProgress?.[lessonId]?.isCompleted
  );
}

export function isValueAdopted(path: ValuePathState | undefined, lessonId: string): boolean {
  return Boolean(path?.adopted.some((item) => item.lessonId === lessonId));
}

export function canAdoptValue(
  path: ValuePathState | undefined,
  completion: LessonCompletion | undefined,
  lessonId: string
): boolean {
  if (isValueAdopted(path, lessonId)) return false;
  return isLessonUnlocked(completion, lessonId);
}

function emptyPath(): ValuePathState {
  return { adopted: [] };
}

export function adoptValuePath(
  path: ValuePathState | undefined,
  entry: ValuePathEntry,
  adoptedAt: string
): ValuePathState {
  const current = path ?? emptyPath();
  if (current.adopted.some((item) => item.lessonId === entry.lessonId)) return current;
  const adopted: ValuePathAdoption = {
    lessonId: entry.lessonId,
    valueId: entry.value.id,
    skillId: entry.skill.id,
    adoptedAt,
    valueLevel: VALUE_PATH_START_LEVEL,
    skillLevel: VALUE_PATH_START_LEVEL,
  };
  const deferredLessonIds = (current.deferredLessonIds ?? []).filter((id) => id !== entry.lessonId);
  return {
    adopted: [...current.adopted, adopted],
    ...(deferredLessonIds.length ? { deferredLessonIds } : {}),
  };
}

export function deferValuePath(path: ValuePathState | undefined, lessonId: string): ValuePathState {
  const current = path ?? emptyPath();
  if (current.adopted.some((item) => item.lessonId === lessonId)) return current;
  const deferred = current.deferredLessonIds ?? [];
  if (deferred.includes(lessonId)) return current;
  return { ...current, deferredLessonIds: [...deferred, lessonId] };
}

function levelOrStart(level: number | undefined): number {
  return typeof level === 'number' && Number.isFinite(level) && level >= 1 ? Math.floor(level) : VALUE_PATH_START_LEVEL;
}

export function spiegelungModel(
  entries: readonly ValuePathEntry[],
  path: ValuePathState | undefined,
  expanded: boolean
): SpiegelungModel {
  const ordered = orderedValuePath(entries);
  const adoptedByLesson = new Map((path?.adopted ?? []).map((item) => [item.lessonId, item]));
  const adopted = ordered
    .filter((entry) => adoptedByLesson.has(entry.lessonId))
    .map((entry) => {
      const record = adoptedByLesson.get(entry.lessonId)!;
      return {
        entry,
        valueLevel: levelOrStart(record.valueLevel),
        skillLevel: levelOrStart(record.skillLevel),
      };
    });
  const unadopted = ordered.filter((entry) => !adoptedByLesson.has(entry.lessonId));
  const seeds = expanded ? unadopted : unadopted.slice(0, VALUE_PATH_SEED_PREVIEW);
  return {
    adopted,
    seeds,
    hiddenSeedCount: expanded ? 0 : Math.max(0, unadopted.length - seeds.length),
    follows: ordered.length > 0 && unadopted.length === 0,
  };
}

/**
 * What to show after a lesson is marked complete.
 * Unrelated lessons stay quiet. A day id with no catalogue row shows the follow state.
 * A deferred card does not pop again.
 */
export function offerForCompletedLesson(
  entries: readonly ValuePathEntry[],
  path: ValuePathState | undefined,
  lessonId: string
): ValueOffer {
  const entry = entryByLessonId(entries, lessonId);
  if (entry) {
    if (isValueAdopted(path, entry.lessonId)) return { kind: 'none' };
    if (path?.deferredLessonIds?.includes(entry.lessonId)) return { kind: 'none' };
    return { kind: 'card', lessonId: entry.lessonId };
  }
  if (DAY_LESSON_ID.test(lessonId)) return { kind: 'follows' };
  return { kind: 'none' };
}

export function catalogOffer(path: ValuePathState | undefined, lessonId: string): ValueOffer {
  return offerForCompletedLesson(VALUE_PATH_CATALOG, path, lessonId);
}

function storedLevel(value: unknown): number {
  return levelOrStart(typeof value === 'number' ? value : undefined);
}

export function normalizeValuePath(raw: unknown): ValuePathState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const record = raw as Record<string, unknown>;
  const adopted: ValuePathAdoption[] = [];
  if (Array.isArray(record.adopted)) {
    for (const item of record.adopted) {
      if (!item || typeof item !== 'object') continue;
      const row = item as Record<string, unknown>;
      if (
        typeof row.lessonId !== 'string' ||
        typeof row.valueId !== 'string' ||
        typeof row.skillId !== 'string' ||
        typeof row.adoptedAt !== 'string'
      ) {
        continue;
      }
      adopted.push({
        lessonId: row.lessonId,
        valueId: row.valueId,
        skillId: row.skillId,
        adoptedAt: row.adoptedAt,
        valueLevel: storedLevel(row.valueLevel),
        skillLevel: storedLevel(row.skillLevel),
      });
    }
  }
  const deferredLessonIds = Array.isArray(record.deferredLessonIds)
    ? record.deferredLessonIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : [];
  if (adopted.length === 0 && deferredLessonIds.length === 0) return undefined;
  return {
    adopted,
    ...(deferredLessonIds.length ? { deferredLessonIds } : {}),
  };
}
