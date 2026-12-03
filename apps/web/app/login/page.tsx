'use client';

import { EyeIcon, EyeOffIcon, ListChecksIcon, Loader2Icon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { useDelayedFlag } from '@/lib/use-delayed-flag';
import { cn } from '@/lib/utils';

const ERRORS: Record<number, string> = {
  401: 'รหัสผ่านไม่ถูกต้อง',
  429: 'ลองผิดหลายครั้งเกินไป รอ 15 นาทีแล้วลองใหม่',
};
const WAKING_AFTER_MS = 3000;

export default function LoginPage() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then((res) => res.ok && router.replace('/'), () => {});
  }, [router]);

  const slow = useDelayedFlag(pending, WAKING_AFTER_MS);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api('/auth/login', { method: 'POST', body: { password } });
      router.replace('/');
    } catch (err) {
      setError((err instanceof ApiError && ERRORS[err.status]) || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง');
      setPending(false);
      setPassword('');
      input.current?.focus();
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="px-6 pt-6 md:px-14 md:pt-8">
        <div className="flex items-center gap-2 text-xl font-semibold">
          <ListChecksIcon className="size-6 text-orange-600" />
          To-do
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-6 py-10 md:px-14 lg:grid-cols-2">
        <section className="flex flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl leading-tight font-light tracking-tight md:text-6xl md:leading-tight">
              งานเยอะแค่ไหน
              <br />
              ก็ไม่หลุดมือ
            </h1>
            <p className="text-muted-foreground md:text-lg">เห็นทุกงานที่ต้องส่ง และเตือนคุณทุกเช้า</p>
          </div>

          <form
            onSubmit={submit}
            className="flex w-full max-w-md flex-col gap-3 rounded-3xl border bg-background p-6 text-left shadow-[0_4px_24px_-8px_rgb(0_0_0/0.08)] md:p-7"
          >
            <label htmlFor="password" className="sr-only">
              รหัสผ่าน
            </label>
            <div className="relative">
              <input
                ref={input}
                id="password"
                type={visible ? 'text' : 'password'}
                autoFocus
                required
                autoComplete="current-password"
                placeholder="กรอกรหัสผ่านของคุณ"
                value={password}
                aria-invalid={error !== null}
                aria-describedby={error ? 'login-error' : undefined}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className="h-12 w-full rounded-xl border border-transparent bg-muted px-4 pr-12 text-base outline-none transition placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {visible ? <EyeOffIcon /> : <EyeIcon />}
              </Button>
            </div>
            {error && (
              <p id="login-error" role="alert" className="px-1 text-sm text-destructive">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={pending}
              className="h-12 rounded-xl text-base"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              {pending ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {slow ? 'กำลังปลุกเซิร์ฟเวอร์ ครั้งแรกอาจใช้เวลาสักครู่' : 'ใช้งานส่วนตัว · เข้าระบบค้างไว้ 30 วัน'}
            </p>
          </form>
        </section>

        <NotesPanel />
      </main>
    </div>
  );
}

const NOTES = [
  { text: 'ส่งรายงาน Q3', due: 'เลย 2 วัน', className: 'top-[8%] left-[8%] -rotate-6 bg-amber-100' },
  { text: 'จ่ายค่าเน็ต', due: 'วันนี้', className: 'top-[14%] right-[10%] rotate-3 bg-rose-100' },
  { text: 'ประชุมลูกค้า A', due: 'พรุ่งนี้', className: 'top-[38%] left-[18%] rotate-2 bg-sky-100' },
  { text: 'draft บทความ', due: '1/3', className: 'top-[44%] right-[6%] -rotate-3 bg-lime-100' },
  { text: 'ต่อทะเบียนรถ', due: 'ศ. 12 ธ.ค.', className: 'bottom-[22%] left-[6%] rotate-6 bg-violet-100' },
  { text: 'ซื้อของเข้าบ้าน', due: 'ไม่มีกำหนด', className: 'bottom-[10%] right-[16%] -rotate-2 bg-orange-100' },
];

function NotesPanel() {
  return (
    <aside
      aria-hidden
      className="relative hidden aspect-[4/5] w-full max-w-lg justify-self-center overflow-hidden rounded-3xl bg-stone-200 lg:block"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_255_255/0.6),transparent_60%)]" />
      {NOTES.map((note) => (
        <div
          key={note.text}
          className={cn(
            'absolute flex w-44 flex-col gap-3 rounded-sm p-4 shadow-[0_8px_16px_-6px_rgb(0_0_0/0.25)]',
            note.className,
          )}
        >
          <div className="mx-auto -mt-6 h-4 w-14 rounded-sm bg-white/60" />
          <span className="flex items-start gap-2 text-sm font-medium text-stone-800">
            <span className="mt-0.5 size-3.5 shrink-0 rounded-[3px] border-2 border-stone-500" />
            {note.text}
          </span>
          <span className="self-end text-xs text-stone-500">{note.due}</span>
        </div>
      ))}
    </aside>
  );
}
