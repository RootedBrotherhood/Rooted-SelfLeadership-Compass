import { BodyPhoto, ResetCustomChallenge, ResetGameProgress, SportLog } from '../types';
import { RESET_CHALLENGES, getResetGameProgress } from './resetGame';

export interface SportLogResult {
  sportLogs: SportLog[];
  gameProgress: ResetGameProgress;
}

function isBodyMission(missionId: string, customChallenges: ResetCustomChallenge[]): boolean {
  const challenge = RESET_CHALLENGES.find((item) => item.id === missionId);
  if (challenge) return challenge.stat === 'body';
  return customChallenges.some((item) => item.id === missionId && item.stat === 'body');
}

function isAlreadyAwardedBodyMission(
  progress: ResetGameProgress,
  date: string,
  missionId: string,
  customChallenges: ResetCustomChallenge[]
): boolean {
  return (
    isBodyMission(missionId, customChallenges) &&
    progress.awardedMissions.includes(`${date}:${missionId}`)
  );
}

export function addSportLog(
  sportLogs: SportLog[],
  entry: SportLog,
  progress?: ResetGameProgress,
  customChallenges: ResetCustomChallenge[] = []
): SportLogResult {
  const currentProgress = getResetGameProgress(progress);
  if (sportLogs.some((log) => log.id === entry.id)) {
    return { sportLogs, gameProgress: currentProgress };
  }

  const nextSportLogs = [...sportLogs, entry];
  const alreadyAwardedToday = currentProgress.sportXpAwardedDates?.includes(entry.date);
  const documentsBodyMission =
    !!entry.resetMissionId &&
    isAlreadyAwardedBodyMission(
      currentProgress,
      entry.date,
      entry.resetMissionId,
      customChallenges
    );

  if (alreadyAwardedToday || documentsBodyMission) {
    return { sportLogs: nextSportLogs, gameProgress: currentProgress };
  }

  return {
    sportLogs: nextSportLogs,
    gameProgress: {
      ...currentProgress,
      xp: { ...currentProgress.xp, body: currentProgress.xp.body + 5 },
      sportXpAwardedDates: [...(currentProgress.sportXpAwardedDates || []), entry.date],
    },
  };
}

export function deleteSportLog(sportLogs: SportLog[], id: string): SportLog[] {
  return sportLogs.filter((log) => log.id !== id);
}

export function addBodyPhoto(photos: BodyPhoto[], photo: BodyPhoto): BodyPhoto[] {
  return photos.some((item) => item.id === photo.id) ? photos : [...photos, photo];
}

export function deleteBodyPhoto(photos: BodyPhoto[], id: string): BodyPhoto[] {
  return photos.filter((photo) => photo.id !== id);
}

export interface WeeklySportSummary {
  weekStart: string;
  durationMinutes: number;
  distanceKm: number;
  entries: number;
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getWeeklySportSummary(sportLogs: SportLog[], weekCount = 6): WeeklySportSummary[] {
  const currentWeek = new Date();
  currentWeek.setHours(0, 0, 0, 0);
  currentWeek.setDate(currentWeek.getDate() - ((currentWeek.getDay() + 6) % 7));

  const weeks = Array.from({ length: weekCount }, (_, index) => {
    const start = new Date(currentWeek);
    start.setDate(start.getDate() - (weekCount - index - 1) * 7);
    return {
      weekStart: localDateString(start),
      durationMinutes: 0,
      distanceKm: 0,
      entries: 0,
    };
  });
  const byWeek = new Map(weeks.map((week) => [week.weekStart, week]));

  sportLogs.forEach((log) => {
    const [year, month, day] = log.date.split('-').map(Number);
    const start = new Date(year, month - 1, day);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const week = byWeek.get(localDateString(start));
    if (!week) return;
    week.durationMinutes += log.durationMinutes || 0;
    week.distanceKm += log.distanceKm || 0;
    week.entries += 1;
  });

  return weeks;
}
