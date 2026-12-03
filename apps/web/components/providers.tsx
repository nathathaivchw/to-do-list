'use client';

import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
  useIsFetching,
  useIsMutating,
} from '@tanstack/react-query';
import { Loader2Icon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { ApiError } from '@/lib/api';
import { useDelayedFlag } from '@/lib/use-delayed-flag';

const WAKING_AFTER_MS = 3000;

function ServerWaking() {
  const slow = useDelayedFlag(useIsFetching() + useIsMutating() > 0, WAKING_AFTER_MS);

  if (!slow) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-amber-100 py-2 text-sm text-amber-900">
      <Loader2Icon className="size-4 animate-spin" />
      กำลังปลุกเซิร์ฟเวอร์… อาจใช้เวลาสักครู่
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    fetch('/api/health').catch(() => {});
  }, []);

  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failures, error) =>
              failures < 3 && !(error instanceof ApiError && error.status < 500),
            retryDelay: (attempt) => Math.min(2000 * 2 ** attempt, 15_000),
          },
        },
        mutationCache: new MutationCache({
          onError: (error) => {
            if (error instanceof ApiError && error.status === 401) return;
            toast.error('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
          },
        }),
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <ServerWaking />
      {children}
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
