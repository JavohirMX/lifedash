import { fmtD } from './dayPlanner';
import { validDuration } from './planning';

export { fmtD, validDuration };

/**
 * Parses a duration string into integer minutes (1 to 1440).
 * Supports formats such as:
 * - "30m", "45min", "45 mins", "45 minutes"
 * - "1h", "2h", "1 hr", "2 hrs", "1 hour", "2 hours"
 * - "1.5h", "1.5 hrs", "0.5h"
 * - "1h 30m", "1h30m", "1hr 15mins"
 * - "30", "90" (plain integer minutes)
 * - Leading "~" (e.g. "~30m", "~1h")
 * Returns null if unparseable or outside 1..1440 minutes.
 */
export function parseDuration(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return validDuration(raw) ? raw : null;
  }
  if (typeof raw !== 'string') return null;

  const trimmed = raw.trim().replace(/^~/, '').trim().toLowerCase();
  if (!trimmed) return null;

  // Plain integer minutes: "30", "45", "120"
  if (/^\d+$/.test(trimmed)) {
    const mins = Number(trimmed);
    return validDuration(mins) ? mins : null;
  }

  // Combined hours and minutes: e.g. "1h 30m", "1h30m", "1hr 15mins", "2 hours 10 mins"
  const comboMatch = trimmed.match(
    /^(\d+)\s*(?:h|hr|hrs|hour|hours)\s*(\d+)\s*(?:m|min|mins|minute|minutes)?$/i,
  );
  if (comboMatch) {
    const h = Number(comboMatch[1]);
    const m = Number(comboMatch[2]);
    const total = h * 60 + m;
    return validDuration(total) ? total : null;
  }

  // Decimal / fractional or whole hours: e.g. "1.5h", "1.5 hrs", "2h", "0.5 hour"
  const hoursMatch = trimmed.match(/^(\d+(?:[.,]\d+)?)\s*(?:h|hr|hrs|hour|hours)$/i);
  if (hoursMatch) {
    const h = Number(hoursMatch[1].replace(',', '.'));
    if (!Number.isFinite(h) || h <= 0) return null;
    const total = Math.round(h * 60);
    return validDuration(total) ? total : null;
  }

  // Minutes with unit: e.g. "30m", "45 min", "90 mins", "15 minutes"
  const minsMatch = trimmed.match(/^(\d+)\s*(?:m|min|mins|minute|minutes)$/i);
  if (minsMatch) {
    const m = Number(minsMatch[1]);
    return validDuration(m) ? m : null;
  }

  return null;
}
