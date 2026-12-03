'use client';

import type { ChecklistItem, DateString, Recurrence, Task, UpdateTaskInput } from '@todo/shared';
import { BookmarkPlusIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { useCreateTemplate, useDeleteTask, useUpdateTask } from '@/lib/queries';
import { CategorySelect } from './category-select';
import { ChecklistEditor } from './checklist-editor';
import { DueDatePicker } from './due-date-picker';
import { RecurrencePicker } from './recurrence-picker';

type Props = {
  task: Task | null;
  today: DateString;
  onClose: () => void;
  onComplete: (task: Task) => void;
};

export function TaskSheet({ task, today, onClose, onComplete }: Props) {
  return (
    <Sheet open={task !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
        {task && (
          <TaskEditor key={task.id} task={task} today={today} onClose={onClose} onComplete={onComplete} />
        )}
      </SheetContent>
    </Sheet>
  );
}

function TaskEditor({ task, today, onClose, onComplete }: Props & { task: Task }) {
  const update = useUpdateTask();
  const remove = useDeleteTask();
  const createTemplate = useCreateTemplate();
  const [title, setTitle] = useState(task.title);
  const [note, setNote] = useState(task.note);
  const [askComplete, setAskComplete] = useState(false);

  const save = (input: UpdateTaskInput) => update.mutate({ id: task.id, input });

  function saveChecklist(checklist: ChecklistItem[]) {
    save({ checklist });
    const justFinished =
      checklist.length > 0 && checklist.every((i) => i.done) && !task.checklist.every((i) => i.done);
    if (justFinished) setAskComplete(true);
  }

  function saveDueDate(dueDate: DateString | null) {
    if (!dueDate && task.recurrence) {
      save({ dueDate, recurrence: null });
      toast('ยกเลิกงานซ้ำแล้ว เพราะงานซ้ำต้องมีวันกำหนดส่ง');
    } else {
      save({ dueDate });
    }
  }

  function saveRecurrence(recurrence: Recurrence | null) {
    save(recurrence && !task.dueDate ? { recurrence, dueDate: today } : { recurrence });
  }

  function saveAsTemplate() {
    createTemplate.mutate(
      { title: task.title, categoryId: task.categoryId, steps: task.checklist.map((i) => i.text) },
      { onSuccess: () => toast(`บันทึก “${task.title}” เป็น template แล้ว`) },
    );
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>รายละเอียดงาน</SheetTitle>
      </SheetHeader>
      <div className="flex flex-col gap-5 px-4 pb-6">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">ชื่องาน</Label>
          <Input
            id="title"
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => title.trim() && title !== task.title && save({ title })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>ขั้นตอน</Label>
          <ChecklistEditor items={task.checklist} onChange={saveChecklist} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>กำหนดส่ง</Label>
          <DueDatePicker value={task.dueDate} today={today} onChange={saveDueDate} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>ทำซ้ำ</Label>
          <RecurrencePicker value={task.recurrence} dueDate={task.dueDate ?? today} onChange={saveRecurrence} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>หมวด</Label>
          <CategorySelect size="default" value={task.categoryId} onChange={(categoryId) => save({ categoryId })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note">โน้ต</Label>
          <Textarea
            id="note"
            rows={4}
            value={note}
            maxLength={5000}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => note !== task.note && save({ note })}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={saveAsTemplate} disabled={createTemplate.isPending}>
            <BookmarkPlusIcon /> บันทึกเป็น template
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="text-destructive">
                <Trash2Icon /> ลบงาน
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>ลบ “{task.title}” ถาวร?</AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    remove.mutate(task.id);
                    onClose();
                  }}
                >
                  ลบ
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <AlertDialog open={askComplete} onOpenChange={setAskComplete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ทำครบทุกขั้นตอนแล้ว 🎉</AlertDialogTitle>
            <AlertDialogDescription>ปิดงาน “{task.title}” เลยไหม?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยังก่อน</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onClose();
                onComplete(task);
              }}
            >
              ปิดงาน
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
