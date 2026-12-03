import { BadRequestException, NotFoundException, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';
import { z } from 'zod';

export class ZodPipe<S extends z.ZodType> implements PipeTransform<unknown, z.infer<S>> {
  constructor(private readonly schema: S) {}

  transform(value: unknown): z.infer<S> {
    const result = this.schema.safeParse(value);
    if (!result.success) throw new BadRequestException(z.flattenError(result.error));
    return result.data;
  }
}

export class ObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value)) throw new NotFoundException();
    return value;
  }
}
