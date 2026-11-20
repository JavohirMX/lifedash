// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import TaskList from './TaskList';
import TaskRow from './TaskRow';
import type { Task } from '../types';
import { parseNatural } from '../natural';

const baseTask: Task = {
  id: 'task-1',
  title: 'Parent Task',
  status: 'active',
  priority: 1,
  projectId: 'inbox',
  parentId: null,
  goalId: null,
  noteId: null,
  order: 0,
  createdAt: 1000,
  updatedAt: 1000,
  completedAt: null,
  note: '',
  noteDoc: null,
  dueDate: '2026-11-25',
  dueTime: '15:00',
  recurrence: null,
  pinned: false,
  blockedBy: [],
  tags: ['project'],
  seriesId: null,
};

describe('TaskList & Subtask Parity', () => {
  it('renders task list with tasks and subtask progress counters', () => {
    const parent: Task = { ...baseTask, id: 'parent-1', title: 'Main Project Task' };
    const sub1: Task = { ...baseTask, id: 'sub-1', parentId: 'parent-1', title: 'Subtask 1', status: 'done' };
    const sub2: Task = { ...baseTask, id: 'sub-2', parentId: 'parent-1', title: 'Subtask 2', status: 'active' };

    const allTasks = [parent, sub1, sub2];

    const markup = renderToStaticMarkup(
      <TaskList
        tasks={[parent]}
        allTasks={allTasks}
        onOpen={vi.fn()}
      />
    );

    expect(markup).toContain('Main Project Task');
    expect(markup).toContain('subs-btn');
    expect(markup).toContain('1/2');
    expect(markup).toContain('aria-label="Expand 2 subtasks"');
  });

  it('renders subtask row with isSubtask class and proper depth indentation', () => {
    const subtask: Task = {
      ...baseTask,
      id: 'sub-1',
      parentId: 'parent-1',
      title: 'Nested subtask',
      durationMinutes: 45,
      priority: 2,
    };

    const markup = renderToStaticMarkup(
      <TaskRow
        task={subtask}
        allTasks={[subtask]}
        onOpen={vi.fn()}
        isSubtask
        depth={1}
      />
    );

    expect(markup).toContain('is-subtask');
    expect(markup).toContain('padding-left:38px'); // 14 + 1 * 24 = 38px
    expect(markup).toContain('Nested subtask');
    expect(markup).toContain('duration-chip');
    expect(markup).toContain('45m');
  });

  it('natural language parsing parses full task attributes for subtask creation', () => {
    const input = 'Finalize audit tomorrow at 3pm for 45 mins p1 #finance';
    const parsed = parseNatural(input, new Date(2026, 10, 20, 10, 0, 0));

    expect(parsed.title).toContain('Finalize audit');
    expect(parsed.title).toContain('#finance');
    expect(parsed.dueDate).toBe('2026-11-21');
    expect(parsed.dueTime).toBe('15:00');
    expect(parsed.durationMinutes).toBe(45);
    expect(parsed.priority).toBe(1);
  });
});
