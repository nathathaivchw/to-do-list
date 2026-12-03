'use client';

import { achievements, GROUPS, groupTasks, todayInBangkok, type Category, type Task } from '@todo/shared';
import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import { Mascot } from '@/components/mascot';
import { Nav } from '@/components/nav';
import { QuickAdd } from '@/components/quick-add';
import { TaskRow } from '@/components/task-row';
import { TaskSheet } from '@/components/task-sheet';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BadgeShelf, DayProgress, FocusCard, Reminder, Scene } from '@/components/world';
import { GROUP_LABEL } from '@/lib/format';
import { useCategories, useCompleteTask, useDoneTasks, useOpenTasks, useReopenTask } from '@/lib/queries';
import { cn } from '@/lib/utils';

const UNDO_MS = 5000;

const longDate = new Intl.DateTimeFormat('th-TH', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'Asia/Bangkok',
});

export default function HomePage() {
  return (
    <Suspense>
      <Home />
    </Suspense>
  );
}

function Home() {
  const tasks = useOpenTasks();
  const doneTasks = useDoneTasks();
  const { data: categories = [] } = useCategories();
  const complete = useCompleteTask();
  const reopen = useReopenTask();
  const [filter, setFilter] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const now = new Date();
  const today = todayInBangkok(now);
  const all = tasks.data ?? [];
  const done = doneTasks.data ?? [];
  const visible = filter === null ? all : all.filter((t) => t.categoryId === filter);
  const groups = groupTasks(visible, today);
  const dayGroups = groupTasks(all, today);
  const dueNow = dayGroups.overdue.length + dayGroups.today.length;
  const doneToday = done.filter((t) => t.completedAt && todayInBangkok(new Date(t.completedAt)) === today).length;
  const { streak, badges } = achievements(done, today);
  const nextBadge = badges.find((b) => !b.earned);
  const focus = dayGroups.overdue[0] ?? dayGroups.today[0];
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const openTask = all.find((t) => t.id === openId) ?? null;
  const loaded = tasks.data !== undefined;
  const allClear = loaded && dueNow === 0;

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
    <div className="flex min-h-dvh flex-col">
      <div className="px-5 pt-5 md:px-14 md:pt-8">
        <Nav />
      </div>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-6 px-4 pt-5 pb-44 md:px-14 md:pb-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-5">
          {loaded ? (
            <Scene
              mascot={allClear ? 'fox' : 'hedgehog'}
              date={longDate.format(now)}
              streak={streak}
              title={allClear ? 'วันนี้เคลียร์หมดแล้ว' : 'อรุณสวัสดิ์!'}
              subtitle={
                allClear
                  ? 'พักได้เลย เดี๋ยวพรุ่งนี้ค่อยว่ากัน'
                  : `วันนี้มี ${dayGroups.today.length} งาน` +
                    (dayGroups.overdue.length > 0 ? ` ค้างอยู่ ${dayGroups.overdue.length}` : '')
              }
            />
          ) : (
            <Skeleton className="h-52 rounded-3xl md:h-56" />
          )}

          {loaded && dueNow + doneToday > 0 && (
            <DayProgress
              done={doneToday}
              total={dueNow + doneToday}
              hint={nextBadge ? `เหรียญถัดไป: ${nextBadge.label}` : 'ได้ครบทุกเหรียญแล้ว'}
            />
          )}

          {focus && <FocusCard task={focus} today={today} onOpen={() => setOpenId(focus.id)} />}

          <QuickAdd key={filter} today={today} defaultCategoryId={filter} />

          {categories.length > 0 && <CategoryFilter categories={categories} value={filter} onChange={setFilter} />}

          {tasks.isError && <p className="text-destructive">โหลดงานไม่สำเร็จ</p>}
          {!loaded && !tasks.isError && (
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-14" />
              ))}
            </div>
          )}
          {loaded && visible.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
              <Mascot kind="fox" className="size-24" decorative />
              ไม่มีงานค้างเลย
            </div>
          )}
          {GROUPS.filter((g) => groups[g].length > 0).map((g) => (
            <section key={g} className="flex flex-col">
              <h2
                className={cn(
                  'flex justify-between text-xs font-semibold tracking-wide text-muted-foreground',
                  g === 'overdue' && 'text-clay',
                )}
              >
                {GROUP_LABEL[g]}
                <span className="tabular-nums">{groups[g].length}</span>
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
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-8">
          {dayGroups.overdue[0] && <Reminder task={dayGroups.overdue[0]} extra={dayGroups.overdue.length - 1} />}
          {doneTasks.data && <BadgeShelf badges={badges} />}
        </aside>
      </main>

      <TaskSheet task={openTask} today={today} onClose={() => setOpenId(null)} onComplete={completeWithUndo} />
    </div>
  );
}

function CategoryFilter({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {[{ id: null, name: 'ทั้งหมด' }, ...categories].map((c) => (
        <Button
          key={c.id ?? 'all'}
          size="sm"
          variant="secondary"
          aria-pressed={value === c.id}
          className={cn(
            'rounded-full px-4',
            value === c.id && 'bg-primary text-primary-foreground hover:bg-primary/90',
          )}
          onClick={() => onChange(c.id)}
        >
          {c.name}
        </Button>
      ))}
    </div>
  );
}
