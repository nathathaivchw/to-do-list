import { describe, expect, it } from 'vitest';
import { addDays, DateString, todayInBangkok } from './dates.js';
import { groupOf, groupTasks } from './grouping.js';

describe('todayInBangkok', () => {
  it('rolls over at Bangkok midnight, not UTC midnight', () => {
    expect(todayInBangkok(new Date('2026-12-02T16:59:59Z'))).toBe('2026-12-02');
    expect(todayInBangkok(new Date('2026-12-02T17:00:00Z'))).toBe('2026-12-03');
  });
});

describe('DateString', () => {
  it.each(['2026-02-29', '2026-13-01', '2026-1-01', 'garbage'])('rejects %s', (s) => {
    expect(DateString.safeParse(s).success).toBe(false);
  });
  it('accepts a leap day', () => {
    expect(DateString.safeParse('2028-02-29').success).toBe(true);
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
});

describe('groupOf', () => {
  const today = '2026-12-03';
  it.each([
    [null, 'noDate'],
    ['2026-12-02', 'overdue'],
    ['2026-12-03', 'today'],
    ['2026-12-04', 'thisWeek'],
    ['2026-12-09', 'thisWeek'],
    ['2026-12-10', 'later'],
  ] as const)('%s is %s', (due, group) => {
    expect(groupOf(due, today)).toBe(group);
  });
});

describe('groupTasks', () => {
  it('sorts each group by due date, then by creation time', () => {
    const tasks = [
      { id: 'c', dueDate: '2026-12-05', createdAt: '2026-11-01T00:00:00Z' },
      { id: 'b', dueDate: '2026-12-04', createdAt: '2026-11-02T00:00:00Z' },
      { id: 'a', dueDate: '2026-12-04', createdAt: '2026-11-01T00:00:00Z' },
      { id: 'n', dueDate: null, createdAt: '2026-11-01T00:00:00Z' },
    ];
    const groups = groupTasks(tasks, '2026-12-03');
    expect(groups.thisWeek.map((t) => t.id)).toEqual(['a', 'b', 'c']);
    expect(groups.noDate.map((t) => t.id)).toEqual(['n']);
    expect(groups.overdue).toEqual([]);
  });
});
