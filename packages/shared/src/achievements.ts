import { addDays, TIME_ZONE, todayInBangkok, type DateString } from './dates.js';

type Done = { completedAt: string | null; checklist: { done: boolean }[] };

export type BadgeId = 'first' | 'streak3' | 'early' | 'steps' | 'streak7' | 'streak30';

export type Badge = { id: BadgeId; label: string; detail: string; earned: boolean };

export type Achievements = {
  /** Consecutive days with at least one completed task, ending today, or yesterday when today has none yet. */
  streak: number;
  badges: Badge[];
};

const EARLY_HOUR = 8;
const EARLY_DAYS = 5;
const STEPS_GOAL = 20;

const bangkokHour = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', hourCycle: 'h23' });

export function achievements(done: Done[], today: DateString): Achievements {
  const days = new Set<string>();
  const earlyDays = new Set<string>();
  let steps = 0;
  for (const task of done) {
    if (!task.completedAt) continue;
    const at = new Date(task.completedAt);
    const day = todayInBangkok(at);
    days.add(day);
    if (Number(bangkokHour.format(at)) < EARLY_HOUR) earlyDays.add(day);
    steps += task.checklist.filter((i) => i.done).length;
  }

  const runEndingAt = (day: string) => {
    let n = 0;
    while (days.has(addDays(day, -n))) n++;
    return n;
  };
  const streak = days.has(today) ? runEndingAt(today) : runEndingAt(addDays(today, -1));
  const best = Math.max(0, ...[...days].map(runEndingAt));

  const badges: Badge[] = [
    { id: 'first', label: 'เริ่มแล้ว', detail: 'ทำงานแรกเสร็จ', earned: days.size > 0 },
    { id: 'streak3', label: 'ติดลม', detail: 'ทำต่อเนื่อง 3 วัน', earned: best >= 3 },
    {
      id: 'early',
      label: 'เช้าตรู่',
      detail: `เสร็จก่อน ${EARLY_HOUR} โมง ${EARLY_DAYS} วัน`,
      earned: earlyDays.size >= EARLY_DAYS,
    },
    { id: 'steps', label: 'ขั้นตอนเทพ', detail: `ติ๊กขั้นตอนครบ ${STEPS_GOAL} ขั้น`, earned: steps >= STEPS_GOAL },
    { id: 'streak7', label: 'ครบสัปดาห์', detail: 'ทำต่อเนื่อง 7 วัน', earned: best >= 7 },
    { id: 'streak30', label: 'ครบเดือน', detail: 'ทำต่อเนื่อง 30 วัน', earned: best >= 30 },
  ];
  return { streak, badges };
}
