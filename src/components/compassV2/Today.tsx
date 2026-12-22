import { useTexts } from './texts';
import { DailyLists } from './DailyLists';
import { useState } from 'react';
import { BookOpen, Calendar, Check, ChevronRight, Leaf, Moon, Pause, Repeat, Sparkles, Sunrise, TreeDeciduous, Undo2 } from 'lucide-react';
import { todosVisibleOnDate } from '../../utils/dayTodos';
import type { EnergyLevel } from '../../types';
import { weekOf } from './model';
import { CTA, Row, Sheet } from './ui';
import { useView } from './useCompass';


export function Today() {
  const { lang, words, copy, chapters, dayLabel } = useTexts();
  const energies: Record<EnergyLevel, string> = { low: copy.low, medium: copy.medium, high: copy.high };
  const { station, visit, date, current, action, navigate, open, checkIn, change,
    done, review, mini, complete, log } = useView();
  const picked = visit.task || current.kind === 'focus';
  const [invited,invite] = useState(false);
  const simple=lang==='de' && !picked && !visit.paused && !done;
  return <section className="layout seedToday">
    <div className="artwork daypic"><div className="caption">
      {lang==='de' ? <div className="over">Die 30-Tage-Reise</div> : <div className="over">{visit.station < 30 ? copy.dayNumber(station + 1) : copy.after30}</div>}
      {lang!=='de' && <h2>{visit.station >= 30 ? words.free : chapters[weekOf(station)]}</h2>}
      <button onClick={() => navigate(3)}>{copy.yourJourney} <ChevronRight size={18}/></button>
    </div></div>
    <div className="reading">
      <div className="over">{dayLabel(date)}</div><h1>{copy.your} <em>{copy.day}</em></h1>
      {lang==='de' && <DailyLists/>}
      {simple && !invited ? <Row icon={Leaf} label="Einen Impuls für heute ansehen" onClick={()=>invite(true)}/> : <div className="focus">
        <div className="over">{done ? <Check/> : <Leaf/>}
          {visit.paused ? copy.pause : done ? copy.completed : mini ? copy.mini : picked ? copy.nextStep : copy.invite}
        </div>
        <h2>{visit.paused ? copy.rest : mini ? action.mini : action.title}</h2>
        {visit.paused ? <CTA onClick={() => change({ paused: false })}>{copy.resume}</CTA> :
          <div className="tools">
            {done ? <CTA onClick={() => open({ kind: current.kind === 'story' && log?.outcome == null ? 'outcome' : 'review' })}>{copy.reflect}</CTA>
              : picked ? <CTA onClick={complete}>{copy.done}</CTA>
              : <CTA onClick={() => change({ task: current })}>{copy.choose}</CTA>}
            <button onClick={() => open({ kind: 'task' })}>{done ? copy.viewEntry : copy.adjust}</button>
          </div>}
      </div>}
      {lang!=='de' && <DailyLists/>}
      <Row icon={Sunrise} label={copy.arrive} detail={checkIn?.energyLevel ? copy.energyLabel(energies[checkIn.energyLevel]) : copy.energy}
        onClick={() => open({ kind: 'checkIn' })}/>
      <Row icon={Moon} label={copy.evening} detail={review ? copy.viewReview : copy.takeAway} onClick={() => open({ kind: 'review' })}/>
      {(!simple || invited) && <div className="between">
        <button onClick={() => open({ kind: 'story' })}><BookOpen size={18}/>{copy.saturday}</button>
        {!visit.paused && <button onClick={() => open({ kind: 'pause' })}><Pause size={16}/>{copy.pauseToday}</button>}
      </div>}
    </div>
  </section>;
}

function CheckIn() {
  const { copy } = useTexts();
  const energies: Record<EnergyLevel, string> = { low: copy.low, medium: copy.medium, high: copy.high };
  const { date, checkIn, onCheckIn, change, visit, close } = useView();
  const [energy, setEnergy] = useState(checkIn?.energyLevel);
  return <Sheet title={copy.energy} label={copy.arrive}>
    <form onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const keyStep = String(form.get('step')).trim();
      const changed = keyStep !== (checkIn?.keyStep || '');
      onCheckIn({ ...checkIn, date, keyStep, energyLevel: energy,
        ...(changed ? { keyStepTransferred: false } : {}),
        presentAndNeeded: String(form.get('need')).trim(), updatedAt: new Date().toISOString() });
      change({ mini: undefined, ...(changed ? {
        task: keyStep ? { kind: 'focus' } : undefined,
        logs: visit.logs.filter(l => l.task.kind !== 'focus'),
      } : {}) });
      close();
    }}>
      <div className="segments">
        {(Object.keys(energies) as EnergyLevel[]).map(k =>
          <button type="button" key={k} aria-pressed={energy === k} onClick={() => setEnergy(k)}>{energies[k]}</button>)}
      </div>
      <label>{copy.need}<textarea rows={3} name="need" defaultValue={checkIn?.presentAndNeeded}/></label>
      <label>{copy.keyStep}<input name="step" defaultValue={checkIn?.keyStep}/></label>
      <small>{copy.sharedCheckIn}</small>
      <CTA>{copy.saveCheckIn}</CTA>
    </form>
  </Sheet>;
}

