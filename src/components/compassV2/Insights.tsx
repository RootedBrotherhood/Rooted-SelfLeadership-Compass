import { Mentor } from './Mentor';
import { useTexts } from './texts';
import { useState } from 'react';
import { ArrowUpRight, Check, ChevronRight, Gem, Info, Leaf, Link2 } from 'lucide-react';
import { parseLocalDate } from '../../utils/date';
import { useView } from './useCompass';
import { related, skillFor } from './model';
import { SkillEmblem } from './SkillEmblem';
import { summarize } from './practice';
import { Row } from './ui';

export function Insights() {
  const { dayLabel, skillDisplay, words, copy } = useTexts();
  const { state, date, open, tree, navigate, extras } = useView();
  const [period, setPeriod] = useState<7 | 30>(7);
  const [picked, pick] = useState(date);
  const [mode, setMode] = useState(0);
  const { rows, counts, total, active, dates } = summarize(state.habits, date, period);
  const modes = [words.habit, words.level, words.value];
  const values = [...new Set([...state.identity.values, ...state.habits.flatMap(h => h.linkedValueIds || [])])];
  const skills = tree.map(skillDisplay);
  const items = mode === 1 ? skills.map(skill => ({ label: skill.title, id: skill.id, skill, rows: rows.filter(r => related(r.habit, skill.id)) }))
    : values.map(value => ({ label: value, id: value, skill: undefined, rows: rows.filter(r => r.habit.linkedValueIds?.includes(value)) }));
  const minutes = dates.reduce((sum, d) => sum + (extras.presence?.[d] || 0), 0);
  return <section className="stats">
    <Mentor area="insights"/>
    <div className="between">
      <h2>{words.trace}</h2>
      <div className="segments">{words.days.map((label, i) =>
        <button key={i} aria-pressed={i === 0 ? period === 7 : period === 30}
          onClick={() => { setPeriod(i ? 30 : 7); pick(date); }}>{label}</button>)}</div>
    </div>
    <div className="numbers">
      <span><b>{total}</b>{total === 1 ? words.singlePractice : words.totals}</span><span><b>{active}</b>{active === 1 ? words.singleDay : words.practiced}</span>
      <span><b>{minutes}</b>{words.min} {words.presence}</span>
    </div>
    <div className={'calendar days' + period} aria-label={words.calendar}>
      {dates.map((d, i) => {
        const stamp = parseLocalDate(d);
        return <button key={d} aria-label={dayLabel(d) + ' · ' + counts[i]} aria-pressed={picked === d}
          onClick={() => pick(d)}>
          {period === 7 && <small>{words.weekdays[(stamp.getDay() + 6) % 7]}</small>}
          <span>{stamp.getDate()}</span>
          <i style={{ opacity: counts[i] ? .32 + .68 * counts[i] / Math.max(...counts) : 0 }}/>
        </button>;
      })}
    </div>
    <p className="summary" aria-live="polite">{dayLabel(picked)}<small>
      {rows.filter(r => r.entries.includes(picked)).map(r => r.habit.title).join(' · ') || words.noAgenda}
    </small></p>
    <div className="segments">{modes.map((label, i) =>
      <button key={label} onClick={() => setMode(i)} aria-pressed={i === mode}>{label}</button>)}</div>
    {mode === 0 ? rows.map(({ habit, entries, mini }) => {
      const linked = skills.filter(s => related(habit, s.id));
      const primary = linked.find(s => s.id === skillFor(habit)) ?? linked[0];
      const links = [...linked.map(s => s.title), ...(habit.linkedValueIds || [])];
      return <Row key={habit.id} icon={entries.length ? Check : Leaf} label={habit.title} zone={primary?.zone}
        art={primary && <><SkillEmblem {...primary}/>{entries.length > 0 && <Check className="skillCheck" aria-hidden="true"/>}</>}
        detail={links.join(' · ') || words.link} onClick={() => open({ kind: 'habit', id: habit.id })}
        end={<span className="amount">{entries.length}×{mini > 0 && <small>{mini} {words.mini}</small>}</span>}/>;
    }) : items.filter(item => item.rows.length).map(item =>
      <Row key={item.id} icon={Gem} label={item.label} zone={item.skill?.zone}
        art={item.skill && <SkillEmblem {...item.skill}/>} detail={item.rows.map(r => r.habit.title).join(' · ')}
        end={<span className="amount">{item.rows.reduce((sum, row) => sum + row.entries.length, 0)}×<ChevronRight size={16}/></span>}
        onClick={() => mode === 1 ? navigate(2, item.id) : open({ kind: 'value', id: item.id })}/>)}
    {(!rows.length || (!!mode && !items.some(item => item.rows.length))) && <p>{words.noData}</p>}
    <Row icon={Link2} label={words.connections} onClick={() => open({ kind: 'all' })} end={<ArrowUpRight/>}/>
    <small>{words.insightsHint}</small>
    <button onClick={() => open({ kind: 'game' })}><Info size={16}/>{words.game} · {copy.compass}</button>
  </section>;
}
