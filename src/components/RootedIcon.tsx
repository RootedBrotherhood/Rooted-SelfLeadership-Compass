import type { CompassLevel } from '../utils/compassNavigation';
import { compassIcons, type CompassIconName } from '../assets/icons';

const STROKE = 'vector-effect="non-scaling-stroke"';

/** Inline SVG so the stroke inherits the gold accent. The stroke stays 1.5px when scaled. */
export function RootedIcon({ svg }: { svg: string }) {
  const html = svg.replace(/<(path|circle|line|polyline|polygon|rect|ellipse)\b(?![^>]*vector-effect)/g, `<$1 ${STROKE}`);
  return <span className="rooted-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}

const COMPASS_ICON: Record<CompassLevel, CompassIconName> = {
  roots: 'reflection-roots',
  trunk: 'trunk',
  branches: 'branches',
  crown: 'crown',
  soil: 'patterns',
  fruits: 'fruits',
};

export function compassIconSvg(level: CompassLevel): string {
  return compassIcons[COMPASS_ICON[level]];
}
