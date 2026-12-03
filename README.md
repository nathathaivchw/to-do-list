# To-do

To-do list ส่วนตัว รายละเอียดการออกแบบอยู่ที่ [docs/spec.md](docs/spec.md) วิธี deploy อยู่ที่ [docs/deploy.md](docs/deploy.md)

## รันบนเครื่อง

ต้องมี Node 24 และ pnpm (`corepack enable`)

```sh
pnpm install
pnpm build:shared
cp apps/api/.env.example apps/api/.env   # แล้วแก้ JWT_SECRET
pnpm dev:db    # MongoDB สำหรับ dev ที่ port 27017 เก็บข้อมูลใน apps/api/.data
pnpm dev:api   # http://localhost:4000/api
pnpm dev:web   # http://localhost:3000
```

ถ้ามี MongoDB อยู่แล้ว (เช่น Atlas) ให้ใส่ใน `MONGODB_URI` แล้วข้าม `dev:db`

## โครงสร้าง

- `packages/shared` เก็บ zod schema และ logic ล้วน (วันที่, การจัดกลุ่ม) ที่ web กับ api ใช้ร่วมกัน รัน test ด้วย `pnpm test`
- `apps/api` คือ NestJS + Mongoose ทุก route อยู่ใต้ `/api` และต้องมี cookie `token` ยกเว้น login, logout และ reminders (ใช้ `x-cron-secret` แทน) รัน integration test ด้วย `pnpm --filter @todo/api test`
- `apps/web` คือ Next.js + shadcn/ui (Radix) ใช้ rewrite `/api/*` ไปที่ `API_URL` (ค่าเริ่มต้น `http://localhost:4000`) เพื่อให้ cookie อยู่โดเมนเดียวกัน

## สรุปงานผ่าน LINE

1. สร้าง Messaging API channel ใน [LINE Developers](https://developers.line.biz/console/) แล้วแอดบอทเป็นเพื่อนใน LINE ของคุณ
2. แท็บ Basic settings มีค่า "Your user ID" ให้ใส่เป็น `LINE_USER_ID`
3. แท็บ Messaging API ให้กด issue "Channel access token (long-lived)" แล้วใส่เป็น `LINE_CHANNEL_ACCESS_TOKEN`
4. ตั้ง `CRON_SECRET` เป็นข้อความสุ่มยาว ๆ และตั้ง `APP_URL` เป็น URL ของหน้าเว็บ
5. ใน cron-job.org สร้าง job ให้ `POST https://<api>/api/reminders/run` ทุกวัน 07:00 (Asia/Bangkok) และใส่ header `x-cron-secret: <CRON_SECRET>`

ทดสอบโดยไม่ส่งจริง:

```sh
curl -X POST -H "x-cron-secret: $CRON_SECRET" "http://localhost:4000/api/reminders/run?dryRun=true"
```
