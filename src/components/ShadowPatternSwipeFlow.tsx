import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { Language } from '../types';

export interface ShadowFlowStep {
  key: string;
  question: string;
  optional?: boolean;
  multiline?: boolean;
  inputType?: 'text' | 'date';
  placeholder?: string;
  hint?: string;
}

export interface ShadowFlowState {
  index: number;
  answers: Record<string, string>;
  savedAnswers: Record<string, string>;
}

export function createShadowFlowState(initialValues: Record<string, string>): ShadowFlowState {
  return {
    index: 0,
    answers: { ...initialValues },
    savedAnswers: { ...initialValues },
  };
}

export function updateShadowFlowAnswer(
  state: ShadowFlowState,
  key: string,
  value: string
): ShadowFlowState {
  return { ...state, answers: { ...state.answers, [key]: value } };
}

export function getSavedShadowFlowAnswers(state: ShadowFlowState): Record<string, string> {
  return { ...state.savedAnswers };
}

export function advanceShadowFlow(
  state: ShadowFlowState,
  steps: ShadowFlowStep[],
  skip = false
): ShadowFlowState {
  const step = steps[state.index];
  if (!step) return state;
  const answer = state.answers[step.key] || '';
  if (skip && !step.optional) return state;
  if (!skip && !step.optional && !answer.trim()) return state;

  return {
    index: state.index + 1,
    answers: skip ? { ...state.answers, [step.key]: '' } : state.answers,
    savedAnswers: skip
      ? { ...state.answers, [step.key]: '' }
      : { ...state.answers },
  };
}

export function retreatShadowFlow(state: ShadowFlowState): ShadowFlowState {
  return state.index === 0 ? state : { ...state, index: state.index - 1 };
}

export function getShadowSwipeDirection(
  deltaX: number,
  deltaY: number,
  threshold = 55
): 'forward' | 'back' | null {
  if (Math.abs(deltaX) < threshold || Math.abs(deltaX) <= Math.abs(deltaY)) return null;
  return deltaX < 0 ? 'forward' : 'back';
}

interface ShadowPatternSwipeFlowProps {
  heading: string;
  steps: ShadowFlowStep[];
  initialValues: Record<string, string>;
  language: Language;
  onSave: (answers: Record<string, string>) => void;
  onClose: () => void;
  onDiscard: () => void;
}

function getFlowCopy(language: Language) {
  if (language === 'de') {
    return {
      back: 'Zurück',
      next: 'Weiter',
      finish: 'Fertig',
      skip: 'Überspringen',
      close: 'Schließen',
      later: 'Später fortsetzen',
      discard: 'Entwurf verwerfen',
      discardQuestion: 'Beim Fortsetzen bleiben gespeicherte Antworten erhalten; beim Verwerfen werden sie zurückgesetzt.',
      discardLabel: 'Entwurf verwerfen',
      result: 'Ergebnis folgt später',
      resultNote: 'Hier ist Platz für ein späteres Ergebnis.',
    };
  }
  if (language === 'lv') {
    return {
      back: 'Atpakaļ',
      next: 'Tālāk',
      finish: 'Pabeigt',
      skip: 'Izlaist',
      close: 'Aizvērt',
      later: 'Turpināt vēlāk',
      discard: 'Atmest melnrakstu',
      discardQuestion: 'Turpinot saglabātās atbildes paliks; atmetot tās tiks atiestatītas.',
      discardLabel: 'Atmest melnrakstu',
      result: 'Rezultāts sekos vēlāk',
      resultNote: 'Šeit būs vieta vēlākam rezultātam.',
    };
  }
  return {
    back: 'Back',
    next: 'Next',
    finish: 'Done',
    skip: 'Skip',
    close: 'Close',
    later: 'Continue later',
    discard: 'Discard draft',
    discardQuestion: 'Continue to keep saved answers, or discard them and restore the previous version.',
    discardLabel: 'Discard draft',
    result: 'Result comes later',
    resultNote: 'There is room here for a future result.',
  };
}

