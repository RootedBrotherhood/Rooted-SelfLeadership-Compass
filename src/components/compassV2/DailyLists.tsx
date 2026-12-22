import { useTexts } from './texts';
import { useState } from 'react';
import { ArrowUpRight, Check, ChevronRight, Plus } from 'lucide-react';
import { todosVisibleOnDate } from '../../utils/dayTodos';
import { isHabitDoneOnDate, isHabitMiniDoneOnDate, getCompletedStepsOnDate } from '../../utils/habitSteps';
import { useView } from './useCompass';

function Tick({ title, checked, onClick }: {title: string; checked: boolean; onClick: () => void}) {
  const { words } = useTexts();
  return <button className="tick" aria-pressed={checked} aria-label={(checked ? words.uncheck : words.toggle) + ' · ' + title}
    onClick={onClick}><span>{checked && <Check size={18}/>}</span></button>;
}

export function DailyLists() {
  const { lang, words, copy } = useTexts();
  const { date, due, open, onToggleHabit, onToggleMini, state, onToggleTodo, onAddTodo, onUpdateTodo, onToggleItem, navigate, setInsights } = useView();
  const todos = todosVisibleOnDate(state.todos || [], date);
  const items = state.items.filter(i => i.date === date).sort((a, b) => (a.startTime || '99').localeCompare(b.startTime || '99'));
  const [more, expand] = useState(false);
  const total = due.filter(h => isHabitDoneOnDate(h, date)).length;
  return <div className="practice">
    <div className="between">
      <button className="sectionTitle" onClick={() => open({ kind: 'routines' })}>{copy.routines}<ChevronRight size={20}/></button>
      <button onClick={() => { navigate(2); setInsights(true); }}>{words.insights}<ArrowUpRight size={16}/></button>
    </div>
    {!!due.length && <div className="habitMeter" role="progressbar" aria-label={copy.routines} aria-valuenow={total} aria-valuemax={due.length}>
      {due.map(h => <i key={h.id} data-done={isHabitDoneOnDate(h, date)}/>)}
    </div>}
    {(more ? due : due.slice(0, 4)).map(h => {
      const checked = isHabitDoneOnDate(h, date);
      const mini = isHabitMiniDoneOnDate(h, date);
      return <div key={h.id} className="line">
        <Tick title={h.title} checked={checked} onClick={() => (mini ? onToggleMini : onToggleHabit)(h.id, date)}/>
        <button className="lineBody" onClick={() => open({ kind: 'habit', id: h.id })}>
          <span>{h.title}<small>{[h.plannedTime, mini ? copy.doneMini : checked ? copy.done :
            h.steps?.length ? getCompletedStepsOnDate(h, date).length + ' / ' + h.steps.length : h.smallVersion]
            .filter(Boolean).join(' · ')}</small></span><ChevronRight size={18}/>
        </button>
      </div>;
    })}
    {due.length > 4 && <button onClick={() => expand(!more)}>{more ? words.less : copy.allRoutines + ' (' + due.length + ')'}</button>}
    {lang==='de' && !state.habits.length ? <button className="primary" aria-label={copy.addRoutine} onClick={()=>open({kind:'editHabit',id:''})}><Plus size={16}/>Erste Routine anlegen</button> : !due.length && <button onClick={() => open({ kind: 'all' })}><Plus size={16}/>{copy.viewRoutines}</button>}
    <div className="between">
      <button className="sectionTitle" onClick={() => open({ kind: 'plan' })}>{copy.plan}<ChevronRight size={20}/></button>
      {(lang!=='de' || !!state.habits.length) && <button aria-label={copy.addRoutine} onClick={() => open({ kind: 'editHabit', id: '' })}><Plus size={16}/>{words.habit}</button>}
    </div>
    {items.map(item => <div key={item.id} className="line">
      <Tick checked={item.isCompleted} title={item.title} onClick={() => onToggleItem(item.id)}/>
      <span>{item.startTime} {item.title}</span>
    </div>)}
    {todos.map(t => <div key={t.id} className="line">
      <Tick title={t.text} checked={t.doneOnDate} onClick={() => onToggleTodo(t.id, date)}/>
      <input key={t.text} aria-label={t.text} defaultValue={t.text} data-done={t.doneOnDate}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
        onBlur={e => {
          const value = e.currentTarget.value.trim();
          if (value && value !== t.text) onUpdateTodo(t.id, value);
          else e.currentTarget.value = t.text;
        }}/>
    </div>)}
    {(lang!=='de' || items.length+todos.length>0) && <form className="line" onSubmit={e => {
      e.preventDefault();
      onAddTodo(String(new FormData(e.currentTarget).get('add')), date);
      e.currentTarget.reset();
    }}><button aria-label={copy.addTask} type="submit"><Plus size={20}/></button>
      <input name="add" aria-label={copy.newTask} placeholder={copy.newTask} required/>
    </form>}
  </div>;
}
