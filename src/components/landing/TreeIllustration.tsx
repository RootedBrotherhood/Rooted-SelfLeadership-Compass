import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import oak from '../compassV2/oak.webp';
import dawn from '../compassV2/art/tree-dawn.webp';
import compass from './tree-compass.webp';
import nightfall from './tree-nightfall.webp';
import type { LandingCopy } from './landingCopy';

// Follow each illustration's own roots, trunk and canopy when a routine is selected.
const trees = [
  {
    id: 'morgenlicht', src: dawn,
    paths: [
      'M49 56Q48 62 44 66T37 75Q34 80 28 81M44 66Q38 66 33 70T22 73',
      'M48 65Q44 60 48 53T50 44Q46 40 49 33',
      'M48 52Q49 41 45 39T38 33Q33 32 31 26M38 33Q26 34 22 28',
    ],
  },
  {
    id: 'kompass', src: compass,
    paths: [
      'M47 58Q48 64 39 67T32 72Q24 78 19 79M39 67Q32 69 26 67T16 69',
      'M52 65Q43 58 47 52T46 42',
      'M46 54Q48 44 43 43T36 39Q32 31 29 30M36 39Q37 33 43 32T49 26',
    ],
  },
  {
    id: 'mondlicht', src: nightfall,
    paths: [
      'M49 53Q48 64 42 65T35 69Q30 73 24 73M42 65Q41 71 38 73T34 80',
      'M47 64Q46 57 49 54T49 43Q47 39 48 35',
      'M49 52Q49 42 43 40T36 36Q32 30 25 28M43 40Q36 38 29 37T22 33',
    ],
  },
  {
    id: 'original', src: oak,
    paths: [
      'M51 58Q50 68 44 69T37 81M44 69Q27 72 22 80T8 87M43 69Q43 79 32 91',
      'M51 74Q44 65 50 61T49 49Q47 42 54 37',
      'M49 60Q54 52 48 44T43 35Q43 30 33 23M45 37Q36 38 31 34T19 32M43 35Q48 23 43 14',
    ],
  },
];

function initialPreview() {
  if (!/^\/entdecken\/?$/.test(location.pathname)) return;
  const id = new URLSearchParams(location.search).get('baum');
  return trees.find(tree => tree.id === id);
}

export function TreeIllustration({ t, zone, children }: { t: LandingCopy; zone: number; children: ReactNode }) {
  const [preview, setPreview] = useState(initialPreview);
  const tree = preview ?? trees[0];
  const comparing = Boolean(preview);
  const figure = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!comparing) return;
    const section = figure.current?.closest('section');
    const stacked = window.matchMedia?.('(max-width: 780px)').matches;
    section?.focus({ preventScroll: true });
    section?.scrollIntoView?.({ block: stacked ? 'start' : 'center', behavior: 'instant' });
  }, [comparing]);

  function compare(next: typeof tree) {
    const url = new URL(location.href);
    url.searchParams.set('baum', next.id);
    history.replaceState(history.state, '', url);
    setPreview(next);
  }

  return <div ref={figure} className="story-illustration">
    <div className="story-oak">
      <img loading={comparing ? 'eager' : 'lazy'} src={tree.src} alt=""/>
      <svg key={zone} className="story-vein" viewBox="0 0 100 100" aria-hidden="true">
        <path d={tree.paths[zone]} pathLength="1" strokeLinecap="round" fill="none"/>
      </svg>
      {children}
    </div>
    {comparing && <div className="story-studies" role="group" aria-label={t.compareTrees}>
      {trees.map((option, i) => <button key={option.id} aria-pressed={option === tree} onClick={() => compare(option)}>
        <img src={option.src} width="44" height="44" alt=""/>
        {t.treeNames[i]}
      </button>)}
    </div>}
  </div>;
}
