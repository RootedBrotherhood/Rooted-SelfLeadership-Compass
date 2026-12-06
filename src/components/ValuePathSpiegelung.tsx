import { useState } from 'react';
import { VALUE_PATH_CATALOG, type ValueLifeLayer, type ValuePathEntry, type ValuePathText } from '../data/valuePathCatalog';
import type { Language, ValuePathState } from '../types';
import {
  canAdoptValue,
  isLessonUnlocked,
  spiegelungModel,
  type LessonCompletion,
} from '../utils/valuePath';
import { ValueIcon } from './ValueIcon';

const LAYERS: ValueLifeLayer[] = ['physiologie', 'psychologie', 'philosophie'];

const COPY = {
  de: {
    label: 'Light Skills',
    lead: 'Werte als Wurzeln. Skills als Knospen.',
    roots: 'Wurzeln',
    buds: 'Knospen',
    seeds: 'Samen',
    more: 'Mehr',
    adopt: 'Aufnehmen',
    afterLesson: 'Nach der Lektion.',
    follows: 'Neue Lektion folgt.',
    level: 'Stufe',
    shadow: 'Schatten',
    light: 'Licht',
    layers: { physiologie: 'Physiologie', psychologie: 'Psychologie', philosophie: 'Philosophie' },
  },
  en: {
    label: 'Light Skills',
    lead: 'Values as roots. Skills as buds.',
    roots: 'Roots',
    buds: 'Buds',
    seeds: 'Seeds',
    more: 'More',
    adopt: 'Take up',
    afterLesson: 'After the lesson.',
    follows: 'A new lesson will follow.',
    level: 'Level',
    shadow: 'Shadow',
    light: 'Light',
    layers: { physiologie: 'Physiology', psychologie: 'Psychology', philosophie: 'Philosophy' },
  },
  lv: {
    label: 'Light Skills',
    lead: 'Vērtības kā saknes. Prasmes kā pumpuri.',
    roots: 'Saknes',
    buds: 'Pumpuri',
    seeds: 'Sēklas',
    more: 'Vairāk',
    adopt: 'Uzņemt',
    afterLesson: 'Pēc nodarbības.',
    follows: 'Jauna nodarbība sekos.',
    level: 'Līmenis',
    shadow: 'Ēna',
    light: 'Gaisma',
    layers: { physiologie: 'Fizioloģija', psychologie: 'Psiholoģija', philosophie: 'Filozofija' },
  },
} as const;

function copyFor(language: Language) {
  if (language === 'en') return COPY.en;
  if (language === 'lv') return COPY.lv;
  return COPY.de;
}

function line(text: ValuePathText, language: Language): string {
  if (language === 'en') return text.en;
  if (language === 'lv') return text.lv;
  return text.de;
}

export function ValuePathSpiegelung({
  language = 'de',
  path,
  completion,
  entries = VALUE_PATH_CATALOG,
  onAdopt,
}: {
  language?: Language;
  path?: ValuePathState;
  completion?: LessonCompletion;
  entries?: readonly ValuePathEntry[];
  onAdopt?: (lessonId: string) => void;
}) {
  const copy = copyFor(language);
  const [expanded, setExpanded] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const model = spiegelungModel(entries, path, expanded);

  return (
    <section aria-label={copy.label} data-testid="value-path-spiegelung" className="mb-8 space-y-4">
      <h3 className="t-title">{copy.label}</h3>
      <p className="t-body">{copy.lead}</p>

      {model.adopted.length > 0 && (
        <div className="space-y-3">
          <p className="t-meta">{copy.roots}</p>
          <ul className="space-y-2">
            {model.adopted.map((item) => (
              <li key={item.entry.lessonId} className="flex min-h-11 items-center gap-3" data-testid={`value-root-${item.entry.lessonId}`}>
                <ValueIcon name={item.entry.icon} />
                <span className="t-label">{line(item.entry.value.name, language)}</span>
                <span className="t-meta">{copy.level} {item.valueLevel}</span>
              </li>
            ))}
          </ul>
          <p className="t-meta">{copy.buds}</p>
          {LAYERS.map((layer) => {
            const buds = model.adopted.filter((item) => item.entry.skill.lifeArea === layer);
            if (buds.length === 0) return null;
            return (
              <div key={layer} className="space-y-2">
                <p className="t-meta">{copy.layers[layer]}</p>
                <ul className="space-y-2">
                  {buds.map((item) => (
                    <li key={item.entry.skill.id} className="flex min-h-11 items-center gap-3" data-testid={`value-bud-${item.entry.lessonId}`}>
                      <span className="t-label">{line(item.entry.skill.name, language)}</span>
                      <span className="t-meta">{copy.level} {item.skillLevel}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {model.seeds.length > 0 && (
        <div className="space-y-2">
          <p className="t-meta">{copy.seeds}</p>
          <ul className="space-y-2">
            {model.seeds.map((seed) => {
              const unlocked = isLessonUnlocked(completion, seed.lessonId);
              const open = previewId === seed.lessonId;
              return (
                <li
                  key={seed.lessonId}
                  data-testid={`value-seed-${seed.lessonId}`}
                  data-unlocked={unlocked ? 'true' : 'false'}
                  className={unlocked ? 'space-y-2' : 'space-y-2 opacity-60'}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="flex min-h-11 flex-1 items-center gap-3 text-left"
                      aria-expanded={open}
                      onClick={() => setPreviewId(open ? null : seed.lessonId)}
                    >
                      <ValueIcon name={seed.icon} />
                      <span className="t-label">{line(seed.value.name, language)}</span>
                    </button>
                    {unlocked && (
                      <button
                        type="button"
                        className="rooted-btn-primary min-h-11 px-4"
                        data-testid={`value-adopt-${seed.lessonId}`}
                        onClick={() => {
                          if (!canAdoptValue(path, completion, seed.lessonId)) return;
                          onAdopt?.(seed.lessonId);
                        }}
                      >
                        {copy.adopt}
                      </button>
                    )}
                  </div>
                  {open && (
                    <div className="space-y-1 pl-9">
                      <p className="t-body">{line(seed.skill.name, language)}</p>
                      <p className="t-body">{line(seed.skill.practice, language)}</p>
                      <p className="t-meta">
                        {copy.shadow} {line(seed.skill.shadow, language)}. {copy.light} {line(seed.skill.light, language)}.
                      </p>
                      {!unlocked && <p className="t-meta">{copy.afterLesson}</p>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {model.hiddenSeedCount > 0 && (
        <button type="button" className="t-label min-h-11" data-testid="value-path-more" onClick={() => setExpanded(true)}>
          {copy.more}
        </button>
      )}

      {model.follows && (
        <p className="t-body" data-testid="value-path-follows">
          {copy.follows}
        </p>
      )}
    </section>
  );
}
