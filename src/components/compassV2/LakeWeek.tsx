import { useState, type ReactNode } from 'react';
import { Compass, Shuffle } from 'lucide-react';
import type { Habit } from '../../types';
import { isHabitDoneOnDate, isHabitMiniDoneOnDate } from '../../utils/habitSteps';
import { Avatar, Guide } from './Avatar';
import { SkillEmblem } from './SkillEmblem';
import { textFor } from './texts';
import { dialogue, followUp, guideWords } from './dialogue';
import { useView } from './useCompass';
import { lakeCopy, type Lake } from './lake';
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
  exit: () => void;
  activeDate: string;
  mirrorQuestion?: number;
  tools: ReactNode;
}

function Week({ activeDate, mirrorQuestion, lang, lake, day, extras, update, habit, save, anchor, toggle, practice, exit, tools }: WeekProps) {
  const t = lakeCopy[lang];
  const { questions, skills, chapters, days } = textFor(lang);
  const date = activeDate;
  const skill = skills[days[day].skill];
  const done = lake.completed.includes(day);
  const [question, setQuestion] = useState(mirrorQuestion ?? day);
  const [answer, setAnswer] = useState('');
  const [read, setRead] = useState(false);
  const [custom, setCustom] = useState('');
  const [mini, setMini] = useState('');
  const [choosing, setChoosing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const mage = day >= 7;
  const last = day === 6 || day === 13;
  const goodbye = last && (mage ? lake.mageGoodbye : lake.goodbye);
  const words = guideWords[lang];
  const personal = followUp(lang, lake, day);
  const { scene, reply, memory, pattern } = dialogue(lang, lake, day);
  const [patterns, showPatterns] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const next = mage ? dialogue(lang, lake, day + 1).scene?.[0] ?? words.tomorrow : t.next[day];
  function respond(option: number) {
    const answers = { ...lake.answers, [day]: option };
    if (done) update({ lake: { ...lake, answers } });
    else finish({ answers });
  }
  const previous = extras.notes.filter(n => n.date < date && n.date >= (lake.firstDate ?? ''));
  const checked = habit && isHabitDoneOnDate(habit, date);
  const small = habit && isHabitMiniDoneOnDate(habit, date);
  const current = extras.notes.find(n => n.date === date && n.question === question);
  function finish(patch: Partial<Lake> = {}) {
    if (done) return;
    if ([1, 4, 8, 9].includes(day)) practice();
    update({ lake: { ...lake, ...patch, completed: [...lake.completed, day] } });
  }
  function write() {
    if (!answer.trim()) return;
    update({ notes: [...extras.notes.filter(n => n !== current), { date, question, text: answer.trim() }] });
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
    <button disabled={!!answer} onClick={() => setQuestion((mage ? 7 : 0) + (question + 1) % 7)}><Shuffle size={16}/>{t.another}</button>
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
  return <div className="lake" data-air={mage}>
    <section>
      <div className="lakeLabel">{t.day} {day + 1} / {days.length} · {goodbye ? mage ? words.air : t.lake : chapters[Number(mage)]}</div>
      <div className="chapterLine" aria-hidden>{Array.from({ length: 7 }, (_, i) =>
        <i key={i} data-past={i < day % 7} aria-current={i === day % 7 ? 'step' : undefined}/>)}</div>
      <div className="lakeScene" key={String(done)+String(goodbye)} data-wave={done}>
        {(day > 0 || done) && (!goodbye || leaving) && <span className={leaving ? 'lakeLeave' : ''}
          onAnimationEnd={e => { if (e.target === e.currentTarget) setLeaving(false); }}>
          <Guide index={Number(mage)} stage={Math.min(3, Math.floor((day % 7 + Number(done))/2))}/></span>}
        {last && <Avatar figure={extras.figure}/>}
        {!day && !done && <Compass size={62} strokeWidth={1} aria-hidden/>}
      </div>
      <div className="lakeBody" key={String(done)} aria-live="polite">
        {(day > 0 || done) && <h1>{goodbye ? mage ? words.air : t.still : mage ? scene[0] : t.titles[day]}</h1>}
        {goodbye ? !mage ? <p>{words.handoff}</p> : <button className="primary" onClick={exit}>{t.compass}</button>
          : <>
          {!done && !personal && memory && <small>{words.memory} · “{memory}”</small>}
          {!done && day === 7 && <small>{lake.choice === undefined ? words.intro : words.remember + ' “' + t.choices[lake.choice] + '”'}</small>}
          {mage ? <p>{done ? reply : personal ?? scene[1]}</p> : <p>{reply ?? (done ? t.replies[day] : personal ?? t.lines[day])}</p>}
          {done && day === 2 && habit && <small>{words.saved} · {habit.smallVersion}</small>}
          {done && day === 3 && habit?.anchorMoment && <small>{habit.anchorMoment} · {words.link} „{habit.title}“</small>}
          {scene && (mage ? !done : done && !reply && !quiet) && <div className="lakeOptions">
            {!mage && <strong>{scene[1]}</strong>}
            {scene[2].map((label, option) => <button key={label} onClick={() => respond(option)}>{label}</button>)}
            {!mage && <button onClick={() => setQuiet(true)}>{words.later}</button>}
          </div>}
          {day === 13 && done && <p>{words.farewell}</p>}
        </>}
        {!day && !done && mirror}
        {day === 2 && !done && (!habit ? picker : <button onClick={() => finish()}>{habit.title}</button>)}
        {day >= 3 && !goodbye && !habit && (choosing ? picker : <button onClick={() => setChoosing(true)}>{t.choose}</button>)}
        {day === 3 && !done && (habit ? <div className="lakeOptions"><strong>{habit.title}</strong>
          {t.anchors.map(a => <button key={a} onClick={() => { anchor(a); finish(); }}>{a}</button>)}
        </div> : <button onClick={() => finish()}>{t.later}</button>)}
        {day === 5 && !done && previous.length > 0 && <button onClick={() => setRead(!read)}>{read ? t.close : t.first}</button>}
        {read && !done && previous.length > 0 && <blockquote>{previous[0].text}</blockquote>}
        {!done && day === 6 && <div className="lakeOptions">
          {t.choices.map((label, choice) => <button key={label} onClick={() => finish({ choice })}>{label}</button>)}
        </div>}
        {day === 6 && done && !goodbye && lake.choice !== undefined && <blockquote>{t.responses[lake.choice]}</blockquote>}
        {!done && day > 0 && day < 6 && t.actions[day] && <button className="primary" onClick={() => finish()}>{t.actions[day]}</button>}
        {done && [1,8,9].includes(day) && <div className="lakeRoot"><SkillEmblem icon={skill.icon} zone={skill.zone}/>{skill.title} · {skill.value}</div>}
        {done && !goodbye && <small>{t.tomorrow} · {next}</small>}
        {last && done && !goodbye && <button className="primary" onClick={() => {
          setLeaving(!!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches);
          update({ lake: { ...lake, [mage ? 'mageGoodbye' : 'goodbye']: true } });
        }}>{mage ? words.leave : t.bye}</button>}
      </div>
      {day >= 3 && habit && (day > 3 || done) && <div className="lakeToday">
        <small>{t.today}{habit.anchorMoment && ' · ' + habit.anchorMoment}</small><strong>{habit.title}</strong>
        {checked ? <button onClick={() => toggle(!!small)}>✓ {small ? habit.smallVersion : habit.title} · {t.undo}</button> :
          <><button onClick={() => toggle(false)}>{t.done}</button><button onClick={() => toggle(true)}>Mini · {habit.smallVersion}</button></>}
      </div>}
      {!goodbye && tools}
      {day >= 9 && pattern.length > 0 && <div className="lakeTray">
        <button aria-expanded={patterns} onClick={() => showPatterns(!patterns)}>{words.path}</button>
      </div>}
      {patterns && <div className="lakePattern">
        {pattern.map(item => <p key={item.day}><small>{words.labels[[9,11,12].indexOf(item.day)]}</small>{item.text}</p>)}
        <small>{words.repeat}</small>
      </div>}
    </section>
  </div>;
}

export function GuidedWeek({ lake }: { lake: Lake }) {
  const v = useView();
  const { lang, copy, words } = v.texts;
  const t = lakeCopy[lang];
  const habit = v.state.habits.find(h => h.id === lake.habitId);
  const tasks: [string, () => void][] = [
    [copy.journal, () => v.open({ kind: 'journal' })],
    [words.presence, () => v.open({ kind: 'presence' })],
    [copy.routines, () => v.open({ kind: 'routines' })],
    [copy.startDay, () => v.navigate(1)],
    [copy.compass, () => v.navigate(2, 'skill-return')],
    [copy.journal, () => v.open({ kind: 'journal' })],
    [t.avatar, () => v.navigate(4)],
    [words.insights, () => { v.navigate(2); v.setInsights(true); }],
    [copy.compass, () => v.navigate(2, 'skill-morning')],
    [copy.startDay, () => v.navigate(1)],
    [t.mirror, () => v.navigate(0)],
    [words.values, () => v.open({ kind: 'values' })],
    [copy.circle, () => v.navigate(5)],
    [copy.journal, () => v.open({ kind: 'journal' })],
  ];
  const [label, action] = tasks[v.station];
  return <Week key={v.date + ':' + v.station} lake={lake} activeDate={v.date} mirrorQuestion={v.visit.question} day={v.station} extras={v.extras} update={v.update} habit={habit}
    lang={lang} exit={() => v.navigate(2)} save={v.onSaveHabit} anchor={moment => habit && v.onEditHabit(habit.id, { anchorMoment: moment })}
    toggle={mini => habit && (mini ? v.onToggleMini : v.onToggleHabit)(habit.id, v.date)}
    practice={() => {
      const index = v.station;
      if (!v.visit.logs.some(l => l.task.kind === 'day' && l.task.index === index))
        v.change({ logs: [...v.visit.logs, { task: { kind: 'day', index }, skillId: v.texts.skills[v.texts.days[index].skill].id }] });
    }}
    tools={<div className="lakeTray">
      <button className="lessonLink" onClick={action}>{label} →</button>
    </div>}/>;
}
