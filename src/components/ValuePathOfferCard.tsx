import { VALUE_PATH_CATALOG, type ValuePathText } from '../data/valuePathCatalog';
import type { Language } from '../types';
import { entryByLessonId, type ValueOffer } from '../utils/valuePath';
import { RootedSheet } from './RootedSheet';
import { ValueIcon } from './ValueIcon';

const COPY = {
  de: { close: 'Schließen', adopt: 'Aufnehmen', later: 'Später', follows: 'Neue Lektion folgt.' },
  en: { close: 'Close', adopt: 'Take up', later: 'Later', follows: 'A new lesson will follow.' },
  lv: { close: 'Aizvērt', adopt: 'Uzņemt', later: 'Vēlāk', follows: 'Jauna nodarbība sekos.' },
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

export function ValuePathOfferCard({
  offer,
  language = 'de',
  onAdopt,
  onLater,
  onClose,
}: {
  offer: Exclude<ValueOffer, { kind: 'none' }>;
  language?: Language;
  onAdopt: (lessonId: string) => void;
  onLater: (lessonId: string) => void;
  onClose: () => void;
}) {
  const copy = copyFor(language);
  const entry = offer.kind === 'card' ? entryByLessonId(VALUE_PATH_CATALOG, offer.lessonId) : undefined;
  const follows = offer.kind === 'follows' || !entry;

  return (
    <RootedSheet
      ariaLabel="Light Skills"
      title="Light Skills"
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center" data-testid="value-path-offer">
        {follows || !entry ? (
          <p className="t-body-l" data-testid="value-path-follows">
            {copy.follows}
          </p>
        ) : (
          <>
            <ValueIcon name={entry.icon} />
            <h3 className="t-title">{line(entry.value.name, language)}</h3>
            <p className="t-label">{line(entry.skill.name, language)}</p>
            <p className="t-body">{line(entry.skill.practice, language)}</p>
            <div className="flex w-full max-w-sm gap-3">
              <button
                type="button"
                className="rooted-btn-primary min-h-11 flex-1"
                data-testid="value-offer-adopt"
                onClick={() => onAdopt(entry.lessonId)}
              >
                {copy.adopt}
              </button>
              <button
                type="button"
                className="rooted-btn-secondary min-h-11 flex-1"
                data-testid="value-offer-later"
                onClick={() => onLater(entry.lessonId)}
              >
                {copy.later}
              </button>
            </div>
          </>
        )}
      </div>
    </RootedSheet>
  );
}
