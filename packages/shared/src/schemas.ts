import { z } from 'zod';
import { DateString } from './dates.js';
import { Recurrence } from './recurrence.js';

const Title = z.string().trim().min(1).max(200);
const Note = z.string().max(5000);
const CategoryId = z.string().regex(/^[a-f0-9]{24}$/, 'invalid category id');
const StepText = z.string().trim().min(1).max(200);
const MAX_STEPS = 50;

export const Category = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
});
export type Category = z.infer<typeof Category>;

export const CategoryInput = z.object({ name: z.string().trim().min(1).max(50) });
export type CategoryInput = z.infer<typeof CategoryInput>;

export const ChecklistItem = z.object({
  id: z.string().min(1).max(64),
  text: StepText,
  done: z.boolean(),
});
export type ChecklistItem = z.infer<typeof ChecklistItem>;
const Checklist = z.array(ChecklistItem).max(MAX_STEPS);

export const Task = z.object({
  id: z.string(),
  title: z.string(),
  note: z.string(),
  categoryId: z.string().nullable(),
  dueDate: DateString.nullable(),
  checklist: z.array(ChecklistItem),
  recurrence: Recurrence.nullable(),
  completedAt: z.string().nullable(),
  createdAt: z.string(),
});
export type Task = z.infer<typeof Task>;

export const RECURRENCE_NEEDS_DUE_DATE = 'งานซ้ำต้องมีวันกำหนดส่ง';

export const CreateTaskInput = z
  .object({
    title: Title,
    note: Note.default(''),
    categoryId: CategoryId.nullable().default(null),
    dueDate: DateString.nullable().default(null),
    checklist: Checklist.default([]),
    recurrence: Recurrence.nullable().default(null),
  })
  .refine((t) => !t.recurrence || t.dueDate, {
    message: RECURRENCE_NEEDS_DUE_DATE,
    path: ['dueDate'],
  });
export type CreateTaskInput = z.input<typeof CreateTaskInput>;

export const UpdateTaskInput = z
  .object({
    title: Title,
    note: Note,
    categoryId: CategoryId.nullable(),
    dueDate: DateString.nullable(),
    checklist: Checklist,
    recurrence: Recurrence.nullable(),
  })
  .partial();
export type UpdateTaskInput = z.input<typeof UpdateTaskInput>;

export const Template = z.object({
  id: z.string(),
  title: z.string(),
  categoryId: z.string().nullable(),
  steps: z.array(z.string()),
  createdAt: z.string(),
});
export type Template = z.infer<typeof Template>;

export const TemplateInput = z.object({
  title: Title,
  categoryId: CategoryId.nullable().default(null),
  steps: z.array(StepText).max(MAX_STEPS).default([]),
});
export type TemplateInput = z.input<typeof TemplateInput>;

export const USERNAME_RULE = 'ชื่อผู้ใช้ใช้ได้ a-z 0-9 _ . ยาว 3–32 ตัว';
export const PASSWORD_RULE = 'รหัสผ่านอย่างน้อย 8 ตัว';
const Username = z.string().trim().toLowerCase().regex(/^[a-z0-9_.]{3,32}$/, USERNAME_RULE);

export const LoginInput = z.object({ username: Username, password: z.string().min(1).max(200) });
export type LoginInput = z.infer<typeof LoginInput>;

export const RegisterInput = z.object({ username: Username, password: z.string().min(8, PASSWORD_RULE).max(200) });
export type RegisterInput = z.infer<typeof RegisterInput>;
