'use client';

import type { ChecklistItem } from '@todo/shared';
import { PlusIcon, XIcon } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Props = {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
};

export function ChecklistEditor({ items, onChange }: Props) {
  const [draft, setDraft] = useState('');
  const done = items.filter((i) => i.done).length;

  const patch = (id: string, change: Partial<ChecklistItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...change } : i)));

  function add(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onChange([...items, { id: crypto.randomUUID(), text, done: false }]);
    setDraft('');
  }

  return (
    <div className="flex flex-col gap-1">
      {items.length > 0 && (
        <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(done / items.length) * 100}%` }}
          />
        </div>
      )}
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item.id} className="group flex items-center gap-2">
            <Checkbox
              checked={item.done}
              onCheckedChange={(checked) => patch(item.id, { done: checked === true })}
              aria-label={item.text}
            />
            <StepText
              text={item.text}
              done={item.done}
              onCommit={(text) => patch(item.id, { text })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground opacity-60 group-hover:opacity-100"
              onClick={() => onChange(items.filter((i) => i.id !== item.id))}
              aria-label={`ลบขั้นตอน ${item.text}`}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex items-center gap-2">
        <PlusIcon className="size-4 text-muted-foreground" />
        <Input
          value={draft}
          maxLength={200}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="เพิ่มขั้นตอน… กด Enter"
          className="h-8 border-0 px-1 shadow-none focus-visible:ring-0"
        />
      </form>
    </div>
  );
}

function StepText({ text, done, onCommit }: { text: string; done: boolean; onCommit: (text: string) => void }) {
  const [value, setValue] = useState(text);
  return (
    <Input
      value={value}
      maxLength={200}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => (value.trim() && value !== text ? onCommit(value.trim()) : setValue(text))}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className={cn('h-8 flex-1 border-0 px-1 shadow-none focus-visible:ring-0', done && 'text-muted-foreground line-through')}
    />
  );
}
