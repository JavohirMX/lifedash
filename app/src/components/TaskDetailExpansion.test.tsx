// @vitest-environment node
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Task, Project } from '../types';

const store = new Map<string, string>();
const fakeLocalStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, val: string) => store.set(key, String(val)),
  clear: () => store.clear(),
  removeItem: (key: string) => store.delete(key),
};
Object.defineProperty(globalThis, 'localStorage', {
  value: fakeLocalStorage,
  writable: true,
  configurable: true,
});

vi.mock('./TaskTitle', () => ({ default: () => <div className="mock-task-title" /> }));
vi.mock('./NoteEditor', () => ({ default: () => <div className="mock-note-editor" /> }));
vi.mock('./Attachments', () => ({ default: () => <div className="mock-attachments" /> }));

vi.mock('dexie-react-hooks', () => ({
  useLiveQuery: (fn: Function) => {
    const fnStr = fn.toString();
    if (fnStr.includes('.get(')) {
      return {
        id: 'task-100',
        title: 'Complete Project Architecture',
        status: 'active',
        priority: 1,
        projectId: 'proj-1',
        parentId: null,
        goalId: null,
        noteId: null,
        order: 0,
        createdAt: 1000,
        updatedAt: 1000,
        completedAt: null,
        note: 'Important architectural decisions',
        noteDoc: null,
        dueDate: '2026-11-25',
        dueTime: null,
        recurrence: null,
        pinned: false,
        blockedBy: [],
        tags: ['arch', 'design'],
        seriesId: null,
      } as Task;
    }
    if (fnStr.includes('projects')) {
      return [{ id: 'proj-1', name: 'Lifedash Core', color: '#0f766e', order: 0, archived: false, parentId: null }] as Project[];
    }
    if (fnStr.includes('goals')) return [];
    if (fnStr.includes('parentId')) return [];
    if (fnStr.includes('focusSessions')) return [];
    if (fnStr.includes('notes.get')) return undefined;
    if (fnStr.includes('tasks.toArray')) return [];
    return [];
  },
}));

import TaskDetail from './TaskDetail';

describe('TaskDetail Sidebar Expansion', () => {
  beforeEach(() => {
    fakeLocalStorage.clear();
  });

  it('renders with default width 520px and adaptive 2-column layout', () => {
    const markup = renderToStaticMarkup(
      <TaskDetail
        taskId="task-100"
        onClose={vi.fn()}
        onOpenNote={vi.fn()}
      />
    );

    // Header navigation and edit controls
    expect(markup).toContain('detail-back-btn');
    expect(markup).toContain('edit-btn-text');
    expect(markup).toContain('Edit</span>');
    expect(markup).toContain('title="Edit task"');
    expect(markup).toContain('detail-maximize-btn');
    expect(markup).toContain('aria-label="Maximize task details"');
    expect(markup).toContain('title="Maximize task details"');

    // Title row with completion checkbox
    expect(markup).toContain('detail-title-row');
    expect(markup).toContain('detail-title-checkbox');

    // Resizer separator with expanded upper limit and default width
    expect(markup).toContain('role="separator"');
    expect(markup).toContain('aria-orientation="vertical"');
    expect(markup).toContain('aria-valuemin="320"');
    expect(markup).toContain('aria-valuenow="520"');
    expect(markup).toContain('width:520px');

    // 2-column adaptive layout containers and cards
    expect(markup).toContain('detail-body-grid');
    expect(markup).toContain('detail-grid-left');
    expect(markup).toContain('detail-grid-right');
    expect(markup).toContain('detail-properties');
    expect(markup).toContain('detail-subtasks');
    expect(markup).toContain('detail-notes-card');
    expect(markup).toContain('detail-context');
  });

  it('restores wide custom width from localStorage and applies is-wide class when >= 720', () => {
    fakeLocalStorage.setItem('lifedash-task-detail-width', '850');

    const markup = renderToStaticMarkup(
      <TaskDetail
        taskId="task-100"
        onClose={vi.fn()}
        onOpenNote={vi.fn()}
      />
    );

    expect(markup).toContain('is-wide');
    expect(markup).toContain('width:850px');
    expect(markup).toContain('--detail-w:850px');
    expect(markup).toContain('aria-valuenow="850"');
  });

  it('supports extra wide widths up to 1400px from localStorage', () => {
    fakeLocalStorage.setItem('lifedash-task-detail-width', '1250');

    const markup = renderToStaticMarkup(
      <TaskDetail
        taskId="task-100"
        onClose={vi.fn()}
        onOpenNote={vi.fn()}
      />
    );

    expect(markup).toContain('is-wide');
    expect(markup).toContain('width:1250px');
    expect(markup).toContain('--detail-w:1250px');
    expect(markup).toContain('aria-valuenow="1250"');
  });
});
