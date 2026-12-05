import { describe, expect, it } from 'vitest';
import type { SkillNode } from '../types';
import { baseState, completionDates, commitment, habit } from '../test/fixtures';
import { calculateSkillTree, getAnnualRingProgress } from './skillTree';

function node(nodes: SkillNode[], id: string): SkillNode {
  const found = nodes.find((skill) => skill.id === id);
  if (!found) {
    throw new Error(`Missing skill node ${id}`);
  }
  return found;
}

describe('calculateSkillTree', () => {
  it('keeps every zone in range and leaves consistency at the first level without completions', () => {
    const nodes = calculateSkillTree(baseState());

    expect(new Set(nodes.map((skill) => skill.zone))).toEqual(
      new Set(['roots', 'trunk', 'crown'])
    );
    for (const skill of nodes) {
      expect(skill.unlocked).toBe(true);
      expect(skill.level).toBeGreaterThanOrEqual(1);
      expect(skill.level).toBeLessThanOrEqual(5);
      expect(skill.progress).toBeGreaterThanOrEqual(0);
      expect(skill.progress).toBeLessThanOrEqual(100);
    }

    expect(node(nodes, 'skill-consistency')).toMatchObject({ level: 1, progress: 0 });
  });

  describe('annual ring progress', () => {
    it('derives persistent rings and next-ring progress without changing the skill', () => {
      const skill: SkillNode = {
        id: 'legacy-custom',
        zone: 'trunk',
        title: 'Atemraum',
        category: 'Persönlich',
        description: 'Eigener Übungsraum',
        level: 3,
        progress: 40,
        unlocked: true,
        custom: true,
      };
      const before = { ...skill };

      expect(getAnnualRingProgress(skill)).toEqual({
        completedRings: 2,
        currentRingProgress: 40,
        totalRings: 5,
      });
      expect(skill).toEqual(before);
    });

    it('clamps ring counts and treats level five as complete', () => {
      expect(getAnnualRingProgress({ level: 5, progress: 20 })).toEqual({
        completedRings: 4,
        currentRingProgress: 100,
        totalRings: 5,
      });
      expect(getAnnualRingProgress({ level: 0, progress: -10 })).toEqual({
        completedRings: 0,
        currentRingProgress: 0,
        totalRings: 5,
      });
    });

    describe('getAnnualRingProgress', () => {
      it('represents existing skill levels as persistent rings', () => {
        expect(getAnnualRingProgress({ level: 1, progress: 0 })).toEqual({
          completedRings: 0,
          currentRingProgress: 0,
          totalRings: 5,
        });
        expect(getAnnualRingProgress({ level: 3, progress: 40 })).toEqual({
          completedRings: 2,
          currentRingProgress: 40,
          totalRings: 5,
        });
        expect(getAnnualRingProgress({ level: 5, progress: 100 })).toEqual({
          completedRings: 4,
          currentRingProgress: 100,
          totalRings: 5,
        });
      });
    });
  });

  it('raises consistency as habit completions accumulate and caps mastery at level 5', () => {
    const practiced = calculateSkillTree(
      baseState({
        habits: [habit({ id: 'walk', completedDates: completionDates(6) })],
      })
    );
    const mastered = calculateSkillTree(
      baseState({
        habits: [habit({ id: 'walk', completedDates: completionDates(40) })],
      })
    );

    expect(node(practiced, 'skill-consistency')).toMatchObject({ level: 2, progress: 0 });
    expect(node(mastered, 'skill-consistency')).toMatchObject({ level: 5, progress: 100 });
  });

  it('grows value clarity from value-linked habits and ignores unrelated completions', () => {
    const identity = {
      name: 'Lasse',
      values: ['Präsenz', 'Mut'],
      targetIdentity: '',
      currentIdentity: '',
      empoweringBeliefs: '',
      limitingBeliefs: '',
      longTermVision: '',
    };
    const dates = completionDates(8);

    const unrelated = calculateSkillTree(
      baseState({
        identity,
        habits: [habit({ id: 'walk', completedDates: dates })],
      })
    );
    const linked = calculateSkillTree(
      baseState({
        identity,
        habits: [
          habit({
            id: 'walk',
            completedDates: dates,
            linkedValueIds: ['Präsenz'],
          }),
        ],
      })
    );

    expect(node(unrelated, 'skill-values')).toMatchObject({ level: 2, progress: 0 });
    expect(node(linked, 'skill-values').level).toBeGreaterThan(
      node(unrelated, 'skill-values').level
    );
    expect(node(linked, 'skill-values')).toMatchObject({ level: 3, progress: 0 });
    expect(node(linked, 'skill-consistency').level).toBe(
      node(unrelated, 'skill-consistency').level
    );
  });

  it('raises the book skill from book commitment logs and the return skill from active days', () => {
    const idle = calculateSkillTree(baseState());
    const writing = calculateSkillTree(
      baseState({
        commitments: [
          commitment({
            id: 'c-book',
            category: 'book',
            logs: {
              '2026-01-02': { date: '2026-01-02', completed: true },
              '2026-01-03': { date: '2026-01-03', completed: true },
            },
          }),
        ],
      })
    );
    const returning = calculateSkillTree(
      baseState({
        activeDays: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04'],
      })
    );

    expect(node(idle, 'skill-book').level).toBe(1);
    expect(node(writing, 'skill-book').level).toBeGreaterThan(node(idle, 'skill-book').level);
    expect(node(returning, 'skill-return').level).toBeGreaterThan(
      node(idle, 'skill-return').level
    );
  });

  it('keeps a personal custom skill and advances it when linked habits are completed', () => {
    const custom: SkillNode = {
      id: 'skill-custom-breath',
      zone: 'trunk',
      title: 'Atemraum',
      category: 'Persönlich',
      description: 'Eigener Übungsraum',
      level: 1,
      progress: 0,
      unlocked: true,
      scope: 'personal',
    };

    const grown = calculateSkillTree(
      baseState({
        customSkills: [custom],
        habits: [
          habit({
            id: 'breath',
            linkedSkillId: custom.id,
            completedDates: completionDates(3),
          }),
        ],
      })
    );

    expect(node(grown, custom.id)).toMatchObject({
      title: 'Atemraum',
      scope: 'personal',
      level: 2,
      progress: 0,
    });
  });
});
