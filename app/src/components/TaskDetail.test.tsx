// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import TaskPriority from './TaskPriority';
import TaskDateField from './TaskDateField';
import TaskDurationField from './TaskDurationField';
import TaskDelete from './TaskDelete';
import TaskLinkField from './TaskLinkField';
import type { Task } from '../types';

describe('Task Detail Component Improvements', () => {
  it('TaskPriority renders an accessible segmented control with radiogroup', () => {
    const markup = renderToStaticMarkup(<TaskPriority id="test-1" priority={1} />);
    expect(markup).toContain('role="radiogroup"');
    expect(markup).toContain('Priority');
    expect(markup).toContain('role="radio"');
    expect(markup).toContain('P1');
    expect(markup).toContain('P2');
    expect(markup).toContain('P3');
    expect(markup).toContain('None');
    expect(markup).toContain('selected prio-opt-1');
  });

  it('TaskDateField renders quick presets for dueDate', () => {
    const markup = renderToStaticMarkup(
      <TaskDateField id="test-1" field="dueDate" value="2026-11-05" label="Due date" type="date" />
    );
    expect(markup).toContain('date-presets');
    expect(markup).toContain('Today');
    expect(markup).toContain('Tomorrow');
    expect(markup).toContain('Next Mon');
    expect(markup).toContain('Clear');
  });

  it('TaskDateField does not render presets for dueTime', () => {
    const markup = renderToStaticMarkup(
      <TaskDateField id="test-1" field="dueTime" value="14:00" label="Deadline time" type="time" />
    );
    expect(markup).not.toContain('date-presets');
    expect(markup).toContain('type="time"');
  });

  it('TaskDurationField renders quick duration presets and clear button when set', () => {
    const markup = renderToStaticMarkup(
      <TaskDurationField id="test-1" durationMinutes={45} />
    );
    expect(markup).toContain('15m');
    expect(markup).toContain('30m');
    expect(markup).toContain('45m');
    expect(markup).toContain('1h');
    expect(markup).toContain('2h');
    expect(markup).toContain('Clear');
    expect(markup).toContain('value="45m"');
  });

  it('TaskDurationField does not render clear button when no duration is set', () => {
    const markup = renderToStaticMarkup(
      <TaskDurationField id="test-1" durationMinutes={null} />
    );
    expect(markup).toContain('15m');
    expect(markup).not.toContain('Clear');
  });

  it('TaskDelete renders safe initial trigger and guards immediate deletion', () => {
    const sampleTask: Task = {
      id: 'task-1',
      title: 'Sample Task',
      status: 'active',
      priority: 0,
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
      dueDate: null,
      dueTime: null,
      recurrence: null,
      pinned: false,
      blockedBy: [],
      tags: [],
      seriesId: null,
    };
    const markup = renderToStaticMarkup(<TaskDelete task={sampleTask} onClose={vi.fn()} />);
    expect(markup).toContain('Delete task');
    expect(markup).not.toContain('Confirm delete');
  });

  it('TaskLinkField supports parentId field to link or re-parent subtasks', () => {
    const markup = renderToStaticMarkup(
      <TaskLinkField id="sub-1" field="parentId" value="parent-1" label="Parent task">
        <option value="">No parent task (top-level)</option>
        <option value="parent-1">Parent Task 1</option>
      </TaskLinkField>
    );
    expect(markup).toContain('Parent task');
    expect(markup).toContain('Parent Task 1');
    expect(markup).toContain('value="parent-1"');
  });
});
