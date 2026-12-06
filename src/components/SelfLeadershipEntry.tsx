import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { getChapterWorldById } from '../data/lernweltCatalog';
import type { Language } from '../types';
import { CalmColumn } from './CalmColumn';
import { RootedSheet } from './RootedSheet';

const WORLD_ID = 'world-self-leadership';

function pick(language: Language, de: string, en: string, lv: string): string {
  if (language === 'en') return en;
  if (language === 'lv') return lv;
  return de;
}

export function selfLeadershipSteps(language: Language): { title: string; body: string; note?: string }[] {
  const practice = getChapterWorldById(WORLD_ID)?.lessons.find((lesson) => lesson.id === 'lesson-self-leadership-4')?.practice;
  return [
    {
      title: 'Self-Leadership',
      body: pick(
        language,
        'Du handelst aus deinem eigenen Inneren und bleibst bei dem, was dir entspricht.',
        'You act from your own inside and stay with what is true for you.',
        'Tu rīkojies no sava iekšienes un paliec pie tā, kas tev atbilst.'
      ),
    },
    {
      title: pick(language, 'Drei Ebenen', 'Three levels', 'Trīs līmeņi'),
      body: pick(
        language,
        'Physiologie ist der Zustand, die Wurzeln. Psychologie sind die Muster, der Stamm. Philosophie ist die Richtung, die Krone.',
        'Physiology is your state, the roots. Psychology is your patterns, the trunk. Philosophy is your direction, the crown.',
        'Fizioloģija ir stāvoklis, saknes. Psiholoģija ir paraugi, stumbrs. Filozofija ir virziens, vainags.'
      ),
    },
    {
      title: pick(language, 'Der Weg', 'The path', 'Ceļš'),
      body: pick(
        language,
        'Zehn Tage Reset legen die Basis. Danach übst du im Alltag, in deinem Tempo.',
        'Ten reset days lay a base. After that you practice in daily life, at your pace.',
        'Desmit Reset dienas liek pamatu. Pēc tam tu vingrinies ikdienā, savā tempā.'
      ),
    },
    {
      title: pick(language, 'Übung', 'Practice', 'Vingrinājums'),
      body:
        practice?.instructions ||
        pick(
          language,
          'Ein Atemzug. Eine Hand auf der Brust. Wofür stehe ich heute?',
          'One breath. A hand on your chest. What do I stand for today?',
          'Viena elpa. Roka uz krūtīm. Par ko es šodien iestājos?'
        ),
      note: practice?.safetyNotice,
    },
  ];
}

export function SelfLeadershipStep({ title, body, note }: { title: string; body: string; note?: string }) {
  return (
    <CalmColumn title={title}>
      <p className="t-body-l text-[var(--text-main)]">{body}</p>
      {note ? <p className="t-meta">{note}</p> : null}
    </CalmColumn>
  );
}

export function SelfLeadershipEntry({ language, className }: { language: Language; className: string }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const sequence = selfLeadershipSteps(language);
  const current = sequence[Math.min(step, sequence.length - 1)];
  const last = step >= sequence.length - 1;
  const closeLabel = pick(language, 'Schließen', 'Close', 'Aizvērt');

  const openEntry = () => {
    setStep(0);
    setOpen(true);
  };

  const forward = () => {
    if (!last) {
      setStep((value) => value + 1);
      return;
    }
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={openEntry} className={className}>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--bg-accent-soft)] text-[var(--accent)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="text-lg font-medium text-[var(--text-main)]">
          {pick(language, 'Was ist Self-Leadership?', 'What is self-leadership?', 'Kas ir self-leadership?')}
        </span>
      </button>
      {open && (
        <RootedSheetFrame
          title={current.title}
          closeLabel={closeLabel}
          stepLabel={`${step + 1} / ${sequence.length}`}
          onClose={() => setOpen(false)}
          footer={
            <>
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((value) => value - 1)}
                  className="t-label flex min-h-11 items-center gap-2 rounded-full px-4 py-3 text-[var(--text-main)]"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                  {pick(language, 'Zurück', 'Back', 'Atpakaļ')}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={forward}
                className="t-label flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-[var(--accent-text)]"
              >
                {last ? pick(language, 'Fertig', 'Done', 'Gatavs') : pick(language, 'Weiter', 'Next', 'Tālāk')}
                {!last && <ArrowRight size={18} aria-hidden="true" />}
              </button>
            </>
          }
        >
          <SelfLeadershipStep title={current.title} body={current.body} note={current.note} />
        </RootedSheetFrame>
      )}
    </>
  );
}

function RootedSheetFrame({
  title,
  closeLabel,
  stepLabel,
  onClose,
  footer,
  children,
}: {
  title: string;
  closeLabel: string;
  stepLabel: string;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <RootedSheet ariaLabel={title} onClose={onClose}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex items-center justify-between px-6 pt-6">
          <span className="t-meta">{stepLabel}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-muted)]"
          >
            <X size={20} />
          </button>
        </header>
        <div className="min-h-0 flex-1">{children}</div>
        <footer className="mx-auto flex w-full max-w-xl items-center justify-between px-6 pb-6">{footer}</footer>
      </div>
    </RootedSheet>
  );
}
