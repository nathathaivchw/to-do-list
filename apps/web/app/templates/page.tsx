'use client';

import type { Template } from '@todo/shared';
import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CategorySelect } from '@/components/category-select';
import { Nav, Page } from '@/components/nav';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useDeleteTemplate, useTemplates, useUpdateTemplate } from '@/lib/queries';

export default function TemplatesPage() {
  const { data } = useTemplates();

  return (
    <Page>
      <Nav />
      {!data && <Skeleton className="h-32" />}
      {data?.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          ยังไม่มี template
          <br />
          เปิดงานที่มีขั้นตอน แล้วกด “บันทึกเป็น template”
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {data?.map((t) => <TemplateCard key={t.id} template={t} />)}
      </ul>
    </Page>
  );
}

function TemplateCard({ template }: { template: Template }) {
  const update = useUpdateTemplate();
  const remove = useDeleteTemplate();
  const [title, setTitle] = useState(template.title);
  const [steps, setSteps] = useState(template.steps.join('\n'));
  const [categoryId, setCategoryId] = useState(template.categoryId);

  const parsedSteps = steps.split('\n').map((s) => s.trim()).filter(Boolean);
  const dirty =
    title !== template.title ||
    categoryId !== template.categoryId ||
    parsedSteps.join('\n') !== template.steps.join('\n');

  function save() {
    update.mutate(
      { id: template.id, input: { title, categoryId, steps: parsedSteps } },
      { onSuccess: () => toast('บันทึก template แล้ว') },
    );
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border p-4">
      <Input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} className="font-medium" />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`steps-${template.id}`}>ขั้นตอน (บรรทัดละ 1 ขั้นตอน)</Label>
        <Textarea
          id={`steps-${template.id}`}
          rows={Math.max(3, parsedSteps.length + 1)}
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CategorySelect value={categoryId} onChange={setCategoryId} />
        <div className="ml-auto flex gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-destructive">
                <Trash2Icon /> ลบ
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>ลบ template “{template.title}”?</AlertDialogTitle>
                <AlertDialogDescription>งานที่เคยสร้างจาก template นี้จะไม่ถูกลบ</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                <AlertDialogAction onClick={() => remove.mutate(template.id)}>ลบ</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" onClick={save} disabled={!dirty || !title.trim() || update.isPending}>
            บันทึก
          </Button>
        </div>
      </div>
    </li>
  );
}
