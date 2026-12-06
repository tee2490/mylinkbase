# แผน: ตั้งค่า MongoDB + Mongoose เป็นฐานข้อมูล

## เป้าหมาย
วางชั้นเชื่อมต่อฐานข้อมูลตาม `docs/database.md`: ติดตั้ง Mongoose, สร้าง `connectDb()` แบบการเชื่อมต่อเดียวที่แคชไว้ และเตรียม env (`.env.example`) ให้ฟีเจอร์ auth ต่อยอดได้
**นอกขอบเขต:** โมเดลจริง (User/Link — จะออกแบบในแผน auth), NextAuth, การเรียก DB จากหน้าใด ๆ, ค่า env บน production

## ไฟล์
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `package.json` | เพิ่ม `mongoose` (^9.13.2 — latest) และ `server-only` |
| สร้าง | `lib/db/connect-db.ts` | `import "server-only"` + `connectDb()` ตามโค้ดใน `docs/database.md`: แคช `{ conn, promise }` บน `globalThis.mongooseCache`, `bufferCommands: false`, ล้าง promise เมื่อเชื่อมต่อล้มเหลว, throw `Error("MONGODB_URI is not set")` ถ้าไม่มี env |
| สร้าง | `lib/db/models/.gitkeep` | จองโฟลเดอร์โมเดลไว้ (โมเดลแรกมากับแผน auth) |
| สร้าง | `scripts/check-db.ts` | สคริปต์ตรวจการเชื่อมต่อด้วยมือ: เชื่อมต่อด้วย `MONGODB_URI` → `db.admin().ping()` → พิมพ์ `MongoDB connected: <ชื่อ db>` → ปิดการเชื่อมต่อ; ล้มเหลว = พิมพ์ข้อความ error (ไม่พิมพ์ URI) และ exit 1 |
| แก้ไข | `package.json` (scripts) | `"db:check": "node --env-file=.env.local scripts/check-db.ts"` (Node 26 รัน TypeScript ได้โดยตรง) |
| สร้าง | `.env.example` | แม่แบบตาม `docs/security.md` (`MONGODB_URI=`, `AUTH_SECRET=`, `AUTH_URL=`) ไม่มีค่าจริง |
| แก้ไข | `.gitignore` | เพิ่ม `!.env.example` ต่อจาก `.env*` ตามหมายเหตุใน `docs/security.md` |
| แก้ไข | `docs/security.md` | ลบหมายเหตุ "ต้องแก้ `.gitignore`" ที่ทำแล้ว |
| แก้ไข | `docs/database.md` | เพิ่มบรรทัด `import "server-only"` ในตัวอย่าง `connect-db.ts` และวิธีตรวจด้วย `npm run db:check` |

## หมายเหตุทางเทคนิค
- **`.env.local` ไม่มี `MONGODB_URI`** (ตรวจแล้ว) และ hook บล็อกไม่ให้ผมแก้ไฟล์นี้ — **คุณต้องเพิ่มเอง**: `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/linkbase` หรือ `mongodb://localhost:27017/linkbase`
- `mongoose` อยู่ในรายการ `serverExternalPackages` ที่ Next.js 16.5 รู้จักอยู่แล้ว (`node_modules/next/dist/docs/.../serverExternalPackages.md`) — ไม่ต้องแก้ `next.config.ts`
- `server-only` ใน `connect-db.ts` กันการ import จาก Client Component ตาม `docs/database.md` และ `docs/security.md` (อ่าน secret เฉพาะไฟล์ server-only) — `scripts/check-db.ts` จึงไม่ import ไฟล์นี้ (แพ็กเกจ `server-only` throw นอก Next.js) แต่เรียก `mongoose.connect` เองด้วยตัวเลือกเดียวกัน
- ไม่ลด `serverSelectionTimeoutMS` (ค่าเริ่มต้น 30 วินาที) — Mongoose แนะนำให้ลดเฉพาะ standalone/serverless และการ deploy ยัง TBD; ใช้ค่า 5000 เฉพาะใน `check-db.ts` เพื่อให้รู้ผลเร็ว
- ไม่มีโค้ดของแอปเรียก `connectDb()` ในแผนนี้ จึงไม่กระทบ build/หน้า Landing

## เอกสารอ้างอิง
- `docs/architecture.md`, `docs/database.md`, `docs/coding-standards.md`, `docs/security.md`

## QA Scenarios
1. [Happy path] ใส่ `MONGODB_URI` ที่ถูกต้องใน `.env.local` แล้วรัน `npm run db:check` → พิมพ์ `MongoDB connected: linkbase` และ exit 0
2. [Auth boundary] ลอง import `@/lib/db/connect-db` จากไฟล์ที่มี `"use client"` → `npm run build` ล้มเหลวด้วย error ของ `server-only`
3. [Validation] ลบ `MONGODB_URI` ออกจาก `.env.local` แล้วเรียก `connectDb()` → throw `MONGODB_URI is not set` (ไม่พยายามเชื่อมต่อ)
4. [Edge case] ใส่ URI ที่ host ไม่มีจริง (`mongodb://nohost:27017/linkbase`) แล้วรัน `npm run db:check` → ภายใน ~5 วินาทีพิมพ์ข้อความ error โดยไม่แสดง URI/รหัสผ่าน และ exit 1
5. [Edge case] รัน `git status` หลังสร้าง `.env.example` → เห็น `.env.example` เป็นไฟล์ใหม่ ส่วน `.env.local` ยังถูก ignore
