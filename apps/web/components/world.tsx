import type { Badge, BadgeId, Task } from '@todo/shared';
import { FlameIcon, ListChecksIcon } from 'lucide-react';
import { dueLabel } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Mascot, type MascotKind } from './mascot';

type SceneProps = {
  mascot: MascotKind;
  title: string;
  subtitle: string;
  date: string;
  streak: number;
};

export function Scene({ mascot, title, subtitle, date, streak }: SceneProps) {
  return (
    <section
      aria-label="ทักทาย"
      className="relative isolate flex min-h-52 items-end overflow-hidden rounded-3xl bg-sky-soft md:min-h-56"
    >
      <svg aria-hidden viewBox="0 0 680 220" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full">
        <ellipse cx="430" cy="44" rx="40" ry="11" fill="#f5efe3" opacity=".75" />
        <ellipse cx="456" cy="36" rx="22" ry="9" fill="#f5efe3" opacity=".75" />
        <ellipse cx="120" cy="30" rx="28" ry="8" fill="#f5efe3" opacity=".6" />
        <path d="M0 150c120-50 240-56 360-24s220 24 320-16v110H0z" fill="#8fae6b" />
        <path d="M0 184c140-30 280-24 400 0s200 10 280-6v42H0z" fill="#5b7f4f" />
        <g fill="#466a3d">
          <path d="M626 140l14-44 14 44z" />
          <path d="M652 146l10-32 10 32z" />
          <path d="M28 168l12-36 12 36z" />
        </g>
      </svg>
      <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1 text-xs font-semibold">
        <FlameIcon className="size-3.5 fill-honey text-honey" />
        {streak > 0 ? `ต่อเนื่อง ${streak} วัน` : 'เริ่มนับวันต่อเนื่อง'}
      </span>
      <div className="motion-safe:animate-bob -mb-6 shrink-0 self-end md:-mb-8">
        <Mascot kind={mascot} className="size-36 md:size-44" />
      </div>
      <div className="mb-auto mt-14 mr-4 max-w-64 rounded-[1.25rem_1.25rem_1.25rem_0.3rem] bg-background px-4 py-3 shadow-[0_8px_18px_-10px_rgb(0_0_0/0.35)] md:mt-12 md:max-w-sm md:px-5 md:py-4">
        <p className="text-xs font-medium text-muted-foreground">{date}</p>
        <h1 className="text-xl leading-snug font-light md:text-3xl">{title}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </section>
  );
}

export function DayProgress({ done, total, hint }: { done: number; total: number; hint: string | null }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">
          วันนี้{' '}
          <b className="font-semibold text-foreground tabular-nums">
            {done}/{total} เสร็จ
          </b>
        </span>
        {hint && <span className="truncate font-medium text-sage">{hint}</span>}
      </div>
      <div
        role="progressbar"
        aria-label="ความคืบหน้าวันนี้"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-sage via-hill to-honey transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function FocusCard({ task, today, onOpen }: { task: Task; today: string; onOpen: () => void }) {
  const steps = task.checklist.length;
  const stepsDone = task.checklist.filter((i) => i.done).length;
  const next = task.checklist.find((i) => !i.done);
  const late = task.dueDate !== null && task.dueDate < today;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex flex-col gap-2 rounded-2xl border-2 border-sage bg-card p-5 text-left shadow-[0_0_0_5px_var(--color-sage-soft)] transition hover:-translate-y-0.5"
    >
      <span className="flex items-center justify-between gap-3 text-xs font-semibold text-sage">
        ทำก่อนเลย
        {task.dueDate && (
          <span className={cn('text-base text-foreground', late && 'text-clay')}>{dueLabel(task.dueDate, today)}</span>
        )}
      </span>
      <span className="text-lg font-semibold">{task.title}</span>
      {steps > 0 && (
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <ListChecksIcon className="size-4" />
          {stepsDone}/{steps} ขั้นตอน{next && ` · ถัดไป: ${next.text}`}
        </span>
      )}
    </button>
  );
}

export function Reminder({ task, extra }: { task: Task; extra: number }) {
  return (
    <section className="flex items-center gap-3 rounded-2xl bg-card p-3 pr-4">
      <Mascot kind="squirrel" className="size-16" decorative />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-semibold">กระรอกเตือนนะ</span>
        <span className="text-sm text-muted-foreground">
          “{task.title}” เลยกำหนดแล้ว{extra > 0 && ` และยังมีอีก ${extra} งาน`}
        </span>
      </div>
    </section>
  );
}

const BADGE_LOOK: Record<BadgeId, { mascot: MascotKind; tone: string }> = {
  first: { mascot: 'hedgehog', tone: 'bg-honey-soft' },
  streak3: { mascot: 'fox', tone: 'bg-sage-soft' },
  early: { mascot: 'hedgehog', tone: 'bg-sky-soft' },
  steps: { mascot: 'squirrel', tone: 'bg-rose-soft' },
  streak7: { mascot: 'fox', tone: 'bg-honey-soft' },
  streak30: { mascot: 'squirrel', tone: 'bg-sage-soft' },
};

export function BadgeShelf({ badges }: { badges: Badge[] }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-card p-5">
      <h2 className="flex justify-between text-xs font-semibold tracking-wide text-muted-foreground">
        ชั้นเหรียญ
        <span className="tabular-nums">
          {earned} / {badges.length}
        </span>
      </h2>
      <ul className="grid grid-cols-3 gap-x-2 gap-y-4">
        {badges.map((b) => (
          <li key={b.id} className="flex flex-col items-center gap-1 text-center">
            <span
              className={cn(
                'flex size-18 items-center justify-center rounded-full shadow-[inset_0_0_0_4px_rgb(47_42_34/0.08)]',
                b.earned ? BADGE_LOOK[b.id].tone : 'bg-muted [&>svg]:opacity-30 [&>svg]:grayscale',
              )}
            >
              <Mascot kind={BADGE_LOOK[b.id].mascot} className="size-14" decorative />
            </span>
            <span className={cn('text-sm font-semibold', !b.earned && 'text-muted-foreground')}>{b.label}</span>
            <span className="text-xs leading-snug text-muted-foreground">{b.detail}</span>
            <span className="sr-only">{b.earned ? 'ได้แล้ว' : 'ยังไม่ได้'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
