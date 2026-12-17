import { Mentor } from './Mentor';
import { useTexts } from './texts';
import { Check, Circle, Leaf, ListChecks, Pencil, Repeat, Sunrise, TreeDeciduous, Undo2 } from 'lucide-react';
import { EditRoutine } from './EditRoutine';
import { getCompletedStepsOnDate, isHabitDoneOnDate, isHabitMiniDoneOnDate } from '../../utils/habitSteps';
import { sortHabitsByTime } from '../../utils/habitSchedule';
import { related } from './model';
import { CTA, Row, Sheet } from './ui';
import { useView } from './useCompass';

export function Routines() {
  const { copy } = useTexts();
  const { stage, panel, date, state, due, tree, open, navigate, choose, onToggleHabit, onToggleStep, onToggleMini } = useView();
  if (panel.kind === 'value') return <Sheet title={panel.id}>
    {state.habits.filter(h => h.linkedValueIds?.includes(panel.id)).map(h =>
      <Row key={h.id} icon={Leaf} label={h.title} onClick={() => open({ kind: 'habit', id: h.id })}/>)}
  </Sheet>;
  if (panel.kind === 'habit' || panel.kind === 'editHabit') {
    const h = state.habits.find(item => item.id === panel.id);
    if (!h && panel.id) return <Sheet title={copy.unavailable}><CTA onClick={() => open({ kind: 'all' })}>{copy.allRoutines}</CTA></Sheet>;
    if (panel.kind === 'editHabit') return <EditRoutine habit={h}/>;
    if (!h) return null;
    const done = isHabitDoneOnDate(h, date), mini = isHabitMiniDoneOnDate(h, date);
    const checked = getCompletedStepsOnDate(h, date);
    const links = tree.filter(s => related(h, s.id));
    const total = new Set([...h.completedDates, ...(h.miniCompletedDates || [])]).size;
    return <Sheet title={h.title} label={mini ? copy.doneMini : done ? copy.done : copy.today}>
      {(h.plannedTime || h.plannedPlace) && <p>{h.plannedTime} {h.plannedPlace}</p>}
      {h.description && <p>{h.description}</p>}
      {h.smallVersion && <p>{copy.miniPrefix} {h.smallVersion}</p>}
      {h.steps?.map(step => <Row key={step.id} icon={checked.includes(step.id) ? Check : Circle}
        label={step.title} detail={checked.includes(step.id) ? copy.done : undefined}
        onClick={() => onToggleStep(h.id, date, step.id)} end={null}/>)}
      {(!done || mini) && <CTA onClick={() => onToggleHabit(h.id, date)}>
        {mini ? copy.upgrade : copy.fullDone}
      </CTA>}
      {done ? <Row icon={Undo2} label={mini ? copy.undoMini : copy.undo}
        onClick={() => (mini ? onToggleMini : onToggleHabit)(h.id, date)}/> : <>
        <Row icon={Leaf} label={copy.doneMini} onClick={() => onToggleMini(h.id, date)}/>
        {stage.today && <Row icon={Sunrise} label={copy.chooseRoutine} onClick={() => choose({ kind: 'habit', id: h.id })}/>}
      </>}
      {links.map(s => <Row key={s.id} icon={TreeDeciduous} label={s.title}
        detail={copy.dayCount(total)} onClick={() => navigate(2, s.id)}/>)}
      {!!h.linkedValueIds?.length && <p>{h.linkedValueIds.join(' · ')}</p>}
      <button onClick={() => open({ kind: 'editHabit', id: h.id })}><Pencil size={16}/> {copy.edit}</button>
    </Sheet>;
  }
  const all = panel.kind === 'all';
  const habits = all ? sortHabitsByTime(state.habits) : due;
  return <Sheet title={all ? copy.allRoutines : copy.routines} label={all ? copy.rhythm : copy.today}>
    <Mentor area="routines"/>
    {!habits.length && <p>{copy.noPlans}</p>}
    {habits.map(h => <Row key={h.id} icon={isHabitDoneOnDate(h, date) ? Check : Repeat} label={h.title}
      detail={isHabitMiniDoneOnDate(h, date) ? copy.miniDone : isHabitDoneOnDate(h, date) ? copy.done :
        [h.plannedTime, h.smallVersion].filter(Boolean).join(' · ')} onClick={() => open({ kind: 'habit', id: h.id })}/>)}
    {!all && <Row icon={ListChecks} label={copy.allRoutines} onClick={() => open({ kind: 'all' })}/>}
    <CTA onClick={() => open({ kind: 'editHabit', id: '' })}>{copy.addRoutine}</CTA>
  </Sheet>;
}
