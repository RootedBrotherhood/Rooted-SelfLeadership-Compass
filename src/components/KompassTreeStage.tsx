import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { CompassLevel } from '../utils/compassNavigation';
import { COMPASS_AREAS, compassHotspots } from '../utils/compassAreas';
import { useCompassStyle } from '../design/useCompassStyle';
import { compassIconSvg, RootedIcon } from './RootedIcon';
import { Language } from '../types';

interface KompassTreeStageProps {
  language?: Language;
  /** Tree graphic. A Rive tree or the static metaphor both sit in this slot. */
  tree: React.ReactNode;
  selectedId?: CompassLevel | null;
  onOpenArea: (level: CompassLevel) => void;
  focusValue?: string;
  onSaveFocus?: (step: string) => void;
}

const COPY: Record<
  Language,
  { hint: string; areas: string; focusLabel: string; focusQuestion: string; focusPlaceholder: string; focusSave: string }
> = {
  de: {
    hint: 'Tippe auf einen Teil des Baums.',
    areas: 'Bereiche',
    focusLabel: 'Fokus für heute',
    focusQuestion: 'Welcher Schritt zählt?',
    focusPlaceholder: 'Dein Schritt',
    focusSave: 'Setzen',
  },
  en: {
    hint: 'Tap a part of the tree.',
    areas: 'Areas',
    focusLabel: "Today's focus",
    focusQuestion: 'Which step matters?',
    focusPlaceholder: 'Your step',
    focusSave: 'Set',
  },
  lv: {
    hint: 'Pieskaries koka daļai.',
    areas: 'Jomas',
    focusLabel: 'Šodienas fokuss',
    focusQuestion: 'Kurš solis skaitās?',
    focusPlaceholder: 'Tavs solis',
    focusSave: 'Iestatīt',
  },
};

export function kompassTapHint(language: Language = 'de') {
  return (COPY[language] ?? COPY.de).hint;
}

export const KompassTreeStage: React.FC<KompassTreeStageProps> = ({
  language = 'de',
  tree,
  selectedId = null,
  onOpenArea,
  focusValue = '',
  onSaveFocus,
}) => {
  const copy = COPY[language] ?? COPY.de;
  const [style] = useCompassStyle();
  const [draft, setDraft] = useState(focusValue);

  useEffect(() => {
    setDraft(focusValue);
  }, [focusValue]);

  return (
    <div className="kompass-stage">
      <div className="kompass-tree-frame" data-compass-style={style}>
        <div className="kompass-tree-slot" data-testid="kompass-tree-slot">
          {tree}
        </div>
        {compassHotspots().map((area) => (
          <button
            key={area.id}
            type="button"
            className="kompass-hotspot"
            style={
              {
                '--hot-top': area.hotspot?.top,
                '--hot-left': area.hotspot?.left,
              } as React.CSSProperties
            }
            aria-pressed={selectedId === area.id}
            data-testid={`kompass-hotspot-${area.id}`}
            onClick={() => onOpenArea(area.id)}
          >
            <span className="kompass-hotspot-dot" aria-hidden="true" />
            <span className="kompass-hotspot-label">{area.label[language] ?? area.label.de}</span>
          </button>
        ))}
      </div>

      <form
        className="rooted-card space-y-3 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const step = draft.trim();
          if (!step || !onSaveFocus) return;
          onSaveFocus(step);
        }}
      >
        <p className="t-meta" style={{ color: 'var(--accent)' }}>
          {copy.focusLabel}
        </p>
        <p className="t-body">{copy.focusQuestion}</p>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="kompass-focus-step">
            {copy.focusLabel}
          </label>
          <input
            id="kompass-focus-step"
            className="t-body min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--input-bg)] px-3"
            value={draft}
            placeholder={copy.focusPlaceholder}
            autoComplete="off"
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" className="rooted-btn-primary min-h-11 shrink-0 px-4">
            {copy.focusSave}
          </button>
        </div>
      </form>

      <section aria-label={copy.areas}>
        <h2 className="t-label mb-2">{copy.areas}</h2>
        <ul className="kompass-area-list">
          {COMPASS_AREAS.map((area) => (
            <li key={area.id}>
              <button
                type="button"
                className="t-body"
                data-testid={`kompass-area-${area.id}`}
                onClick={() => onOpenArea(area.id)}
              >
                <RootedIcon svg={compassIconSvg(area.id)} />
                <span className="kompass-area-copy">
                  <span>{area.label[language] ?? area.label.de}</span>
                  <span className="t-meta">{area.hint[language] ?? area.hint.de}</span>
                </span>
                <ChevronRight className="kompass-area-chevron" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
