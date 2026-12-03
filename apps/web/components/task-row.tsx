'use client';

import type { Category, Task } from '@todo/shared';
import { ListChecksIcon, RepeatIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { dueLabel, recurrenceLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

type Props = {
  task: Task;
  today: string;
  category: Category | undefined;
  onComplete: () => void;
  onOpen: () => void;
};

export function TaskRow({ task, today, category, onComplete, onOpen }: Props) {
  const saving = task.id.startsWith('tmp-');
  const done = task.checklist.filter((i) => i.done).length;
  return (
    <li className={cn('flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/60', saving && 'opacity-60')}>
      <Checkbox
        className="size-5"
        checked={false}
        disabled={saving}
        onCheckedChange={onComplete}
        aria-label={`ทำ "${task.title}" เสร็จ`}
      />
      <button
        type="button"
        disabled={saving}
        onClick={onOpen}
        className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 text-left"
      >
        <span className="min-w-0 truncate">{task.title}</span>
        {task.checklist.length > 0 && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums',
              done === task.checklist.length && 'text-emerald-600',
            )}
          >
            <ListChecksIcon className="size-3.5" />
            {done}/{task.checklist.length}
          </span>
        )}
        {task.dueDate && (
          <span className={cn('text-xs text-muted-foreground', task.dueDate < today && 'text-destructive')}>
            {dueLabel(task.dueDate, today)}
          </span>
        )}
        {task.recurrence && (
          <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
            <RepeatIcon className="size-3" />
            {recurrenceLabel(task.recurrence)}
          </span>
        )}
        {category && <Badge variant="secondary">{category.name}</Badge>}
      </button>
    </li>
  );
}
