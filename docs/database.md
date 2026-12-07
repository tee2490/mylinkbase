# Linkbase — ฐานข้อมูล (MongoDB + Mongoose)

เอกสารนี้กำหนดวิธีเชื่อมต่อ ออกแบบ Schema และเขียน Query ของ Linkbase ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- โครงสร้างโฟลเดอร์และการตั้งชื่อ: [`docs/architecture.md`](architecture.md)

## ภาพรวม

- ฐานข้อมูลคือ **MongoDB** เข้าถึงผ่าน **Mongoose** เท่านั้น
- Mongoose ดูแล **Schema**, **การตรวจสอบความถูกต้องของข้อมูล (Validation)** และ **Connection pooling**
- โค้ดฐานข้อมูลทำงานบนเซิร์ฟเวอร์เท่านั้น (Server Components, Server Actions, Route Handlers) ห้าม import `lib/db` จาก Client Component

## โครงสร้างไฟล์

```
lib/db/
  connect-db.ts         # Connection helper (การเชื่อมต่อเดียวที่แคชไว้)
  models/
    <model-name>.ts     # หนึ่งโมเดลต่อหนึ่งไฟล์ เช่น user.ts, link.ts
```

- Connection helper อยู่ใน `lib/db/`
- โมเดลทั้งหมดอยู่ใน `lib/db/models/`
- ชื่อไฟล์เป็น kebab-case ชื่อโมเดลเป็น PascalCase (ตาม `docs/architecture.md`)

## การเชื่อมต่อ (Single cached connection)

ใช้ **การเชื่อมต่อเดียวที่แคชไว้** และนำกลับมาใช้ซ้ำในทุก Server Action ทั้งโหมด Development และ Production

- แคชไว้บน `globalThis` เพื่อไม่ให้ hot reload ในโหมด Development สร้างการเชื่อมต่อใหม่ทุกครั้งที่แก้ไฟล์
- แคช promise ด้วย เพื่อให้คำขอที่เข้ามาพร้อมกันรอการเชื่อมต่อเดียวกัน แทนที่จะเปิดหลายการเชื่อมต่อ
- ถ้าเชื่อมต่อไม่สำเร็จ ให้ล้าง promise ที่แคชไว้ เพื่อให้คำขอถัดไปลองเชื่อมต่อใหม่ได้
- ปิด `bufferCommands` เพื่อให้ Query ล้มเหลวทันทีเมื่อยังไม่ได้เชื่อมต่อ แทนที่จะค้างรอ
- Connection string อ่านจาก environment variable `MONGODB_URI` (ห้าม hard-code และห้าม commit)

```ts
// lib/db/connect-db.ts
import "server-only";

import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache = (globalForMongoose.mongooseCache ??= { conn: null, promise: null });

export async function connectDb() {
  if (cache.conn) return cache.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  cache.promise ??= mongoose.connect(uri, { bufferCommands: false });

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}
```

เรียก `await connectDb()` ก่อน Query ทุกครั้ง — ถ้าเชื่อมต่ออยู่แล้วจะคืนการเชื่อมต่อเดิมทันที

ตรวจว่า `MONGODB_URI` ใน `.env.local` เชื่อมต่อได้ด้วย `npm run db:check` (`scripts/check-db.ts` — ping แล้วพิมพ์ชื่อฐานข้อมูล ไม่พิมพ์ URI)

## Schema

ทุก Schema ต้อง:

| กฎ | วิธีทำ |
|---|---|
| ใช้ **Strict mode** | `strict: true` — ฟิลด์ที่ไม่ได้ประกาศใน Schema จะถูกทิ้ง ไม่ถูกบันทึก |
| เปิด **Timestamps** | `timestamps: true` — Mongoose ใส่ `createdAt` และ `updatedAt` ให้เอง |
| สร้าง **Index** บน `userId` และ `handle` | `index: true` บนฟิลด์ทั้งสองในทุก Schema ที่มีฟิลด์นั้น — ยกเว้นฟิลด์ที่มี unique index อยู่แล้ว (เช่น `handle` ของ User) เพราะ unique index ใช้ค้นหาได้ในตัว |
| ตรวจสอบข้อมูลใน Schema | ใช้ validator ของ Mongoose (`required`, `minlength`, `maxlength`, `match`, `enum`, …) เป็นชั้นสุดท้ายที่รักษาความถูกต้องของข้อมูลในฐานข้อมูล — input ของผู้ใช้ตรวจด้วย Zod ที่ Server Action ก่อนถึงตรงนี้ (ดู [`docs/errors-and-validation.md`](errors-and-validation.md)) |

ลงทะเบียนโมเดลด้วย `models.X ?? model(...)` เพื่อไม่ให้เกิด `OverwriteModelError` เมื่อ hot reload ในโหมด Development

```ts
// lib/db/models/link.ts
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

import { LINK_TITLE_MAX_LENGTH, LINK_URL_MAX_LENGTH, LINK_URL_PATTERN } from "@/lib/validation/link-url";

const linkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: LINK_TITLE_MAX_LENGTH },
    url: { type: String, required: true, trim: true, maxlength: LINK_URL_MAX_LENGTH, match: LINK_URL_PATTERN },
    enabled: { type: Boolean, default: true },
  },
  { strict: true, timestamps: true },
);

linkSchema.index({ userId: 1, createdAt: -1 });

export type Link = InferSchemaType<typeof linkSchema>;
export const LinkModel: Model<Link> = (models.Link as Model<Link> | undefined) ?? model<Link>("Link", linkSchema);
```

