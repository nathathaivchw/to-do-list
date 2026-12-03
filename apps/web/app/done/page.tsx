'use client';

import { Nav, Page } from '@/components/nav';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDoneTasks, useReopenTask } from '@/lib/queries';

const completedAt = new Intl.DateTimeFormat('th-TH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Bangkok',
});

export default function DonePage() {
  const { data } = useDoneTasks();
  const reopen = useReopenTask();

  return (
    <Page>
      <Nav />
      {!data && <Skeleton className="h-10" />}
      {data?.length === 0 && <p className="py-12 text-center text-muted-foreground">ยังไม่มีงานที่เสร็จ</p>}
      <ul className="flex flex-col">
        {data?.map((task) => (
          <li key={task.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/60">
            <div className="min-w-0 flex-1">
              <p className="truncate text-muted-foreground line-through">{task.title}</p>
              <p className="text-xs text-muted-foreground">
                เสร็จ {completedAt.format(new Date(task.completedAt!))}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => reopen.mutate(task.id)}>
              ทำต่อ
            </Button>
          </li>
        ))}
      </ul>
    </Page>
  );
}
