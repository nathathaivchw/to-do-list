import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { TemplateInput } from '@todo/shared';
import type { Model } from 'mongoose';
import type { z } from 'zod';
import { UserId } from './auth.js';
import { TEMPLATE, type TemplateDoc, toTemplate } from './models.js';
import { ObjectIdPipe, ZodPipe } from './zod.pipe.js';

type Input = z.output<typeof TemplateInput>;

@Controller('templates')
export class TemplatesController {
  constructor(@InjectModel(TEMPLATE) private readonly templates: Model<TemplateDoc>) {}

  @Get()
  async list(@UserId() userId: string) {
    const docs = await this.templates.find({ userId }).sort({ title: 1 }).lean<TemplateDoc[]>();
    return docs.map(toTemplate);
  }

  @Post()
  async create(@UserId() userId: string, @Body(new ZodPipe(TemplateInput)) input: Input) {
    return toTemplate((await this.templates.create({ ...input, userId })).toObject());
  }

  @Patch(':id')
  async update(
    @UserId() userId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body(new ZodPipe(TemplateInput)) input: Input,
  ) {
    const doc = await this.templates
      .findOneAndUpdate({ _id: id, userId }, input, { returnDocument: 'after' })
      .lean<TemplateDoc>();
    if (!doc) throw new NotFoundException();
    return toTemplate(doc);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@UserId() userId: string, @Param('id', ObjectIdPipe) id: string) {
    await this.templates.deleteOne({ _id: id, userId });
  }
}
