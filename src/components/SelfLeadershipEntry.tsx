import { useState } from 'react';
import { getChapterWorldById } from '../data/lernweltCatalog';
import type { ChapterWorld, Language, LernweltLesson } from '../types';
import { RootedSheet } from './RootedSheet';

const WORLD_ID = 'world-self-leadership';

function pick(language: Language, de: string, en: string, lv: string): string {
  if (language === 'en') return en;
  if (language === 'lv') return lv;
  return de;
}

function steps(language: Language): { title: string; body: string }[] {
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
      title: pick(language, 'Eine Übung', 'One practice', 'Viens vingrinājums'),
      body: pick(
        language,
        'Ein Atemzug. Eine Hand auf der Brust. Wofür stehe ich heute?',
        'One breath. A hand on your chest. What do I stand for today?',
        'Viena elpa. Roka uz krūtīm. Par ko es šodien iestājos?'
      ),
    },
  ];
}

export function SelfLeadershipEntry({
  language,
  onOpenLesson,
}: {
  language: Language;
  onOpenLesson: (lesson: LernweltLesson, world?: ChapterWorld) => void;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const sequence = steps(language);
  const current = sequence[Math.min(step, sequence.length - 1)];
  const last = step >= sequence.length - 1;
  const world = getChapterWorldById(WORLD_ID);
  const practice = world?.lessons[world.lessons.length - 1];

  const openEntry = () => {
    setStep(0);
    setOpen(true);
  };

  const forward = () => {
    if (!last) {
      setStep((value) => value + 1);
      return;
    }
    if (practice && world) onOpenLesson(practice, world);
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={openEntry} className="t-body min-h-11 text-left text-[var(--accent)]">
        {pick(language, 'Was ist Self-Leadership?', 'What is self-leadership?', 'Kas ir self-leadership?')}
      </button>
      {open && (
        <RootedSheet
          title={current.title}
          ariaLabel={current.title}
          closeLabel={pick(language, 'Schließen', 'Close', 'Aizvērt')}
          onClose={() => setOpen(false)}
          footer={
            <div className="flex w-full items-center gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((value) => value - 1)}
                  className="t-label min-h-11 px-3 text-[var(--text-main)]"
                >
                  {pick(language, 'Zurück', 'Back', 'Atpakaļ')}
                </button>
              )}
              <button
                type="button"
                onClick={forward}
                className="t-label min-h-11 flex-1 rounded-lg bg-[var(--accent)] px-4 text-[var(--accent-text)]"
              >
                {last
                  ? pick(language, 'Übung öffnen', 'Open the practice', 'Atvērt vingrinājumu')
                  : pick(language, 'Weiter', 'Next', 'Tālāk')}
              </button>
            </div>
          }
        >
          <div className="flex h-full items-center px-6">
            <p className="t-body-l text-[var(--text-main)]">{current.body}</p>
          </div>
        </RootedSheet>
      )}
    </>
  );
}
