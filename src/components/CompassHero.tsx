import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { Language } from '../types';
import type { CompassLevel } from '../utils/compassNavigation';
import { treeState } from '../design/treeState';
import { useCompassStyle } from '../design/useCompassStyle';

const RiveTree = lazy(() => import('./RiveTree'));

type Zone = CompassLevel;

interface CompassHeroProps {
  language: Language;
  resetDay: number;
  routineShare: number;
  onSelectZone?: (zone: Zone) => void;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

class HeroBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function RiveOverlay({
  motion,
}: {
  motion: ReturnType<typeof treeState>;
}) {
  const [phase, setPhase] = useState<'pending' | 'live' | 'static'>('pending');
  const fail = useCallback(() => setPhase((current) => (current === 'live' ? current : 'static')), []);
  const ready = useCallback(() => setPhase('live'), []);

  useEffect(() => {
    if (phase !== 'pending') return;
    const timer = window.setTimeout(() => setPhase((current) => (current === 'pending' ? 'static' : current)), 4000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'static') return null;

  return (
    <div className={phase === 'live' ? 'compass-rive is-live' : 'compass-rive'} aria-hidden="true">
      <HeroBoundary onError={fail}>
        <Suspense fallback={null}>
          <RiveTree
            growth={motion.growth}
            wind={motion.wind}
            rootsActive={motion.rootsActive}
            crownActive={motion.crownActive}
            onReady={ready}
            onFail={fail}
          />
        </Suspense>
      </HeroBoundary>
    </div>
  );
}

/** Fills #136's tree slot. Hotspots stay on the frame around this graphic. */
export function CompassTreeFill({ resetDay, routineShare }: { resetDay: number; routineShare: number }) {
  const reduced = usePrefersReducedMotion();
  const motion = treeState({ resetDay, routineShare, prefersReducedMotion: reduced });

  return (
    <div
      className="compass-tree-fill"
      role="img"
      aria-label="Lebensbaum"
      data-growth={motion.growth}
      data-crown={motion.crownActive ? 'true' : 'false'}
      data-roots={motion.rootsActive ? 'true' : 'false'}
      data-wind={motion.wind ? 'true' : 'false'}
    >
      <img src="/assets/tree/tree-a-lake.webp" alt="" width={768} height={1376} />
      <RiveOverlay motion={motion} />
    </div>
  );
}

const HOTSPOTS: { zone: Zone; top: string; de: string; en: string; lv: string }[] = [
  { zone: 'crown', top: '22%', de: 'Krone', en: 'Crown', lv: 'Vainags' },
  { zone: 'trunk', top: '50%', de: 'Stamm', en: 'Trunk', lv: 'Stumbrs' },
  { zone: 'roots', top: '74%', de: 'Wurzeln', en: 'Roots', lv: 'Saknes' },
];

/** Approved tree A stays in front. Rive is driven behind it and never blocks the page. */
export const CompassHero: React.FC<CompassHeroProps> = ({
  language,
  resetDay,
  routineShare,
  onSelectZone,
}) => {
  const [style] = useCompassStyle();
  const reduced = usePrefersReducedMotion();
  const motion = treeState({ resetDay, routineShare, prefersReducedMotion: reduced });
  const [rivePhase, setRivePhase] = useState<'pending' | 'live' | 'static'>('pending');
  const fail = useCallback(() => setRivePhase((phase) => (phase === 'live' ? phase : 'static')), []);
  const ready = useCallback(() => setRivePhase('live'), []);

  useEffect(() => {
    if (rivePhase !== 'pending') return;
    const timer = window.setTimeout(() => setRivePhase((phase) => (phase === 'pending' ? 'static' : phase)), 4000);
    return () => window.clearTimeout(timer);
  }, [rivePhase]);

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const label = isDe ? 'Lebensbaum' : isLv ? 'Dzīvības koks' : 'Tree';

  const background =
    style === 'brass-compass'
      ? 'url("/assets/compass/compass-style-brass-compass.webp")'
      : style === 'tree-ring'
        ? 'url("/assets/compass/compass-style-tree-ring.webp")'
        : 'url("/assets/tree/tree-a-lake.webp")';

  return (
    <div
      className="compass-hero"
      role="img"
      aria-label={label}
      data-growth={motion.growth}
      data-crown={motion.crownActive ? 'true' : 'false'}
      data-roots={motion.rootsActive ? 'true' : 'false'}
      data-wind={motion.wind ? 'true' : 'false'}
      style={{ backgroundImage: background }}
    >
      {style === 'brass-compass' && (
        <img
          src="/assets/compass/compass-needle.svg"
          alt=""
          className="compass-needle"
          style={{
            position: 'absolute',
            inset: '18% 18% auto',
            width: '64%',
            height: '64%',
            margin: 'auto',
            objectFit: 'contain',
            transform: 'rotate(48deg)',
            pointerEvents: 'none',
          }}
        />
      )}
      {style === 'tree-ring' && (
        <img
          src="/assets/compass/compass-north-marker.svg"
          alt=""
          width={24}
          height={24}
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            transform: 'translateX(-50%) rotate(180deg)',
            pointerEvents: 'none',
          }}
        />
      )}
      {style === 'living-tree' && rivePhase !== 'static' && (
        <div className="compass-rive" aria-hidden="true">
          <HeroBoundary onError={fail}>
            <Suspense fallback={null}>
              <RiveTree
                growth={motion.growth}
                wind={motion.wind}
                rootsActive={motion.rootsActive}
                crownActive={motion.crownActive}
                onReady={ready}
                onFail={fail}
              />
            </Suspense>
          </HeroBoundary>
        </div>
      )}
      {onSelectZone &&
        HOTSPOTS.map((spot) => (
          <button
            key={spot.zone}
            type="button"
            className="rc-hot"
            style={{ left: '50%', top: spot.top }}
            onClick={() => onSelectZone(spot.zone)}
          >
            <span className="rc-hot__dot" aria-hidden="true" />
            <span className="rc-hot__pill">{isDe ? spot.de : isLv ? spot.lv : spot.en}</span>
          </button>
        ))}
    </div>
  );
};
