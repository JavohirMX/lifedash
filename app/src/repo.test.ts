import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Task } from './types';

// In-memory stand-in for the Dexie db covering the small query surface
// repo.ts uses in these tests.
const { rows } = vi.hoisted(() => ({ rows: { tasks: [] as Task[], notes: [] as { id: string }[], projects: [] as { id: string }[] } }));

function fakeTable<T extends { id: string }>(items: T[]) {
  const matching = (field: string, value: unknown) => items.filter((t) => (t as Record<string, unknown>)[field] === value);
  return {
    toArray: async () => [...items],
    get: async (id: string) => items.find((t) => t.id === id),
    update: async (id: string, patch: Partial<T>) => {
      const t = items.find((x) => x.id === id);
      if (t) Object.assign(t, patch);
    },
    add: async (t: T) => {
      items.push(t);
      return t.id;
    },
    delete: async (id: string) => {
      const i = items.findIndex((t) => t.id === id);
      if (i >= 0) items.splice(i, 1);
    },
    where: (field: string) => ({
      equals: (value: unknown) => ({
        toArray: async () => matching(field, value),
        primaryKeys: async () => matching(field, value).map((t) => t.id),
        delete: async () => {
          for (const t of matching(field, value)) items.splice(items.indexOf(t), 1);
        },
        modify: (patchOrFn: Partial<T> | ((t: T) => void)) => {
          for (const t of matching(field, value)) {
            if (typeof patchOrFn === 'function') patchOrFn(t);
            else Object.assign(t, patchOrFn);
          }
          return Promise.resolve(0);
        },
      }),
      anyOf: () => ({ delete: async () => 0 }),
    }),
    filter: (fn: (t: T) => boolean) => ({
      modify: async (fn2: (t: T) => void) => {
        items.filter(fn).forEach(fn2);
        return 0;
      },
    }),
  };
}

vi.mock('./db', () => ({
  newId: () => 'test-id-' + rows.tasks.length,
  db: {
    tasks: fakeTable(rows.tasks),
    notes: fakeTable(rows.notes),
    projects: fakeTable(rows.projects),
    attachments: fakeTable([]),
    transaction: async (...args: unknown[]) => {
      const fn = args[args.length - 1] as () => Promise<void>;
      return fn();
    },
  },
}));

const userRulesState = vi.hoisted(() => ({
  rules: [] as {
    id: string;
    trigger: { kind: 'weekly'; weekday: number } | { kind: 'tag'; tag: string };
    title: string; projectId?: string | null; pinned?: boolean;
    createdAt: number; lastFired: string | null;
  }[],
  savesBeforeFailure: Infinity,
}));
vi.mock('./automation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./automation')>();
  return {
    ...actual,
    loadUserRules: () => userRulesState.rules.map((r) => ({ ...r, trigger: { ...r.trigger } })),
    saveUserRules: (rules: typeof userRulesState.rules) => {
      if (userRulesState.savesBeforeFailure <= 0) throw new Error('Injected rules save failure');
      userRulesState.savesBeforeFailure--;
      userRulesState.rules = JSON.parse(JSON.stringify(rules)) as typeof userRulesState.rules;
    },
  };
});

import { addTask, applyUserRulesForCompletion, applyWeeklyUserRules, deleteNote, deleteTask, skipTask, toggleComplete } from './repo';
import { makeRecurrence } from './logic';
import { todayStr } from './dates';
import { parseLocalDate } from './dates';

describe('addTask', () => {
  beforeEach(() => {
    rows.tasks.length = 0;
    rows.notes.length = 0;
  });

  it('persists the recurrence rule from natural-language parsing', async () => {
    // Regression: addTask used to hardcode recurrence: null, silently dropping
    // "every day" style rules typed into quick-add.
    const rule = 'DTSTART:20261022T120000Z\nRRULE:FREQ=DAILY;INTERVAL=1';
    const t = await addTask({ title: 'Water plants', projectId: '', dueDate: '2026-10-22', recurrence: rule });
    expect(t.recurrence).toBe(rule);
    expect(rows.tasks[0].recurrence).toBe(rule);
  });

  it('defaults recurrence to null when none is given', async () => {
    const t = await addTask({ title: 'One-off', projectId: '' });
    expect(t.recurrence).toBeNull();
  });

  it('persists durationMinutes when given', async () => {
    const t = await addTask({ title: 'Study session', projectId: '', durationMinutes: 45 });
    expect(t.durationMinutes).toBe(45);
    expect(rows.tasks[0].durationMinutes).toBe(45);
  });

  it('defaults durationMinutes to null when none is given', async () => {
    const t = await addTask({ title: 'Quick task', projectId: '' });
    expect(t.durationMinutes).toBeNull();
    expect(rows.tasks[0].durationMinutes).toBeNull();
  });
});

