import { describe, expect, it } from 'vitest';
import { habit } from '../test/fixtures';
import {
  getCompletedStepsOnDate,
  isHabitDoneOnDate,
  isHabitMiniDoneOnDate,
  orderHabitsByStack,
  recalculateCompletedDatesForCurrentSteps,
  syncCompletedDatesFromSteps,
  toggleAllHabitStepsOnDate,
  toggleHabitMiniOnDate,
  toggleHabitStep,
  wouldCreateAnchorCycle,
} from './habitSteps';

describe('habitSteps (#9 sub-steps, #10 habit stacking, #11 implementation intention fields, #12 2-minute mini version)', () => {
  const date = '2026-05-10';

  it('tracks step completions and automatically marks the habit done when all steps are checked (#9)', () => {
    let h = habit({
      id: 'h-steps',
      steps: [
        { id: 's1', title: 'Matte ausrollen', order: 0 },
        { id: 's2', title: '5 Minuten dehnen', order: 1 },
        { id: 's3', title: 'Wasser trinken', order: 2 },
      ],
    });

    expect(getCompletedStepsOnDate(h, date)).toEqual([]);
    expect(isHabitDoneOnDate(h, date)).toBe(false);

    h = toggleHabitStep(h, date, 's1');
    expect(getCompletedStepsOnDate(h, date)).toEqual(['s1']);
    expect(isHabitDoneOnDate(h, date)).toBe(false);

    h = toggleHabitStep(h, date, 's2');
    expect(getCompletedStepsOnDate(h, date)).toEqual(['s1', 's2']);
    expect(isHabitDoneOnDate(h, date)).toBe(false);

    // Letzter Teilschritt -> Gewohnheit wird für den Tag erledigt markiert
    h = toggleHabitStep(h, date, 's3');
    expect(getCompletedStepsOnDate(h, date)).toEqual(['s1', 's2', 's3']);
    expect(isHabitDoneOnDate(h, date)).toBe(true);
    expect(h.completedDates).toContain(date);

    // Einen Schritt wieder abwählen -> Gewohnheit ist nicht mehr vollständig erledigt
    h = toggleHabitStep(h, date, 's2');
    expect(getCompletedStepsOnDate(h, date)).toEqual(['s1', 's3']);
    expect(isHabitDoneOnDate(h, date)).toBe(false);
    expect(h.completedDates).not.toContain(date);
  });

  it('toggles all steps at once via parent checkbox (#9)', () => {
    let h = habit({
      id: 'h-all',
      steps: [
        { id: 's1', title: 'Schritt 1', order: 0 },
        { id: 's2', title: 'Schritt 2', order: 1 },
      ],
    });

    h = toggleAllHabitStepsOnDate(h, date);
    expect(isHabitDoneOnDate(h, date)).toBe(true);
    expect(getCompletedStepsOnDate(h, date)).toEqual(['s1', 's2']);

    h = toggleAllHabitStepsOnDate(h, date);
    expect(isHabitDoneOnDate(h, date)).toBe(false);
    expect(getCompletedStepsOnDate(h, date)).toEqual([]);
  });

  it('recalculates completedDates cleanly when steps are added or deleted (#9)', () => {
    const hWithHistory = habit({
      id: 'h-recalc',
      completedDates: ['2026-05-01', date],
      steps: [
        { id: 's1', title: 'Schritt 1', order: 0 },
        { id: 's2', title: 'Schritt 2', order: 1 },
        { id: 's3', title: 'Neuer Schritt 3', order: 2 },
      ],
      stepCompletions: {
        [date]: ['s1', 's2', 'deleted-step'],
      },
    });

    // Da s3 noch nicht erledigt ist, ist `date` nicht mehr komplett, aber 2026-05-01 (ohne Step-Historie) bleibt erhalten
    const afterAddingStep = recalculateCompletedDatesForCurrentSteps(hWithHistory);
    expect(afterAddingStep.completedDates).toEqual(['2026-05-01']);
    expect(afterAddingStep.stepCompletions?.[date]).toEqual(['s1', 's2']);

    // Wenn s3 wieder entfernt wird, sind alle verbleibenden Schritte (s1, s2) für `date` erledigt
    const afterRemovingStep = recalculateCompletedDatesForCurrentSteps({
      ...afterAddingStep,
      steps: [
        { id: 's1', title: 'Schritt 1', order: 0 },
        { id: 's2', title: 'Schritt 2', order: 1 },
      ],
    });
    expect(afterRemovingStep.completedDates).toContain('2026-05-01');
    expect(afterRemovingStep.completedDates).toContain(date);
  });

  it('supports 2-minute mini version completion even when not all steps are done (#12)', () => {
    let h = habit({
      id: 'h-mini',
      smallVersion: '2 Minuten ruhig atmen',
      steps: [
        { id: 's1', title: 'Schritt 1', order: 0 },
        { id: 's2', title: 'Schritt 2', order: 1 },
      ],
    });

    h = toggleHabitMiniOnDate(h, date);
    expect(isHabitMiniDoneOnDate(h, date)).toBe(true);
    expect(isHabitDoneOnDate(h, date)).toBe(true);
    expect(h.completedDates).toContain(date);

    // Einen einzelnen Schritt abhaken darf den Mini-Abschluss nicht überschreiben
    h = syncCompletedDatesFromSteps(h, date, ['s1']);
    expect(isHabitDoneOnDate(h, date)).toBe(true);
    expect(isHabitMiniDoneOnDate(h, date)).toBe(true);

    // Mini-Version wieder abwählen -> da nur s1 von [s1, s2] erledigt ist, wird auch completedDates entfernt
    h = toggleHabitMiniOnDate(h, date);
    expect(isHabitMiniDoneOnDate(h, date)).toBe(false);
    expect(isHabitDoneOnDate(h, date)).toBe(false);
  });

  it('detects cycles in habit stacking (#10)', () => {
    const h1 = habit({ id: 'h1', title: 'Kaffee kochen' });
    const h2 = habit({ id: 'h2', title: 'Wasser trinken', anchorHabitId: 'h1' });
    const h3 = habit({ id: 'h3', title: 'Tagebuch', anchorHabitId: 'h2' });
    const habits = [h1, h2, h3];

    expect(wouldCreateAnchorCycle(habits, 'h1', 'h1')).toBe(true);
    expect(wouldCreateAnchorCycle(habits, 'h1', 'h2')).toBe(true);
    expect(wouldCreateAnchorCycle(habits, 'h1', 'h3')).toBe(true);
    expect(wouldCreateAnchorCycle(habits, 'h3', 'h1')).toBe(false);
    expect(wouldCreateAnchorCycle(habits, 'h1', undefined)).toBe(false);
  });

  it('orders habits by their stacking chain while preserving relative order and handling missing anchors (#10)', () => {
    const standalone = habit({ id: 'standalone', title: 'Abendspaziergang' });
    const follower2 = habit({ id: 'f2', title: 'Meditation', anchorHabitId: 'f1' });
    const rootAnchor = habit({ id: 'root', title: 'Aufstehen' });
    const follower1 = habit({ id: 'f1', title: 'Wasser trinken', anchorHabitId: 'root' });
    const orphanAnchor = habit({
      id: 'orphan',
      title: 'Lesen',
      anchorHabitId: 'deleted-habit-id',
      anchorMoment: 'Nach dem Abendessen',
      plannedTime: '20:00',
      plannedPlace: 'Sessel',
    });

    const ordered = orderHabitsByStack([
      standalone,
      follower2,
      rootAnchor,
      follower1,
      orphanAnchor,
    ]);

    expect(ordered.map((h) => h.id)).toEqual([
      'standalone',
      'root',
      'f1',
      'f2',
      'orphan',
    ]);
  });
});
