import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CategoryInput } from '@todo/shared';
import type { Model } from 'mongoose';
import { UserId } from './auth.js';
import { CATEGORY, type CategoryDoc, TASK, type TaskDoc, TEMPLATE, type TemplateDoc, toCategory } from './models.js';
import { ObjectIdPipe, ZodPipe } from './zod.pipe.js';

@Controller('categories')
export class CategoriesController {
  constructor(
    @InjectModel(CATEGORY) private readonly categories: Model<CategoryDoc>,
    @InjectModel(TASK) private readonly tasks: Model<TaskDoc>,
    @InjectModel(TEMPLATE) private readonly templates: Model<TemplateDoc>,
  ) {}

  @Get()
  async list(@UserId() userId: string) {
    const docs = await this.categories.find({ userId }).sort({ name: 1 }).lean<CategoryDoc[]>();
    return docs.map(toCategory);
  }

  @Post()
  async create(@UserId() userId: string, @Body(new ZodPipe(CategoryInput)) input: CategoryInput) {
    return toCategory((await this.categories.create({ ...input, userId })).toObject());
  }

  @Patch(':id')
  async rename(
    @UserId() userId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body(new ZodPipe(CategoryInput)) input: CategoryInput,
  ) {
    const doc = await this.categories
      .findOneAndUpdate({ _id: id, userId }, input, { returnDocument: 'after' })
      .lean<CategoryDoc>();
    if (!doc) throw new NotFoundException();
    return toCategory(doc);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@UserId() userId: string, @Param('id', ObjectIdPipe) id: string) {
    const { deletedCount } = await this.categories.deleteOne({ _id: id, userId });
    if (deletedCount === 0) return;
    await this.tasks.updateMany({ userId, categoryId: id }, { categoryId: null });
    await this.templates.updateMany({ userId, categoryId: id }, { categoryId: null });
  }
}
