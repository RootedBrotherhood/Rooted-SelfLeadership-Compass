import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { Language, ResetCustomChallenge } from '../types';
import { getSelectedResetChallengeIds, RESET_CHALLENGES } from '../utils/resetGame';

interface ResetChallengePickerProps {
  language: Language;
  selectedIds?: string[];
  customChallenges: ResetCustomChallenge[];
  onChangeSelected: (ids: string[]) => void;
  onChangeCustom: (challenges: ResetCustomChallenge[]) => void;
  completedIds?: string[];
  onToggleComplete?: (id: string) => void;
}

export const ResetChallengePicker: React.FC<ResetChallengePickerProps> = ({
  language,
  selectedIds,
  customChallenges,
  onChangeSelected,
  onChangeCustom,
  completedIds,
  onToggleComplete,
}) => {
  const [customTitle, setCustomTitle] = useState('');
  const isDe = language === 'de';
  const isLv = language === 'lv';
  const selected = getSelectedResetChallengeIds(selectedIds);
  const text = {
    title: isDe
      ? 'Wähle deine Herausforderungen'
      : isLv
      ? 'Izvēlies savus izaicinājumus'
      : 'Choose your challenges',
    required: isDe ? 'Pflicht' : isLv ? 'Obligāti' : 'Required',
    add: isDe ? 'Hinzufügen' : isLv ? 'Pievienot' : 'Add',
    own: isDe ? 'Eigener Punkt' : isLv ? 'Paša punkts' : 'Custom item',
    done: isDe ? 'Erledigt' : isLv ? 'Paveikts' : 'Done',
  };

  const toggleSelected = (id: string) => {
    const challenge = RESET_CHALLENGES.find((item) => item.id === id);
    if (!challenge || challenge.required) return;
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChangeSelected(getSelectedResetChallengeIds([...next]));
  };

  const addCustom = (event: React.FormEvent) => {
    event.preventDefault();
    const title = customTitle.trim();
    if (!title) return;
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `reset-custom-${crypto.randomUUID()}`
        : `reset-custom-${Date.now()}`;
    onChangeCustom([...customChallenges, { id, title, stat: 'discipline' }]);
    setCustomTitle('');
  };

  return (
    <section className="space-y-2" aria-label={text.title}>
      <ul className="space-y-1.5">
        {RESET_CHALLENGES.map((challenge) => {
          const isSelected = selected.includes(challenge.id);
          const isCompleted = completedIds?.includes(challenge.id) || false;
          return (
            <li
              key={challenge.id}
              className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm"
            >
              <label className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 px-3 py-2">
              <input
                type="checkbox"
                checked={isSelected}
                disabled={challenge.required}
                onChange={() => toggleSelected(challenge.id)}
                aria-label={challenge.title[language]}
                className="accent-[var(--accent)]"
              />
              <span className="min-w-0 flex-1 text-[var(--text-main)]">
                {challenge.title[language]}
              </span>
              {challenge.required && <span className="text-sm text-[var(--text-muted)]">{text.required}</span>}
              </label>
              {onToggleComplete && isSelected && (
                <button
                  type="button"
                  onClick={() => onToggleComplete(challenge.id)}
                  aria-label={`${text.done}: ${challenge.title[language]}`}
                  aria-pressed={isCompleted}
                  className={`mr-1 grid h-11 w-11 place-items-center rounded-md border ${
                    isCompleted
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'border-[var(--border-strong)] text-[var(--text-muted)]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          );
        })}
        {customChallenges.map((challenge) => (
          <li
            key={challenge.id}
            className="flex min-h-[48px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
          >
            <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="min-w-0 flex-1 text-[var(--text-main)]">{challenge.title}</span>
            {onToggleComplete && (
              <button
                type="button"
                onClick={() => onToggleComplete(challenge.id)}
                aria-label={`${text.done}: ${challenge.title}`}
                aria-pressed={completedIds?.includes(challenge.id) || false}
                className={`grid h-11 w-11 place-items-center rounded-md border ${
                  completedIds?.includes(challenge.id)
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'border-[var(--border-strong)] text-[var(--text-muted)]'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={addCustom} className="flex items-center gap-1.5">
        <label className="sr-only" htmlFor="reset-custom-challenge">{text.own}</label>
        <input
          id="reset-custom-challenge"
          value={customTitle}
          onChange={(event) => setCustomTitle(event.target.value)}
          maxLength={60}
          placeholder={text.own}
          className="min-h-[48px] min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--input-bg)] px-2.5 text-sm text-[var(--text-main)]"
        />
        <button
          type="submit"
          disabled={!customTitle.trim()}
          className="inline-flex min-h-[48px] items-center gap-1 rounded-lg bg-[var(--accent)] px-3 text-sm text-[var(--accent-text)] disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          {text.add}
        </button>
      </form>
    </section>
  );
};
