// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RootedLandingPage } from '../RootedLandingPage';
import { LANDING_COPY } from './landingCopy';

let root: Root;
const signup = vi.fn();
const login = vi.fn();

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  root = createRoot(document.body.appendChild(document.createElement('div')));
  act(() => root.render(<RootedLandingPage initialLanguage="de" onSignIn={login} onCreateAccount={signup}/>));
});
afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  localStorage.clear();
});

function click(name: string) {
  const button = [...document.querySelectorAll('button')].find(item =>
    item.textContent?.trim() === name || item.getAttribute('aria-label') === name);
  expect(button, name).toBeDefined();
  act(() => button!.click());
}

it.each(LANDING_COPY.de.choices)('maps %s to a real step and the corresponding branch without storing it', choice => {
  const index = LANDING_COPY.de.choices.indexOf(choice);
  const branch = LANDING_COPY.de.branches[index];
  click('Vorschau ansehen');
  expect(document.activeElement?.id).toBe('spiegel');
  click(choice);
  expect(document.querySelector('#spiegel')?.textContent).toContain(branch.action);
  click('Im Baum ansehen');
  expect(document.activeElement?.id).toBe('lebensbaum');
  expect(document.querySelector('#lebensbaum [aria-pressed=true]')?.textContent).toEqual(branch.name);
  expect(document.querySelector('#lebensbaum')?.textContent).toContain(branch.skill);
  expect(document.querySelector('#lebensbaum')?.textContent).toContain(branch.routine);
  for (const other of LANDING_COPY.de.branches) {
    click(other.name);
    expect(document.querySelector('#lebensbaum')?.textContent).toContain(other.routine);
  }
  click('Anders wählen');
  expect(document.querySelector('#spiegel')?.textContent).toContain(choice);
  expect(localStorage.length).toBe(0);
  expect(signup).not.toHaveBeenCalled();
  expect(login).not.toHaveBeenCalled();
});

it('keeps the selected day while switching languages and respects the two distinct auth flows', () => {
  click('Anmelden');
  expect(login).toHaveBeenCalledWith('de');
  for (const { number, question } of LANDING_COPY.de.previews) {
    click('Tag ' + number);
    expect(document.querySelector('#reise')?.textContent).toContain(question);
  }
  const select = document.querySelector('select')!;
  select.value = 'en';
  act(() => { select.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(document.querySelector('#reise')?.textContent).toContain('ordinary week');
  expect(document.documentElement.lang).toBe('en');
  click('Begin your journey');
  expect(signup).toHaveBeenCalledWith('en');
});

it('centres the test phone from the hero and keeps the interactive preview usable when motion is paused', () => {
  const stage = document.getElementById('phone-preview')!;
  const scrollIntoView = vi.fn();
  stage.scrollIntoView = scrollIntoView;
  expect(stage.textContent).toContain(LANDING_COPY.de.tryHere);
  click('Vorschau ansehen');
  expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'center', behavior: 'smooth' });
  click('Bewegung pausieren');
  click('Vorschau ansehen');
  expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'center', behavior: 'instant' });
  expect(stage.style.getPropertyValue('--tilt')).toBe('');
  click('Einen Moment Ruhe');
  expect(stage.textContent).toContain(LANDING_COPY.de.demoNote);
  click('Anders wählen');
  expect(stage.textContent).toContain(LANDING_COPY.de.tryHere);
});

it('straightens the preview as it enters and removes rotation if reduced motion is enabled', () => {
  const stage = document.getElementById('phone-preview')!;
  const preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', () => preference);
  let frame: FrameRequestCallback;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frame = cb; return 1; });
  let top = window.innerHeight;
  stage.getBoundingClientRect = () => new DOMRect(0, top, 300, 620);
  click('Bewegung pausieren');
  click('Bewegung fortsetzen');
  const tilt = () => Number(stage.style.getPropertyValue('--tilt'));
  const scroll = (fraction: number) => {
    top = window.innerHeight * fraction;
    window.dispatchEvent(new Event('scroll'));
    frame(0);
  };
  expect(tilt()).toBe(1);
  scroll(.65);
  expect(tilt()).toBeGreaterThan(0);
  expect(tilt()).toBeLessThan(1);
  scroll(.2);
  expect(tilt()).toBe(0);
  scroll(.65);
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  expect(stage.style.getPropertyValue('--tilt')).toBe('');
});

it('introduces the daily question before asking anything and keeps the tree comparison out of the landing page', () => {
  const lead = () => document.querySelector('.story-intro p')?.textContent;
  expect(lead()).toBe(LANDING_COPY.de.lead);
  expect(lead()).not.toContain('?');
  expect(document.querySelector('.story-studies')).toBeNull();
  expect(document.querySelector('.story-oak img')?.getAttribute('src')).toContain('tree-dawn');
  const select = document.querySelector('select')!;
  select.value = 'en';
  act(() => { select.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(lead()).toBe(LANDING_COPY.en.lead);
  expect(lead()).not.toContain('?');
});

function openPreview(url: string) {
  history.replaceState({ rootedView: 'landing' }, '', url);
  act(() => root.render(<RootedLandingPage key={url} initialLanguage="de" onSignIn={login} onCreateAccount={signup}/>));
}

it('compares illustrations at the same routine and keeps the preview URL shareable', () => {
  openPreview('/entdecken?lang=de&baum=kompass');
  const current = () => document.querySelector('.story-studies [aria-pressed=true]')?.textContent;
  expect(document.activeElement?.id).toBe('lebensbaum');
  expect(current()).toBe('Kompass');
  click('Krone');
  const illustrations = new Set();
  for (const name of LANDING_COPY.de.treeNames) {
    click(name);
    expect(current()).toBe(name);
    expect(location.search).toBe('?lang=de&baum=' + name.toLowerCase());
    expect(history.state).toEqual({ rootedView: 'landing' });
    expect(document.querySelector('.story-selection')?.textContent).toContain(LANDING_COPY.de.branches[2].routine);
    illustrations.add(document.querySelector('.story-oak img')?.getAttribute('src'));
  }
  expect(illustrations.size).toBe(4);
  expect(localStorage.length).toBe(0);
});

it.each(['/?baum=kompass', '/entdecken?lang=de', '/entdecken?baum=unknown'])('hides the comparison on %s', url => {
  openPreview(url);
  expect(document.querySelector('.story-studies')).toBeNull();
});
