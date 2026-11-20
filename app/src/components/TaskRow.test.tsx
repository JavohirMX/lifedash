// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import TaskRow from './TaskRow';
import type { Task } from '../types';

const baseTask: Task = {
  id: 'task-1',
  title: 'Implement feature',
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
  tags: ['work'],
  seriesId: null,
};

describe('TaskRow Component', () => {
  it('renders duration chip with icon and formatted duration when durationMinutes is set', () => {
    const task: Task = { ...baseTask, durationMinutes: 45 };
    const markup = renderToStaticMarkup(
      <TaskRow task={task} allTasks={[task]} onOpen={vi.fn()} />
    );

    expect(markup).toContain('duration-chip');
    expect(markup).toContain('45m');
    expect(markup).toContain('title="Estimated duration: 45m"');
  });

  it('formats hours and minutes properly', () => {
    const task: Task = { ...baseTask, durationMinutes: 90 };
    const markup = renderToStaticMarkup(
      <TaskRow task={task} allTasks={[task]} onOpen={vi.fn()} />
    );

    expect(markup).toContain('duration-chip');
    expect(markup).toContain('1h 30m');
  });

  it('omits duration chip when durationMinutes is null or not set', () => {
    const task: Task = { ...baseTask, durationMinutes: null };
    const markup = renderToStaticMarkup(
      <TaskRow task={task} allTasks={[task]} onOpen={vi.fn()} />
    );

    expect(markup).not.toContain('duration-chip');
  });
});
