'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ListChecksIcon, LogOutIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/', label: 'งาน' },
  { href: '/done', label: 'เสร็จแล้ว' },
  { href: '/templates', label: 'Template' },
  { href: '/categories', label: 'หมวดหมู่' },
] as const;

export function Nav() {
  const pathname = usePathname();

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    window.location.assign('/login');
  }

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link href="/" className="flex items-center gap-2 text-xl font-semibold">
        <ListChecksIcon className="size-6 text-orange-600" />
        To-do
      </Link>
      <nav className="order-last -mx-1 flex w-full gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:order-none sm:ml-auto sm:w-auto">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground',
              pathname === href && 'bg-muted font-semibold text-foreground',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Button
        variant="ghost"
        size="icon"
        className="ml-auto rounded-full sm:ml-0"
        onClick={logout}
        aria-label="ออกจากระบบ"
      >
        <LogOutIcon />
      </Button>
    </header>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 p-5 pb-40 md:p-8 md:pb-8">{children}</main>;
}
