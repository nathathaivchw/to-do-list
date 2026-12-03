'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOutIcon } from 'lucide-react';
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
    <nav className="flex items-center gap-1 border-b pb-3">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted',
            pathname === href && 'bg-muted font-medium text-foreground',
          )}
        >
          {label}
        </Link>
      ))}
      <Button variant="ghost" size="icon" className="ml-auto" onClick={logout} aria-label="ออกจากระบบ">
        <LogOutIcon />
      </Button>
    </nav>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 pb-40 md:pb-8">{children}</main>;
}
