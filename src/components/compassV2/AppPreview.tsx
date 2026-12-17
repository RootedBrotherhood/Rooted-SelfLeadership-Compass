import { useState } from 'react';
import { INITIAL_EMPTY_STATE } from '../../utils/storage';
import { calculateSkillTree } from '../../utils/skillTree';
import { addTodo, toggleTodoOnDate, updateTodoText } from '../../utils/dayTodos';
import { isHabitMiniDoneOnDate, toggleAllHabitStepsOnDate, toggleHabitMiniOnDate, toggleHabitStep } from '../../utils/habitSteps';
import type { Habit, RootedState } from '../../types';
import CompassV2 from './CompassV2';

export default function AppPreview() {
  const [version, reset] = useState(0);
  return <Session key={version} restart={() => reset(v => v + 1)}/>;
}

// No App boot, account session, sync or persistent user state in the simulator.
function Session({ restart }: { restart: () => void }) {
  const [day, move] = useState(1);
  const [state, set] = useState<RootedState>(() => ({
    ...INITIAL_EMPTY_STATE,
    language: new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'de',
  }));
  function edit(id: string, fn: (habit: Habit) => Habit) {
    set(s => ({ ...s, habits: s.habits.map(h => h.id === id ? fn(h) : h) }));
  }
  return <CompassV2 state={state} tree={calculateSkillTree(state)} preview={{ day, move, restart }}
    onAccount={() => {}} onLanguage={language => set(s => ({ ...s, language }))}
    onValues={values => set(s => ({ ...s, identity: { ...s.identity, values } }))}
    onSaveHabit={h => set(s => ({ ...s, habits: [...s.habits, {
      id: crypto.randomUUID(), title: '', createdAt: new Date().toISOString(), frequency: 'daily', completedDates: [], ...h
    }] }))}
    onEditHabit={(id, patch) => edit(id, h => ({ ...h, ...patch }))}
    onToggleHabit={(id, date) => edit(id, h => toggleAllHabitStepsOnDate(
      isHabitMiniDoneOnDate(h, date) ? toggleHabitMiniOnDate(h, date) : h, date))}
    onToggleMini={(id, date) => edit(id, h => toggleHabitMiniOnDate(h, date))}
    onToggleStep={(id, date, step) => edit(id, h => toggleHabitStep(h, date, step))}
    onCheckIn={entry => set(s => ({ ...s, checkIns: { ...s.checkIns, [entry.date]: entry } }))}
    onReview={entry => set(s => ({ ...s, reviews: { ...s.reviews, [entry.date]: entry } }))}
    onAddTodo={(text, date) => set(s => ({ ...s, todos: addTodo(s.todos || [], text, date, crypto.randomUUID()) }))}
    onUpdateTodo={(id, text) => set(s => ({ ...s, todos: updateTodoText(s.todos || [], id, text) }))}
    onToggleTodo={(id, date) => set(s => ({ ...s, todos: toggleTodoOnDate(s.todos || [], id, date) }))}
    onToggleItem={() => {}}/>;
}
