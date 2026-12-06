import React from 'react';
import { anchorSrc, useCompassStyle, type AnchorPage } from '../design/useCompassStyle';

/** One hero per page. Scene for Living Tree, medallion for the other two styles. */
export const PageAnchor: React.FC<{ page: AnchorPage }> = ({ page }) => {
  const [style] = useCompassStyle();
  const src = anchorSrc(page, style);

  if (style === 'living-tree') {
    return (
      <div
        className="rc-anchor rc-anchor--scene"
        style={{ backgroundImage: `url("${src}")` }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="rc-anchor rc-anchor--medallion" aria-hidden="true">
      <i style={{ backgroundImage: `url("${src}")` }} />
    </div>
  );
};