describe('deleteTask', () => {
  beforeEach(() => {
    rows.tasks.length = 0;
  });
  const mk = (id: string, extra: Partial<Task> = {}): Task => ({
    id, title: id, note: '', noteDoc: null, projectId: '', parentId: null, goalId: null,
    noteId: null, status: 'active', pinned: false, priority: 0, dueDate: null, dueTime: null,
    recurrence: null, blockedBy: [], tags: [], order: 1, seriesId: null,
    createdAt: 1, updatedAt: 1, completedAt: null, ...extra,
  });

  it('strips the deleted id from other tasks blockedBy lists', async () => {
    const blocker = mk('a');
    const blocked = mk('b', { blockedBy: ['a', 'keep'] });
    rows.tasks.push(blocker, blocked);
    await deleteTask(blocker);
    expect(rows.tasks.map((t) => t.id)).toEqual(['b']);
    expect(rows.tasks[0].blockedBy).toEqual(['keep']);
  });

  it('cascades subtasks at every depth (matches the server cascade)', async () => {
    const parent = mk('p');
    const child = mk('c', { parentId: 'p' });
    const grandchild = mk('g', { parentId: 'c' });
    const other = mk('d', { blockedBy: ['g'] });
    rows.tasks.push(parent, child, grandchild, other);
    await deleteTask(parent);
    expect(rows.tasks.map((t) => t.id)).toEqual(['d']);
    expect(rows.tasks[0].blockedBy).toEqual([]);
  });

  it('cascades subtasks and strips their ids from blockedBy too', async () => {
    const parent = mk('p');
    const child = mk('c', { parentId: 'p' });
    const other = mk('d', { blockedBy: ['c'] });
    rows.tasks.push(parent, child, other);
    await deleteTask(parent);
    expect(rows.tasks.map((t) => t.id)).toEqual(['d']);
    expect(rows.tasks[0].blockedBy).toEqual([]);
  });
});

describe('deleteNote', () => {
  beforeEach(() => {
    rows.tasks.length = 0;
    rows.notes.length = 0;
  });
  it('clears noteId on tasks created from the note', async () => {
    rows.notes.push({ id: 'n1' });
    const linked = await addTask({ title: 'from note', projectId: '', noteId: 'n1' });
    expect(linked.noteId).toBe('n1');
    await deleteNote('n1');
    expect(rows.notes).toEqual([]);
    expect(rows.tasks.find((t) => t.id === linked.id)?.noteId).toBeNull();
  });
});

