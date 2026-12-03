'use client';

import type { Recurrence } from '@todo/shared';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WEEKDAYS } from '@/lib/format';

type Kind = Recurrence['kind'] | 'none';

type Props = {
  value: Recurrence | null;
  dueDate: string;
  onChange: (value: Recurrence | null) => void;
};

function defaultFor(kind: Kind, dueDate: string): Recurrence | null {
  const [y, m, d] = dueDate.split('-').map(Number);
  switch (kind) {
    case 'none':
      return null;
    case 'daily':
      return { kind: 'daily' };
    case 'weekly':
      return { kind: 'weekly', weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
    case 'monthly':
      return { kind: 'monthly', day: d };
  }
}

export function RecurrencePicker({ value, dueDate, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Select value={value?.kind ?? 'none'} onValueChange={(k) => onChange(defaultFor(k as Kind, dueDate))}>
        <SelectTrigger size="sm" className="min-w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">ไม่ซ้ำ</SelectItem>
          <SelectItem value="daily">ทุกวัน</SelectItem>
          <SelectItem value="weekly">ทุกสัปดาห์</SelectItem>
          <SelectItem value="monthly">ทุกเดือน</SelectItem>
        </SelectContent>
      </Select>
      {value?.kind === 'weekly' && (
        <Select value={String(value.weekday)} onValueChange={(w) => onChange({ kind: 'weekly', weekday: Number(w) })}>
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WEEKDAYS.map((name, i) => (
              <SelectItem key={name} value={String(i)}>
                วัน{name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {value?.kind === 'monthly' && (
        <Select value={String(value.day)} onValueChange={(d) => onChange({ kind: 'monthly', day: Number(d) })}>
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
              <SelectItem key={day} value={String(day)}>
                วันที่ {day}
                {day > 28 && ' (เดือนที่สั้นกว่าใช้วันสุดท้าย)'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
