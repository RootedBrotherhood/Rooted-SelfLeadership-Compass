import { describe, expect, it } from 'vitest';
import { CompassLevel } from './compassNavigation';
import {
  COMPASS_AREAS,
  compassAreaById,
  compassGoalsSection,
  compassHotspots,
} from './compassAreas';

const LEVELS: CompassLevel[] = ['soil', 'roots', 'trunk', 'branches', 'fruits', 'crown'];

describe('compass areas', () => {
  it('maps every existing compass level to one section', () => {
    expect(COMPASS_AREAS.map((area) => area.id).sort()).toEqual([...LEVELS].sort());
    expect(new Set(COMPASS_AREAS.map((area) => area.target)).size).toBe(LEVELS.length);
  });

  it('keeps the approved tree labels and the existing sections', () => {
    expect(compassAreaById('roots')).toMatchObject({
      target: 'identity',
      label: { de: 'Wurzeln', en: 'Roots' },
    });
    expect(compassAreaById('trunk')).toMatchObject({
      target: 'routines',
      label: { de: 'Stamm' },
    });
    expect(compassAreaById('branches')).toMatchObject({
      target: 'life-areas',
      label: { de: 'Äste' },
    });
    expect(compassAreaById('crown')).toMatchObject({
      target: 'goals-and-vision',
      label: { de: 'Krone' },
    });
    expect(compassAreaById('soil').target).toBe('patterns');
    expect(compassAreaById('fruits').target).toBe('journey');
  });

  it('places Krone, Stamm and Wurzeln on the tree and lists every area', () => {
    expect(compassHotspots().map((area) => area.label.de)).toEqual([
      'Wurzeln',
      'Stamm',
      'Krone',
    ]);
    expect(compassHotspots().every((area) => area.hotspot)).toBe(true);
    expect(COMPASS_AREAS.filter((area) => !area.hotspot).map((area) => area.id)).toEqual([
      'branches',
      'soil',
      'fruits',
    ]);
  });

  it('explains each area in at most twelve German words', () => {
    for (const area of COMPASS_AREAS) {
      if (area.id === 'roots') continue;
      const words = area.hint.de.split(/\s+/).filter(Boolean);
      expect(words.length, area.id).toBeLessThanOrEqual(12);
      expect(area.hint.de.length).toBeGreaterThan(8);
    }
    expect(compassAreaById('roots').hint.de).toBe(
      'Deine Werte und wer du sein willst – deine Spiegelung, aus der alles wächst.',
    );
    expect(compassAreaById('trunk').hint.de).toContain('Stamm');
  });

  it('opens goals with vision only from the crown', () => {
    expect(compassGoalsSection('crown')).toBe('all');
    expect(compassGoalsSection('branches')).toBe('goals');
    expect(compassGoalsSection(null)).toBe('goals');
  });
});
