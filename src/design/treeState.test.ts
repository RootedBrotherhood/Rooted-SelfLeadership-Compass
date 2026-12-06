import { describe, expect, it } from 'vitest';
import { treeState } from './treeState';

const still = (resetDay: number, routineShare: number, prefersReducedMotion = false) =>
  treeState({ resetDay, routineShare, prefersReducedMotion });

describe('treeState', () => {
  it('stays at the sprout when no Reset has started and nothing is done', () => {
    expect(still(0, 0)).toEqual({
      growth: 0,
      crownActive: false,
      rootsActive: false,
      wind: true,
    });
  });

  it('grows ten points per Reset day and ten for today\'s routine share', () => {
    expect(still(1, 0).growth).toBe(0);
    expect(still(1, 1).growth).toBe(10);
    expect(still(1, 0.5).growth).toBe(5);
    expect(still(2, 0).growth).toBe(10);
    expect(still(5, 0).growth).toBe(40);
    expect(still(5, 1).growth).toBe(50);
    expect(still(10, 0).growth).toBe(90);
    expect(still(10, 0.5).growth).toBe(95);
  });

  it('is exactly 100 on day 10 when every routine today is done', () => {
    expect(still(10, 1).growth).toBe(100);
    expect(still(15, 1).growth).toBe(100);
    expect(still(10, 0.999).growth).toBe(99.99);
  });

  it('clamps the day to 0 before the Reset and to 10 after it ends', () => {
    expect(still(-3, 1)).toMatchObject({ growth: 10, crownActive: false, rootsActive: true });
    expect(still(0.4, 0).growth).toBe(0);
    expect(still(11, 0)).toMatchObject({ growth: 90, crownActive: true, rootsActive: false });
    expect(still(Number.NaN, Number.NaN)).toMatchObject({ growth: 0, crownActive: false, rootsActive: false });
  });

  it('keeps crown and roots mutually exclusive, with the crown winning on day 10', () => {
    expect(still(9, 1)).toMatchObject({ crownActive: false, rootsActive: true });
    expect(still(10, 1)).toMatchObject({ crownActive: true, rootsActive: false });
    expect(still(10, 2)).toMatchObject({ crownActive: true, rootsActive: false, growth: 100 });
    expect(still(4, 0.25)).toMatchObject({ crownActive: false, rootsActive: false });
  });

  it('turns the wind off when reduced motion is requested', () => {
    expect(still(3, 0, true).wind).toBe(false);
    expect(still(3, 0, false).wind).toBe(true);
  });

  it('never lets both lights on, and keeps growth inside 0–100', () => {
    for (const day of [-1, 0, 1, 5, 9, 10, 11, 40]) {
      for (const share of [0, 0.25, 0.5, 1, 1.2]) {
        const state = still(day, share);
        expect(state.crownActive && state.rootsActive).toBe(false);
        expect(state.growth).toBeGreaterThanOrEqual(0);
        expect(state.growth).toBeLessThanOrEqual(100);
      }
    }
  });
});
