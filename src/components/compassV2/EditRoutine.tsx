import { useTexts } from './texts';
import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { Habit } from '../../types';
import { useView } from './useCompass';
import { CTA, Sheet } from './ui';

export function EditRoutine({ habit }: { habit?: Habit }) {
  const { words, copy } = useTexts();
  const {panel} = useView();
  const seed = panel.kind==='editHabit' ? panel.seed : undefined;
  const { tree, state, onSaveHabit, onEditHabit, replace, onValues } = useView();
  const [frequency, setFrequency] = useState<Habit['frequency']>(habit?.frequency || 'daily');
  const [week, setWeek] = useState<number[]>(habit?.customDays || []);
  const [initialSkills] = useState(() => [...new Set([...(habit?.linkedSkillIds || []),
    ...(habit?.linkedSkillId ? [habit.linkedSkillId] : [])])]);
  const [skillIds, setSkills] = useState(seed ? [seed.skill] : initialSkills);
  const [values, setValues] = useState(habit?.linkedValueIds || []);
  const [advanced,expand] = useState(!seed);
  const [details, setDetails] = useState(false);
  const [missing, setMissing] = useState(false);
  const [steps, setSteps] = useState(habit?.steps || []);
  const toggle = <T,>(set: T[], id: T) => set.includes(id) ? set.filter(v => v !== id) : [...set, id];
  const assigned = [...new Set([...state.identity.values, ...values])];
  return <Sheet title={habit ? copy.editRoutine : copy.newRoutine} label={copy.rhythm}>
    {seed && <small>{tree.find(n=>n.id===seed.skill)?.title}</small>}
    <form onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const text = (key: string) => String(form.get(key) || '').trim();
      const extraValue = text('value');
      const linkedValues = extraValue ? [...new Set([...values, extraValue])] : values;
      const title = text('title');
      if (!title) return;
      if (frequency === 'custom' && !week.length) { setMissing(true); return; }
      const old = habit?.linkedSkillId;
      const linkedSkillId = old && skillIds.includes(old) ? old : skillIds[0];
      const patch = {
        title, smallVersion: text('small'), frequency,
        ...(frequency === 'custom' ? { customDays: week } : {}),
        ...(text('time') !== (habit?.plannedTime || '') ? { plannedTime: text('time') || undefined } : {}),
        ...(JSON.stringify(steps) !== JSON.stringify(habit?.steps || []) ?
          { steps: steps.filter(s => s.title.trim()).map((s, order) => ({ ...s, title: s.title.trim(), order })) } : {}),
        ...(initialSkills.length !== skillIds.length || initialSkills.some(id => !skillIds.includes(id))
          ? { linkedSkillId, linkedSkillIds: skillIds } : {}),
        ...(linkedValues !== habit?.linkedValueIds && (linkedValues.length || habit?.linkedValueIds) ? { linkedValueIds: linkedValues } : {}),
      };
      if (extraValue) onValues([extraValue]);
      if (habit) onEditHabit(habit.id, patch);
      else onSaveHabit(patch);
      replace({ kind: 'all' });
    }}>
      <label>{copy.title}{seed?<textarea name="title" rows={2} required defaultValue={seed.title}/>:<input name="title" required defaultValue={habit?.title}/>}</label>
      <label hidden={!advanced}>{copy.mini}<input name="small" defaultValue={habit?.smallVersion}/></label>
      <div className="formPair">
        <label>{words.schedule}<select name="frequency" value={frequency} onChange={e => setFrequency(e.target.value as Habit['frequency'])}>
          {Object.entries(words.frequencies).map(([v, title]) => <option key={v} value={v}>{title}</option>)}
        </select></label>
        <label>{words.when}<input name="time" type="time" defaultValue={habit?.plannedTime}/></label>
      </div>
      {frequency === 'custom' && <>
        <div className="picks">{words.weekdays.map((name, i) => <button key={i} type="button" aria-pressed={week.includes(i + 1)}
          onClick={() => setWeek(toggle(week, i + 1))}>{name}</button>)}</div>
        {missing && !week.length && <p role="alert">{words.chooseWeek}</p>}
      </>}
      {seed && <button type="button" aria-expanded={advanced} onClick={()=>expand(!advanced)}>{advanced?'Weniger anzeigen':'Fähigkeiten und Schritte anpassen'}</button>}
      <div hidden={!advanced}>
      <div className="segments">
        <button type="button" aria-pressed={!details} onClick={() => setDetails(false)}>{words.connections}</button>
        <button type="button" aria-pressed={details} onClick={() => setDetails(true)}>{words.detail}</button>
      </div>
      {details ? <>
        {steps.map((s, i) => <label key={s.id}>{words.focus} {i + 1}
          <input value={s.title} required={!!habit?.steps?.some(item => item.id === s.id)}
            onChange={event => setSteps(steps.map(item => item === s ? { ...s, title: event.target.value } : item))}/>
        </label>)}
        <button type="button" onClick={() => setSteps([...steps, { id: 'step-' + Date.now(), title: '', order: steps.length }])}>
          <Plus size={18}/>{words.add}</button>
      </> : <>
        <div className="over">{copy.ability}</div>
        <div className="picks">{tree.map(s => <button key={s.id} type="button" aria-pressed={skillIds.includes(s.id)}
          onClick={() => setSkills(toggle(skillIds, s.id))}>{skillIds.includes(s.id) && <Check size={16}/>}{s.title}</button>)}</div>
        <div className="over">{words.val}</div>
        <div className="picks">{assigned.map(value => <button type="button" key={value} aria-pressed={values.includes(value)}
          onClick={() => setValues(toggle(values, value))}>{value}</button>)}</div>
      </>}
      <label>{words.addValue}<input name="value" maxLength={70} placeholder={words.example}/></label>
      </div>
      <CTA>{copy.saveRoutine}</CTA>
    </form>
  </Sheet>;
}
