import { guidedDays } from './dialogue';

// The order follows the skill IDs, independently of the tree's display order.
const firstDay: Record<string, number> = {
  'skill-grounding': 2, 'skill-selfcare': 3, 'skill-consistency': 4,
  'skill-return': 5, 'skill-brotherhood': 7, 'skill-focus-action': 8,
  'skill-morning': 9, 'skill-evening': 10, 'skill-values': 12,
  'skill-youtube': 13, 'skill-book': 14,
};

export function progression(day: number) {
  const active = day >= 1 && day <= guidedDays;
  const from = (start: number) => !active || day >= start;
  return {
    active, day, presence: from(2), routines: from(3), today: from(4),
    character: from(7), insights: from(8), values: from(12),
    fresh: (id: string) => active && day === firstDay[id],
    skill: (id: string) => from(firstDay[id] ?? 1),
    page: (id: number) => from([1,4,2,1,7,1][id] ?? 1),
  };
}
