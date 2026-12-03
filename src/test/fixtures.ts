import type { Commitment, Habit, RootedState } from '../types';

export function habit(partial: Partial<Habit> & Pick<Habit, 'id'>): Habit {
  return {
    title: 'Gewohnheit',
    frequency: 'daily',
    completedDates: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

export function commitment(
  partial: Partial<Commitment> & Pick<Commitment, 'id'>
): Commitment {
  return {
    title: 'Verpflichtung',
    reasonWhy: 'Weil es zählt',
    frequency: 'daily',
    status: 'active',
    smallVersion: 'Ein Satz',
    returnPlan: 'Morgen wieder einsteigen',
    logs: {},
    createdAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

export function baseState(overrides: Partial<RootedState> = {}): RootedState {
  return {
    version: 1,
    theme: 'natural',
    language: 'de',
    appMode: 'minimal',
    items: [],
    goals: [],
    habits: [],
    commitments: [],
    visionItems: [],
    identity: {
      name: '',
      values: [],
      targetIdentity: '',
      currentIdentity: '',
      empoweringBeliefs: '',
      limitingBeliefs: '',
      longTermVision: '',
    },
    aiSettings: { provider: 'openrouter' },
    chatMessages: [],
    googleCalendar: { connected: false },
    checkIns: {},
    reviews: {},
    activeDays: ['2026-01-01'],
    ...overrides,
  };
}

export function completionDates(count: number): string[] {
  return Array.from({ length: count }, (_, index) => {
    const day = String(index + 1).padStart(2, '0');
    return `2026-06-${day}`;
  });
}