export const ShadowPatternSwipeFlow: React.FC<ShadowPatternSwipeFlowProps> = ({
  heading,
  steps,
  initialValues,
  language,
  onSave,
  onClose,
  onDiscard,
}) => {
  const [flow, setFlow] = useState(() => createShadowFlowState(initialValues));
  const [showDiscardPrompt, setShowDiscardPrompt] = useState(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const discardDialogRef = useRef<HTMLDivElement>(null);
  const focusBeforeDiscardRef = useRef<HTMLElement | null>(null);
  const copy = getFlowCopy(language);
  const step = steps[flow.index];
  const isComplete = !step;

  useEffect(() => {
    if (!showDiscardPrompt) return;
    const dialog = discardDialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>('button:not([disabled])') || [];
    focusable[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setShowDiscardPrompt(false);
        focusBeforeDiscardRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showDiscardPrompt]);

  const focusTrackerHeading = () => {
    window.requestAnimationFrame(() => document.getElementById('shadow-pattern-tracker-heading')?.focus());
  };

  const continueLater = () => {
    onSave(flow.answers);
    onClose();
    focusTrackerHeading();
  };

  const discardDraft = () => {
    onDiscard();
    focusTrackerHeading();
  };

  const openDiscardPrompt = () => {
    focusBeforeDiscardRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setShowDiscardPrompt(true);
  };

  const advance = (skip = false) => {
    const next = advanceShadowFlow(flow, steps, skip);
    if (next === flow) return;
    setFlow(next);
    onSave(next.savedAnswers);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, button')) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, button')) {
      pointerStart.current = null;
      return;
    }
    const direction = getShadowSwipeDirection(
      event.clientX - pointerStart.current.x,
      event.clientY - pointerStart.current.y
    );
    pointerStart.current = null;
    if (direction === 'forward') advance();
    if (direction === 'back') setFlow(retreatShadowFlow(flow));
  };

  return (
    <section
      aria-label={heading}
      className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-[var(--text-main)]"
    >
      <button
        type="button"
        aria-label={copy.close}
        onClick={openDiscardPrompt}
        className="absolute right-3 top-3 rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
      >
        <X className="h-4 w-4" />
      </button>
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        className="min-h-56 touch-pan-y pt-5"
      >
        <h3 className="mb-5 pr-8 font-serif text-xl">{heading}</h3>
        {isComplete ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-center">
            <Sparkles aria-hidden="true" className="mx-auto mb-2 h-5 w-5 text-[var(--accent)]" />
            <p className="font-medium">{copy.result}</p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{copy.resultNote}</p>
          </div>
        ) : (
          <>
            <label htmlFor={`shadow-flow-${step.key}`} aria-live="polite" className="mb-3 block text-lg">
              {step.question}
            </label>
            {step.multiline ? (
              <textarea
                id={`shadow-flow-${step.key}`}
                autoFocus
                rows={3}
                value={flow.answers[step.key] || ''}
                placeholder={step.placeholder}
                onChange={(event) =>
                  setFlow(updateShadowFlowAnswer(flow, step.key, event.target.value))
                }
                className="w-full resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--input-bg)] p-3 text-[var(--text-main)]"
              />
            ) : (
              <input
                id={`shadow-flow-${step.key}`}
                autoFocus
                type={step.inputType || 'text'}
                value={flow.answers[step.key] || ''}
                placeholder={step.placeholder}
                onChange={(event) =>
                  setFlow(updateShadowFlowAnswer(flow, step.key, event.target.value))
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--input-bg)] p-3 text-[var(--text-main)]"
              />
            )}
            {step.hint && <p className="mt-2 text-sm text-[var(--text-muted)]">{step.hint}</p>}
          </>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
        <span aria-live="polite" className="text-sm text-[var(--text-muted)]">
          {isComplete ? copy.result : `${flow.index + 1} / ${steps.length}`}
        </span>
        <div className="flex items-center gap-2">
          {flow.index > 0 && (
            <button
              type="button"
              onClick={() => setFlow(retreatShadowFlow(flow))}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              {copy.back}
            </button>
          )}
          {isComplete ? (
            <button
              type="button"
              autoFocus
              onClick={continueLater}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)]"
            >
              {copy.finish}
            </button>
          ) : (
            <>
              {step.optional && (
                <button
                  type="button"
                  onClick={() => advance(true)}
                  className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
                >
                  {copy.skip}
                </button>
              )}
              <button
                type="button"
                disabled={!step.optional && !flow.answers[step.key]?.trim()}
                onClick={() => advance()}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {flow.index === steps.length - 1 ? copy.finish : copy.next}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* OFFEN: Lasse entscheidet — only a quiet swipe flow and a placeholder are shown until then. */}
      {showDiscardPrompt && (
        <div
          ref={discardDialogRef}
          role="alertdialog"
          aria-label={copy.discardLabel}
          aria-describedby="shadow-flow-discard-description"
          aria-modal="true"
          className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-[var(--bg-app)]/95 p-5"
        >
          <div className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
            <p id="shadow-flow-discard-description" className="text-sm text-[var(--text-muted)]">{copy.discardQuestion}</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={continueLater}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
              >
                {copy.later}
              </button>
              <button
                type="button"
                onClick={discardDraft}
                className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[var(--accent-text)]"
              >
                {copy.discard}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
