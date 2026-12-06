import {
  Habit,
  Language,
  ResetCustomChallenge,
  ResetGameProgress,
  ResetGameStat,
} from '../types';
import {
  getCompletedStepsOnDate,
  toggleAllHabitStepsOnDate,
  toggleHabitStep,
} from './habitSteps';
import { getResetGameProgress, RESET_CHALLENGES } from './resetGame';

// OFFEN: Lasse entscheidet – Anzeige versteckt, Daten bleiben
export const SHOW_GAME_STATS = false;

export function isHabitFullyCompletedOnDate(habit: Habit, date: string): boolean {
  return (
    habit.completedDates.includes(date) &&
    !habit.miniCompletedDates?.includes(date)
  );
}

export function toggleHabitFullOnDate(habit: Habit, date: string): Habit {
  if (isHabitFullyCompletedOnDate(habit, date)) {
    if (habit.steps?.length) return toggleAllHabitStepsOnDate(habit, date);
    return {
      ...habit,
      completedDates: habit.completedDates.filter((completedDate) => completedDate !== date),
      miniCompletedDates: habit.miniCompletedDates?.filter(
        (miniDate) => miniDate !== date
      ),
    };
  }

  if (habit.steps?.length) {
    const miniCompletedDates = (habit.miniCompletedDates || []).filter(
      (miniDate) => miniDate !== date
    );
    const completedDates = habit.completedDates.filter(
      (completedDate) => completedDate !== date
    );
    return toggleAllHabitStepsOnDate(
      { ...habit, completedDates, miniCompletedDates },
      date
    );
  }

  return {
    ...habit,
    completedDates: habit.completedDates.includes(date)
      ? habit.completedDates
      : [...habit.completedDates, date],
    miniCompletedDates: habit.miniCompletedDates?.filter(
      (miniDate) => miniDate !== date
    ),
  };
}

export function toggleHabitStepToFull(
  habit: Habit,
  date: string,
  stepId: string
): Habit {
  const updated = toggleHabitStep(habit, date, stepId);
  const steps = updated.steps || [];
  const completedSteps = getCompletedStepsOnDate(updated, date);
  const allStepsComplete =
    steps.length > 0 && steps.every((step) => completedSteps.includes(step.id));
  if (!allStepsComplete || !updated.miniCompletedDates?.includes(date)) return updated;

  return {
    ...updated,
    miniCompletedDates: updated.miniCompletedDates.filter(
      (miniDate) => miniDate !== date
    ),
  };
}

export type HabitGameXpCompletion = 'full' | 'mini';

export interface HabitGameXpResult {
  gameProgress: ResetGameProgress;
  awardedHabitXp: Record<string, number>;
}

export function getHabitGameStat(routineType?: string): ResetGameStat {
  switch (routineType) {
    case 'wellbeing':
    case 'grounding':
      return 'body';
    case 'personal':
    case 'clarity':
      return 'mind';
    case 'work':
    case 'business':
    case 'abstinence':
      return 'discipline';
    case 'connection':
      return 'connection';
    default:
      return 'discipline';
  }
}

export function getHabitGameStatLabel(stat: ResetGameStat, language: Language): string {
  const labels: Record<ResetGameStat, Record<Language, string>> = {
    body: { de: 'Körper', en: 'Body', lv: 'Ķermenis' },
    mind: { de: 'Geist', en: 'Mind', lv: 'Prāts' },
    discipline: { de: 'Disziplin', en: 'Discipline', lv: 'Disciplīna' },
    connection: { de: 'Verbindung', en: 'Connection', lv: 'Saikne' },
  };
  return labels[stat][language];
}

export function awardHabitGameXp(
  progress: ResetGameProgress | undefined,
  awardedHabitXp: Record<string, number> | undefined,
  habitId: string,
  routineType: string | undefined,
  date: string,
  completion: HabitGameXpCompletion,
  customChallenges: ResetCustomChallenge[] = []
): HabitGameXpResult {
  const current = getResetGameProgress(progress);
  const awards = { ...awardedHabitXp };
  const isResetMission =
    RESET_CHALLENGES.some((challenge) => challenge.habitId === habitId) ||
    customChallenges.some((challenge) => challenge.id === habitId);
  if (isResetMission) {
    return { gameProgress: current, awardedHabitXp: awards };
  }

  const awardKey = `${date}:${habitId}`;
  const previousAward = awards[awardKey] || 0;
  const targetAward = completion === 'mini' ? 2 : 5;
  const additionalXp = Math.max(0, targetAward - previousAward);
  const dailyXp = Object.entries(awards).reduce(
    (total, [key, amount]) =>
      key.startsWith(`${date}:`) && Number.isFinite(amount) && amount > 0
        ? total + amount
        : total,
    0
  );
  const xpToAward = Math.min(additionalXp, Math.max(0, 25 - dailyXp));

  if (xpToAward > 0) {
    awards[awardKey] = previousAward + xpToAward;
    current.xp[getHabitGameStat(routineType)] += xpToAward;
  }

  return { gameProgress: current, awardedHabitXp: awards };
}
