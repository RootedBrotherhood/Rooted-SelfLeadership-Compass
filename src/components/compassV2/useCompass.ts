import { startLake } from './lake';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { progression } from './progression';
import { getLocalDateString, shiftDateString } from '../../utils/date';
import { isHabitDueOnDate } from '../../utils/habitConsistency';
import { isHabitDoneOnDate, isHabitMiniDoneOnDate } from '../../utils/habitSteps';
import { sortHabitsByTime } from '../../utils/habitSchedule';
import { companionsFor } from './practice';
import { textFor } from './texts';
import { weekOf, extrasKey, loadExtras, skillFor, skillId, taskId, visitFor,
  type Extras, type Panel, type Props, type Task, type Visit } from './model';

export function useCompass(props: Props) {
  const { state } = props;
  const texts = textFor(state.language);
  const { branches, days, firstJourney, guides, skills } = texts;
  const [page, setPage] = useState(0);
  const [insights, setInsights] = useState(false);
  const [selected, select] = useState(skillId(0));
  const [panels, setPanels] = useState<Panel[]>([]);
  const panel = panels[panels.length - 1];
  const [today, setDate] = useState(() => getLocalDateString());
  const { preview } = props;
  const date = preview ? shiftDateString(today, preview.day - 1) : today;
  const key = extrasKey(props.userId);
  const [initial] = useState(() => loadExtras(key, !!preview));
  const [extras, setExtras] = useState(() => {
    const data = initial.data;
    if (preview) return { ...data, lake: { ...startLake(today), onboarding: true } };
    return props.newUser && initial.writable && !data.lake && !Object.keys(data.visits).length &&
      !state.habits.length
      ? { ...data, lake: { ...startLake(date), onboarding: true } } : data;
  });

  const [storageFailed, setStorageFailed] = useState(!initial.writable);
  const [muted, setMuted] = useState<number[]>([]);
  const [room, setRoom] = useState<number | null>(null);
  const [figureTab, setFigureTab] = useState(0);

  const companions = useMemo(() => companionsFor(state.habits, extras, date, guides), [state.habits, extras, date, guides]);
  const visit = visitFor(extras, date);
  // The visit owns the journey clock. Lake stores dialogue history only.
  const station = visit.station % days.length;
  const journeyDay = visit.station + 1;
  const guideIndex = weekOf(visit.station);
  const stage = progression(extras.lake?.onboarding ? journeyDay : 0);
  const checkIn = state.checkIns[date];
  const review = state.reviews[date];
  const due = useMemo(() => sortHabitsByTime(state.habits.filter(h =>
    isHabitDueOnDate(h, date))), [state.habits, date]);

  useEffect(() => {
    if (panel || preview) return;
    const updateDate = () => setDate(getLocalDateString());
    updateDate();
    const timer = window.setInterval(updateDate, 60000);
    window.addEventListener('focus', updateDate);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', updateDate);
    };
  }, [panel, preview]);

  useEffect(() => {
    setExtras(old => {
      if (old.visits[date]) return old;
      return { ...old, visits: { ...old.visits, [date]: visitFor(old, date) } };
    });
  }, [date]);

  useEffect(() => {
    if (preview || !initial.writable || !extras.visits[date]) return;
    try {
      localStorage.setItem(key, JSON.stringify(extras));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [extras, date, initial.writable, key, preview]);

  function update(patch: Partial<Extras>) {
    setExtras(old => ({ ...old, ...patch }));
  }

  function change(patch: Partial<Visit>) {
    setExtras(old => ({
      ...old, visits: { ...old.visits, [date]: { ...visitFor(old, date), ...patch } },
    }));
  }

  function open(next: Panel) { setPanels(old => [...old, next]); }
  function replace(next: Panel) { setPanels([next]); }
  function back() { setPanels(old => old.slice(0, -1)); }
  function close() { setPanels([]); }
  function navigate(next: number, skill?: string) {
    close();
    if (!stage.page(next)) next = stage.today ? 1 : 0;
    if (skill) { select(stage.skill(skill) ? skill : skillId(0)); setInsights(false); }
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
    const path = task.kind === 'day' ? { question: task.index } : {};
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
  const visibleTree = stage.active ? tree.filter(node => stage.skill(node.id)) : tree;
  return { ...props, stage, tree: visibleTree, journeyDay, guideIndex, texts, page, navigate, companions, insights: stage.insights && insights, setInsights,
    selected: stage.skill(selected) ? selected : skillId(0), select, date, extras, visit, station, change, update,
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
