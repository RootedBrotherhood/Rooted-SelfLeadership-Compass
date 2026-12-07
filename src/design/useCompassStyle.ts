import { useCallback, useEffect, useState } from 'react';
import type { CompassStyle } from './tokens';

const KEY = 'rooted.compassStyle';
const STYLES: CompassStyle[] = ['living-tree', 'brass-compass', 'tree-ring'];
export const DEFAULT_COMPASS_STYLE: CompassStyle = 'living-tree';

export type AnchorPage = 'today' | 'routines' | 'identity' | 'goals' | 'learn' | 'reset';

const listeners = new Set<(style: CompassStyle) => void>();

export function readCompassStyle(): CompassStyle {
  try {
    const stored = globalThis.localStorage?.getItem(KEY);
    return (STYLES as string[]).includes(stored ?? '') ? (stored as CompassStyle) : DEFAULT_COMPASS_STYLE;
  } catch {
    return DEFAULT_COMPASS_STYLE;
  }
}

export function useCompassStyle() {
  const [style, setStyle] = useState<CompassStyle>(readCompassStyle);

  useEffect(() => {
    const onChange = (next: CompassStyle) => setStyle(next);
    listeners.add(onChange);
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) onChange(readCompassStyle());
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const update = useCallback((next: CompassStyle) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* the choice still applies for this visit */
    }
    listeners.forEach((listener) => listener(next));
  }, []);

  return [style, update] as const;
}

export const anchorSrc = (page: AnchorPage, style: CompassStyle) =>
  `/assets/page-anchors/anchor-${page}-${style}.webp`;

export const compassPreviewSrc = (style: CompassStyle) =>
  style === 'living-tree'
    ? '/assets/tree/tree-a-lake.webp'
    : `/assets/compass/compass-style-${style}.webp`;

if (typeof window !== 'undefined') {
  for (const style of STYLES) {
    const preload = new Image();
    preload.src = compassPreviewSrc(style);
  }
}
