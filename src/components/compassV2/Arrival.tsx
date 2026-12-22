import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronLeft, Pause, Play, X } from 'lucide-react';
import { wantsIntro, keepGuest, prompts, readEntry, receiveDraft } from './entry';
import { useView } from './useCompass';
import { extrasKey, type Note } from './model';
import { Guide } from './Avatar';
import { guide, moments, perspectives } from './moments';
import hello from './audio/zuhoeren.mp3';
import light from './audio/body0.mp3';
import root from './audio/tree1.mp3';
import crown from './audio/tree4.mp3';

const clips = [
  [hello,'Aber wann hast du dich das letzte Mal gefragt, wie es dir geht? Und dir dann auch die Zeit genommen, dir selbst zuzuhören?'],
  [light,'Fangen wir bei den Wurzeln an. Spür mal, wo deine Hand das Handy berührt. Leg einen Finger auf das Licht.'],
  [root,'An den Wurzeln fragst du dich: Wie geht es mir gerade?'],
  [crown,'In der Krone geht’s um deine Richtung. Was ist dir heute Abend wichtig?'],
];

export function Listen({index}:{index:number}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing,set] = useState(false);
  const [caption,show] = useState(false);
  const [src,cc] = clips[index];
  useEffect(()=>{
    const sound=ref.current;
    const stop=()=>{if(document.hidden) sound?.pause()};
    document.addEventListener('visibilitychange',stop);
    return ()=>{if(sound && !sound.paused)sound.pause(); document.removeEventListener('visibilitychange',stop)};
  },[]);
  return <div className="seedListen">
    <audio ref={ref} src={src} preload="none" onPlaying={()=>set(true)} onPause={()=>set(false)} onEnded={()=>set(false)}/>
    <button type="button" aria-pressed={playing} onClick={()=>{
      const a=ref.current!;
      if(!a.paused) {a.pause();return}
      show(true);
      a.play().catch(()=>set(false));
    }}>{playing ? <Pause size={15}/> : <Play size={15}/>} {playing ? 'Pause' : 'Lasse zuhören'}</button>
    {caption && <div><small>{cc}</small><small><button type="button" onClick={()=>show(false)}>Text ausblenden</button></small></div>}
  </div>;
}

export function startMode(){
  const entry=readEntry();
  if(entry) return entry;
  if(!wantsIntro())return null;
  if(location.hash==='#einfuehrung') return 'guide' as const;
  if(location.hash==='#anfang') return 'welcome' as const;
  return null;
}

type StartMode = NonNullable<ReturnType<typeof startMode>>;
type Exit = (page?: number, action?: 'perspectives'|'routines'|'journal'|'lesson', skill?: number)=>void;

