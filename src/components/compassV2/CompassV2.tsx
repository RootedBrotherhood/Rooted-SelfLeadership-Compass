import { Feedback } from './Feedback';
import { TextContext } from './texts';
import { GuideStory } from './GuideStory';
import { Presence } from './Presence';
import { Voice } from './Voice';
import { Meetings } from './Meetings';
import { Options } from './Options';
import { Learning, Discover } from './Learning';
import { Arrival, startMode } from './Arrival';
import { useEffect, useRef, useState } from 'react';
import { Feather, Library, BookOpen, Compass, Flame, Orbit, Sunrise } from 'lucide-react';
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
import { Reading, Accompaniment } from './Reading';
import './seed.css';

const tabs = [{ id: 1, Icon: Sunrise }, { id: 2, Icon: Compass }, { id: 5, Icon: Flame }];
const screens = [Mirror, Today, Tree, Journey, Character, Circle, Learning];

function Overlay({ panel, replay }: { panel: Panel; replay?:()=>void }) {
  switch (panel.kind) {
    case 'reading': return <Reading initial={panel.index}/>;
    case 'accompaniment': return <Accompaniment/>;
    case 'lesson': case 'lenses': return <Discover/>;
    case 'prologue': return <GuideStory/>;
    case 'feedback': return <Feedback/>;
    case 'music': return <MusicPanel/>;
    case 'presence': return <Presence/>;
    case 'voice': return <Voice starts={panel.starts}/>;
    case 'meetings': return <Meetings/>;
    case 'cohort': case 'landscapes': case 'game': case 'values': return <Options/>;
    case 'profile': case 'journal': case 'note': case 'deleteNote': case 'about':
      return <Journal replay={replay}/>;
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
  const { page, open, extras, panel, navigate, storageFailed } = view;
  const [mode,setMode]=useState(startMode);
  const shownTabs=lang==='de' ? [{id:0,Icon:Feather},tabs[0],tabs[1],{id:6,Icon:Library},tabs[2]] : tabs;
  const Content = screens[page];
  const main = useRef<HTMLElement>(null);
  useEffect(() => { main.current?.focus({ preventScroll: true }); }, [page,mode]);
  return <Context.Provider value={view}><TextContext.Provider value={view.texts}><SoundProvider>
    <div className="rc2" lang={lang} data-page={page} data-land={extras.landscape ?? Math.floor(view.visit.station / 3) % 4}>
      {mode ? <Arrival mode={mode} onExit={(target=0,action,index=0)=>{
        setMode(null);
        navigate(target,view.texts.skills[index].id);
        if(action==='lesson')open({kind:'lesson',index});
        if(action==='journal'||action==='routines')open({kind:action});
        if(action==='perspectives')open({kind:'lenses',index:0});
      }}/> : <>
      <header className="top">
        <button className="brand" onClick={() => navigate(0)} aria-label={copy.mirrorLink}>
          <img alt="" src="/assets/logo-lebensbaum.svg" width={36} height={36}/>{copy.brand}
        </button>
        <nav className="glass" aria-label={copy.navigation}>
          {shownTabs.map(({ id, Icon }) =>
            <button key={id} aria-label={id===6 ? 'Lernen' : id === 5 ? copy.circle : pages[id]} aria-current={page === id ? 'page' : undefined}
              onClick={() => navigate(id, id === 2 && lang!=='de' ? view.action.skill : undefined)}>
              <Icon size={20}/>{id===6 ? 'Lernen' : id === 5 ? copy.circle : pages[id]}
            </button> )}
        </nav>
        <div className="tools">
          <button className="circle glass" aria-label={words.presence} title={words.presence} onClick={() => open({ kind: 'presence' })}><Orbit size={21}/></button>
          <button className="circle glass" aria-label={copy.journal} onClick={() => open({ kind: 'journal' })}><BookOpen size={20}/></button>
          <button className="circle glass" aria-label={copy.settings} onClick={() => open({ kind: 'profile' })}>
            <Emblem kind="compass"/>
          </button>
        </div>
      </header>
      {storageFailed && <p role="alert" className="warning">{copy.storageFailed}</p>}
      <main key={page} tabIndex={-1} ref={main}><Content key={view.room ?? 'outside'}/></main>
      {panel && <Overlay key={JSON.stringify(panel)} panel={panel} replay={lang==='de'?()=>{view.close();setMode('guide')}:undefined}/>}
      </>}
    </div>
  </SoundProvider></TextContext.Provider></Context.Provider>;
}
