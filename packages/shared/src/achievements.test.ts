import { describe, expect, it } from 'vitest';
import { achievements } from './achievements.js';
import type { DateString } from './dates.js';

const today = '2026-12-04' as DateString;
const doneAt = (iso: string, steps = 0) => ({
  completedAt: iso,
  checklist: Array.from({ length: steps }, () => ({ done: true })),
});
const earned = (done: ReturnType<typeof doneAt>[]) =>
  achievements(done, today)
    .badges.filter((b) => b.earned)
    .map((b) => b.id);

describe('achievements', () => {
  it('has no streak and no badges with nothing done', () => {
    expect(achievements([], today)).toMatchObject({ streak: 0 });
    expect(earned([])).toEqual([]);
  });

  it('counts consecutive Bangkok days ending today', () => {
    // 2026-12-01T18:00Z is already 2 Dec in Bangkok.
    const done = ['2026-12-01T18:00:00Z', '2026-12-03T05:00:00Z', '2026-12-04T05:00:00Z'].map((d) => doneAt(d));
    expect(achievements(done, today).streak).toBe(3);
    expect(earned(done)).toEqual(['first', 'streak3']);
  });

  it('keeps yesterday’s streak alive before anything is done today', () => {
    const done = ['2026-12-02T05:00:00Z', '2026-12-03T05:00:00Z'].map((d) => doneAt(d));
    expect(achievements(done, today).streak).toBe(2);
  });

  it('drops the streak after a missed day but keeps the badge earned', () => {
    const done = ['2026-11-28T05:00:00Z', '2026-11-29T05:00:00Z', '2026-11-30T05:00:00Z'].map((d) => doneAt(d));
    expect(achievements(done, today).streak).toBe(0);
    expect(earned(done)).toContain('streak3');
  });

  it('awards early bird for five days finished before 8:00 Bangkok time', () => {
    // 00:30Z is 07:30 in Bangkok; 01:00Z is 08:00 and does not count.
    const early = [1, 2, 3, 4, 5].map((d) => doneAt(`2026-11-0${d}T00:30:00Z`));
    expect(earned(early)).toContain('early');
    const notEarly = [1, 2, 3, 4, 5].map((d) => doneAt(`2026-11-0${d}T01:00:00Z`));
    expect(earned(notEarly)).not.toContain('early');
  });

  it('awards steps after twenty ticked checklist items', () => {
    expect(earned([doneAt('2026-12-04T05:00:00Z', 19)])).not.toContain('steps');
    expect(earned([doneAt('2026-12-04T05:00:00Z', 12), doneAt('2026-12-03T05:00:00Z', 8)])).toContain('steps');
  });
});
