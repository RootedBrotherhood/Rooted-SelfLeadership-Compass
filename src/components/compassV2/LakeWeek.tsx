import { useState, type ReactNode } from 'react';
import { Compass, Shuffle, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { Habit } from '../../types';
import { getLocalDateString, shiftDateString } from '../../utils/date';
import { isHabitDoneOnDate, isHabitMiniDoneOnDate } from '../../utils/habitSteps';
import { Avatar, Guide } from './Avatar';
import { defaultFigure } from './catalog';
import { SkillEmblem } from './SkillEmblem';
import { textFor } from './texts';
import { useView } from './useCompass';
import { lakeCopy, startLake, type Lake } from './lake';
import type { Extras } from './model';
import './compass.css';
import './lake.css';

interface WeekProps {
  lang: 'de' | 'en';
  lake: Lake;
  day: number;
  extras: Extras;
  update: (patch: Partial<Extras>) => void;
  habit?: Habit;
  save: (habit: Habit) => void;
  anchor: (moment: string) => void;
  toggle: (mini: boolean) => void;
  practice: () => void;
  exit?: () => void;
  tools: ReactNode;
}

function Week({ lang, lake, day, extras, update, habit, save, anchor, toggle, practice, exit, tools }: WeekProps) {
  const t = lakeCopy[lang];
  const { questions, skills, guides } = textFor(lang);
  const date = lake.dates[day];
  const done = lake.completed.includes(day);
  const [question, setQuestion] = useState(day);
  const [answer, setAnswer] = useState('');
  const [read, setRead] = useState(false);
  const [breath, setBreath] = useState(false);
  const [showMirror, setShowMirror] = useState(false);
  const [journal, setJournal] = useState(false);
  const [dress, setDress] = useState(false);
  const [custom, setCustom] = useState('');
  const [mini, setMini] = useState('');
  const [choosing, setChoosing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const goodbye = day === 6 && lake.goodbye;
  const previous = extras.notes.filter(n => n.date < date && n.date >= lake.dates[0]);
  const checked = habit && isHabitDoneOnDate(habit, date);
  const small = habit && isHabitMiniDoneOnDate(habit, date);
  const current = extras.notes.find(n => n.date === date && n.question === question);
  function finish(patch: Partial<Lake> = {}) {
    if (done) return;
    if ([1, 4].includes(day)) practice();
    update({ lake: { ...lake, ...patch, completed: [...lake.completed, day] } });
  }
  function write() {
    if (!answer.trim()) return;
    update({ notes: [...extras.notes.filter(n => n !== current), { date, question, text: answer.trim() }] });
    setShowMirror(false);
    setAnswer('');
    if (!day) finish();
  }
  function create(title: string, smallVersion: string) {
    const id = crypto.randomUUID?.() || 'habit-' + Date.now();
    const skill = skills[title === t.habits[1][0] ? 0 : 1].id;
    save({ id, title, smallVersion, frequency: 'daily', createdAt: new Date().toISOString(),
      completedDates: [], linkedSkillId: skill, linkedSkillIds: [skill] });
    setChoosing(false);
    if (day === 2 && !done) finish({ habitId: id });
    else update({ lake: { ...lake, habitId: id } });
  }
  const mirror = <div className="lakeInput">
    <h2 aria-live="polite">{questions[question]}</h2>
    <button disabled={!!answer} onClick={() => setQuestion((question + 1) % 7)}><Shuffle size={16}/>{t.another}</button>
    {current ? <blockquote>{current.text}</blockquote> : <>
      <textarea rows={2} value={answer} aria-label={questions[question]} placeholder={t.placeholder} onChange={e => setAnswer(e.target.value)}/>
      <button className="primary" disabled={!answer.trim()} onClick={write}>{t.save}</button>
    </>}
    {!day && !done && !answer && <button onClick={() => finish()}>{t.actions[0]}</button>}
  </div>;
  const picker = <div className="lakeOptions">
    {t.habits.map(([title, short]) => <button key={title} onClick={() => create(title, short)}>{title}<small>{short}</small></button>)}
    <details><summary>{t.custom}</summary>
      <input aria-label={t.name} placeholder={t.name} value={custom} onChange={e => setCustom(e.target.value)}/>
      <input aria-label={t.smallest} placeholder={t.smallest} value={mini} onChange={e => setMini(e.target.value)}/>
      <button disabled={!custom.trim() || !mini.trim()} onClick={() => create(custom.trim(), mini.trim())}>{t.create}</button>
    </details>
  </div>;
  return <main className="lake">
    <div className="lakeTools">{tools}</div>
    <section>
      <div className="lakeLabel">{t.day} {day + 1} / 7 · {day && !goodbye ? guides[0].title : t.lake}</div>
      <div className="lakeScene" key={String(done)+String(goodbye)} data-wave={done}>
        {day > 0 && (!goodbye || leaving) && <span className={leaving ? 'lakeLeave' : ''}
          onAnimationEnd={e => { if (e.target === e.currentTarget) setLeaving(false); }}>
          <Guide index={0} stage={Math.min(3, Math.floor((day + Number(done))/2))}/></span>}
        {day === 6 && <Avatar figure={extras.figure}/>}
        {!day && <Compass size={62} strokeWidth={1} aria-hidden/>}
      </div>
      <div className="lakeBody" key={String(done)} aria-live="polite">
        {(day > 0 || done) && <h1>{goodbye ? t.still : t.titles[day]}</h1>}
        {goodbye ? exit ? <button className="primary" onClick={exit}>{t.compass}</button>
          : <p>{t.end}</p> :
          <p>{done ? t.replies[day] : t.lines[day]}</p>}
        {!day && !done && mirror}
        {day === 2 && !done && (!habit ? picker : <button onClick={() => finish()}>{habit.title}</button>)}
        {day >= 3 && !habit && (choosing ? picker : <button onClick={() => setChoosing(true)}>{t.choose}</button>)}
        {day === 3 && !done && (habit ? <div className="lakeOptions"><strong>{habit.title}</strong>
          {t.anchors.map(a => <button key={a} onClick={() => { anchor(a); finish(); }}>{a}</button>)}
        </div> : <button onClick={() => finish()}>{t.later}</button>)}
        {day === 5 && !done && previous.length > 0 && <button onClick={() => setRead(!read)}>{read ? t.close : t.first}</button>}
        {read && !done && <blockquote>{previous[0].text}</blockquote>}
        {!done && day === 6 && <div className="lakeOptions">
          {t.choices.map((label, choice) => <button key={label} onClick={() => finish({ choice })}>{label}</button>)}
        </div>}
        {day === 6 && done && !goodbye && lake.choice !== undefined && <blockquote>{t.responses[lake.choice]}</blockquote>}
        {!done && day > 0 && day < 6 && t.actions[day] && <button className="primary" onClick={() => finish()}>{t.actions[day]}</button>}
        {done && day === 1 && <div className="lakeRoot"><SkillEmblem icon="lotus" zone={0}/>{skills[0].title} · {skills[0].value}</div>}
        {done && !goodbye && <small>{t.tomorrow} · {t.next[day]}</small>}
        {day === 6 && done && !goodbye && <button className="primary" onClick={() => {
          setLeaving(!!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches);
          update({ lake: { ...lake, goodbye: true } });
        }}>{t.bye}</button>}
      </div>
      {day >= 3 && habit && (day > 3 || done) && <div className="lakeToday">
        <small>{t.today}{habit.anchorMoment && ' · ' + habit.anchorMoment}</small><strong>{habit.title}</strong>
        {checked ? <button onClick={() => toggle(!!small)}>✓ {small ? habit.smallVersion : habit.title} · {t.undo}</button> :
          <><button onClick={() => toggle(false)}>{t.done}</button><button onClick={() => toggle(true)}>Mini · {habit.smallVersion}</button></>}
      </div>}
      {(day > 0 || done) && <div className="lakeTray">
        <button aria-expanded={showMirror} onClick={() => setShowMirror(!showMirror)}>{t.mirror}</button>
        {day >= 1 && <button aria-expanded={breath} onClick={() => setBreath(!breath)}>{t.breathe}</button>}
        {day >= 5 && <button aria-expanded={journal} onClick={() => setJournal(!journal)}>Journal</button>}
        {day === 6 && <button aria-expanded={dress} onClick={() => setDress(!dress)}>{t.avatar}</button>}
      </div>}
      {breath && <div className="lakeBreath">{t.pace}</div>}
      {showMirror && mirror}
      {journal && <div>{extras.notes.length ? extras.notes.filter(n => n.date <= date).slice().reverse().map(n => <blockquote key={n.date+n.question}><small>{n.date} · {questions[n.question]}</small>{n.text}</blockquote>) : t.empty}</div>}
      {dress && <div className="lakeDress"><Avatar figure={extras.figure}/>{(['coat','scarf'] as const).map((part,i) =>
        <button key={part} onClick={() => update({ figure: { ...extras.figure, [part]: (extras.figure[part]+1)%5 } })}>{t.clothes[i]} ↻</button>)}</div>}
    </section>
  </main>;
}

export function GuidedWeek({ lake }: { lake: Lake }) {
  const v = useView();
  const { lang, copy } = v.texts;
  const t = lakeCopy[lang];
  const habit = v.state.habits.find(h => h.id === lake.habitId);
  const exit = () => v.update({ lake: { ...lake, paused: true } });
  return <Week key={v.date} lake={lake} day={lake.dates.length-1} extras={v.extras} update={v.update} habit={habit}
    lang={lang} exit={exit} save={v.onSaveHabit} anchor={moment => habit && v.onEditHabit(habit.id, { anchorMoment: moment })}
    toggle={mini => habit && (mini ? v.onToggleMini : v.onToggleHabit)(habit.id, v.date)}
    practice={() => {
      const index = lake.dates.length - 1;
      if (!v.visit.logs.some(l => l.task.kind === 'day' && l.task.index === index))
        v.change({ logs: [...v.visit.logs, { task: { kind: 'day', index }, skillId: v.texts.skills[0].id }] });
    }}
    tools={<><button onClick={exit}>{t.all}</button>
      <button onClick={() => v.open({ kind: 'profile' })} aria-label={copy.settings}><Compass/></button></>}/>;
}

function sandbox(): Extras {
  return { lake: startLake(getLocalDateString()), visits: {}, notes: [], figure: defaultFigure, bookmarks: [], gifts: [] };
}

export default function LakePreview() {
  const [extras, set] = useState(sandbox);
  const [habit, save] = useState<Habit>();
  const [day, select] = useState(0);
  const [lang, language] = useState<'de'|'en'>(() => new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'de');
  const lake = extras.lake!;
  const date = lake.dates[day];
  const de = lang === 'de';
  const t = lakeCopy[lang];
  function reset() { set(sandbox()); save(undefined); select(0); }
  function move(next: number) {
    if (lake.dates.length <= next) set({ ...extras, lake: { ...lake, dates: [...lake.dates, shiftDateString(date, 1)] } });
    select(next);
    window.scrollTo?.(0, 0);
  }
  return <div className="rc2" lang={lang}>
    <Week key={day} lang={lang} day={day} lake={lake} extras={extras} habit={habit} save={save}
      update={patch => set(old => ({ ...old, ...patch }))} practice={() => {}}
      anchor={anchorMoment => habit && save({ ...habit, anchorMoment })}
      toggle={mini => {
        if (!habit) return;
        const key = mini ? 'miniCompletedDates' : 'completedDates';
        const list = habit[key] || [];
        save({ ...habit, [key]: list.includes(date) ? list.filter(d => d !== date) : [...list, date] });
      }}
      tools={<>
        <button aria-label={t.restart} onClick={reset}><RotateCcw size={17}/></button>
        <button disabled={!day} aria-label={t.back} onClick={() => move(day-1)}><ChevronLeft/></button>
        <small>{t.preview} · {day+1}/7</small>
        <button disabled={day===6} aria-label={t.nextDay} onClick={() => move(day+1)}><ChevronRight/></button>
        <button onClick={() => language(de ? 'en' : 'de')}>{de ? 'EN' : 'DE'}</button>
      </>}/>
  </div>;
}
