import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { addDays, todayInBangkok, type Task } from '@todo/shared';
import cookieParser from 'cookie-parser';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const OWNER = { username: 'owner', password: 'test-password' };
const CRON_SECRET = 'test-cron-secret';

let mongo: MongoMemoryServer;
let app: INestApplication;
let cookie: string;
let claimedOnRegister: string[];

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  Object.assign(process.env, {
    JWT_SECRET: 'x'.repeat(32),
    MONGODB_URI: mongo.getUri('todo-test'),
    APP_URL: 'https://todo.test',
    CRON_SECRET,
    LINE_CHANNEL_ACCESS_TOKEN: 'line-token',
    LINE_USER_ID: 'U123',
  });
  const { AppModule } = await import('../src/app.module.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  await app.init();

  const { TASK } = await import('../src/models.js');
  const { getModelToken } = await import('@nestjs/mongoose');
  await app.get(getModelToken(TASK)).create({ title: 'ก่อนมีบัญชี' });
  cookie = await register(OWNER);
  claimedOnRegister = (await http().get('/api/tasks').set('cookie', cookie)).body.map((t: Task) => t.title);
});

afterAll(async () => {
  await app?.close();
  await mongo?.stop();
});

const http = () => request(app.getHttpServer());
const sessionOf = (res: request.Response) => res.headers['set-cookie'][0].split(';')[0];
async function register(user: { username: string; password: string }) {
  const res = await http().post('/api/auth/register').send(user);
  expect(res.status).toBe(204);
  return sessionOf(res);
}
const authed = {
  get: (url: string) => http().get(url).set('cookie', cookie),
  post: (url: string, body?: object) => http().post(url).set('cookie', cookie).send(body),
  patch: (url: string, body: object) => http().patch(url).set('cookie', cookie).send(body),
};
const openTasks = async (): Promise<Task[]> => (await authed.get('/api/tasks?status=open')).body;

beforeEach(async () => {
  for (const t of [...(await openTasks()), ...(await authed.get('/api/tasks?status=done')).body]) {
    await http().delete(`/api/tasks/${t.id}`).set('cookie', cookie);
  }
});

const today = () => todayInBangkok(new Date());

async function createRecurring() {
  const res = await authed.post('/api/tasks', {
    title: 'จ่ายบิล',
    dueDate: today(),
    recurrence: { kind: 'daily' },
    checklist: [
      { id: 'a', text: 'เช็คยอด', done: true },
      { id: 'b', text: 'โอนเงิน', done: false },
    ],
  });
  expect(res.status).toBe(201);
  return res.body as Task;
}

describe('auth', () => {
  it('rejects requests without the session cookie', async () => {
    expect((await http().get('/api/tasks')).status).toBe(401);
  });

  it('gives tasks created before any account to the first account', () => {
    expect(claimedOnRegister).toEqual(['ก่อนมีบัญชี']);
  });

  it('logs in with username and password, case-insensitive username', async () => {
    const res = await http().post('/api/auth/login').send({ username: 'OWNER', password: OWNER.password });
    expect(res.status).toBe(204);
    expect((await http().get('/api/auth/me').set('cookie', sessionOf(res))).status).toBe(204);
  });

  it('rejects a wrong password and an unknown user the same way', async () => {
    const wrong = await http().post('/api/auth/login').send({ username: 'owner', password: 'nope-nope' });
    const unknown = await http().post('/api/auth/login').send({ username: 'nobody', password: 'nope-nope' });
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
  });

  it('refuses a taken username and a short password', async () => {
    expect((await http().post('/api/auth/register').send({ username: 'owner', password: 'another-pass' })).status).toBe(
      409,
    );
    expect((await http().post('/api/auth/register').send({ username: 'shorty', password: '1234' })).status).toBe(400);
  });

  it('keeps each account to its own tasks', async () => {
    const mine = (await authed.post('/api/tasks', { title: 'ของ owner' })).body as Task;
    const other = await register({ username: 'friend', password: 'friend-pass' });

    expect((await http().get('/api/tasks').set('cookie', other)).body).toEqual([]);
    expect((await http().post(`/api/tasks/${mine.id}/complete`).set('cookie', other)).status).toBe(404);
    expect((await http().delete(`/api/tasks/${mine.id}`).set('cookie', other)).status).toBe(404);
    expect((await openTasks()).map((t) => t.id)).toEqual([mine.id]);
  });
});

