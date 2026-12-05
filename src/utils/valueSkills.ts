import { SkillNode } from '../types';

export function toggleSkillValue(valueIds: string[] = [], valueId: string): string[] {
  if (valueIds.includes(valueId)) {
    return valueIds.filter((id) => id !== valueId);
  }
  return valueIds.length < 2 ? [...valueIds, valueId] : valueIds;
}

export function getSkillsForValue<T extends SkillNode>(skills: T[], valueId: string): T[] {
  return skills.filter((skill) => skill.valueIds?.includes(valueId));
}

export function getUnassignedSkills<T extends SkillNode>(skills: T[], valueIds: string[]): T[] {
  return skills.filter(
    (skill) => !skill.valueIds?.some((valueId) => valueIds.includes(valueId))
  );
}
