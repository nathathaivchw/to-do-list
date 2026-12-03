import {
  Controller,
  ForbiddenException,
  Headers,
  Logger,
  Post,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { buildDigest, todayInBangkok } from '@todo/shared';
import type { Model } from 'mongoose';
import { createHash, timingSafeEqual } from 'node:crypto';
import { Public } from './auth.js';
import { env } from './env.js';
import { TASK, type TaskDoc, toTask, USER, type UserDoc } from './models.js';

const LINE_PUSH_URL = 'https://api.line.me/v2/bot/message/push';
const sha256 = (s: string) => createHash('sha256').update(s).digest();

@Controller('reminders')
export class RemindersController {
  private readonly logger = new Logger(RemindersController.name);

  constructor(
    @InjectModel(TASK) private readonly tasks: Model<TaskDoc>,
    @InjectModel(USER) private readonly users: Model<UserDoc>,
  ) {}

  @Public()
  @Post('run')
  async run(@Headers('x-cron-secret') secret: string | undefined, @Query('dryRun') dryRun?: string) {
    if (!env.CRON_SECRET) throw new ServiceUnavailableException('CRON_SECRET is not set');
    if (!secret || !timingSafeEqual(sha256(secret), sha256(env.CRON_SECRET))) {
      throw new ForbiddenException();
    }

    // The LINE digest belongs to the first account, the owner who set up LINE_USER_ID.
    const owner = await this.users.findOne().sort({ createdAt: 1 }).lean<UserDoc>();
    const open = owner
      ? (await this.tasks.find({ userId: owner._id, completedAt: null }).lean<TaskDoc[]>()).map(toTask)
      : [];
    const text = buildDigest(open, todayInBangkok(new Date()), env.APP_URL);
    if (dryRun === 'true') return { sent: false, text };

    if (!env.LINE_CHANNEL_ACCESS_TOKEN || !env.LINE_USER_ID) {
      throw new ServiceUnavailableException('LINE_CHANNEL_ACCESS_TOKEN and LINE_USER_ID must be set');
    }
    const res = await fetch(LINE_PUSH_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({ to: env.LINE_USER_ID, messages: [{ type: 'text', text }] }),
    });
    if (!res.ok) {
      const detail = await res.text();
      this.logger.error(`LINE push failed: ${res.status} ${detail}`);
      throw new ServiceUnavailableException(`LINE push failed with ${res.status}`);
    }
    return { sent: true, text };
  }
}
