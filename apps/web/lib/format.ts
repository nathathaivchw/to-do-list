import { addDays, type Group, type Recurrence } from '@todo/shared';

export const WEEKDAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

export function recurrenceLabel(r: Recurrence): string {
  switch (r.kind) {
    case 'daily':
      return 'ทุกวัน';
    case 'weekly':
      return `ทุกวัน${WEEKDAYS[r.weekday]}`;
    case 'monthly':
      return `ทุกวันที่ ${r.day}`;
  }
}

export const GROUP_LABEL: Record<Group, string> = {
  overdue: 'เลยกำหนด',
  today: 'วันนี้',
  thisWeek: 'สัปดาห์นี้',
  later: 'ทีหลัง',
  noDate: 'ไม่มีกำหนด',
};

const short = new Intl.DateTimeFormat('th-TH', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export function dueLabel(dueDate: string, today: string): string {
  if (dueDate === today) return 'วันนี้';
  if (dueDate === addDays(today, 1)) return 'พรุ่งนี้';
  if (dueDate === addDays(today, -1)) return 'เมื่อวาน';
  if (dueDate < today) return `เลย ${daysBetween(dueDate, today)} วัน`;
  return short.format(new Date(`${dueDate}T00:00:00Z`));
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}
