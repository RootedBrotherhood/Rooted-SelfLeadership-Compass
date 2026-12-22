import { useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronRight, Compass, Feather, Repeat, Route, Users } from 'lucide-react';
import { useView } from './useCompass';
import { useTexts } from './texts';
import { CTA, Row, Sheet } from './ui';
import { Listen, Lenses } from './Arrival';
import { moments } from './moments';
import { related } from './model';

export function Learning() {
  const { open, navigate, extras } = useView();
  const { skills, zones } = useTexts();
  const [chapter,choose] = useState(0);
  const chapters = [0,4,2];
  return <section className="seedLearning">
    <div className="over">Lernwelt · Die vergessene Beziehung</div>
    <h1>Und wie geht es <em>dir?</em></h1>
    <div className="seedChapters">
      {chapters.map((index,i)=><button key={i} aria-pressed={i===chapter} onClick={()=>choose(i)}>
        {extras.explored?.includes(skills[index].id)?<Check size={16}/>:'0'+(i+1)} {zones[i]}</button>)}
    </div>
    <article key={chapter}>
      <div className="seedArt" data-part={chapter} aria-hidden="true"/>
      <h2>{moments[chapters[chapter]].title}</h2>
      <button className="primary" onClick={()=>open({kind:'lesson',index:chapters[chapter]})}>
        {extras.explored?.includes(skills[chapters[chapter]].id)?'Noch einmal':'Ausprobieren'} <ArrowRight size={18}/></button>
    </article>
    <Row icon={BookOpen} label="Aus dem Buch" detail="Sieben kurze Passagen mit Übungen" onClick={()=>open({kind:'reading',index:0})}/>
    <Row icon={Compass} label="Alle Fähigkeiten" onClick={()=>navigate(2,skills[chapters[chapter]].id)}/>
    <Row icon={Route} label="Die 30-Tage-Reise" onClick={()=>navigate(3)}/>
  </section>;
}

export function Discover() {
  const {panel,open,update,extras,state,navigate,close} = useView();
  const {skills,zones}=useTexts();
  const [stage,set] = useState(panel.kind==='lesson'?panel.stage??0:0);
  const [choice,choose] = useState(panel.kind==='lesson'?panel.choice??-1:-1);
  if(panel.kind==='lenses')return <Sheet title="Vier Blickwinkel" label="Archetypen">
    <Lenses initial={panel.index} onCard={index=>open({kind:'guide',index},{kind:'lenses',index})}/>
  </Sheet>;
  if(panel.kind!=='lesson')return null;
  const index=panel.index;
  const s=skills[index], m=moments[index];
  const existing=state.habits.filter(h=>related(h,s.id));
  const alternatives=[
    ['Am Körper','Spür kurz, wo du den Boden oder die Sitzfläche berührst. Wie fühlt sich der Kontakt an?', 'Beim Hinsetzen kurz den Boden spüren'],
    ['An meiner Stimmung','Wenn deine Stimmung ein Wort hätte, welches wäre es?', 'Am Morgen ein Wort für meine Stimmung finden'],
    ['Ich weiß es noch nicht','Dann lass die Frage für einen Moment offen. Was bemerkst du in der Stille?', 'Mir einen stillen Moment lassen'],
  ];
  const step = choice>=0 ? alternatives[choice][2] : m.practice;
  function finish() {
    update({explored:[...new Set([...(extras.explored||[]),s.id])]});
    set(2);
  }
  return <Sheet key={stage} title={stage===0?m.title:stage===1?'Und bei dir?':s.title} label={zones[s.zone]+' · Lernwelt'}>
    {stage===0 ? <>
      <div className="seedArt" data-part={s.zone} aria-hidden="true"/>
      <p className="seedAsk">{m.ask}</p>
      {index===0 && <Listen index={0}/>}
      {s.zone===2 && index===2 && <Listen index={3}/>}
      <CTA onClick={()=>set(1)}>Weiter</CTA>
    </>:stage===1 ? <>
      <p className="seedAsk">{m.turn}</p>
      {index===0 && <>{alternatives.map(([answer],i)=><Row key={i} label={answer} icon={Feather} current={choice===i}
        end={choice===i?<Check/>:<ChevronRight/>} onClick={()=>choose(i)}/>)}
        {choice>=0 && <p aria-live="polite">{alternatives[choice][1]}</p>}</>}
      <CTA onClick={finish}>Übung abschließen</CTA>
      <Row icon={Users} label="Eine andere Frage" detail="Die vier Archetypen" onClick={()=>open({kind:'lenses',index:m.lens},{...panel,stage,choice})}/>
    </>:<>
      <p>So könntest du diese Fähigkeit im Alltag üben.</p><blockquote>{step}</blockquote>
      {existing.map(h=><Row key={h.id} icon={Repeat} label={h.title} detail="Bereits mit dieser Fähigkeit verbunden"
        onClick={()=>open({kind:'habit',id:h.id},{...panel,stage,choice})}/>)}
      {!existing.some(h=>h.title===step) && <CTA onClick={()=>open({kind:'editHabit',id:'',seed:{skill:s.id,title:step}},{...panel,stage,choice})}>Als Routine planen</CTA>}
      <Row icon={Compass} label="Im Kompass ansehen" onClick={()=>navigate(2,s.id)}/>
      <button onClick={close}>Fertig</button>
    </>}
  </Sheet>;
}

export function SkillActions({index}:{index:number}) {
  const {open,state}=useView();
  const {skills}=useTexts();
  const skill=skills[index];
  return <>
    <CTA onClick={()=>open({kind:'lesson',index})}><BookOpen size={18}/> {moments[index].title}</CTA>
    {state.habits.filter(h=>related(h,skill.id)).map(h=><Row key={h.id} icon={Repeat} label={h.title} detail="Deine Routine" onClick={()=>open({kind:'habit',id:h.id})}/>)}
    <Row icon={Users} label="Blickwinkel wechseln" detail="Die vier Archetypen" onClick={()=>open({kind:'lenses',index:moments[index].lens})}/>
  </>;
}
