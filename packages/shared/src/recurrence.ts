import { z } from 'zod';
import { addDays, type DateString } from './dates.js';

export const Recurrence = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('daily') }),
  z.object({ kind: z.literal('weekly'), weekday: z.number().int().min(0).max(6) }),
  z.object({ kind: z.literal('monthly'), day: z.number().int().min(1).max(31) }),
]);
export type Recurrence = z.infer<typeof Recurrence>;

const parts = (date: string) => date.split('-').map(Number) as [number, number, number];
const pad = (n: number) => String(n).padStart(2, '0');

function monthlyAfter(date: string, day: number): DateString {
  const [y, m] = parts(date);
  const year = m === 12 ? y + 1 : y;
  const month = m === 12 ? 1 : m + 1;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${pad(month)}-${pad(Math.min(day, lastDay))}` as DateString;
}

function weekdayOf(date: string): number {
  const [y, m, d] = parts(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function step(rule: Recurrence, date: string): DateString {
  switch (rule.kind) {
    case 'daily':
      return addDays(date, 1);
    case 'weekly':
      return addDays(date, ((rule.weekday - weekdayOf(date) + 6) % 7) + 1);
    case 'monthly':
      return monthlyAfter(date, rule.day);
  }
}

export function nextDueDate(rule: Recurrence, previousDue: string, today: string): DateString {
  let next = step(rule, previousDue);
  while (next < today) next = step(rule, next);
  return next;
}
