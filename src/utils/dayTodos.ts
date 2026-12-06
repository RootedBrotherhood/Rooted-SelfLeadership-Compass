import { DailyCheckIn, DayTodo, RootedState, TimelineItem } from '../types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeTodos(raw: unknown): DayTodo[] {
  if (!Array.isArray(raw)) return [];
  const todos: DayTodo[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as Partial<DayTodo>;
    const text = typeof candidate.text === 'string' ? candidate.text.trim() : '';
    const createdOn = typeof candidate.createdOn === 'string' ? candidate.createdOn : '';
    if (!text || !DATE.test(createdOn) || typeof candidate.id !== 'string' || !candidate.id) continue;
    const done = Boolean(candidate.done);
    const completedOn = typeof candidate.completedOn === 'string' && DATE.test(candidate.completedOn)
      ? candidate.completedOn
      : undefined;
    todos.push({
      id: candidate.id,
      text,
      createdOn,
      done,
      ...(done && completedOn ? { completedOn } : done ? { completedOn: createdOn } : {}),
    });
  }
  return todos;
}

export interface LegacyFocusInput {
  todos?: unknown;
  today: string;
  todayFocusStep?: string;
  checkIns?: Record<string, Pick<DailyCheckIn, 'date' | 'keyStep'> | undefined>;
  items?: Array<Pick<TimelineItem, 'date' | 'title' | 'isKeyFocus' | 'isCompleted'>>;
}

/**
 * Einmalig, wenn noch keine To-do-Liste gespeichert ist.
 * Ein vorhandenes leeres Array bleibt leer, damit gelöschte Einträge nicht zurückkehren.
 */
export function migrateLegacyFocusToTodos(input: LegacyFocusInput): DayTodo[] {
  if (Array.isArray(input.todos)) return sanitizeTodos(input.todos);

  const todos: DayTodo[] = [];
  const seen = new Set<string>();

  const push = (date: string, text: string, done: boolean) => {
    const trimmed = text.trim();
    if (!DATE.test(date) || !trimmed) return;
    const key = `${date}::${trimmed}`;
    if (seen.has(key)) return;
    seen.add(key);
    todos.push({
      id: `todo-migrated-${date}-${todos.length + 1}`,
      text: trimmed,
      createdOn: date,
      done,
      ...(done ? { completedOn: date } : {}),
    });
  };

  for (const item of input.items || []) {
    if (item.isKeyFocus && item.title && item.date) {
      push(item.date, item.title, Boolean(item.isCompleted));
    }
  }

  for (const checkIn of Object.values(input.checkIns || {})) {
    if (checkIn?.keyStep && checkIn.date) {
      push(checkIn.date, checkIn.keyStep, false);
    }
  }

  if (input.todayFocusStep && input.today) {
    push(input.today, input.todayFocusStep, false);
  }

  return todos;
}

export function todosFromState(state: Pick<RootedState, 'todos' | 'todayFocusStep' | 'checkIns' | 'items'>, today: string): DayTodo[] {
  return migrateLegacyFocusToTodos({
    todos: state.todos,
    today,
    todayFocusStep: state.todayFocusStep,
    checkIns: state.checkIns,
    items: state.items,
  });
}

/** Offen bis zum Abhaken; erledigte Einträge bleiben am Tag, an dem sie abgehakt wurden. */
export function todosVisibleOnDate(todos: DayTodo[], date: string): Array<DayTodo & { doneOnDate: boolean }> {
  const visible: Array<DayTodo & { doneOnDate: boolean }> = [];
  for (const todo of todos) {
    if (todo.createdOn > date) continue;
    if (!todo.done) {
      visible.push({ ...todo, doneOnDate: false });
      continue;
    }
    const finished = todo.completedOn || todo.createdOn;
    if (finished > date) visible.push({ ...todo, done: false, doneOnDate: false });
    else if (finished === date) visible.push({ ...todo, doneOnDate: true });
  }
  return visible;
}

export function addTodo(todos: DayTodo[], text: string, date: string, id: string): DayTodo[] {
  const trimmed = text.trim();
  if (!trimmed || !DATE.test(date)) return todos;
  return [
    ...todos,
    { id, text: trimmed, createdOn: date, done: false },
  ];
}

export function toggleTodoOnDate(todos: DayTodo[], id: string, date: string): DayTodo[] {
  return todos.map((todo) => {
    if (todo.id !== id) return todo;
    const finished = todo.completedOn || todo.createdOn;
    const doneHere = todo.done && finished === date;
    if (doneHere) {
      return { id: todo.id, text: todo.text, createdOn: todo.createdOn, done: false };
    }
    if (!todo.done || finished > date) {
      return { ...todo, done: true, completedOn: date };
    }
    return todo;
  });
}

export function updateTodoText(todos: DayTodo[], id: string, text: string): DayTodo[] {
  const trimmed = text.trim();
  if (!trimmed) return todos.filter((todo) => todo.id !== id);
  return todos.map((todo) => (todo.id === id ? { ...todo, text: trimmed } : todo));
}

export function removeTodo(todos: DayTodo[], id: string): DayTodo[] {
  return todos.filter((todo) => todo.id !== id);
}
