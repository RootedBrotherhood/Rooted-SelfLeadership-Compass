import { progression } from './progression';
import { lakeCopy } from './lake';
import { guidedDays } from './dialogue';
import { Feedback } from './Feedback';
import { TextContext } from './texts';
import { GuideStory } from './GuideStory';
import { Presence } from './Presence';
import { Voice } from './Voice';
import { Meetings } from './Meetings';
import { Options } from './Options';
import { useEffect, useRef } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Compass, Flame, Orbit, RotateCcw, Route, Sunrise } from 'lucide-react';
import { Context, useCompass } from './useCompass';
import { Emblem } from './Emblem';
import { MusicPanel, SoundProvider } from './Music';
import { Mirror, Journal } from './Mirror';
import { Today, DayPanel } from './Today';
import { Routines } from './Routines';
import { Tree, Journey, StoryPanel } from './Path';
import { Character, Circle, CommunityPanel } from './Community';
import type { Props, Panel } from './model';
import './compass.css';
import './journey.css';
import './sound.css';
import './guideStory.css';
import './progression.css';

const tabs = [{ id: 1, Icon: Sunrise }, { id: 2, Icon: Compass }, { id: 5, Icon: Flame }];
const screens = [Mirror, Today, Tree, Journey, Character, Circle];

function Overlay({ panel }: { panel: Panel }) {
  switch (panel.kind) {
    case 'prologue': return <GuideStory/>;
    case 'feedback': return <Feedback/>;
    case 'music': return <MusicPanel/>;
    case 'presence': return <Presence/>;
    case 'voice': return <Voice starts={panel.starts}/>;
    case 'meetings': return <Meetings/>;
    case 'cohort': case 'landscapes': case 'game': case 'values': return <Options/>;
    case 'profile': case 'journal': case 'note': case 'deleteNote': case 'about':
      return <Journal/>;
    case 'value': case 'routines': case 'all': case 'habit': case 'editHabit':
      return <Routines/>;
    case 'person': case 'room': case 'name':
      return <CommunityPanel/>;
    case 'history': case 'guide': case 'story': case 'branch': case 'outcome': case 'week':
      return <StoryPanel/>;
    default: return <DayPanel/>;
  }
}

export default function CompassV2(props: Props) {
  const view = useCompass(props);
  const { copy, words, pages, lang } = view.texts;
  useEffect(() => {
    document.title = copy.pageTitle;
  }, [copy.pageTitle]);
  const { page, open, extras, panel, navigate, storageFailed, stage, preview } = view;
  const t = lakeCopy[lang];
  function move(day: number) {
    if (!preview) return;
    if (!progression(day).page(page)) navigate(0);
    if (day < 8) view.setInsights(false);
    preview.move(day);
    window.scrollTo?.(0, 0);
  }
  const Content = screens[page];
  const main = useRef<HTMLElement>(null);
  useEffect(() => { main.current?.focus({ preventScroll: true }); }, [page]);
  return <Context.Provider value={view}><TextContext.Provider value={view.texts}><SoundProvider>
    <div className="rc2" data-preview={!!preview} data-guided={view.journeyDay <= 30} lang={lang} data-page={page} data-land={extras.landscape ?? Math.floor(view.visit.station / 3) % 4}>
      {storageFailed && <p role="alert" className="warning">{copy.storageFailed}</p>}
      {preview && <div className="testDays">
        <button aria-label={t.restart} title={t.restart} onClick={preview.restart}><RotateCcw size={16}/></button>
        <button aria-label={t.back} disabled={stage.day === 1} onClick={() => move(stage.day - 1)}><ChevronLeft size={18}/></button>
        <span aria-live="polite">{t.preview} · {t.day} {stage.day}</span>
        <button aria-label={t.nextDay} disabled={stage.day === guidedDays} onClick={() => move(stage.day + 1)}><ChevronRight size={18}/></button>
        <button onClick={() => props.onLanguage(lang === 'en' ? 'de' : 'en')}>{lang === 'de' ? 'EN' : 'DE'}</button>
      </div>}
      <header className="top">
        <button className="brand" onClick={() => navigate(0)} aria-label={copy.mirrorLink}>
          <img alt="" src="/assets/logo-lebensbaum.svg" width={36} height={36}/>{copy.brand}
        </button>
        <nav className="glass" aria-label={copy.navigation}>
          {view.journeyDay <= 30 && <button aria-current={page === 3 ? 'page' : undefined} onClick={() => navigate(3)}>
            <Route size={20}/>{lang === 'de' ? 'Reise' : 'Journey'}</button>}
          {tabs.filter(tab => stage.page(tab.id)).map(({ id, Icon }) =>
            <button key={id} aria-label={id === 5 ? copy.circle : pages[id]} aria-current={page === id ? 'page' : undefined}
              onClick={() => navigate(id, id === 2 ? view.action.skill : undefined)}>
              <Icon size={20}/>{id === 5 ? copy.circle : pages[id]}
            </button> )}
        </nav>
        <div className="tools">
          {stage.presence && <button className="circle glass" aria-label={words.presence} title={words.presence} onClick={() => open({ kind: 'presence' })}><Orbit size={21}/></button>}
          <button className="circle glass" aria-label={copy.journal} onClick={() => open({ kind: 'journal' })}><BookOpen size={20}/></button>
          <button className="circle glass" aria-label={copy.settings} onClick={() => open({ kind: 'profile' })}>
            <Emblem kind="compass"/>
          </button>
        </div>
      </header>
      <main key={page} tabIndex={-1} ref={main}><Content key={view.room ?? 'outside'}/></main>
      {panel && <Overlay key={JSON.stringify(panel)} panel={panel}/>}
    </div>
  </SoundProvider></TextContext.Provider></Context.Provider>;
}
