import { Language, ResetCustomChallenge, ResetGameProgress, ResetGameStat } from '../types';
import { getLocalDateString, parseLocalDate, shiftDateString } from './date';

export interface ResetChallenge {
  id: string;
  habitId: string;
  title: Record<Language, string>;
  stat: ResetGameStat | 'mind-connection';
  required: boolean;
  xp: number;
}

export const RESET_CHALLENGES: ResetChallenge[] = [
  {
    id: 'morning-routine',
    habitId: 'reset-habit-stillness',
    title: { de: 'Morgenroutine', en: 'Morning routine', lv: 'Rīta rutīna' },
    stat: 'discipline',
    required: true,
    xp: 30,
  },
  {
    id: 'evening-checkin',
    habitId: 'reset-habit-reflection',
    title: { de: 'Abend-Check-in', en: 'Evening check-in', lv: 'Vakara pārskats' },
    stat: 'mind-connection',
    required: true,
    xp: 24,
  },
  {
    id: 'clean-shield',
    habitId: 'reset-habit-abstinence',
    title: { de: 'Clean Shield', en: 'Clean Shield', lv: 'Tīrs vairogs' },
    stat: 'discipline',
    required: true,
    xp: 24,
  },
  {
    id: 'cold-shower',
    habitId: 'reset-challenge-cold-shower',
    title: { de: 'kalt duschen', en: 'cold shower', lv: 'auksta duša' },
    stat: 'body',
    required: false,
    xp: 10,
  },
  {
    id: 'reading',
    habitId: 'reset-challenge-reading',
    title: { de: '10 min lesen', en: 'read for 10 min', lv: 'lasīt 10 min' },
    stat: 'mind',
    required: false,
    xp: 10,
  },
  {
    id: 'yoga',
    habitId: 'reset-challenge-yoga',
    title: { de: '5 min Yoga', en: '5 min yoga', lv: '5 min joga' },
    stat: 'body',
    required: false,
    xp: 10,
  },
  {
    id: 'walk',
    habitId: 'reset-challenge-walk',
    title: { de: 'spazieren gehen', en: 'go for a walk', lv: 'doties pastaigā' },
    stat: 'body',
    required: false,
    xp: 10,
  },
  {
    id: 'breathing',
    habitId: 'reset-challenge-breathing',
    title: {
      de: '5 min atmen (am Fenster)',
      en: 'breathe for 5 min (by a window)',
      lv: '5 min elpot (pie loga)',
    },
    stat: 'mind',
    required: false,
    xp: 10,
  },
];

export const RESET_LEVEL_THRESHOLDS = [
  { title: 'Seedling', minXp: 0 },
  { title: 'Wurzel', minXp: 100 },
  { title: 'Stamm', minXp: 300 },
  { title: 'Krone', minXp: 600 },
] as const;

const EMPTY_XP: Record<ResetGameStat, number> = {
  body: 0,
  mind: 0,
  discipline: 0,
  connection: 0,
};

export function getResetGameProgress(progress?: ResetGameProgress): ResetGameProgress {
  return {
    xp: { ...EMPTY_XP, ...progress?.xp },
    awardedMissions: progress?.awardedMissions || [],
    completedMissionsByDate: progress?.completedMissionsByDate || {},
    ...(progress?.sportXpAwardedDates
      ? { sportXpAwardedDates: progress.sportXpAwardedDates }
      : {}),
  };
}

export function getResetLevel(totalXp: number): (typeof RESET_LEVEL_THRESHOLDS)[number] {
  return [...RESET_LEVEL_THRESHOLDS].reverse().find((level) => totalXp >= level.minXp)!;
}

export function getResetGameSummary(progress?: ResetGameProgress) {
  const game = getResetGameProgress(progress);
  const totalXp = Object.values(game.xp).reduce((total, xp) => total + xp, 0);
  return {
    xp: game.xp,
    totalXp,
    level: getResetLevel(totalXp),
    percentages: Object.fromEntries(
      Object.entries(game.xp).map(([stat, xp]) => [stat, Math.min(100, xp)])
    ) as Record<ResetGameStat, number>,
  };
}

function getWeekStart(date: string): string {
  const weekday = parseLocalDate(date).getDay();
  return shiftDateString(date, -((weekday + 6) % 7));
}

export function getResetStreakStatus(
  completedDays: number[] = [],
  currentDay?: number,
  startDate?: string,
  today = getLocalDateString()
): { streak: number; protectionUsed: boolean } {
  const completed = new Set(completedDays);
  const latest = Math.max(0, ...completedDays);
  const endDay = currentDay ?? latest;
  let streak = 0;
  const missedByWeek = new Map<string, number>();
  // Missed days never reset the streak. protectionUsed only feeds one quiet line.
  const currentWeek = getWeekStart(today);
  for (let day = 1; day <= endDay; day += 1) {
    if (completed.has(day)) {
      streak += 1;
    } else if (day < endDay) {
      const week = getWeekStart(shiftDateString(startDate || today, day - 1));
      missedByWeek.set(week, (missedByWeek.get(week) || 0) + 1);
    }
  }
  return { streak, protectionUsed: (missedByWeek.get(currentWeek) || 0) > 0 };
}

export function getResetStreak(
  completedDays: number[] = [],
  currentDay?: number,
  startDate?: string
): number {
  return getResetStreakStatus(completedDays, currentDay, startDate).streak;
}

function getMissionAwards(
  missionId: string,
  customChallenges: ResetCustomChallenge[] = []
): Partial<Record<ResetGameStat, number>> {
  const challenge = RESET_CHALLENGES.find((item) => item.id === missionId);
  if (challenge) {
    if (challenge.stat === 'mind-connection') {
      return { mind: challenge.xp / 2, connection: challenge.xp / 2 };
    }
    return { [challenge.stat]: challenge.xp };
  }
  const custom = customChallenges.find((item) => item.id === missionId);
  return custom ? { [custom.stat]: 5 } : {};
}

export function toggleResetMission(
  progress: ResetGameProgress | undefined,
  missionId: string,
  date: string,
  customChallenges: ResetCustomChallenge[] = []
): ResetGameProgress {
  const current = getResetGameProgress(progress);
  const completed = current.completedMissionsByDate[date] || [];
  const isCompleted = completed.includes(missionId);
  const completedMissionsByDate = {
    ...current.completedMissionsByDate,
    [date]: isCompleted
      ? completed.filter((id) => id !== missionId)
      : [...completed, missionId],
  };
  const awardKey = `${date}:${missionId}`;
  if (isCompleted || current.awardedMissions.includes(awardKey)) {
    return { ...current, completedMissionsByDate };
  }

  const xp = { ...current.xp };
  for (const [stat, amount] of Object.entries(
    getMissionAwards(missionId, customChallenges)
  ) as [ResetGameStat, number][]) {
    xp[stat] += amount;
  }
  return {
    xp,
    awardedMissions: [...current.awardedMissions, awardKey],
    completedMissionsByDate,
    ...(current.sportXpAwardedDates
      ? { sportXpAwardedDates: current.sportXpAwardedDates }
      : {}),
  };
}

export function getSelectedResetChallengeIds(selected?: string[]): string[] {
  const requiredIds = RESET_CHALLENGES.filter((item) => item.required).map((item) => item.id);
  return [...new Set([...requiredIds, ...(selected || []).filter((id) =>
    RESET_CHALLENGES.some((challenge) => challenge.id === id && !challenge.required)
  )])];
}
