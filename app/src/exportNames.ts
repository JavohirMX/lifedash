import { todayStr } from './dates';

/** Backup file names carry the LOCAL date, like the Markdown and ICS exports.
 *  A UTC stamp names every early-morning backup with yesterday's date for
 *  anyone east of UTC. */
export function exportJsonFileName(today: string = todayStr()): string {
  return `lifedash-export-${today}.json`;
}

/** Portable backup file name: local date for the same reason. */
export function portableBackupFileName(today: string = todayStr()): string {
  return `lifedash-portable-${today}.json`;
}
