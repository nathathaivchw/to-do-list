'use client';

import type { DateString, Template } from '@todo/shared';
import { ClipboardListIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useCreateTask, useTemplates } from '@/lib/queries';
import { CategorySelect } from './category-select';
import { DueDatePicker } from './due-date-picker';

type Props = { today: DateString; defaultCategoryId: string | null };

export function QuickAdd({ today, defaultCategoryId }: Props) {
  const create = useCreateTask();
  const input = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<DateString | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(defaultCategoryId);
  const [template, setTemplate] = useState<Template | null>(null);

  function pickTemplate(t: Template | null) {
    if (t && (!title.trim() || title === template?.title)) setTitle(t.title);
    if (t) setCategoryId(t.categoryId);
    setTemplate(t);
    input.current?.focus();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    create.mutate({
      title,
      dueDate,
      categoryId,
      checklist: (template?.steps ?? []).map((text) => ({ id: crypto.randomUUID(), text, done: false })),
    });
    setTitle('');
    setDueDate(null);
    setTemplate(null);
    setCategoryId(defaultCategoryId);
    input.current?.focus();
  }

  return (
    <form
      onSubmit={submit}
      className="fixed inset-x-0 bottom-0 z-40 flex flex-col gap-2 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:z-auto md:border-0 md:p-0"
    >
      <Input
        ref={input}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="เพิ่มงาน… กด Enter"
        enterKeyHint="done"
        maxLength={200}
        className="h-11 text-base"
      />
      <div className="-mx-3 flex items-center gap-1.5 overflow-x-auto px-3 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&>*]:shrink-0">
        <DueDatePicker value={dueDate} onChange={setDueDate} today={today} />
        <CategorySelect value={categoryId} onChange={setCategoryId} />
        <TemplatePicker value={template} onChange={pickTemplate} />
      </div>
    </form>
  );
}

function TemplatePicker({ value, onChange }: { value: Template | null; onChange: (t: Template | null) => void }) {
  const { data: templates = [] } = useTemplates();
  const [open, setOpen] = useState(false);

  if (value) {
    return (
      <span className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-2.5 text-sm text-primary-foreground">
        <ClipboardListIcon className="size-4" />
        {value.title} · {value.steps.length} ขั้นตอน
        <button type="button" onClick={() => onChange(null)} aria-label="ไม่ใช้ template" className="ml-0.5">
          <XIcon className="size-3.5" />
        </button>
      </span>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <ClipboardListIcon /> template
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-1">
        {templates.length === 0 ? (
          <p className="p-3 text-sm text-muted-foreground">
            ยังไม่มี template เปิดงานที่มีขั้นตอนแล้วกด “บันทึกเป็น template”
          </p>
        ) : (
          <ul className="flex flex-col">
            {templates.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left text-sm hover:bg-muted"
                  onClick={() => {
                    onChange(t);
                    setOpen(false);
                  }}
                >
                  <span className="truncate">{t.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{t.steps.length} ขั้นตอน</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Link href="/templates" className="block border-t px-3 py-2 text-xs text-muted-foreground hover:text-foreground">
          จัดการ template →
        </Link>
      </PopoverContent>
    </Popover>
  );
}