export function DayPanel() {
  const { copy, guides, dayLabel } = useTexts();
  const { panel, action, current, state, open, close, change, choose, date, review, navigate,
    checkIn, onReview, onToggleTodo, onAddTodo, done, mini, undo, log, setFigureTab } = useView();
  if (panel.kind === 'checkIn') return <CheckIn/>;
  if (panel.kind === 'plan') return <Sheet title={copy.plan} label={dayLabel(date)}>
    {todosVisibleOnDate(state.todos || [], date).map(t =>
      <Row key={t.id} label={t.text} detail={t.doneOnDate ? copy.done : undefined}
        icon={t.doneOnDate ? Check : Calendar} onClick={() => onToggleTodo(t.id, date)}/>)}
    <form onSubmit={event => {
      event.preventDefault();
      onAddTodo(String(new FormData(event.currentTarget).get('todo')), date);
      event.currentTarget.reset();
    }}>
      <input name="todo" aria-label={copy.newTask} placeholder={copy.newTask} required/>
      <CTA>{copy.addTask}</CTA>
    </form>
    {state.items.filter(i => i.date === date).sort((a, b) => (a.startTime || '99').localeCompare(b.startTime || '99'))
      .map(i => <p key={i.id}>{i.startTime} {i.isCompleted ? <s>{i.title}</s> : i.title}</p>)}
  </Sheet>;
  if (panel.kind === 'pause') return <Sheet title={copy.restToday}>
    <p>{copy.preserved}</p>
    <CTA onClick={() => { change({ paused: true }); close(); }}>{copy.pauseDay}</CTA>
  </Sheet>;
  const outcomes = [copy.discover, copy.agree, copy.feeling, copy.askAgain];
  const prompt = log?.outcome == null ? action.prompt : outcomes[log.outcome];
  if (panel.kind === 'review') return <Sheet title={copy.reflectTitle} label={copy.evening}>
    <form onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      onReview({ ...review, whatHelped: review?.whatHelped ?? '', whatCouldBeEasier: review?.whatCouldBeEasier ?? '', date,
        whatObserved: String(form.get('text')).trim(), updatedAt: new Date().toISOString() });
      close();
    }}>
      <label>{prompt || copy.notice}<textarea rows={5} name="text" defaultValue={review?.whatObserved} required/></label>
      {review?.whatHelped && <p>{copy.helped} {review.whatHelped}</p>}
      {review?.whatCouldBeEasier && <p>{copy.tomorrow} {review.whatCouldBeEasier}</p>}
      <small>{copy.sharedReview}</small>
      <CTA>{copy.saveReview}</CTA>
    </form>
  </Sheet>;
  const skill = state.customSkills?.find(s => s.id === action.skill);
  const treeLink = action.skill && <Row icon={TreeDeciduous} label={skill?.title || copy.viewCompass}
    onClick={() => navigate(2, action.skill)}/>;
  if (panel.kind === 'done') return <Sheet title={copy.enough} label={copy.practice}>
    <p>{prompt || (mini ? action.mini : action.title)}</p>
    {treeLink}
    {action.guide !== undefined && <Row icon={Sparkles} label={copy.collected(guides[action.guide].gift)}
      onClick={() => { setFigureTab(2); navigate(4); }}/> }
    <CTA onClick={() => open({ kind: 'review' })}>{copy.reflect}</CTA>
    <button onClick={close}>{copy.finish}</button>
  </Sheet>;
  return <Sheet title={copy.dailyStep}>
    <p>{mini ? action.mini : action.title}</p>
    {done && <Row icon={Undo2} label={copy.undo} onClick={undo}/>}
    {!done && action.mini && <Row icon={Leaf} label={mini ? copy.fullVersion : copy.mini} detail={mini ? action.title : action.mini}
      onClick={() => choose(current, !mini)}/>}
    {treeLink}
    {checkIn?.keyStep && current.kind !== 'focus' && <Row icon={Sunrise} label={checkIn.keyStep} detail={copy.keyStep} onClick={() => choose({ kind: 'focus' })}/>}
    <Row icon={Repeat} label={copy.pickRoutine} onClick={() => open({ kind: 'routines' })}/>
    <Row icon={Sunrise} label={copy.editFocus} onClick={() => open({ kind: 'checkIn' })}/>
    {!done && <CTA onClick={() => choose(current, mini)}>{copy.choose}</CTA>}
  </Sheet>;
}
