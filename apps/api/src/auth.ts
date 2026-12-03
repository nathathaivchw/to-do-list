import {
  Body,
  CanActivate,
  Controller,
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
import { LoginInput } from '@todo/shared';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { env } from './env.js';
import { ZodPipe } from './zod.pipe.js';

export const COOKIE = 'token';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    const token: unknown = context.switchToHttp().getRequest<Request>().cookies?.[COOKIE];
    if (typeof token !== 'string') throw new UnauthorizedException();
    try {
      await this.jwt.verifyAsync(token);
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}

const sha256 = (s: string) => createHash('sha256').update(s).digest();

const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

@Controller('auth')
export class AuthController {
  private failures: number[] = [];

  constructor(private readonly jwt: JwtService) {}

  @Public()
  @Post('login')
  @HttpCode(204)
  async login(
    @Body(new ZodPipe(LoginInput)) { password }: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const now = Date.now();
    this.failures = this.failures.filter((t) => now - t < LOCKOUT_MS);
    if (this.failures.length >= MAX_FAILURES) {
      throw new HttpException('Too many attempts', HttpStatus.TOO_MANY_REQUESTS);
    }
    if (!timingSafeEqual(sha256(password), sha256(env.APP_PASSWORD))) {
      this.failures.push(now);
      throw new UnauthorizedException();
    }
    this.failures = [];
    const token = await this.jwt.signAsync({ sub: 'owner' });
    res.cookie(COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      maxAge: MAX_AGE_MS,
      path: '/',
    });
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
}