describe('applyWeeklyUserRules', () => {
  const today = '2026-10-29';
  const weekday = parseLocalDate(today).getDay();
  const weeklyRule = (id: string, title: string) => ({
    id, trigger: { kind: 'weekly' as const, weekday }, title, createdAt: 1, lastFired: null as string | null,
  });
  beforeEach(() => {
    rows.tasks.length = 0;
    rows.projects.length = 0;
    userRulesState.rules = [];
    userRulesState.savesBeforeFailure = Infinity;
  });

  it('creates the rule task once and stamps the rule', async () => {
    userRulesState.rules = [weeklyRule('r1', 'Water plants')];
    expect(await applyWeeklyUserRules(today)).toBe(1);
    expect(rows.tasks.filter((t) => t.title === 'Water plants')).toHaveLength(1);
    expect(userRulesState.rules[0].lastFired).toBe(today);
    // A later same-day run sees the stamp and does not create again.
    expect(await applyWeeklyUserRules(today)).toBe(0);
    expect(rows.tasks.filter((t) => t.title === 'Water plants')).toHaveLength(1);
  });

  it('overlapping runs create exactly one task', async () => {
    // Regression: StrictMode re-runs the startup effect; both runs used to
    // pass the open-title check before either committed, duplicating the task.
    userRulesState.rules = [weeklyRule('r1', 'Weekly review')];
    const [first, second] = await Promise.all([applyWeeklyUserRules(today), applyWeeklyUserRules(today)]);
    expect(first + second).toBe(1);
    expect(rows.tasks.filter((t) => t.title === 'Weekly review')).toHaveLength(1);
    expect(userRulesState.rules[0].lastFired).toBe(today);
  });

  it('skips creation when an open task with the title exists, but still stamps', async () => {
    rows.tasks.push({
      id: 'open-1', title: 'Water plants', note: '', noteDoc: null, projectId: 'inbox', parentId: null,
      goalId: null, noteId: null, status: 'active', pinned: false, priority: 0, dueDate: null, dueTime: null,
      recurrence: null, blockedBy: [], tags: [], order: 1, seriesId: null, createdAt: 1, updatedAt: 1, completedAt: null,
    });
    userRulesState.rules = [weeklyRule('r1', 'Water plants')];
    expect(await applyWeeklyUserRules(today)).toBe(0);
    expect(rows.tasks.filter((t) => t.title === 'Water plants')).toHaveLength(1);
    expect(userRulesState.rules[0].lastFired).toBe(today);
  });

  it('honors a rule project and pin, defaulting to Inbox unpinned', async () => {
    rows.projects.push({ id: 'p1' });
    userRulesState.rules = [
      { ...weeklyRule('r1', 'Default target') },
      { ...weeklyRule('r2', 'Targeted'), projectId: 'p1', pinned: true },
    ];
    expect(await applyWeeklyUserRules(today)).toBe(2);
    const plain = rows.tasks.find((t) => t.title === 'Default target');
    const targeted = rows.tasks.find((t) => t.title === 'Targeted');
    expect(plain?.projectId).toBe('inbox');
    expect(plain?.pinned).toBe(false);
    expect(targeted?.projectId).toBe('p1');
    expect(targeted?.pinned).toBe(true);
  });

  it('falls back to Inbox when the rule project was deleted', async () => {
    userRulesState.rules = [{ ...weeklyRule('r1', 'Orphan target'), projectId: 'gone' }];
    expect(await applyWeeklyUserRules(today)).toBe(1);
    expect(rows.tasks.find((t) => t.title === 'Orphan target')?.projectId).toBe('inbox');
  });

  it('keeps stamps for rules handled before a later save fails', async () => {
    // Regression: stamping used to happen in one save at the very end, so a
    // failure on any rule re-fired every rule on the next run.
    userRulesState.rules = [weeklyRule('r1', 'First'), weeklyRule('r2', 'Second')];
    userRulesState.savesBeforeFailure = 1; // first rule's stamp persists, second save throws
    await expect(applyWeeklyUserRules(today)).rejects.toThrow('Injected rules save failure');
    expect(userRulesState.rules[0].lastFired).toBe(today);
    expect(userRulesState.rules[1].lastFired).toBeNull();
    // Retry only handles the still-unstamped rule.
    userRulesState.savesBeforeFailure = Infinity;
    expect(await applyWeeklyUserRules(today)).toBe(0); // both titles now open
    expect(userRulesState.rules[1].lastFired).toBe(today);
    expect(rows.tasks.filter((t) => t.title === 'First')).toHaveLength(1);
    expect(rows.tasks.filter((t) => t.title === 'Second')).toHaveLength(1);
  });
});