- `handle` (ชื่อผู้ใช้ใน `linkbase.ee/<handle>`) ต้องไม่ซ้ำกัน — ใช้ `unique: true` ซึ่งสร้าง unique index ให้ด้วย
- กฎชื่อผู้ใช้: 3–30 ตัว เฉพาะ `a–z 0–9 - _` (ตัวพิมพ์เล็ก) — กำหนดที่เดียวใน `lib/validation/handle-rules.ts` (`HANDLE_PATTERN` ฯลฯ) ใช้ร่วมกันทั้ง Zod (`lib/validation/handle.ts`), ฟอร์มฝั่ง client และ `match` ของ Mongoose
- Index ของ `handle`: **partial unique index** `{ handle: 1 }` กรองด้วย `{ handle: { $type: "string" } }` — ผู้ใช้ที่ยังไม่ตั้งชื่อไม่มีฟิลด์นี้จึงไม่ชนกัน และ index เดียวกันใช้ค้นหาโปรไฟล์ตาม handle **Query ที่ค้นด้วย handle ต้องใส่ `$type: "string"`** ให้ตรงกับ filter มิฉะนั้น planner อาจไม่ใช้ partial index
- ตั้ง handle ได้ครั้งเดียวด้วย `updateOne({ _id: userId, handle: { $exists: false } }, …)` — ชื่อซ้ำ (แข่งกันตั้ง) ถูกกันด้วย unique index (`E11000`)
- โมเดลที่มีแล้ว:
  - `UserModel` (`lib/db/models/user.ts`) — `email` (unique, lowercase), `passwordHash` (`select: false`), `handle` (ไม่บังคับจนกว่าผู้ใช้จะตั้งที่ `/welcome`; unique แบบ partial index เฉพาะเอกสารที่มีค่า), `marketingOptIn` (boolean ค่าเริ่มต้น `false`) และ `marketingOptInAt` (เวลาที่ยินยอม)
  - `RateLimitModel` (`lib/db/models/rate-limit.ts`) — ตัวนับ rate limit พร้อม TTL index (ดู `docs/security.md`)
  - `LinkModel` (`lib/db/models/link.ts`) — `userId`, `title` (≤ 100), `url` (http/https, ≤ 2048), `enabled` (ค่าเริ่มต้น `true`) — Index แบบ compound `{ userId: 1, createdAt: -1 }` รองรับทั้งรายการใน Dashboard และหน้าโปรไฟล์ (เรียงใหม่สุดก่อน) prefix `userId` ใช้แทน index เดี่ยวบน `userId` ได้ จึง**ไม่ใส่** `index: true` ซ้ำ
- โมเดลอื่น: **TBD**

## การจำกัดขอบเขตข้อมูลตามผู้ใช้ (Query scoping)

**ทุกคำสั่ง Query ต้องจำกัดขอบเขตด้วย id ของผู้ใช้ที่เข้าสู่ระบบอยู่** เพื่อให้ผู้ใช้เข้าถึงได้เฉพาะข้อมูลของตัวเอง

- อ่าน `userId` จาก session บนเซิร์ฟเวอร์ผ่าน Auth helper ใน `lib/auth/` เท่านั้น — **ห้าม**รับ `userId` จาก argument ของ Server Action, form data, URL หรือ cookie ที่ client แก้ได้
- ใส่ `userId` ในเงื่อนไขของทุก Query ทั้งอ่าน แก้ไข และลบ — รวมถึง Query ที่ระบุ `_id` อยู่แล้ว
- ห้ามใช้ `findById`, `findByIdAndUpdate`, `findByIdAndDelete` กับข้อมูลของผู้ใช้ เพราะค้นด้วย `_id` อย่างเดียว ให้ใช้ `findOne` / `updateOne` / `deleteOne` พร้อม `{ _id, userId }` แทน
- เวลาสร้างเอกสารใหม่ ให้กำหนด `userId` จาก session เอง ไม่ใช้ค่าจาก input

```ts
// ตัวอย่าง Server Action
"use server";

import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import { requireUserId } from "@/lib/auth/require-user-id"; // ดู docs/auth.md

export async function deleteLink(linkId: string) {
  const userId = await requireUserId();
  await connectDb();
  await LinkModel.deleteOne({ _id: linkId, userId });
}
```

- ข้อยกเว้นเดียว: หน้าโปรไฟล์สาธารณะ `/user/[handle]` ซึ่งผู้เข้าชมไม่ได้เข้าสู่ระบบ — ค้นด้วย `handle` แบบอ่านอย่างเดียว และเลือกเฉพาะฟิลด์สาธารณะ (ดู [`docs/auth.md`](auth.md#หน้าโปรไฟล์สาธารณะ-userhandle))
- Auth helper `requireUserId()` และการยืนยันตัวตนด้วย NextAuth: ดู [`docs/auth.md`](auth.md)