describe('POST /tasks/:id/complete', () => {
  it('spawns the next occurrence with the checklist reset', async () => {
    const task = await createRecurring();
    expect((await authed.post(`/api/tasks/${task.id}/complete`)).status).toBe(201);

    const [next] = await openTasks();
    expect(next).toMatchObject({
      title: 'จ่ายบิล',
      dueDate: addDays(today(), 1),
      recurrence: { kind: 'daily' },
      checklist: [
        { id: 'a', text: 'เช็คยอด', done: false },
        { id: 'b', text: 'โอนเงิน', done: false },
      ],
    });
  });

  it('is idempotent: completing twice spawns one occurrence', async () => {
    const task = await createRecurring();
    await authed.post(`/api/tasks/${task.id}/complete`);
    await authed.post(`/api/tasks/${task.id}/complete`);
    expect(await openTasks()).toHaveLength(1);
  });

  it('undo removes the spawned occurrence and reopens the original', async () => {
    const task = await createRecurring();
    await authed.post(`/api/tasks/${task.id}/complete`);
    await authed.post(`/api/tasks/${task.id}/reopen`);

    const open = await openTasks();
    expect(open.map((t) => t.id)).toEqual([task.id]);
  });

  it('does not spawn for a one-off task', async () => {
    const { body } = await authed.post('/api/tasks', { title: 'one-off', dueDate: today() });
    await authed.post(`/api/tasks/${body.id}/complete`);
    expect(await openTasks()).toEqual([]);
  });
});

describe('recurrence requires a due date', () => {
  it('rejects creating a recurring task without one', async () => {
    const res = await authed.post('/api/tasks', { title: 'x', recurrence: { kind: 'daily' } });
    expect(res.status).toBe(400);
  });

  it('rejects clearing the due date of a recurring task', async () => {
    const task = await createRecurring();
    expect((await authed.patch(`/api/tasks/${task.id}`, { dueDate: null })).status).toBe(400);
  });
});

describe('POST /reminders/run', () => {
  it('refuses a wrong secret', async () => {
    const res = await http().post('/api/reminders/run').set('x-cron-secret', 'nope');
    expect(res.status).toBe(403);
  });

  it('pushes the digest to the configured LINE user', async () => {
    await authed.post('/api/tasks', { title: 'ประชุมลูกค้า', dueDate: today() });
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));
    try {
      const res = await http().post('/api/reminders/run').set('x-cron-secret', CRON_SECRET);
      expect(res.status).toBe(201);
      expect(res.body.sent).toBe(true);

      const [url, init] = fetchSpy.mock.calls[0];
      expect(url).toBe('https://api.line.me/v2/bot/message/push');
      expect((init?.headers as Record<string, string>).authorization).toBe('Bearer line-token');
      const body = JSON.parse(init?.body as string);
      expect(body.to).toBe('U123');
      expect(body.messages[0].text).toContain('🟡 วันนี้ (1)\n• ประชุมลูกค้า');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('reports a LINE failure instead of claiming success', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('bad token', { status: 401 }));
    try {
      const res = await http().post('/api/reminders/run').set('x-cron-secret', CRON_SECRET);
      expect(res.status).toBe(503);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('dry run returns the text without sending', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    try {
      const res = await http().post('/api/reminders/run?dryRun=true').set('x-cron-secret', CRON_SECRET);
      expect(res.body).toMatchObject({ sent: false });
      expect(res.body.text).toContain('วันนี้ว่าง ✨');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });
});