describe('applyUserRulesForCompletion', () => {
  const tagRule = (id: string, tag: string, title: string) => ({
    id, trigger: { kind: 'tag' as const, tag }, title, createdAt: 1, lastFired: null as string | null,
  });
  const completedWith = (tags: string[]): Task => ({
    id: 'done-1', title: 'done', note: '', noteDoc: null, projectId: 'inbox', parentId: null, goalId: null,
    noteId: null, status: 'done', pinned: false, priority: 0, dueDate: null, dueTime: null, recurrence: null,
    blockedBy: [], tags, order: 1, seriesId: null, createdAt: 1, updatedAt: 1, completedAt: 2,
  });
  beforeEach(() => {
    rows.tasks.length = 0;
    rows.projects.length = 0;
    userRulesState.rules = [];
    userRulesState.savesBeforeFailure = Infinity;
  });

  it('overlapping completions with the same trigger tag create one rule task', async () => {
    // Same class as the weekly race: two completions in flight both used to
    // pass the open-title check before either committed, duplicating the task.
    userRulesState.rules = [tagRule('r1', 'errand', 'Buy milk')];
    const [first, second] = await Promise.all([
      applyUserRulesForCompletion(completedWith(['errand'])),
      applyUserRulesForCompletion(completedWith(['errand'])),
    ]);
    expect(first + second).toBe(1);
    expect(rows.tasks.filter((t) => t.title === 'Buy milk')).toHaveLength(1);
  });

  it('inherits the completing task project by default; a rule project and pin override', async () => {
    rows.projects.push({ id: 'p1' });
    const fromProject = { ...completedWith(['errand']), projectId: 'p1' };
    userRulesState.rules = [tagRule('r1', 'errand', 'Inherited')];
    expect(await applyUserRulesForCompletion(fromProject)).toBe(1);
    expect(rows.tasks.find((t) => t.title === 'Inherited')?.projectId).toBe('p1');

    rows.tasks.length = 0;
    rows.projects.push({ id: 'p2' });
    userRulesState.rules = [{ ...tagRule('r2', 'errand', 'Targeted'), projectId: 'p2', pinned: true }];
    expect(await applyUserRulesForCompletion(completedWith(['errand']))).toBe(1);
    const targeted = rows.tasks.find((t) => t.title === 'Targeted');
    expect(targeted?.projectId).toBe('p2');
    expect(targeted?.pinned).toBe(true);
  });

  it('falls back to inheriting when the rule project was deleted', async () => {
    userRulesState.rules = [{ ...tagRule('r1', 'errand', 'Orphan'), projectId: 'gone' }];
    const fromProject = { ...completedWith(['errand']), projectId: 'p9' };
    expect(await applyUserRulesForCompletion(fromProject)).toBe(1);
    expect(rows.tasks.find((t) => t.title === 'Orphan')?.projectId).toBe('p9');
  });

  it('does not re-create while a rule task is still open, fires again once done', async () => {
    userRulesState.rules = [tagRule('r1', 'errand', 'Buy milk')];
    expect(await applyUserRulesForCompletion(completedWith(['errand']))).toBe(1);
    expect(await applyUserRulesForCompletion(completedWith(['errand']))).toBe(0);
    expect(rows.tasks.filter((t) => t.title === 'Buy milk')).toHaveLength(1);
    rows.tasks[0].status = 'done';
    expect(await applyUserRulesForCompletion(completedWith(['errand']))).toBe(1);
    expect(rows.tasks.filter((t) => t.title === 'Buy milk')).toHaveLength(2);
  });
});

describe('toggleComplete', () => {
  const recurringActive = (): Task => ({
    id: 'rec-1', title: 'Water plants', note: '', noteDoc: null, projectId: 'inbox', parentId: null,
    goalId: null, noteId: null, status: 'active', pinned: false, priority: 0, dueDate: todayStr(),
    dueTime: null, recurrence: makeRecurrence('daily', todayStr()), blockedBy: [], tags: [], order: 1,
    seriesId: null, createdAt: 1, updatedAt: 1, completedAt: null,
  });
  beforeEach(() => { rows.tasks.length = 0; });

  it('a stale second completion does not spawn a duplicate next occurrence', async () => {
    // Cross-tab shape: tab B holds a pre-completion snapshot of the same task
    // and completes after tab A already did. The spawn decision must re-read
    // current state, not trust the caller's snapshot.
    const task = recurringActive();
    rows.tasks.push(task);
    const stale = { ...task };
    await toggleComplete(task);
    await toggleComplete(stale);
    expect(rows.tasks.find((t) => t.id === 'rec-1')?.status).toBe('done');
    expect(rows.tasks.filter((t) => t.seriesId === 'rec-1' && t.status === 'active')).toHaveLength(1);
  });

  it('undo returns the task to active and keeps the spawned occurrence', async () => {
    const task = recurringActive();
    rows.tasks.push(task);
    await toggleComplete(task);
    const done = rows.tasks.find((t) => t.id === 'rec-1');
    expect(done).toBeDefined();
    await toggleComplete({ ...done } as Task);
    expect(rows.tasks.find((t) => t.id === 'rec-1')?.status).toBe('active');
    expect(rows.tasks.find((t) => t.id === 'rec-1')?.completedAt).toBeNull();
    expect(rows.tasks.filter((t) => t.seriesId === 'rec-1')).toHaveLength(1);
  });
});

describe('skipTask', () => {
  const recurringActive = (): Task => ({
    id: 'rec-1', title: 'Water plants', note: '', noteDoc: null, projectId: 'inbox', parentId: null,
    goalId: null, noteId: null, status: 'active', pinned: false, priority: 0, dueDate: todayStr(),
    dueTime: null, recurrence: makeRecurrence('daily', todayStr()), blockedBy: [], tags: [], order: 1,
    seriesId: null, createdAt: 1, updatedAt: 1, completedAt: null,
  });
  beforeEach(() => { rows.tasks.length = 0; });

  it('a stale second skip does not advance the same occurrence twice', async () => {
    const task = recurringActive();
    rows.tasks.push(task);
    const stale = { ...task };
    await skipTask(task);
    await skipTask(stale);
    const after = rows.tasks.find((t) => t.id === 'rec-1');
    expect(after?.skippedDates).toEqual([todayStr()]);
  });
});
