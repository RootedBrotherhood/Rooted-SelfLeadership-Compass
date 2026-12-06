import { describe, expect, it } from 'vitest';
import {
  addTodo,
  migrateLegacyFocusToTodos,
  todosVisibleOnDate,
  toggleTodoOnDate,
} from './dayTodos';

describe('day todos', () => {
  it('turns the legacy key focus into the first todo and does not repeat a saved list', () => {
    const migrated = migrateLegacyFocusToTodos({
      today: '2026-12-06',
      todayFocusStep: 'Schreiben',
      checkIns: {
        '2026-12-05': { date: '2026-12-05', keyStep: 'Atmen' },
      },
      items: [
        {
          date: '2026-12-05',
          title: 'Atmen',
          isKeyFocus: true,
          isCompleted: true,
        },
      ],
    });

    expect(migrated.map((todo) => [todo.createdOn, todo.text, todo.done])).toEqual([
      ['2026-12-05', 'Atmen', true],
      ['2026-12-06', 'Schreiben', false],
    ]);

    const kept = migrateLegacyFocusToTodos({
      todos: [],
      today: '2026-12-06',
      todayFocusStep: 'Schreiben',
      checkIns: {},
      items: [],
    });
    expect(kept).toEqual([]);
  });

  it('carries open todos onto later days until they are ticked', () => {
    const created = addTodo([], 'Brief', '2026-12-05', 'todo-1');
    const withSecond = addTodo(created, 'Anruf', '2026-12-06', 'todo-2');

    expect(todosVisibleOnDate(withSecond, '2026-12-06').map((todo) => todo.text)).toEqual(['Brief', 'Anruf']);
    expect(todosVisibleOnDate(withSecond, '2026-12-04')).toEqual([]);

    const ticked = toggleTodoOnDate(withSecond, 'todo-1', '2026-12-06');
    expect(todosVisibleOnDate(ticked, '2026-12-06').map((todo) => [todo.text, todo.doneOnDate])).toEqual([
      ['Brief', true],
      ['Anruf', false],
    ]);
    expect(todosVisibleOnDate(ticked, '2026-12-07').map((todo) => todo.text)).toEqual(['Anruf']);
    expect(todosVisibleOnDate(ticked, '2026-12-05').map((todo) => [todo.text, todo.doneOnDate])).toEqual([
      ['Brief', false],
    ]);
  });
});
