import { Habit } from '../types';

/**
 * Prüft, ob eine Gewohnheit an einem bestimmten Datum erledigt wurde
 * (regulär oder über die 2-Minuten-Mini-Version).
 */
export function isHabitDoneOnDate(habit: Habit, date: string): boolean {
  return (
    habit.completedDates.includes(date) ||
    Boolean(habit.miniCompletedDates?.includes(date))
  );
}

/**
 * Prüft, ob eine Gewohnheit an einem bestimmten Datum als 2-Minuten-Mini-Version erledigt wurde.
 */
export function isHabitMiniDoneOnDate(habit: Habit, date: string): boolean {
  return Boolean(habit.miniCompletedDates?.includes(date));
}

/**
 * Gibt die IDs der am angegebenen Datum erledigten Teilschritte zurück,
 * gefiltert auf die aktuell in der Gewohnheit vorhandenen Schritte.
 */
export function getCompletedStepsOnDate(habit: Habit, date: string): string[] {
  const rawCompleted = habit.stepCompletions?.[date] || [];
  if (!habit.steps || habit.steps.length === 0) {
    return [];
  }
  const validStepIds = new Set(habit.steps.map((s) => s.id));
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of rawCompleted) {
    if (validStepIds.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

/**
 * Synchronisiert `stepCompletions[date]` und `completedDates` anhand der erledigten Step-IDs.
 */
export function syncCompletedDatesFromSteps(
  habit: Habit,
  date: string,
  nextStepIdsForDate: string[]
): Habit {
  const steps = habit.steps || [];
  const validStepIds = new Set(steps.map((s) => s.id));
  const sanitizedIds =
    steps.length > 0
      ? Array.from(new Set(nextStepIdsForDate.filter((id) => validStepIds.has(id))))
      : Array.from(new Set(nextStepIdsForDate));

  const nextStepCompletions: Record<string, string[]> = {
    ...(habit.stepCompletions || {}),
    [date]: sanitizedIds,
  };

  let nextCompletedDates = [...habit.completedDates];

  if (steps.length > 0) {
    const completedSet = new Set(sanitizedIds);
    const allStepsDone = steps.every((step) => completedSet.has(step.id));
    const isMiniDone = Boolean(habit.miniCompletedDates?.includes(date));

    if (allStepsDone) {
      if (!nextCompletedDates.includes(date)) {
        nextCompletedDates.push(date);
      }
    } else if (!isMiniDone) {
      nextCompletedDates = nextCompletedDates.filter((d) => d !== date);
    }
  }

  return {
    ...habit,
    stepCompletions: nextStepCompletions,
    completedDates: nextCompletedDates,
  };
}

/**
 * Schaltet einen einzelnen Teilschritt an einem Datum um und synchronisiert den Gesamtstatus.
 */
export function toggleHabitStep(habit: Habit, date: string, stepId: string): Habit {
  const currentIds = getCompletedStepsOnDate(habit, date);
  const nextIds = currentIds.includes(stepId)
    ? currentIds.filter((id) => id !== stepId)
    : [...currentIds, stepId];

  return syncCompletedDatesFromSteps(habit, date, nextIds);
}

/**
 * Schaltet über die Haupt-Checkbox alle Teilschritte (und den Tagesstatus) einer Gewohnheit um.
 */
export function toggleAllHabitStepsOnDate(habit: Habit, date: string): Habit {
  const currentlyDone = isHabitDoneOnDate(habit, date);
  const steps = habit.steps || [];

  if (currentlyDone) {
    const nextStepCompletions: Record<string, string[]> = {
      ...(habit.stepCompletions || {}),
      [date]: [],
    };
    const nextCompletedDates = habit.completedDates.filter((d) => d !== date);
    const nextMiniCompletedDates = (habit.miniCompletedDates || []).filter(
      (d) => d !== date
    );

    return {
      ...habit,
      stepCompletions: nextStepCompletions,
      completedDates: nextCompletedDates,
      miniCompletedDates: nextMiniCompletedDates,
    };
  }

  const allStepIds = steps.map((s) => s.id);
  const nextStepCompletions: Record<string, string[]> = {
    ...(habit.stepCompletions || {}),
    [date]: allStepIds,
  };
  const nextCompletedDates = habit.completedDates.includes(date)
    ? [...habit.completedDates]
    : [...habit.completedDates, date];

  return {
    ...habit,
    stepCompletions: nextStepCompletions,
    completedDates: nextCompletedDates,
  };
}

/**
 * Schaltet die 2-Minuten-Mini-Version ("Heute reicht die Mini-Version") für ein Datum um (#12).
 */
export function toggleHabitMiniOnDate(habit: Habit, date: string): Habit {
  const currentMini = habit.miniCompletedDates || [];
  const isAlreadyMini = currentMini.includes(date);

  if (isAlreadyMini) {
    const nextMiniCompletedDates = currentMini.filter((d) => d !== date);
    const steps = habit.steps || [];
    const completedStepsOnDate = getCompletedStepsOnDate(habit, date);
    const allStepsCompleted =
      steps.length > 0 &&
      steps.every((step) => completedStepsOnDate.includes(step.id));

    const nextCompletedDates = allStepsCompleted
      ? habit.completedDates.includes(date)
        ? [...habit.completedDates]
        : [...habit.completedDates, date]
      : habit.completedDates.filter((d) => d !== date);

    return {
      ...habit,
      miniCompletedDates: nextMiniCompletedDates,
      completedDates: nextCompletedDates,
    };
  }

  const nextMiniCompletedDates = [...currentMini, date];
  const nextCompletedDates = habit.completedDates.includes(date)
    ? [...habit.completedDates]
    : [...habit.completedDates, date];

  return {
    ...habit,
    miniCompletedDates: nextMiniCompletedDates,
    completedDates: nextCompletedDates,
  };
}

/**
 * Berechnet `completedDates` und `stepCompletions` neu, wenn Teilschritte im Modal
 * hinzugefügt, gelöscht oder bearbeitet wurden.
 */
export function recalculateCompletedDatesForCurrentSteps(habit: Habit): Habit {
  const steps = habit.steps || [];
  const rawStepCompletions = habit.stepCompletions || {};
  const miniSet = new Set(habit.miniCompletedDates || []);

  if (steps.length === 0) {
    const mergedCompleted = Array.from(
      new Set([...habit.completedDates, ...(habit.miniCompletedDates || [])])
    );
    return {
      ...habit,
      completedDates: mergedCompleted,
    };
  }

  const validStepIds = new Set(steps.map((s) => s.id));
  const nextStepCompletions: Record<string, string[]> = {};
  const datesWithStepHistory = new Set(Object.keys(rawStepCompletions));
  const nextCompletedSet = new Set<string>();

  // Bestehende completedDates ohne stepCompletions-Eintrag bleiben unangetastet
  for (const date of habit.completedDates) {
    if (!datesWithStepHistory.has(date)) {
      nextCompletedSet.add(date);
    }
  }

  // Mini-Completions zählen immer als erledigt
  for (const date of miniSet) {
    nextCompletedSet.add(date);
  }

  // Daten mit stepCompletions-Historie anhand der aktuellen Schritte neu auswerten
  for (const [date, completedIds] of Object.entries(rawStepCompletions)) {
    const filteredIds = Array.from(
      new Set((completedIds || []).filter((id) => validStepIds.has(id)))
    );
    nextStepCompletions[date] = filteredIds;

    const completedForDateSet = new Set(filteredIds);
    const allStepsDone = steps.every((s) => completedForDateSet.has(s.id));
    if (allStepsDone || miniSet.has(date)) {
      nextCompletedSet.add(date);
    }
  }

  return {
    ...habit,
    stepCompletions: nextStepCompletions,
    completedDates: Array.from(nextCompletedSet),
  };
}

/**
 * Prüft, ob das Verknüpfen von `sourceHabitId` an `targetAnchorId` einen Zyklus erzeugen würde (#10).
 */
export function wouldCreateAnchorCycle(
  habits: Habit[],
  sourceHabitId: string,
  targetAnchorId?: string
): boolean {
  if (!targetAnchorId) {
    return false;
  }
  if (sourceHabitId === targetAnchorId) {
    return true;
  }

  const byId = new Map<string, Habit>(habits.map((h) => [h.id, h]));
  const visited = new Set<string>();
  let currentId: string | undefined = targetAnchorId;

  while (currentId) {
    if (currentId === sourceHabitId) {
      return true;
    }
    if (visited.has(currentId)) {
      // Bereits existierender Zyklus an anderer Stelle – nicht endlos laufen
      break;
    }
    visited.add(currentId);
    const currentHabit = byId.get(currentId);
    currentId = currentHabit?.anchorHabitId;
  }

  return false;
}

/**
 * Sortiert Gewohnheiten so, dass gestapelte Gewohnheiten (`anchorHabitId`) direkt nach
 * ihrer Anker-Kette erscheinen, während die ursprüngliche Reihenfolge ansonsten erhalten bleibt (#10).
 */
export function orderHabitsByStack(habits: Habit[]): Habit[] {
  if (habits.length <= 1) {
    return [...habits];
  }

  const byId = new Map<string, Habit>(habits.map((h) => [h.id, h]));
  const childrenByAnchor = new Map<string, Habit[]>();
  const roots: Habit[] = [];

  for (const habit of habits) {
    const anchorId = habit.anchorHabitId;
    const hasValidAnchor =
      Boolean(anchorId) &&
      anchorId !== habit.id &&
      byId.has(anchorId!) &&
      !wouldCreateAnchorCycle(habits, habit.id, anchorId);

    if (hasValidAnchor && anchorId) {
      const list = childrenByAnchor.get(anchorId) || [];
      list.push(habit);
      childrenByAnchor.set(anchorId, list);
    } else {
      roots.push(habit);
    }
  }

  const result: Habit[] = [];
  const visited = new Set<string>();

  const visit = (habit: Habit) => {
    if (visited.has(habit.id)) {
      return;
    }
    visited.add(habit.id);
    result.push(habit);
    const children = childrenByAnchor.get(habit.id) || [];
    for (const child of children) {
      visit(child);
    }
  };

  for (const root of roots) {
    visit(root);
  }

  // Fallback für Gewohnheiten, die Teil eines bereits bestehenden Zyklus waren
  for (const habit of habits) {
    if (!visited.has(habit.id)) {
      visit(habit);
    }
  }

  return result;
}
