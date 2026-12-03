import {
  Body,
  CanActivate,
  ConflictException,
  Controller,
  createParamDecorator,
  ExecutionContext,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Injectable,
  Post,
  Res,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { LoginInput, RegisterInput } from '@todo/shared';
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Request, Response } from 'express';
import { isValidObjectId, type Model, type Types } from 'mongoose';
import { env } from './env.js';
import {
  CATEGORY,
  type CategoryDoc,
  TASK,
  type TaskDoc,
  TEMPLATE,
  type TemplateDoc,
  USER,
  type UserDoc,
} from './models.js';
import { ZodPipe } from './zod.pipe.js';

export const COOKIE = 'token';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

type AuthedRequest = Request & { userId?: string };

export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string => ctx.switchToHttp().getRequest<AuthedRequest>().userId!,
);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token: unknown = req.cookies?.[COOKIE];
    if (typeof token !== 'string') throw new UnauthorizedException();
    let sub: unknown;
    try {
      ({ sub } = await this.jwt.verifyAsync<{ sub: unknown }>(token));
    } catch {
      throw new UnauthorizedException();
    }
    if (typeof sub !== 'string' || !isValidObjectId(sub)) throw new UnauthorizedException();
    req.userId = sub;
    return true;
  }
}

const scrypt = promisify(scryptCb) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;
const KEY_LEN = 64;

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, KEY_LEN);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(':');
  const actual = await scrypt(password, Buffer.from(salt, 'hex'), KEY_LEN);
  return timingSafeEqual(actual, Buffer.from(key, 'hex'));
}

const DUMMY_HASH = `${'0'.repeat(32)}:${'0'.repeat(KEY_LEN * 2)}`;
const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

@Controller('auth')
export class AuthController {
  private readonly failures = new Map<string, number[]>();

  constructor(
    private readonly jwt: JwtService,
    @InjectModel(USER) private readonly users: Model<UserDoc>,
    @InjectModel(TASK) private readonly tasks: Model<TaskDoc>,
    @InjectModel(CATEGORY) private readonly categories: Model<CategoryDoc>,
    @InjectModel(TEMPLATE) private readonly templates: Model<TemplateDoc>,
  ) {}

  @Public()
  @Post('register')
  @HttpCode(204)
  async register(
    @Body(new ZodPipe(RegisterInput)) { username, password }: RegisterInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (await this.users.exists({ username })) throw new ConflictException('username taken');
    let user: UserDoc;
    try {
      user = (await this.users.create({ username, passwordHash: await hashPassword(password) })).toObject();
    } catch (err) {
      if ((err as { code?: number }).code === 11000) throw new ConflictException('username taken');
      throw err;
    }
    if ((await this.users.countDocuments()) === 1) await this.claimUnownedData(user._id);
    await this.startSession(user._id, res);
  }

  @Public()
  @Post('login')
  @HttpCode(204)
  async login(
    @Body(new ZodPipe(LoginInput)) { username, password }: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const now = Date.now();
    const recent = (this.failures.get(username) ?? []).filter((t) => now - t < LOCKOUT_MS);
    if (recent.length >= MAX_FAILURES) {
      throw new HttpException('Too many attempts', HttpStatus.TOO_MANY_REQUESTS);
    }
    const user = await this.users.findOne({ username }).lean<UserDoc>();
    const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) {
      this.failures.set(username, [...recent, now]);
      throw new UnauthorizedException();
    }
    this.failures.delete(username);
    await this.startSession(user._id, res);
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(COOKIE, { path: '/' });
  }

  @Get('me')
  @HttpCode(204)
  me() {}

  private async startSession(userId: Types.ObjectId, res: Response) {
    const token = await this.jwt.signAsync({ sub: userId.toString() });
    res.cookie(COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      maxAge: MAX_AGE_MS,
      path: '/',
    });
  }

  private async claimUnownedData(userId: Types.ObjectId) {
    const unowned = { userId: null };
    await Promise.all([
      this.tasks.updateMany(unowned, { userId }),
      this.categories.updateMany(unowned, { userId }),
      this.templates.updateMany(unowned, { userId }),
    ]);
  }
}
