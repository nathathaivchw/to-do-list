'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCategories } from '@/lib/queries';

const NONE = 'none';

type Props = {
  value: string | null;
  onChange: (value: string | null) => void;
  size?: 'sm' | 'default';
};

export function CategorySelect({ value, onChange, size = 'sm' }: Props) {
  const { data: categories = [] } = useCategories();
  return (
    <Select value={value ?? NONE} onValueChange={(v) => onChange(v === NONE ? null : v)}>
      <SelectTrigger size={size} className="min-w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>ไม่มีหมวด</SelectItem>
        {categories.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
