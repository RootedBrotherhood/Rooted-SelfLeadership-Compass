import React from 'react';
import { Circle } from 'lucide-react';
import { Language } from '../types';

const fieldLabels: Record<Language, Record<string, string>> = {
  de: {
    signs: 'Anzeichen',
    direction: 'Richtung',
    situations: 'Situationen',
    helpfulFunction: 'Was daran hilft',
    beliefHypothesis: 'Gedanke',
    supportNeed: 'Unterstützung',
    reviewNote: 'Rückblick',
  },
  en: {
    signs: 'Signs',
    direction: 'Direction',
    situations: 'Situations',
    helpfulFunction: 'What helps',
    beliefHypothesis: 'Thought',
    supportNeed: 'Support',
    reviewNote: 'Reflection',
  },
  lv: {
    signs: 'Pazīmes',
    direction: 'Virziens',
    situations: 'Situācijas',
    helpfulFunction: 'Kas palīdz',
    beliefHypothesis: 'Doma',
    supportNeed: 'Atbalsts',
    reviewNote: 'Pārdomas',
  },
};

export interface ShadowPatternVisualNode {
  key: string;
  label: string;
  value: string;
}

export function getShadowPatternVisualNodes(
  answers: Record<string, string>,
  language: Language
): ShadowPatternVisualNode[] {
  return Object.entries(fieldLabels[language])
    .map(([key, label]) => ({ key, label, value: answers[key]?.trim() || '' }))
    .filter((node) => node.value.length > 0);
}

interface ShadowPatternResultProps {
  answers: Record<string, string>;
  language: Language;
}

const resultCopy = {
  de: { title: 'Dein Musterbild', note: 'Deine Antworten – ohne Bewertung.', empty: 'Weitere Antworten kannst du offen lassen.' },
  en: { title: 'Your pattern map', note: 'Your answers, without judgment.', empty: 'You can leave other answers open.' },
  lv: { title: 'Tava raksta karte', note: 'Tavas atbildes bez vērtējuma.', empty: 'Pārējos jautājumus vari atstāt atvērtus.' },
} satisfies Record<Language, { title: string; note: string; empty: string }>;

export const ShadowPatternResult: React.FC<ShadowPatternResultProps> = ({ answers, language }) => {
  const copy = resultCopy[language];
  const nodes = getShadowPatternVisualNodes(answers, language);

  return (
    <section
      aria-label={copy.title}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4"
    >
      <h4 className="text-center font-serif text-lg">{copy.title}</h4>
      <p className="mb-4 text-center text-sm text-[var(--text-muted)]">{copy.note}</p>
      <div className="mx-auto max-w-sm rounded-xl border border-[var(--accent)] bg-[var(--bg-accent-soft)] p-3 text-center">
        <span className="mb-1 block text-xs text-[var(--text-muted)]">{language === 'de' ? 'Muster' : language === 'lv' ? 'Raksts' : 'Pattern'}</span>
        <p className="font-medium">{answers.title?.trim()}</p>
      </div>
      {nodes.length > 0 ? (
        <>
          <div aria-hidden="true" className="mx-auto h-4 w-px border-l border-dashed border-[var(--accent)]" />
          <div className="grid gap-2 sm:grid-cols-2">
            {nodes.map((node) => (
              <article
                key={node.key}
                className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3"
              >
                <Circle aria-hidden="true" className="mt-1 h-2.5 w-2.5 shrink-0 fill-[var(--accent)] text-[var(--accent)]" />
                <div className="min-w-0">
                  <h5 className="text-xs font-semibold text-[var(--text-muted)]">{node.label}</h5>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">{node.value}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <p className="mt-4 text-center text-sm text-[var(--text-muted)]">{copy.empty}</p>
      )}
    </section>
  );
};
