# Deploy

ทุกตัวใช้แผนฟรี ทำตามลำดับนี้ เพราะแต่ละขั้นต้องใช้ค่าจากขั้นก่อนหน้า

## 1. GitHub

สร้าง repo (แบบ private ได้) แล้ว push โค้ดขึ้นไป Vercel กับ Render จะดึงโค้ดจาก repo นี้

## 2. MongoDB Atlas

1. สร้าง cluster แบบ **M0 (Free)** เลือก region ใกล้ไทย เช่น Singapore
2. Database Access: สร้าง user พร้อมรหัสผ่าน
3. Network Access: เพิ่ม `0.0.0.0/0` เพราะ Render แผนฟรีไม่มี IP คงที่ ข้อมูลยังปลอดภัยเพราะต้องมี user และรหัสผ่านถึงจะเข้าได้
4. Connect > Drivers: คัดลอก connection string แล้วต่อท้ายด้วยชื่อ database เช่น `.../todo?retryWrites=true&w=majority`

## 3. Render (API)

1. New > Blueprint แล้วเลือก repo นี้ Render จะอ่าน `render.yaml` เอง
2. ใส่ค่าที่ระบบถามหา:
   - `MONGODB_URI`: connection string จากขั้นที่ 2
   - `APP_URL`: ใส่ไว้ก่อน แล้วค่อยแก้เป็น URL จริงของ Vercel หลังขั้นที่ 4
   - `LINE_*`: เว้นว่างไว้ก่อนได้ (ขั้นที่ 5)
   - `JWT_SECRET` และ `CRON_SECRET` Render สุ่มค่าให้เอง
3. รอ deploy เสร็จ แล้วเปิด `https://<ชื่อ>.onrender.com/api/health` ควรเห็น `{"ok":true}`

## 4. Vercel (หน้าเว็บ)

1. Add New > Project แล้วเลือก repo นี้
2. Root Directory: `apps/web`
3. Environment Variables:
   - `API_URL` = `https://<ชื่อ>.onrender.com` (ไม่ต้องมี `/` ท้าย) ต้องตั้งก่อน build เพราะ rewrite อ่านค่านี้ตอน build
   - `ENABLE_EXPERIMENTAL_COREPACK` = `1` ให้ Vercel ใช้ pnpm เวอร์ชันเดียวกับ repo
4. Deploy แล้วกลับไปแก้ `APP_URL` ใน Render ให้เป็น URL ของ Vercel

## 5. LINE

ทำตามหัวข้อ "สรุปงานผ่าน LINE" ใน `README.md` แล้วใส่ `LINE_CHANNEL_ACCESS_TOKEN` กับ `LINE_USER_ID` ใน Render

## 6. cron-job.org

1. สร้าง job: URL `https://<ชื่อ>.onrender.com/api/reminders/run` ใช้ method `POST`
2. ตั้งเวลา 07:00 ทุกวัน timezone `Asia/Bangkok`
3. Advanced > Headers: `x-cron-secret` = ค่า `CRON_SECRET` จาก Render (หน้า Environment)
4. Timeout: ตั้งให้นานที่สุดที่ทำได้ เพราะ Render อาจต้องตื่นก่อนประมาณ 30–60 วินาที
5. กด "Test run" แล้วเช็คว่าได้ข้อความใน LINE

## 7. ติดตั้งบนมือถือ

- iPhone: เปิดเว็บใน Safari แล้วกด Share > Add to Home Screen
- Android: เปิดใน Chrome แล้วกดเมนู > Install app
