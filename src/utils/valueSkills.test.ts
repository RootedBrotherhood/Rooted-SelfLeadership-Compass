import { describe, expect, it } from 'vitest';
import type { SkillNode } from '../types';
import { getSkillsForValue, getUnassignedSkills, toggleSkillValue } from './valueSkills';

const skills: SkillNode[] = [
  {
    id: 'one',
    zone: 'roots',
    title: 'Grounding',
    category: 'presence',
    description: '',
    level: 1,
    progress: 0,
    unlocked: true,
    valueIds: ['Presence'],
  },
  {
    id: 'two',
    zone: 'trunk',
    title: 'Courage',
    category: 'action',
    description: '',
    level: 1,
    progress: 0,
    unlocked: true,
    valueIds: ['Presence', 'Courage'],
  },
  {
    id: 'three',
    zone: 'crown',
    title: 'Clarity',
    category: 'focus',
    description: '',
    level: 1,
    progress: 0,
    unlocked: true,
  },
];

describe('valueSkills', () => {
  it('limits skill assignments to two values and allows removing assignments', () => {
    expect(toggleSkillValue(['Presence'], 'Courage')).toEqual(['Presence', 'Courage']);
    expect(toggleSkillValue(['Presence', 'Courage'], 'Clarity')).toEqual([
      'Presence',
      'Courage',
    ]);
    expect(toggleSkillValue(['Presence', 'Courage'], 'Presence')).toEqual(['Courage']);
  });

  it('groups assigned skills by value and keeps unassigned skills visible', () => {
    expect(getSkillsForValue(skills, 'Presence').map((skill) => skill.id)).toEqual([
      'one',
      'two',
    ]);
    expect(getUnassignedSkills(skills, ['Presence', 'Courage']).map((skill) => skill.id)).toEqual([
      'three',
    ]);
  });
});
