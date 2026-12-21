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

  it('renders interactive expand button when subtasks exist and onToggleExpand is provided', () => {
    const parent: Task = { ...baseTask, id: 'parent-1' };
    const subtask: Task = { ...baseTask, id: 'sub-1', parentId: 'parent-1', status: 'done' };
    const onToggle = vi.fn();

    const markup = renderToStaticMarkup(
      <TaskRow
        task={parent}
        allTasks={[parent, subtask]}
        onOpen={vi.fn()}
        isExpanded={false}
        onToggleExpand={onToggle}
      />
    );

    expect(markup).toContain('subs-btn');
    expect(markup).toContain('aria-label="Expand 1 subtasks"');
    expect(markup).toContain('1/1');
  });

  it('renders expanded state and indentation when depth > 0', () => {
    const subtask: Task = { ...baseTask, id: 'sub-1', parentId: 'parent-1' };

    const markup = renderToStaticMarkup(
      <TaskRow
        task={subtask}
        allTasks={[subtask]}
        onOpen={vi.fn()}
        isSubtask
        depth={2}
      />
    );

    expect(markup).toContain('is-subtask');
    expect(markup).toContain('padding-left:62px'); // 14 + 2 * 24 = 62px
  });
});

/** Every button that starts before the previous one has closed, plus any
 *  role=button chip inside a button: both are invalid interactive nesting. */
function buttonNestingProblems(markup: string): string[] {
  const problems: string[] = [];
  const tagRe = /<\/?button\b[^>]*>/g;
  let depth = 0;
  let openAt = 0;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(markup))) {
    if (m[0].startsWith('</')) {
      if (depth === 0) continue;
      depth -= 1;
      if (depth === 0) {
        const inner = markup.slice(openAt, m.index);
        if (inner.includes('role="button"')) problems.push('role=button inside ' + inner.slice(0, 40));
      }
    } else {
      depth += 1;
      if (depth > 1) problems.push(m[0].slice(0, 60));
      if (depth === 1) openAt = m.index;
    }
  }
  return problems;
}

describe('TaskRow interactive structure', () => {
  const parent: Task = { ...baseTask, id: 'parent', title: 'Parent task', tags: ['home'] };
  const sub1: Task = { ...baseTask, id: 'sub-1', title: 'First child', parentId: 'parent', tags: [] };
  const sub2: Task = { ...baseTask, id: 'sub-2', title: 'Second child', parentId: 'parent', tags: [] };

  it('never nests a button (or a role=button chip) inside the task button', () => {
    const markup = renderToStaticMarkup(
      <TaskRow task={parent} allTasks={[parent, sub1, sub2]} onOpen={vi.fn()} onTag={vi.fn()} onToggleExpand={vi.fn()} />
    );
    expect(markup).toContain('Expand 2 subtasks');
    expect(buttonNestingProblems(markup)).toEqual([]);
  });

  it('keeps the subtask expand control outside the title button', () => {
    const markup = renderToStaticMarkup(
      <TaskRow task={parent} allTasks={[parent, sub1, sub2]} onOpen={vi.fn()} onToggleExpand={vi.fn()} />
    );
    const start = markup.indexOf('class="task-title-btn"');
    const titleButton = markup.slice(start, markup.indexOf('</button>', start));
    expect(titleButton).toContain('Parent task');
    expect(titleButton).not.toContain('Expand 2 subtasks');
  });
});
