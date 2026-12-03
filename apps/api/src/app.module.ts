import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController, AuthGuard } from './auth.js';
import { CategoriesController } from './categories.controller.js';
import { env } from './env.js';
import { HealthController } from './health.controller.js';
import { CATEGORY, CategorySchema, TASK, TaskSchema, TEMPLATE, TemplateSchema, USER, UserSchema } from './models.js';
import { RemindersController } from './reminders.controller.js';
import { TemplatesController } from './templates.controller.js';
import { TasksController } from './tasks.controller.js';

@Module({
  imports: [
    MongooseModule.forRoot(env.MONGODB_URI),
    MongooseModule.forFeature([
      { name: TASK, schema: TaskSchema },
      { name: CATEGORY, schema: CategorySchema },
      { name: TEMPLATE, schema: TemplateSchema },
      { name: USER, schema: UserSchema },
    ]),
    JwtModule.register({ secret: env.JWT_SECRET, signOptions: { expiresIn: '30d' } }),
  ],
  controllers: [
    HealthController,
    AuthController,
    TasksController,
    CategoriesController,
    TemplatesController,
    RemindersController,
  ],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
