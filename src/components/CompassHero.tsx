import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import type { CompassLevel } from '../utils/compassNavigation';
import { wideHeroUrl } from '../assets/heroes-wide/wideHero';
import { treeState } from '../design/treeState';
import { useCompassStyle } from '../design/useCompassStyle';

const RiveTree = lazy(() => import('./RiveTree'));
const KOMPASS_WIDE = wideHeroUrl('kompass');

/** The current artboard is a small tree on an empty ground. Keep the painting until a better .riv exists. */
export const ENABLE_RIVE_TREE = false;

type Zone = CompassLevel;

interface CompassHeroProps {
  language: Language;
  resetDay: number;
  routineShare: number;
  onSelectZone?: (zone: Zone) => void;
}

function useWideStage() {
  const query = '(min-width: 1024px)';
  const [wide, setWide] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(query).matches;
  });
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return wide;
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

const TREE_ART = {
  src: '/assets/tree/tree-a-lake.webp',
  width: 768,
  height: 1376,
} as const;

const STYLE_ART = {
  'living-tree': TREE_ART,
  'brass-compass': {
    src: '/assets/compass/compass-style-brass-compass.webp',
    width: 1024,
    height: 1024,
  },
  'tree-ring': {
    src: '/assets/compass/compass-style-tree-ring.webp',
    width: 1024,
    height: 1024,
  },
} as const;

/** Fills the tree slot. Hotspots stay on the frame around this graphic. */
export function CompassTreeFill({ resetDay, routineShare }: { resetDay: number; routineShare: number }) {
  const [style] = useCompassStyle();
  const wideStage = useWideStage();
  const reduced = usePrefersReducedMotion();
  const motion = treeState({ resetDay, routineShare, prefersReducedMotion: reduced });
  const art = STYLE_ART[style];
  const animate = ENABLE_RIVE_TREE && style === 'living-tree' && !wideStage;
  const animateRef = useRef(animate);
  animateRef.current = animate;
  const [rivePhase, setRivePhase] = useState<'pending' | 'live' | 'static'>(
    animate ? 'pending' : 'static',
  );
  const fail = useCallback(() => setRivePhase((phase) => (phase === 'live' ? phase : 'static')), []);
  const ready = useCallback(() => {
    if (!animateRef.current) return;
    setRivePhase('live');
  }, []);

  useEffect(() => {
    setRivePhase(animate ? 'pending' : 'static');
  }, [animate]);

  useEffect(() => {
    if (rivePhase !== 'pending') return;
    const timer = window.setTimeout(() => setRivePhase((phase) => (phase === 'pending' ? 'static' : phase)), 12000);
    return () => window.clearTimeout(timer);
  }, [rivePhase]);

  const [stillReady, setStillReady] = useState(false);
  const stillRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = stillRef.current;
    if (img?.complete && img.naturalWidth > 0) setStillReady(true);
  }, [art.src]);
  const label = style === 'brass-compass' ? 'Messing-Kompass' : style === 'tree-ring' ? 'Baum im Kompassring' : 'Lebensbaum';
  const showRive = animate && rivePhase === 'live' && stillReady;

  return (
    <div
      className={showRive ? 'compass-tree-fill is-rive-live' : 'compass-tree-fill'}
      role="img"
      aria-label={label}
      data-compass-style={style}
      data-growth={motion.growth}
      data-crown={motion.crownActive ? 'true' : 'false'}
      data-roots={motion.rootsActive ? 'true' : 'false'}
      data-wind={motion.wind ? 'true' : 'false'}
    >
      <picture>
        {style === 'living-tree' && KOMPASS_WIDE ? (
          <source media="(min-width: 1024px)" srcSet={KOMPASS_WIDE} />
        ) : null}
        <img
          src={art.src}
          alt=""
          width={art.width}
          height={art.height}
          ref={stillRef}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          onLoad={() => setStillReady(true)}
        />
      </picture>
      {animate && rivePhase !== 'static' && (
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
      {ENABLE_RIVE_TREE && style === 'living-tree' && rivePhase !== 'static' && (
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
