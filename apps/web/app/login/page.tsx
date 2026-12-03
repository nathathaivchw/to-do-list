'use client';

import { EyeIcon, EyeOffIcon, ListChecksIcon, Loader2Icon } from 'lucide-react';
import { PASSWORD_RULE, USERNAME_RULE } from '@todo/shared';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Mascot } from '@/components/mascot';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { useDelayedFlag } from '@/lib/use-delayed-flag';
import { cn } from '@/lib/utils';

type Mode = 'login' | 'register';

const ERRORS: Record<Mode, Record<number, string>> = {
  login: {
    400: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
    401: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
    429: 'ลองผิดหลายครั้งเกินไป รอ 15 นาทีแล้วลองใหม่',
  },
  register: {
    400: `${USERNAME_RULE} และ${PASSWORD_RULE}`,
    409: 'ชื่อผู้ใช้นี้มีคนใช้แล้ว',
  },
};
const COPY: Record<Mode, { submit: string; pending: string; switchText: string; switchAction: string }> = {
  login: { submit: 'เข้าสู่ระบบ', pending: 'กำลังเข้าสู่ระบบ…', switchText: 'ยังไม่มีบัญชี?', switchAction: 'สมัครสมาชิก' },
  register: { submit: 'สมัครสมาชิก', pending: 'กำลังสมัคร…', switchText: 'มีบัญชีแล้ว?', switchAction: 'เข้าสู่ระบบ' },
};
const WAKING_AFTER_MS = 3000;
const FIELD =
  'h-12 w-full rounded-xl border border-transparent bg-muted px-4 text-base outline-none transition placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20';

export default function LoginPage() {
  const router = useRouter();
  const passwordInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(
      (res) => res.ok && router.replace('/'),
      () => {},
    );
  }, [router]);

  const slow = useDelayedFlag(pending, WAKING_AFTER_MS);
  const copy = COPY[mode];

  function switchMode() {
    setMode((m) => (m === 'login' ? 'register' : 'login'));
    setError(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api(`/auth/${mode}`, { method: 'POST', body: { username, password } });
      router.replace('/');
    } catch (err) {
      setError((err instanceof ApiError && ERRORS[mode][err.status]) || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง');
      setPending(false);
      setPassword('');
      passwordInput.current?.focus();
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
            <label htmlFor="username" className="sr-only">
              ชื่อผู้ใช้
            </label>
            <input
              id="username"
              autoFocus
              required
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="username"
              placeholder="ชื่อผู้ใช้"
              value={username}
              aria-invalid={error !== null}
              aria-describedby={error ? 'login-error' : mode === 'register' ? 'register-rules' : undefined}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(null);
              }}
              className={FIELD}
            />
            <label htmlFor="password" className="sr-only">
              รหัสผ่าน
            </label>
            <div className="relative">
              <input
                ref={passwordInput}
                id="password"
                type={visible ? 'text' : 'password'}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="รหัสผ่าน"
                value={password}
                aria-invalid={error !== null}
                aria-describedby={error ? 'login-error' : mode === 'register' ? 'register-rules' : undefined}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className={cn(FIELD, 'pr-12')}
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
            {mode === 'register' && !error && (
              <p id="register-rules" className="px-1 text-xs text-muted-foreground">
                {USERNAME_RULE} · {PASSWORD_RULE}
              </p>
            )}
            {error && (
              <p id="login-error" role="alert" className="px-1 text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={pending} className="h-12 rounded-xl text-base">
              {pending && <Loader2Icon className="animate-spin" />}
              {pending ? copy.pending : copy.submit}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {copy.switchText}{' '}
              <button
                type="button"
                onClick={switchMode}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {copy.switchAction}
              </button>
            </p>
            <p className="text-center text-xs text-muted-foreground">
              {slow ? 'กำลังปลุกเซิร์ฟเวอร์ ครั้งแรกอาจใช้เวลาสักครู่' : 'เข้าระบบค้างไว้ 30 วัน'}
            </p>
          </form>
        </section>

        <NotesPanel />
      </main>
    </div>
  );
}

function NotesPanel() {
  return (
    <aside
      aria-hidden
      className="relative hidden aspect-[4/5] w-full max-w-lg justify-self-center overflow-hidden rounded-3xl bg-sky-soft lg:block"
    >
      <svg viewBox="0 0 400 500" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <ellipse cx="270" cy="90" rx="50" ry="13" fill="#f5efe3" opacity=".75" />
        <ellipse cx="300" cy="80" rx="28" ry="11" fill="#f5efe3" opacity=".75" />
        <ellipse cx="90" cy="60" rx="34" ry="9" fill="#f5efe3" opacity=".6" />
        <path d="M0 300c70-50 150-56 220-30s120 24 180-10v240H0z" fill="#8fae6b" />
        <path d="M0 380c90-36 170-30 250-4s110 10 150-4v128H0z" fill="#5b7f4f" />
        <g fill="#466a3d">
          <path d="M330 290l16-50 16 50z" />
          <path d="M356 298l11-36 11 36z" />
          <path d="M30 330l14-42 14 42z" />
        </g>
      </svg>
      <Mascot kind="squirrel" decorative className="absolute top-[47%] left-[6%] size-32" />
      <Mascot kind="fox" decorative className="absolute top-[40%] right-[6%] size-36" />
      <Mascot
        kind="hedgehog"
        decorative
        className="absolute bottom-[4%] left-1/2 size-44 -translate-x-1/2 motion-safe:animate-bob"
      />
    </aside>
  );
}
