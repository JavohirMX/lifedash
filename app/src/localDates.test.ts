// @vitest-environment node
// Pinned to a zone east of UTC so a UTC date stamp is visibly a day behind.
(globalThis as unknown as { process: { env: Record<string, string> } }).process.env.TZ = 'Asia/Makassar'; // fixed +08:00, no DST

import { describe, expect, it } from 'vitest';
import { todayStr } from './dates';
import { exportJsonFileName, portableBackupFileName } from './exportNames';
import { tasksDueOn, tasksOverdueBefore } from './logic';
import type { Task } from './types';

// 03:30 on Dec 23 in Makassar is still Dec 22 in UTC: the window where a UTC
// stamp names today's work with yesterday's date.
const EARLY_MORNING = new Date('2026-12-22T19:30:00Z');

describe('local date stamps', () => {
  it('reads the local day, not the UTC day', () => {
    expect(todayStr(EARLY_MORNING)).toBe('2026-12-23');
    // The expression these files used before: proof the two disagree here.
    expect(EARLY_MORNING.toISOString().slice(0, 10)).toBe('2026-12-22');
  });

  it('names a JSON backup with the local day', () => {
    expect(exportJsonFileName(todayStr(EARLY_MORNING))).toBe('lifedash-export-2026-12-23.json');
    expect(exportJsonFileName()).toBe(`lifedash-export-${todayStr()}.json`);
  });

  it('names a portable backup with the local day', () => {
    expect(portableBackupFileName(todayStr(EARLY_MORNING))).toBe('lifedash-portable-2026-12-23.json');
    expect(portableBackupFileName()).toBe(`lifedash-portable-${todayStr()}.json`);
  });
});

describe('AI dialog selections use the local day', () => {
  const task = (id: string, dueDate: string | null) => ({ id, dueDate } as Task);
  const tasks = [task('yesterday', '2026-12-22'), task('today', '2026-12-23'), task('later', '2026-12-24'), task('none', null)];

  it('picks exactly the tasks due on the local day', () => {
    const today = todayStr(EARLY_MORNING);
    expect(tasksDueOn(tasks, today).map((t) => t.id)).toEqual(['today']);
    // With the old UTC stamp this would have selected yesterday's work.
    expect(tasksDueOn(tasks, EARLY_MORNING.toISOString().slice(0, 10)).map((t) => t.id)).toEqual(['yesterday']);
  });

  it('picks only tasks genuinely before the local day as overdue', () => {
    const today = todayStr(EARLY_MORNING);
    expect(tasksOverdueBefore(tasks, today).map((t) => t.id)).toEqual(['yesterday']);
    expect(tasksOverdueBefore(tasks, EARLY_MORNING.toISOString().slice(0, 10)).map((t) => t.id)).toEqual([]);
  });
});
