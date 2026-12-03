'use client';

import type { Category, Task } from '@todo/shared';
import { CheckIcon, ListChecksIcon, RepeatIcon } from 'lucide-react';
import { dueLabel, recurrenceLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

type Props = {
  task: Task;
  today: string;
  category: Category | undefined;
  onComplete: () => void;
  onOpen: () => void;
};

const TONES = ['bg-sage-soft', 'bg-honey-soft', 'bg-sky-soft', 'bg-rose-soft'];

function toneOf(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return TONES[Math.abs(h) % TONES.length];
}

export function TaskRow({ task, today, category, onComplete, onOpen }: Props) {
  const saving = task.id.startsWith('tmp-');
  const stepsDone = task.checklist.filter((i) => i.done).length;
  const late = task.dueDate !== null && task.dueDate < today;
  const meta = [category?.name, task.recurrence && recurrenceLabel(task.recurrence)].filter(Boolean);

  return (
    <li className={cn('flex items-center gap-3 border-b py-3 last:border-b-0', saving && 'opacity-60')}>
      <button
        type="button"
        disabled={saving}
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left"
      >
        <span
          aria-hidden
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
            category ? toneOf(category.id) : 'bg-muted text-muted-foreground',
          )}
        >
          {task.recurrence ? <RepeatIcon className="size-4" /> : (category?.name.slice(0, 1) ?? '•')}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-3">
            <span className="truncate font-medium">{task.title}</span>
            {task.dueDate && (
              <span className={cn('shrink-0 text-xs text-muted-foreground', late && 'font-semibold text-clay')}>
                {dueLabel(task.dueDate, today)}
              </span>
            )}
          </span>
          {(meta.length > 0 || task.checklist.length > 0) && (
            <span className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              {meta.join(' · ')}
              {task.checklist.length > 0 && (
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  {meta.length > 0 && ' · '}
                  <ListChecksIcon className="size-3.5" />
                  {stepsDone}/{task.checklist.length}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        disabled={saving}
        onClick={onComplete}
        aria-label={`ทำ "${task.title}" เสร็จ`}
        className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-input text-muted-foreground transition hover:border-sage hover:bg-sage hover:text-primary-foreground"
      >
        <CheckIcon className="size-4" />
      </button>
    </li>
  );
}
