import { Schema, Types } from 'mongoose';
import type { Category, ChecklistItem, Recurrence, Task, Template } from '@todo/shared';

export const TASK = 'Task';
export const CATEGORY = 'Category';
export const TEMPLATE = 'Template';
export const USER = 'User';

export interface UserDoc {
  _id: Types.ObjectId;
  username: string;
  passwordHash: string;
  createdAt: Date;
}

export const UserSchema = new Schema<UserDoc>(
  {
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const owner = { type: Schema.Types.ObjectId, default: null, index: true };

export interface TaskDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId | null;
  title: string;
  note: string;
  categoryId: Types.ObjectId | null;
  dueDate: string | null;
  checklist: ChecklistItem[];
  recurrence: Recurrence | null;
  completedAt: Date | null;
  spawnedTaskId: Types.ObjectId | null;
  createdAt: Date;
}

const ChecklistItemSchema = new Schema<ChecklistItem>({ id: String, text: String, done: Boolean }, { _id: false });

export const TaskSchema = new Schema<TaskDoc>(
  {
    userId: owner,
    title: { type: String, required: true },
    note: { type: String, default: '' },
    categoryId: { type: Schema.Types.ObjectId, default: null },
    dueDate: { type: String, default: null },
    checklist: { type: [ChecklistItemSchema], default: [] },
    recurrence: { type: Schema.Types.Mixed, default: null },
    completedAt: { type: Date, default: null },
    spawnedTaskId: { type: Schema.Types.ObjectId, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
TaskSchema.index({ userId: 1, completedAt: 1, dueDate: 1 });

export interface CategoryDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId | null;
  name: string;
  createdAt: Date;
}

export const CategorySchema = new Schema<CategoryDoc>(
  { userId: owner, name: { type: String, required: true } },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export interface TemplateDoc {
  _id: Types.ObjectId;
  userId: Types.ObjectId | null;
  title: string;
  categoryId: Types.ObjectId | null;
  steps: string[];
  createdAt: Date;
}

export const TemplateSchema = new Schema<TemplateDoc>(
  {
    userId: owner,
    title: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, default: null },
    steps: { type: [String], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const toTask = (d: TaskDoc): Task =>
  ({
    id: d._id.toString(),
    title: d.title,
    note: d.note,
    categoryId: d.categoryId?.toString() ?? null,
    dueDate: d.dueDate,
    checklist: (d.checklist ?? []).map(({ id, text, done }) => ({ id, text, done })),
    recurrence: d.recurrence ?? null,
    completedAt: d.completedAt?.toISOString() ?? null,
    createdAt: d.createdAt.toISOString(),
  }) as Task;

export const toCategory = (d: CategoryDoc): Category => ({
  id: d._id.toString(),
  name: d.name,
  createdAt: d.createdAt.toISOString(),
});

export const toTemplate = (d: TemplateDoc): Template => ({
  id: d._id.toString(),
  title: d.title,
  categoryId: d.categoryId?.toString() ?? null,
  steps: d.steps,
  createdAt: d.createdAt.toISOString(),
});
