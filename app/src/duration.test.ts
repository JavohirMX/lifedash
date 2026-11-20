import { describe, expect, it } from 'vitest';
import { parseDuration, fmtD, validDuration } from './duration';

describe('duration utilities', () => {
  describe('parseDuration', () => {
    it('parses plain numbers', () => {
      expect(parseDuration(30)).toBe(30);
      expect(parseDuration('45')).toBe(45);
      expect(parseDuration('120')).toBe(120);
    });

    it('parses minute strings', () => {
      expect(parseDuration('15m')).toBe(15);
      expect(parseDuration('30min')).toBe(30);
      expect(parseDuration('45 mins')).toBe(45);
      expect(parseDuration('90 minutes')).toBe(90);
    });

    it('parses hour strings', () => {
      expect(parseDuration('1h')).toBe(60);
      expect(parseDuration('2h')).toBe(120);
      expect(parseDuration('1 hr')).toBe(60);
      expect(parseDuration('2 hrs')).toBe(120);
      expect(parseDuration('1 hour')).toBe(60);
      expect(parseDuration('3 hours')).toBe(180);
    });

    it('parses fractional hours', () => {
      expect(parseDuration('1.5h')).toBe(90);
      expect(parseDuration('1,5h')).toBe(90);
      expect(parseDuration('0.5h')).toBe(30);
      expect(parseDuration('2.5 hrs')).toBe(150);
    });

    it('parses combined hours and minutes', () => {
      expect(parseDuration('1h 30m')).toBe(90);
      expect(parseDuration('1h30m')).toBe(90);
      expect(parseDuration('2 hours 15 mins')).toBe(135);
      expect(parseDuration('1hr 45m')).toBe(105);
    });

    it('handles tilde prefix', () => {
      expect(parseDuration('~30m')).toBe(30);
      expect(parseDuration('~1h')).toBe(60);
      expect(parseDuration('~1.5h')).toBe(90);
    });

    it('rejects invalid or out of bounds values', () => {
      expect(parseDuration('')).toBeNull();
      expect(parseDuration('abc')).toBeNull();
      expect(parseDuration(0)).toBeNull();
      expect(parseDuration('0m')).toBeNull();
      expect(parseDuration(-10)).toBeNull();
      expect(parseDuration('1441')).toBeNull(); // > 1440 mins (24h)
      expect(parseDuration('25h')).toBeNull();
      expect(parseDuration(null)).toBeNull();
      expect(parseDuration(undefined)).toBeNull();
    });
  });

  describe('fmtD', () => {
    it('formats minutes into human readable text', () => {
      expect(fmtD(15)).toBe('15m');
      expect(fmtD(60)).toBe('1h');
      expect(fmtD(90)).toBe('1h 30m');
      expect(fmtD(125)).toBe('2h 5m');
    });
  });

  describe('validDuration', () => {
    it('validates 1..1440 integer numbers', () => {
      expect(validDuration(1)).toBe(true);
      expect(validDuration(1440)).toBe(true);
      expect(validDuration(0)).toBe(false);
      expect(validDuration(1441)).toBe(false);
      expect(validDuration(15.5)).toBe(false);
      expect(validDuration('30')).toBe(false);
    });
  });
});
