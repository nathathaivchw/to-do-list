import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  CreateTaskInput,
  nextDueDate,
  RECURRENCE_NEEDS_DUE_DATE,
  todayInBangkok,
  UpdateTaskInput,
  type Task,
} from '@todo/shared';
import type { Model } from 'mongoose';
import { z } from 'zod';
import { CATEGORY, type CategoryDoc, TASK, type TaskDoc, toTask } from './models.js';
import { ObjectIdPipe, ZodPipe } from './zod.pipe.js';

const Status = z.enum(['open', 'done']).default('open');
const DONE_LIMIT = 200;
const AFTER = { returnDocument: 'after' } as const;

@Controller('tasks')
export class TasksController {
  constructor(
    @InjectModel(TASK) private readonly tasks: Model<TaskDoc>,
    @InjectModel(CATEGORY) private readonly categories: Model<CategoryDoc>,
  ) {}

  @Get()
  async list(@Query('status', new ZodPipe(Status)) status: 'open' | 'done'): Promise<Task[]> {
    const docs =
      status === 'open'
        ? await this.tasks.find({ completedAt: null }).lean<TaskDoc[]>()
        : await this.tasks
            .find({ completedAt: { $ne: null } })
            .sort({ completedAt: -1 })
            .limit(DONE_LIMIT)
            .lean<TaskDoc[]>();
    return docs.map(toTask);
  }

  @Post()
  async create(@Body(new ZodPipe(CreateTaskInput)) input: z.output<typeof CreateTaskInput>) {
    await this.assertCategory(input.categoryId);
    const doc = await this.tasks.create(input);
    return toTask(doc.toObject());
  }

  @Patch(':id')
  async update(
    @Param('id', ObjectIdPipe) id: string,
    @Body(new ZodPipe(UpdateTaskInput)) input: z.output<typeof UpdateTaskInput>,
  ) {
    await this.assertCategory(input.categoryId);
    const current = this.found(await this.tasks.findById(id).lean<TaskDoc>());
    const recurrence = input.recurrence !== undefined ? input.recurrence : current.recurrence;
    const dueDate = input.dueDate !== undefined ? input.dueDate : current.dueDate;
    if (recurrence && !dueDate) throw new BadRequestException(RECURRENCE_NEEDS_DUE_DATE);
    return this.found(await this.tasks.findByIdAndUpdate(id, input, AFTER).lean<TaskDoc>());
  }

  @Post(':id/complete')
  async complete(@Param('id', ObjectIdPipe) id: string) {
    const now = new Date();
    const task = await this.tasks
      .findOneAndUpdate({ _id: id, completedAt: null }, { completedAt: now }, AFTER)
      .lean<TaskDoc>();
    if (task?.recurrence && task.dueDate) {
      const next = await this.tasks.create({
        title: task.title,
        note: task.note,
        categoryId: task.categoryId,
        checklist: task.checklist.map((item) => ({ ...item, done: false })),
        recurrence: task.recurrence,
        dueDate: nextDueDate(task.recurrence, task.dueDate, todayInBangkok(now)),
      });
      await this.tasks.updateOne({ _id: id }, { spawnedTaskId: next._id });
    }
    return this.found(await this.tasks.findById(id).lean<TaskDoc>());
  }

  @Post(':id/reopen')
  async reopen(@Param('id', ObjectIdPipe) id: string) {
    const before = await this.tasks
      .findOneAndUpdate({ _id: id, completedAt: { $ne: null } }, { completedAt: null, spawnedTaskId: null })
      .lean<TaskDoc>();
    if (before?.spawnedTaskId) {
      await this.tasks.deleteOne({ _id: before.spawnedTaskId, completedAt: null });
    }
    return this.found(await this.tasks.findById(id).lean<TaskDoc>());
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ObjectIdPipe) id: string) {
    const { deletedCount } = await this.tasks.deleteOne({ _id: id });
    if (deletedCount === 0) throw new NotFoundException();
  }

  private found(doc: TaskDoc | null) {
    if (!doc) throw new NotFoundException();
    return toTask(doc);
  }

  private async assertCategory(categoryId: string | null | undefined) {
    if (categoryId && !(await this.categories.exists({ _id: categoryId }))) {
      throw new BadRequestException('category not found');
    }
  }
}
