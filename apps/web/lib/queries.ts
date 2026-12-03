'use client';

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { Category, CreateTaskInput, Task, Template, TemplateInput, UpdateTaskInput } from '@todo/shared';
import { api } from './api';

export const keys = {
  open: ['tasks', 'open'] as const,
  done: ['tasks', 'done'] as const,
  categories: ['categories'] as const,
  templates: ['templates'] as const,
};

export const useOpenTasks = () =>
  useQuery({ queryKey: keys.open, queryFn: () => api<Task[]>('/tasks?status=open') });

export const useDoneTasks = () =>
  useQuery({ queryKey: keys.done, queryFn: () => api<Task[]>('/tasks?status=done') });

export const useCategories = () =>
  useQuery({ queryKey: keys.categories, queryFn: () => api<Category[]>('/categories') });

async function patchList(
  qc: QueryClient,
  key: readonly unknown[],
  update: (tasks: Task[]) => Task[],
) {
  await qc.cancelQueries({ queryKey: key });
  const previous = qc.getQueryData<Task[]>(key);
  if (previous) qc.setQueryData(key, update(previous));
  return () => qc.setQueryData(key, previous);
}

function useTaskMutation<V>(
  mutationFn: (v: V) => Promise<unknown>,
  optimistic: (qc: QueryClient, v: V) => Promise<() => void>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: (v: V) => optimistic(qc, v),
    onError: (_e, _v, rollback) => rollback?.(),
    onSettled: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export const useCreateTask = () =>
  useTaskMutation(
    (input: CreateTaskInput) => api<Task>('/tasks', { method: 'POST', body: input }),
    (qc, input) =>
      patchList(qc, keys.open, (tasks) => [
        ...tasks,
        {
          id: `tmp-${crypto.randomUUID()}`,
          title: input.title.trim(),
          note: input.note ?? '',
          categoryId: input.categoryId ?? null,
          dueDate: (input.dueDate ?? null) as Task['dueDate'],
          checklist: input.checklist ?? [],
          recurrence: input.recurrence ?? null,
          completedAt: null,
          createdAt: new Date().toISOString(),
        },
      ]),
  );

export const useUpdateTask = () =>
  useTaskMutation(
    ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      api<Task>(`/tasks/${id}`, { method: 'PATCH', body: input }),
    (qc, { id, input }) =>
      patchList(qc, keys.open, (tasks) =>
        tasks.map((t) => (t.id === id ? ({ ...t, ...input } as Task) : t)),
      ),
  );

export const useCompleteTask = () =>
  useTaskMutation(
    (id: string) => api<Task>(`/tasks/${id}/complete`, { method: 'POST' }),
    (qc, id) => patchList(qc, keys.open, (tasks) => tasks.filter((t) => t.id !== id)),
  );

export const useReopenTask = () =>
  useTaskMutation(
    (id: string) => api<Task>(`/tasks/${id}/reopen`, { method: 'POST' }),
    (qc, id) => patchList(qc, keys.done, (tasks) => tasks.filter((t) => t.id !== id)),
  );

export const useDeleteTask = () =>
  useTaskMutation(
    (id: string) => api(`/tasks/${id}`, { method: 'DELETE' }),
    (qc, id) => patchList(qc, keys.open, (tasks) => tasks.filter((t) => t.id !== id)),
  );

function useInvalidatingMutation<V>(mutationFn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => qc.invalidateQueries(),
  });
}

export const useCreateCategory = () =>
  useInvalidatingMutation((name: string) =>
    api<Category>('/categories', { method: 'POST', body: { name } }),
  );

export const useRenameCategory = () =>
  useInvalidatingMutation(({ id, name }: { id: string; name: string }) =>
    api<Category>(`/categories/${id}`, { method: 'PATCH', body: { name } }),
  );

export const useDeleteCategory = () =>
  useInvalidatingMutation((id: string) => api(`/categories/${id}`, { method: 'DELETE' }));

export const useTemplates = () =>
  useQuery({ queryKey: keys.templates, queryFn: () => api<Template[]>('/templates') });

export const useCreateTemplate = () =>
  useInvalidatingMutation((input: TemplateInput) => api<Template>('/templates', { method: 'POST', body: input }));

export const useUpdateTemplate = () =>
  useInvalidatingMutation(({ id, input }: { id: string; input: TemplateInput }) =>
    api<Template>(`/templates/${id}`, { method: 'PATCH', body: input }),
  );

export const useDeleteTemplate = () =>
  useInvalidatingMutation((id: string) => api(`/templates/${id}`, { method: 'DELETE' }));
