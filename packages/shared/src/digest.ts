import { addDays } from './dates.js';
import { groupTasks } from './grouping.js';

type DigestTask = {
  title: string;
  dueDate: string | null;
  createdAt: string;
  checklist: { done: boolean }[];
};

const header = new Intl.DateTimeFormat('th-TH', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });

function headerFor(today: string): string {
  const p = Object.fromEntries(header.formatToParts(new Date(`${today}T00:00:00Z`)).map((x) => [x.type, x.value]));
  return `☀️ สรุปงาน${p.weekday}ที่ ${p.day} ${p.month}`;
}

function daysLate(due: string, today: string): number {
  return Math.round((Date.parse(today) - Date.parse(due)) / 86_400_000);
}

function line(task: DigestTask, today: string): string {
  const late = task.dueDate && task.dueDate < today ? ` (เลย ${daysLate(task.dueDate, today)} วัน)` : '';
  const total = task.checklist.length;
  const progress = total ? ` ${task.checklist.filter((c) => c.done).length}/${total}` : '';
  return `• ${task.title}${late}${progress}`;
}

export function buildDigest(tasks: DigestTask[], today: string, appUrl: string): string {
  const groups = groupTasks(tasks, today);
  const tomorrow = addDays(today, 1);
  const sections = [
    { label: '🔴 เลยกำหนด', items: groups.overdue },
    { label: '🟡 วันนี้', items: groups.today },
    { label: '🔵 พรุ่งนี้', items: groups.thisWeek.filter((t) => t.dueDate === tomorrow) },
  ].filter((s) => s.items.length > 0);

  const body = sections.length
    ? sections.map((s) => [`${s.label} (${s.items.length})`, ...s.items.map((t) => line(t, today))].join('\n'))
    : ['วันนี้ว่าง ✨'];

  return [headerFor(today), ...body, `เปิดแอป → ${appUrl}`].join('\n\n');
}
