import React from 'react';
import { wideHeroUrl, type WideHeroName } from '../assets/heroes-wide/wideHero';
import { anchorSrc, useCompassStyle, type AnchorPage } from '../design/useCompassStyle';

const WIDE_NAME: Partial<Record<AnchorPage, WideHeroName>> = {
  today: 'heute',
  routines: 'routinen',
  learn: 'lernwelt',
};

/** One hero per page. Wide files are optional; without them the current image covers the band. */
export const PageAnchor: React.FC<{ page: AnchorPage }> = ({ page }) => {
  const [style] = useCompassStyle();
  const src = anchorSrc(page, style);
  const wideName = WIDE_NAME[page];
  const wide = style === 'living-tree' && wideName ? wideHeroUrl(wideName) : undefined;

  if (style !== 'living-tree') {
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
  }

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
};
