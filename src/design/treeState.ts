/** Growth of the compass tree, from the Reset day and today's routines. Pure. */

export interface TreeStateInput {
  /** Current Reset day. 0 if none has started. Values above 10 are clamped. */
  resetDay: number;
  /** Done ÷ total of today's scheduled routines. 0 when there are none. */
  routineShare: number;
  prefersReducedMotion: boolean;
}

export interface TreeState {
  growth: number;
  crownActive: boolean;
  rootsActive: boolean;
  wind: boolean;
}

function normalizeResetDay(resetDay: number): number {
  if (!Number.isFinite(resetDay) || resetDay < 1) return 0;
  return Math.min(10, Math.floor(resetDay));
}

function normalizeRoutineShare(routineShare: number): number {
  if (!Number.isFinite(routineShare) || routineShare <= 0) return 0;
  return Math.min(1, routineShare);
}

export function treeState({
  resetDay,
  routineShare,
  prefersReducedMotion,
}: TreeStateInput): TreeState {
  const day = normalizeResetDay(resetDay);
  const share = normalizeRoutineShare(routineShare);
  const crownActive = day >= 10;
  const rootsActive = share === 1 && !crownActive;
  const growth = Math.min(100, Math.max(0, day - 1) * 10 + share * 10);

  return {
    growth,
    crownActive,
    rootsActive,
    wind: !prefersReducedMotion,
  };
}
