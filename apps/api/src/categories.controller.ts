import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CategoryInput } from '@todo/shared';
import type { Model } from 'mongoose';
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
  async list() {
    const docs = await this.categories.find().sort({ name: 1 }).lean<CategoryDoc[]>();
    return docs.map(toCategory);
  }

  @Post()
  async create(@Body(new ZodPipe(CategoryInput)) input: CategoryInput) {
    return toCategory((await this.categories.create(input)).toObject());
  }

  @Patch(':id')
  async rename(
    @Param('id', ObjectIdPipe) id: string,
    @Body(new ZodPipe(CategoryInput)) input: CategoryInput,
  ) {
    const doc = await this.categories.findByIdAndUpdate(id, input, { returnDocument: 'after' }).lean<CategoryDoc>();
    if (!doc) throw new NotFoundException();
    return toCategory(doc);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ObjectIdPipe) id: string) {
    await this.tasks.updateMany({ categoryId: id }, { categoryId: null });
    await this.templates.updateMany({ categoryId: id }, { categoryId: null });
    await this.categories.deleteOne({ _id: id });
  }
}