export function Arrival({mode,onExit}:{mode:StartMode;onExit:Exit}) {
  const { date, extras, userId, state, update, storageFailed }=useView();
  const entry = typeof mode==='object' ? mode : null;
  const [prompt,after,skill]=prompts[entry?.key ?? 'tag1'];
  const follow=entry?.follow ?? false;
  const [hasPrior] = useState(!!entry?.transfer && follow);
  const [transfer,phase]=useState(entry?.transfer?'waiting':'none');
  const [first,write]=useState('');
  const [second,reply]=useState('');
  const [screen,set]=useState<'edit'|'saved'|'discard'|'guide'>(mode==='guide'?'guide':'edit');
  const [failed,warn]=useState(false);
  const [fromSaved,from]=useState(false);
  const title=useRef<HTMLHeadingElement>(null);
  const hasText=!!(first.trim() || second.trim());
  const waiting=transfer==='waiting';
  useEffect(()=>{
    if(!entry?.transfer) return;
    return receiveDraft(entry,(text)=>{
      if(text) write(text);
      phase(text?'done':'failed');
      history.replaceState(history.state,'',location.pathname+location.search+entry.hash.split('/text/')[0]);
    });
  },[entry]);
  useEffect(()=>{
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[screen]);
  useEffect(()=>{
    if(!hasText||screen==='saved')return;
    const protect=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
    window.addEventListener('beforeunload',protect);
    return ()=>window.removeEventListener('beforeunload',protect);
  },[hasText,screen]);
  const leave:Exit=(page=0,action,index)=>{
    if(!userId && !state.supabaseSettings?.userEmail) keepGuest();
    if(location.hash.startsWith('#spiegel/')||['#anfang','#einfuehrung'].includes(location.hash))
      history.replaceState(history.state,'',location.pathname+location.search);
    onExit(page,action,index);
  };
  function close(){
    if(screen==='discard')set('edit');
    else if(screen==='edit' && hasText)set('discard');
    else if(!waiting)leave();
  }
  function save() {
    if(!hasText || waiting) return;
    // Keep repeated reflections distinct, even for the same question and date.
    // Regular journal indices are non-negative. The original prompt travels with its note.
    const add:Note[]=[];
    const id=-Date.now()*2;
    if(first.trim())add.push({date,question:id,prompt,text:first.trim()});
    if(second.trim())add.push({date,question:id-1,prompt:after,text:second.trim()});
    try {
      if(storageFailed)throw Error();
      const key=extrasKey(userId);
      const stored=localStorage.getItem(key);
      // Avoid replacing other tabs' edits.
      if(!stored || JSON.stringify(JSON.parse(stored)) !== JSON.stringify(extras))throw Error();
      const notes=[...extras.notes,...add];
      localStorage.setItem(key,JSON.stringify({...extras,notes}));
      update({notes});
    } catch { warn(true);return; }
    if(!userId && !state.supabaseSettings?.userEmail) keepGuest();
    history.replaceState(history.state,'',location.pathname+location.search);
    write('');reply('');set('saved');
  }
  if(screen==='guide')return <Walkthrough exit={leave} cancel={()=>mode==='guide'?leave():set(fromSaved?'saved':'edit')}/>;
  return <main className="seedPage" onKeyDown={e=>{if(e.key==='Escape')close()}}>
    <div className="seedRail"><span><img src="/assets/logo-lebensbaum.svg" width="32" height="32" alt=""/>Spiegel</span>
      <button aria-label="Schließen" disabled={waiting} onClick={close}><X size={20}/></button></div>
    <div className="seedContent" key={screen}>
      {screen==='edit' && <>
        {mode==='welcome' && <Listen index={0}/>}
        <h1 tabIndex={-1} ref={title}>{follow?after:prompt}</h1>
        {waiting?<p role="status">Dein Satz kommt gleich …</p>:<>
          {transfer==='failed' && <p role="status">Dein Satz ist noch auf der Website. Du kannst ihn dort kopieren und hier einfügen.</p>}
          {hasPrior && <label className="seedPrior">{prompt}
            <textarea rows={2} spellCheck={false} autoComplete="off" maxLength={4000} value={first} onChange={e=>write(e.target.value)}/></label>}
          <textarea aria-label={follow?after:prompt} placeholder={follow?'Was ist dir aufgefallen?':'Ein Wort, ein Satz oder mehr …'} rows={3}
            maxLength={4000} spellCheck={false} autoComplete="off" value={follow?second:first} onChange={e=>(follow?reply:write)(e.target.value)}/>
          {failed && <p role="alert">Speichern hat nicht geklappt. Dein Text ist noch hier. Kopiere ihn, bevor du die Seite verlässt.</p>}
          {hasText ? <><small>Das Tagebuch bleibt in diesem Browser.</small>
            <button className="primary" onClick={save}><BookOpen size={18}/>Im Tagebuch speichern</button>
            <button onClick={()=>set('discard')}>Ohne Speichern weiter</button></> :
            <><button className="primary" onClick={()=>leave(6,'lesson',skill)}>Eine Übung dazu <ArrowRight size={18}/></button>
              <button onClick={()=>set('guide')}>Wie funktioniert Compass?</button></>}
        </>}
      </>}
      {screen==='discard' && <><h1 ref={title} tabIndex={-1}>Entwurf verwerfen?</h1>
        <button className="primary" onClick={()=>set('edit')}>Weiterschreiben</button>
        <button onClick={()=>leave()}>Verwerfen und zum Spiegel</button></>}
      {screen==='saved' && <>
        <div className="seedDone"><Check size={20}/> Im Tagebuch gespeichert</div>
        <h1 ref={title} tabIndex={-1}>Für heute darf das <em>reichen.</em></h1>
        <button className="primary" onClick={()=>leave()}>Zum Spiegel <ArrowRight size={18}/></button>
        <button onClick={()=>leave(0,'journal')}>Eintrag ansehen</button>
        <div className="seedAside"><button onClick={()=>leave(6,'lesson',skill)}>Übung · {moments[skill].title}</button>
        <button onClick={()=>{from(true);set('guide')}}>Wie funktioniert Compass?</button></div>
      </>}
    </div>
  </main>;
}

function Scene({step}:{step:number}) {
  const [touch,tap]=useState(false);
  if(step===1)return <button className="seedGlow" aria-pressed={touch} onClick={()=>tap(!touch)} aria-label="Licht berühren"><span/></button>;
  if(step===2)return <div className="seedOak" aria-hidden="true"><i/></div>;
  if(step===3)return <div className="seedPeople" aria-hidden="true">{[0,1,2,3].map(i=><Guide index={i} key={i}/>)}</div>;
  if(step===4||step===5)return <button className="seedPreview" aria-pressed={touch} onClick={()=>tap(!touch)}>
    <i>{touch?<Check size={18}/>:null}</i>{step===4?'Beim ersten Schluck innehalten':'Ein Wort für meine Stimmung'}<small>Beispiel</small></button>;
  return <div className="seedLandscape" data-night={step===6} aria-hidden="true"/>;
}

export function Walkthrough({exit,cancel}:{exit:Exit;cancel:()=>void}) {
  const [step,move]=useState(0);
  const [name,headline,why,action]=guide[step];
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});window.scrollTo(0,0)},[step]);
  const end=step===guide.length-1;
  return <main className="seedPage seedWalk" onKeyDown={e=>{if(e.key==='Escape')cancel()}}>
    <div className="seedRail">
      <button aria-label="Zurück" onClick={()=>step?move(step-1):cancel()}><ChevronLeft/></button>
      <span>{name} · {step+1} / {guide.length}</span>
      <button aria-label="Schließen" onClick={cancel}><X size={20}/></button></div>
    <div key={step} className="seedContent">
      <div className="seedStage"><Scene step={step}/></div>
      <h1 ref={title} tabIndex={-1}>{headline}</h1>
      <p>{why}</p>
      {step<3 && <Listen index={step}/>}
      <button className="primary" onClick={()=>end?exit():move(step+1)}>{end?'Zum Spiegel':'Weiter'}<ArrowRight size={18}/></button>
      <button onClick={()=>exit([0,6,2,2,1,1,5][step],step===3?'perspectives':step===4?'routines':undefined,0)}>{action}</button>
    </div>
  </main>;
}

export function Lenses({initial=0,onCard}:{initial?:number;onCard:(i:number)=>void}) {
  const [index,show]=useState(initial);
  return <div className="seedLenses">
    <p>Ein Archetyp steht hier für eine Art, auf deinen Moment zu schauen. Welcher Blick hilft dir gerade?</p>
    <div className="seedPicker">{perspectives.map(([name],i)=><button key={i} aria-pressed={i===index} onClick={()=>show(i)}>
      <Guide index={i} small/>{name}</button>)}</div>
    <div key={index} aria-live="polite">
      <small>{perspectives[index][1]}</small><h2>{perspectives[index][2]}</h2>
      <button onClick={()=>onCard(index)}>Charakterkarte ansehen <ArrowRight size={16}/></button>
    </div>
  </div>;
}
