'use client';

import { GROUPS, groupTasks, todayInBangkok, type Task } from '@todo/shared';
import { useState } from 'react';
import { toast } from 'sonner';
import { Nav, Page } from '@/components/nav';
import { QuickAdd } from '@/components/quick-add';
import { TaskRow } from '@/components/task-row';
import { TaskSheet } from '@/components/task-sheet';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { GROUP_LABEL } from '@/lib/format';
import { useCategories, useCompleteTask, useOpenTasks, useReopenTask } from '@/lib/queries';
import { cn } from '@/lib/utils';

const UNDO_MS = 5000;

export default function HomePage() {
  const tasks = useOpenTasks();
  const { data: categories = [] } = useCategories();
  const complete = useCompleteTask();
  const reopen = useReopenTask();
  const [filter, setFilter] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  if (!tasks.data) {
    return (
      <Page>
        <Nav />
        {tasks.isError ? (
          <p className="text-destructive">โหลดงานไม่สำเร็จ</p>
        ) : (
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        )}
      </Page>
    );
  }

  const today = todayInBangkok(new Date());
  const visible = filter ? tasks.data.filter((t) => t.categoryId === filter) : tasks.data;
  const groups = groupTasks(visible, today);
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const openTask = tasks.data.find((t) => t.id === openId) ?? null;

  function completeWithUndo(task: Task) {
    const completed = complete.mutateAsync(task.id);
    completed.catch(() => {});
    toast(`เสร็จแล้ว: ${task.title}`, {
      duration: UNDO_MS,
      action: {
        label: 'ยกเลิก',
        onClick: () => void completed.then(() => reopen.mutate(task.id)),
      },
    });
  }

  return (
    <Page>
      <Nav />
      <QuickAdd key={filter} today={today} defaultCategoryId={filter} />
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {[{ id: null, name: 'ทั้งหมด' }, ...categories].map((c) => (
            <Button
              key={c.id ?? 'all'}
              size="sm"
              variant="ghost"
              className={cn('rounded-full', filter === c.id && 'bg-muted font-medium')}
              onClick={() => setFilter(c.id)}
            >
              {c.name}
            </Button>
          ))}
        </div>
      )}
      {visible.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">ไม่มีงานค้าง 🎉</p>
      )}
      {GROUPS.filter((g) => groups[g].length > 0).map((g) => (
        <section key={g} className="flex flex-col gap-1">
          <h2 className={cn('text-sm font-medium text-muted-foreground', g === 'overdue' && 'text-destructive')}>
            {GROUP_LABEL[g]} ({groups[g].length})
          </h2>
          <ul>
            {groups[g].map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={today}
                category={task.categoryId ? categoryById.get(task.categoryId) : undefined}
                onComplete={() => completeWithUndo(task)}
                onOpen={() => setOpenId(task.id)}
              />
            ))}
          </ul>
        </section>
      ))}
      <TaskSheet task={openTask} today={today} onClose={() => setOpenId(null)} onComplete={completeWithUndo} />
    </Page>
  );
}
