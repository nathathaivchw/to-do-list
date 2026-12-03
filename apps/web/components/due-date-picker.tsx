'use client';

import { addDays, fromLocalDate, toLocalDate, type DateString } from '@todo/shared';
import { CalendarIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { dueLabel } from '@/lib/format';

type Props = {
  value: DateString | null;
  onChange: (value: DateString | null) => void;
  today: DateString;
};

export function DueDatePicker({ value, onChange, today }: Props) {
  const [open, setOpen] = useState(false);
  const tomorrow = addDays(today, 1);
  const custom = value !== null && value !== today && value !== tomorrow;

  const toggle = (date: DateString) => onChange(value === date ? null : date);

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Button type="button" size="sm" variant={value === today ? 'default' : 'outline'} onClick={() => toggle(today)}>
        วันนี้
      </Button>
      <Button type="button" size="sm" variant={value === tomorrow ? 'default' : 'outline'} onClick={() => toggle(tomorrow)}>
        พรุ่งนี้
      </Button>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" size="sm" variant={custom ? 'default' : 'outline'}>
            <CalendarIcon />
            {custom ? dueLabel(value, today) : 'เลือกวัน'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value ? toLocalDate(value) : undefined}
            onSelect={(d) => {
              onChange(d ? fromLocalDate(d) : null);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {value && (
        <Button type="button" size="icon-sm" variant="ghost" onClick={() => onChange(null)} aria-label="ล้างวันที่">
          <XIcon />
        </Button>
      )}
    </div>
  );
}
