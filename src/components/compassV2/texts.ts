import { createContext, useContext } from 'react';
import { copy } from './copy';
import { words } from './experience';
import { soundCopy } from './soundCopy';
import { copy as englishCopy } from './copy.en';
import { words as englishWords, soundCopy as englishSound } from './experience.en';
import * as german from './catalog';
import * as english from './catalog.en';
import { dayLabel, skillDisplay } from './model';
import type { SkillNode } from '../../types';

function localise(lang: 'de' | 'en', catalogue: typeof english, ui: typeof copy, experience: typeof words, t: typeof soundCopy) {
  const locale = lang === 'en' ? 'en-GB' : 'de-DE';
  const byId = new Map(catalogue.skills.map(skill => [skill.id, skill]));
  return {
    ...catalogue, lang, locale, copy: ui, words: experience, t,
    dayLabel: (date: string) => dayLabel(date, locale),
    skillDisplay: (node: SkillNode) => skillDisplay(node, byId),
  };
}
const de = localise('de', german, copy, words, soundCopy);
const en = localise('en', english, englishCopy, englishWords, englishSound);

export const textFor = (language: string) => language === 'en' ? en : de;
export const TextContext = createContext(de);
export const useTexts = () => useContext(TextContext);
