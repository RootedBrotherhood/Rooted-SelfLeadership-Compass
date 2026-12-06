import React from 'react';
import { anchorSrc, useCompassStyle, type AnchorPage } from '../design/useCompassStyle';

const NATIVE = 1024;

/** One hero per page. The sharp image never scales past its native width. */
export const PageAnchor: React.FC<{ page: AnchorPage }> = ({ page }) => {
  const [style] = useCompassStyle();
  const src = anchorSrc(page, style);
  const scene = style === 'living-tree';

  if (!scene) {
    return (
      <div className="page-hero page-hero--medallion" aria-hidden="true">
        <img
          className="page-hero__image"
          src={src}
          alt=""
          width={NATIVE}
          height={NATIVE}
          decoding="async"
          srcSet={`${src} ${NATIVE}w`}
          sizes="280px"
        />
      </div>
    );
  }

  return (
    <div className="page-hero page-hero--scene" aria-hidden="true">
      <img
        className="page-hero__bleed"
        src={src}
        alt=""
        width={NATIVE}
        height={NATIVE}
        decoding="async"
      />
      <img
        className="page-hero__image"
        src={src}
        alt=""
        width={NATIVE}
        height={NATIVE}
        decoding="async"
        srcSet={`${src} ${NATIVE}w`}
        sizes="(min-width: 1280px) 1024px, 100vw"
      />
    </div>
  );
};
