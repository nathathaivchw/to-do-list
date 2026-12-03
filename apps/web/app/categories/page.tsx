'use client';

import type { Category } from '@todo/shared';
import { Trash2Icon } from 'lucide-react';
import { useState, type FormEvent } from 'react';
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
import { useCategories, useCreateCategory, useDeleteCategory, useRenameCategory } from '@/lib/queries';

export default function CategoriesPage() {
  const { data } = useCategories();
  const create = useCreateCategory();
  const [name, setName] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate(name);
    setName('');
  }

  return (
    <Page>
      <Nav />
      <form onSubmit={submit} className="flex gap-2">
        <Input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="หมวดใหม่ เช่น งาน, ส่วนตัว" />
        <Button type="submit" disabled={!name.trim()}>
          เพิ่ม
        </Button>
      </form>
      <ul className="flex flex-col gap-1">
        {data?.map((c) => <CategoryRow key={c.id} category={c} />)}
      </ul>
    </Page>
  );
}

function CategoryRow({ category }: { category: Category }) {
  const rename = useRenameCategory();
  const remove = useDeleteCategory();
  const [name, setName] = useState(category.name);

  return (
    <li className="flex items-center gap-2">
      <Input
        value={name}
        maxLength={50}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => name.trim() && name !== category.name && rename.mutate({ id: category.id, name })}
      />
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`ลบหมวด ${category.name}`}>
            <Trash2Icon />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ลบหมวด “{category.name}”?</AlertDialogTitle>
            <AlertDialogDescription>งานในหมวดนี้จะไม่ถูกลบ แต่จะกลายเป็นไม่มีหมวด</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction onClick={() => remove.mutate(category.id)}>ลบ</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
