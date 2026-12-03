import { describe, expect, it } from 'vitest';
import { nextDueDate } from './recurrence.js';

describe('nextDueDate', () => {
  it('daily: the day after the previous due date', () => {
    expect(nextDueDate({ kind: 'daily' }, '2026-12-03', '2026-12-03')).toBe('2026-12-04');
  });

  it('daily: skips past days when completed late, landing on today', () => {
    expect(nextDueDate({ kind: 'daily' }, '2026-11-28', '2026-12-03')).toBe('2026-12-03');
  });

  it('weekly: next matching weekday after the previous due date', () => {
    // 2026-12-04 is a Friday (weekday 5)
    expect(nextDueDate({ kind: 'weekly', weekday: 5 }, '2026-12-04', '2026-12-04')).toBe('2026-12-11');
  });

  it('weekly: rolls forward past weeks missed', () => {
    expect(nextDueDate({ kind: 'weekly', weekday: 5 }, '2026-11-06', '2026-12-03')).toBe('2026-12-04');
  });

  it('monthly: same day next month, counted from the due date not the completion date', () => {
    expect(nextDueDate({ kind: 'monthly', day: 25 }, '2026-11-25', '2026-12-03')).toBe('2026-12-25');
  });

  it('monthly: day 31 clamps to the last day of a short month', () => {
    expect(nextDueDate({ kind: 'monthly', day: 31 }, '2027-01-31', '2027-01-31')).toBe('2027-02-28');
    expect(nextDueDate({ kind: 'monthly', day: 31 }, '2028-01-31', '2028-01-31')).toBe('2028-02-29');
  });

  it('monthly: returns to day 31 after a clamped month', () => {
    expect(nextDueDate({ kind: 'monthly', day: 31 }, '2027-02-28', '2027-02-28')).toBe('2027-03-31');
  });

  it('monthly: skips months missed, never returning a date before today', () => {
    expect(nextDueDate({ kind: 'monthly', day: 25 }, '2026-08-25', '2026-12-03')).toBe('2026-12-25');
  });

  it('crosses the year boundary', () => {
    expect(nextDueDate({ kind: 'monthly', day: 15 }, '2026-12-15', '2026-12-15')).toBe('2027-01-15');
  });
});
