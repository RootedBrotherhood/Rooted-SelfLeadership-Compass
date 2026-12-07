import React from 'react';
import { wideHeroUrl, type WideHeroName } from '../assets/heroes-wide/wideHero';
import { anchorSrc, compassPreviewSrc, useCompassStyle, type AnchorPage } from '../design/useCompassStyle';
import type { CompassStyle } from '../design/tokens';

export type HeroPage = AnchorPage | 'kompass';

const WIDE_NAME: Partial<Record<HeroPage, WideHeroName>> = {
  today: 'heute',
  routines: 'routinen',
  learn: 'lernwelt',
  kompass: 'kompass',
};

function heroSrc(page: HeroPage, style: CompassStyle) {
  if (page === 'kompass') return compassPreviewSrc(style);
  return anchorSrc(page, style);
}

/** One hero per page. Wide files are optional; without them the current image covers the band. */
export const PageAnchor: React.FC<{ page: HeroPage; bleed?: boolean }> = ({ page, bleed = false }) => {
  const [style] = useCompassStyle();
  const src = heroSrc(page, style);
  const wideName = WIDE_NAME[page];
  const wide = style === 'living-tree' && wideName ? wideHeroUrl(wideName) : undefined;

  if (bleed || style === 'living-tree') {
    return (
      <div className="page-hero page-hero--scene" aria-hidden="true">
        <picture>
          {wide ? <source media="(min-width: 1024px)" srcSet={wide} /> : null}
          <img
            className="page-hero__image"
            src={src}
            alt=""
            width={1024}
            height={1024}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>
    );
  }

  return (
    <div className="page-hero page-hero--medallion" aria-hidden="true">
      <img
        className="page-hero__image"
        src={src}
        alt=""
        width={1024}
        height={1024}
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
};
