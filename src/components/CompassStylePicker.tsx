import React from 'react';
import type { CompassStyle } from '../design/tokens';
import { compassPreviewSrc, useCompassStyle } from '../design/useCompassStyle';
import { getT } from '../utils/i18n';
import type { Language } from '../types';

const ORDER: CompassStyle[] = ['living-tree', 'brass-compass', 'tree-ring'];

function styleName(style: CompassStyle, language: Language) {
  const t = getT(language);
  if (style === 'brass-compass') return t.compassBrass;
  if (style === 'tree-ring') return t.compassRing;
  return t.compassLiving;
}

export const CompassStylePreview: React.FC = () => {
  const [style] = useCompassStyle();
  const src = compassPreviewSrc(style);
  return (
    <div className="rc-stylepreview" aria-hidden="true">
      <img src={src} alt="" width={168} height={168} loading="eager" decoding="sync" fetchPriority="high" />
    </div>
  );
};

export const CompassStylePicker: React.FC<{ language: Language; label: string }> = ({
  language,
  label,
}) => {
  const [style, setStyle] = useCompassStyle();

  return (
    <section className="rc-card">
      <div className="rc-card__label" id="compass-style-label">
        {label}
      </div>
      <div className="rc-stylepick" role="radiogroup" aria-labelledby="compass-style-label">
        {ORDER.map((option) => {
          const selected = style === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              data-selected={selected ? 'true' : 'false'}
              onClick={() => setStyle(option)}
            >
              <img
                className={option === 'living-tree' ? 'thumb' : 'thumb thumb-round'}
                src={compassPreviewSrc(option)}
                alt=""
                width={160}
                height={104}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
              />
              <span className="name">{styleName(option, language)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
