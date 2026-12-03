import { addDays } from './dates.js';

export const GROUPS = ['overdue', 'today', 'thisWeek', 'later', 'noDate'] as const;
export type Group = (typeof GROUPS)[number];

export function groupOf(dueDate: string | null, today: string): Group {
  if (dueDate === null) return 'noDate';
  if (dueDate < today) return 'overdue';
  if (dueDate === today) return 'today';
  if (dueDate <= addDays(today, 6)) return 'thisWeek';
  return 'later';
}

type Groupable = { dueDate: string | null; createdAt: string };

export function groupTasks<T extends Groupable>(tasks: T[], today: string): Record<Group, T[]> {
  const groups = Object.fromEntries(GROUPS.map((g) => [g, [] as T[]])) as Record<Group, T[]>;
  const sorted = [...tasks].sort(
    (a, b) =>
      (a.dueDate ?? '').localeCompare(b.dueDate ?? '') || a.createdAt.localeCompare(b.createdAt),
  );
  for (const task of sorted) groups[groupOf(task.dueDate, today)].push(task);
  return groups;
}
