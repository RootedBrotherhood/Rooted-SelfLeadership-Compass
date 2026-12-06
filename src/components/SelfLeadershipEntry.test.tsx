import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getChapterWorldById } from '../data/lernweltCatalog';
import { SelfLeadershipEntry, SelfLeadershipStep, selfLeadershipSteps } from './SelfLeadershipEntry';

const cardClass = 'rooted-card flex min-h-36 items-center gap-4 p-6 text-left';

describe('Self-Leadership entry', () => {
  it('uses one column for the explanation and the labeled exercise', () => {
    const steps = selfLeadershipSteps('de');
    const practice = getChapterWorldById('world-self-leadership')?.lessons.find(
      (lesson) => lesson.id === 'lesson-self-leadership-4'
    )?.practice;
    expect(steps.map((step) => step.title)).toEqual(['Self-Leadership', 'Drei Ebenen', 'Der Weg', 'Übung']);
    expect(steps[3].body).toBe(practice?.instructions);
    expect(steps[3].note).toBe(practice?.safetyNotice);

    const explanation = renderToStaticMarkup(createElement(SelfLeadershipStep, steps[0]));
    const exercise = renderToStaticMarkup(createElement(SelfLeadershipStep, steps[3]));
    expect(explanation).toContain('t-title-xl');
    expect(exercise).toContain('t-title-xl');
    expect(exercise).toContain('>Übung<');
    expect(exercise).toContain(practice!.instructions);
    expect(exercise).not.toContain('Lektions-Schritte');
    expect(explanation.indexOf('t-title-xl')).toBeLessThan(explanation.indexOf('t-body-l'));
    expect(exercise.indexOf('t-title-xl')).toBeLessThan(exercise.indexOf('t-body-l'));
  });

  it('offers the entry as a card, closed until it is opened', () => {
    const html = renderToStaticMarkup(createElement(SelfLeadershipEntry, { language: 'de', className: cardClass }));
    const buttonStart = html.lastIndexOf('<button', html.indexOf('Was ist Self-Leadership?'));
    expect(html.slice(buttonStart, html.indexOf('Was ist Self-Leadership?'))).toContain('rooted-card');
    expect(html).not.toContain('>Übung<');
    expect(html).not.toContain('Drei Ebenen');
  });
});
