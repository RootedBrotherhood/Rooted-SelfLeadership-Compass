import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getLocalDateString } from '../../utils/date';
import { isHabitDueOnDate } from '../../utils/habitConsistency';
import { isHabitDoneOnDate, isHabitMiniDoneOnDate } from '../../utils/habitSteps';
import { sortHabitsByTime } from '../../utils/habitSchedule';
import { bookEntry } from './book';
import { keepGuest } from './entry';
import { companionsFor } from './practice';
import { textFor } from './texts';
import { extrasKey, loadExtras, skillFor, skillId, taskId, visitFor,
  type Extras, type Panel, type Props, type Task, type Visit } from './model';

export function useCompass(props: Props) {
  const { state } = props;
  const texts = textFor(state.language);
  const { branches, days, firstJourney, guides, skills } = texts;
  const [reading] = useState(() => bookEntry());
  const [page, setPage] = useState(reading === null ? 0 : 6);
  const [insights, setInsights] = useState(false);
  const [selected, select] = useState(skillId(0));
  const [panels, setPanels] = useState<Panel[]>(() => reading === null ? [] : [{kind:'reading',index:reading}]);
  useEffect(() => {
    if (reading === null || bookEntry() === null) return;
    if (!props.userId && !state.supabaseSettings?.userEmail) keepGuest();
    history.replaceState(history.state, '', location.pathname + location.search);
  }, [reading,props.userId,state.supabaseSettings?.userEmail]);
  const panel = panels[panels.length - 1];
  const [date, setDate] = useState(() => getLocalDateString());
  const key = extrasKey(props.userId);
  const [initial] = useState(() => loadExtras(key));
  const [extras, setExtras] = useState(initial.data);
  const [storageFailed, setStorageFailed] = useState(!initial.writable);
  const [muted, setMuted] = useState<number[]>([]);
  const [room, setRoom] = useState<number | null>(null);
  const [figureTab, setFigureTab] = useState(0);

  const companions = useMemo(() => companionsFor(state.habits, extras, date, guides), [state.habits, extras, date, guides]);
  const visit = visitFor(extras, date);
  const station = visit.station % days.length;
  const checkIn = state.checkIns[date];
  const review = state.reviews[date];
  const due = useMemo(() => sortHabitsByTime(state.habits.filter(h =>
    isHabitDueOnDate(h, date))), [state.habits, date]);

  useEffect(() => {
    if (panel) return;
    const updateDate = () => setDate(getLocalDateString());
    updateDate();
    const timer = window.setInterval(updateDate, 60000);
    window.addEventListener('focus', updateDate);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', updateDate);
    };
  }, [panel]);

  useEffect(() => {
    setExtras(old => old.visits[date] ? old : {
      ...old, visits: { ...old.visits, [date]: visitFor(old, date) },
    });
  }, [date]);

  useEffect(() => {
    if (!initial.writable || !extras.visits[date]) return;
    try {
      localStorage.setItem(key, JSON.stringify(extras));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [extras, date, initial.writable, key]);

  function update(patch: Partial<Extras>) {
    setExtras(old => ({ ...old, ...patch }));
  }

  function change(patch: Partial<Visit>) {
    setExtras(old => ({
      ...old, visits: { ...old.visits, [date]: { ...visitFor(old, date), ...patch } },
    }));
  }

  function open(next: Panel, resume?: Panel) {
    setPanels(old => resume ? [...old.slice(0,-1),resume,next] : [...old,next]);
  }
  function replace(next: Panel) { setPanels([next]); }
  function back() { setPanels(old => old.slice(0, -1)); }
  function close() { setPanels([]); }
  function navigate(next: number, skill?: string) {
    close();
    if (skill) { select(skill); setInsights(false); }
    if (next !== 5) { setRoom(null); setMuted([]); }
    setPage(next);
    window.scrollTo?.(0, 0);
  }

  const focus = checkIn?.keyStep?.trim() || '';
  const chosen = visit.task;
  const habit = chosen?.kind === 'habit' ? state.habits.find(h => h.id === chosen.id) : undefined;
  const current: Task = chosen && (chosen.kind !== 'habit' || habit) && (chosen.kind !== 'focus' || focus)
    ? chosen : focus ? { kind: 'focus' } : { kind: 'day', index: station };

  function describe(task: Task) {
    switch (task.kind) {
      case 'habit': {
        const h = state.habits.find(item => item.id === task.id);
        return { title: h?.title || '', mini: h?.smallVersion, skill: h && skillFor(h) };
      }
      case 'focus': return { title: focus };
      case 'day': {
        const day = (task.original ? firstJourney : days)[task.index];
        return { title: day.action, mini: day.mini, skill: skillId(day.skill) };
      }
      case 'skill': {
        const s = skills[task.index];
        return { title: s.action, mini: s.mini, skill: s.id };
      }
      case 'story':
      case 'guide': {
        const item = (task.kind === 'guide' ? guides : branches)[task.index];
        return { title: item.action, skill: skillId(item.skill),
          guide: task.kind === 'guide' ? task.index : branches[task.index].guide, prompt: item.prompt };
      }
    }
  }

  const action = describe(current);
  const log = visit.logs.find(item => taskId(item.task) === taskId(current));
  const done = habit ? isHabitDoneOnDate(habit, date) : !!log;
  const mini = done ? (habit ? isHabitMiniDoneOnDate(habit, date) : !!log?.mini)
    : !!action.mini && (visit.mini ?? checkIn?.energyLevel === 'low');
  function choose(task: Task, small?: boolean) {
    const path = task.kind === 'day' ? { station: extras.start ? visit.station : task.index, question: task.index } : {};
    change({ ...path, task, mini: small, paused: false });
    navigate(1);
  }
  function complete() {
    if (done) return;
    if (habit) {
      (mini ? props.onToggleMini : props.onToggleHabit)(habit.id, date);
    } else {
      change({ task: current, logs: [...visit.logs, { task: current, skillId: action.skill, mini }] });
      if (action.guide !== undefined && !extras.gifts.includes(action.guide)) {
        update({ gifts: [...extras.gifts, action.guide] });
      }
    }
    replace({ kind: current.kind === 'story' ? 'outcome' : 'done' });
  }
  function undo() {
    if (habit) (isHabitMiniDoneOnDate(habit, date) ? props.onToggleMini : props.onToggleHabit)(habit.id, date);
    else change({ logs: visit.logs.filter(l => l !== log) });
    close();
  }
  const tree = useMemo(() => props.tree.map(node => {
    const { title } = texts.skillDisplay(node);
    return node.title === title ? node : { ...node, title };
  }), [props.tree, texts]);
  return { ...props, tree, texts, page, navigate, companions, insights, setInsights, selected, select, date, extras, visit, station, change, update,
    checkIn, review, due, panel, open, replace, back, close, canGoBack: panels.length > 1,
    room, setRoom, muted, setMuted, figureTab, setFigureTab, storageFailed,
    current, habit, action, describe, log, done, mini, choose, complete, undo };
}

export const Context = createContext<ReturnType<typeof useCompass> | null>(null);
export function useView() {
  const value = useContext(Context);
  if (!value) throw new Error('Compass context missing');
  return value;
}
