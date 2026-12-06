import { CompassLevel } from './compassNavigation';
import { Language } from '../types';

/**
 * Kompass areas for phases K1 and K2.
 *
 * The tree graphic is only a slot. Hotspots sit on top of it, so a Rive tree
 * or the static SVG can render underneath without moving the tap targets.
 * Labels on the tree follow the approved reference: Krone, Stamm, Spiegelung.
 * Every existing compass level stays in the list, even when it has no hotspot.
 */
export type CompassAreaTarget =
  | 'identity'
  | 'routines'
  | 'life-areas'
  | 'goals-and-vision'
  | 'patterns'
  | 'journey';

export interface CompassHotspot {
  top: string;
  left: string;
}

export interface CompassArea {
  id: CompassLevel;
  /** Which existing Kompass section this area opens. */
  target: CompassAreaTarget;
  /** Position on the tree frame. Absent areas are list-only. */
  hotspot: CompassHotspot | null;
  label: Record<Language, string>;
}

export const COMPASS_AREAS: readonly CompassArea[] = [
  {
    id: 'roots',
    target: 'identity',
    hotspot: { top: '74%', left: '38%' },
    label: { de: 'Spiegelung', en: 'Reflection', lv: 'Atspulgs' },
  },
  {
    id: 'trunk',
    target: 'routines',
    hotspot: { top: '48%', left: '56%' },
    label: { de: 'Stamm', en: 'Trunk', lv: 'Stumbrs' },
  },
  {
    id: 'branches',
    target: 'life-areas',
    hotspot: null,
    label: { de: 'Äste', en: 'Branches', lv: 'Zari' },
  },
  {
    id: 'crown',
    target: 'goals-and-vision',
    hotspot: { top: '28%', left: '62%' },
    label: { de: 'Krone', en: 'Crown', lv: 'Vainags' },
  },
  {
    id: 'soil',
    target: 'patterns',
    hotspot: null,
    label: { de: 'Muster', en: 'Patterns', lv: 'Modeļi' },
  },
  {
    id: 'fruits',
    target: 'journey',
    hotspot: null,
    label: { de: 'Früchte', en: 'Fruits', lv: 'Augļi' },
  },
];

const AREA_BY_ID = new Map(COMPASS_AREAS.map((area) => [area.id, area]));

export function compassAreaById(id: CompassLevel): CompassArea {
  const area = AREA_BY_ID.get(id);
  if (!area) throw new Error(`Unknown compass area: ${id}`);
  return area;
}

export function compassHotspots(): CompassArea[] {
  return COMPASS_AREAS.filter((area) => area.hotspot);
}

/** Goals view inside the Krone and Äste sheets. Crown carries goals and vision. */
export function compassGoalsSection(level: CompassLevel | null): 'all' | 'goals' {
  return level === 'crown' ? 'all' : 'goals';
}
