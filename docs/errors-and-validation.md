# Linkbase — การตรวจสอบข้อมูลและการจัดการข้อผิดพลาด

เอกสารนี้กำหนดวิธีตรวจสอบ input ของ Server Actions, รูปแบบผลลัพธ์ที่ส่งกลับให้ฟอร์ม, การจัดการข้อผิดพลาดที่ไม่คาดคิด และการบันทึก Log ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- การยืนยันตัวตนใน Server Action (`requireUserId()`): [`docs/auth.md`](auth.md)
- Schema และ Query ของฐานข้อมูล: [`docs/database.md`](database.md)
- `error.tsx` และตำแหน่งในแต่ละเส้นทาง: [`docs/routing.md`](routing.md)
- อ้างอิงของ Next.js: `node_modules/next/dist/docs/app/guides/forms.md`, `.../api-reference/file-conventions/error.md`

## แยกข้อผิดพลาด 2 ประเภท

| ประเภท | ตัวอย่าง | วิธีจัดการ |
|---|---|---|
| **Validation errors** (คาดการณ์ได้) | ช่องว่าง, URL ผิดรูปแบบ, ชื่อผู้ใช้ถูกใช้แล้ว, ไม่พบลิงก์ที่จะแก้ | **ส่งกลับ** เป็น typed result object — **ห้าม throw** |
| **Unexpected errors** (ไม่คาดคิด) | ฐานข้อมูลล่ม, bug ในโค้ด, บริการภายนอกไม่ตอบ | **throw** ออกไป ให้ `error.tsx` ที่ใกล้ที่สุดรับ และบันทึก Log |

## การตรวจสอบ Input ด้วย Zod

- **Input ทั้งหมด** ของ Server Action ต้องตรวจด้วย **Zod** ที่จุดรับเข้า — **ก่อน**เข้าถึงฐานข้อมูล
- ใช้ `safeParse` (ไม่ใช้ `parse` ซึ่ง throw) แล้วส่ง error กลับเป็น result object
- ใช้ค่าจาก `result.data` ที่ผ่านการตรวจแล้วเท่านั้น ห้ามใช้ input ดิบต่อ
- Argument ที่ไม่ได้มาจากฟอร์ม (เช่น `linkId`) ก็ต้องตรวจด้วย — Server Action เป็น endpoint ที่ใครก็เรียกได้ด้วยค่าอะไรก็ได้
- Mongoose validation ใน Schema (ดู `docs/database.md`) ยังคงอยู่เป็นชั้นสุดท้ายเพื่อรักษาความถูกต้องของข้อมูลในฐานข้อมูล — แต่ไม่ใช่ที่สำหรับตรวจ input ของผู้ใช้
- ใช้ **Zod 4** (`zod@^4`) — API บางส่วนต่างจาก v3 เช่น `z.flattenError(error)` แทน `error.flatten()` และ `z.url()` แทน `z.string().url()`

### Schema ที่ใช้ร่วมกัน — `lib/validation/`

```
lib/validation/
  link.ts        # schema ของลิงก์ (สร้าง/แก้ไข)
  profile.ts     # schema ของโปรไฟล์และชื่อผู้ใช้
```

- Schema ที่ใช้มากกว่าหนึ่งที่ (Server Action หลายตัว หรือทั้งฝั่ง client และ server) เก็บใน `lib/validation/` — ชื่อไฟล์ kebab-case
- ข้อความ error ใน Schema เขียนเป็นภาษาไทยที่ผู้ใช้อ่านเข้าใจ เพราะจะถูกแสดงข้างช่องกรอกโดยตรง
- ดึงชนิดของข้อมูลจาก Schema ด้วย `z.infer` แทนการประกาศซ้ำ
- กฎชื่อผู้ใช้ใน mockup (3–30 ตัว `a–z 0–9 . _` ห้ามขึ้นต้น/ลงท้ายด้วย `.` หรือ `_`) ใส่ไว้ใน `lib/validation/profile.ts` — กฎจริง: **TBD**

```ts
// lib/validation/link.ts (ย่อ — ดูไฟล์จริงสำหรับ linkIdSchema, updateLinkSchema, toggleLinkSchema)
import { z } from "zod";

export const linkInputSchema = z.object({
  title: z.string().trim().min(1, "กรุณากรอกชื่อลิงก์").max(100, "ชื่อลิงก์ยาวเกิน 100 ตัวอักษร"),
  url: z
    .string()
    .trim()
    .min(1, "กรุณากรอก URL")
    .max(2048, "URL ยาวเกิน 2048 ตัวอักษร")
    // z.httpUrl() = http/https + hostname ที่เป็นโดเมน (ไม่รับ javascript:, ftp:, "youtube")
    .pipe(z.httpUrl({ error: INVALID_URL_MESSAGE })),
});

export type LinkInput = z.infer<typeof linkInputSchema>;
```

## Typed result object

Server Action ที่รับ input จากฟอร์มส่งกลับผลลัพธ์ชนิดเดียวกันเสมอ เพื่อให้ฟอร์มแสดงข้อความข้างแต่ละช่องได้ทันที

```ts
// lib/types/action-result.ts
export type ActionResult<TData = void, TField extends string = string> =
  | { ok: true; data: TData }
  | {
      ok: false;
      fieldErrors?: Partial<Record<TField, string[]>>; // ข้อความข้างแต่ละช่องกรอก
      formError?: string; // ข้อความรวมของฟอร์ม (ไม่ผูกกับช่องใด)
    };
```

- `fieldErrors` ใช้ key ตรงกับชื่อช่องกรอก (`name` ของ `<input>`)
- `formError` สำหรับกรณีคาดการณ์ได้ที่ไม่ผูกกับช่องใด เช่น "ไม่พบลิงก์นี้"
- ข้อความใน result ต้องเป็นข้อความที่เขียนไว้สำหรับผู้ใช้เท่านั้น — ห้ามใส่ `error.message` จาก exception
- ข้อผิดพลาดที่คาดการณ์ได้จากฐานข้อมูลให้แปลงเป็น result เช่น duplicate key (`E11000`) ของ `handle` → `fieldErrors.handle = ["ชื่อผู้ใช้นี้ถูกใช้แล้ว"]`

### ตัวอย่าง Server Action

```ts
"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/require-user-id";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import type { ActionResult } from "@/lib/types/action-result";
import { linkInputSchema, type LinkInput } from "@/lib/validation/link";

export async function createLink(
  _prevState: ActionResult<{ id: string }, keyof LinkInput> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }, keyof LinkInput>> {
  const userId = await requireUserId();

  const parsed = linkInputSchema.safeParse({
    title: formData.get("title"),
    url: formData.get("url"),
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  await connectDb();
  const link = await LinkModel.create({ ...parsed.data, userId });
  return { ok: true, data: { id: link.id } };
}
```

ลำดับในทุก Server Action: **`requireUserId()` → Zod `safeParse` → `connectDb()` + Query ที่จำกัดด้วย `userId` → revalidate** (รายละเอียดใน [`docs/data-mutations.md`](data-mutations.md))

### ฝั่งฟอร์ม

ฟอร์มที่แสดง error ข้างช่องกรอกเป็น Client Component และใช้ `useActionState` ของ React

```tsx
"use client";

import { useActionState } from "react";

import { createLink } from "@/lib/actions/create-link"; // ตำแหน่งไฟล์ Server Actions: TBD

export function AddLinkForm() {
  const [state, formAction, pending] = useActionState(createLink, null);
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <form action={formAction}>
      <input name="title" aria-invalid={Boolean(fieldErrors?.title)} aria-describedby="title-error" />
      {fieldErrors?.title && <p id="title-error">{fieldErrors.title[0]}</p>}
      {/* ... */}
    </form>
  );
}
```

- ผูกข้อความ error กับช่องด้วย `aria-invalid` + `aria-describedby` และข้อความรวมของฟอร์มใช้ `role="status"` (ตาม `docs/ui.md` → การเข้าถึง)
- ตรวจฝั่ง client ด้วย schema เดียวกันได้เพื่อ UX ที่เร็วขึ้น แต่ฝั่งเซิร์ฟเวอร์ต้องตรวจซ้ำเสมอ

## ข้อผิดพลาดที่ไม่คาดคิด

- **ไม่ catch เพื่อกลืน** — ปล่อยให้ throw ออกไป แล้ว `error.tsx` ที่ใกล้ที่สุดจะรับไปแสดง UI กู้คืน
- ถ้าต้องการเพิ่มบริบทใน Log ให้ catch → บันทึก Log → **throw ค่าเดิมซ้ำ** (ห้ามแปลงเป็น result object)
- throw เป็นออบเจ็กต์ `Error` เสมอ (ตาม `docs/coding-standards.md`)

```ts
try {
  await LinkModel.updateOne({ _id: linkId, userId }, { $set: parsed.data }, { runValidators: true });
} catch (error) {
  console.error("[updateLink] update failed", { userId, linkId }, error);
  throw error;
}
```

### การบันทึก Log

- บันทึก **บนเซิร์ฟเวอร์เท่านั้น** พร้อมบริบทพอสำหรับดีบัก: ชื่อ action/หน้า, `userId`, id ของเอกสารที่เกี่ยวข้อง และ error object ทั้งตัว (รวม stack)
- **ห้าม**บันทึกรหัสผ่าน โทเคน คุกกี้ เซสชัน หรือ input ทั้งก้อน
- Next.js ผูก error จาก Server Component/Server Action กับ `error.digest` — ใช้ค่านี้จับคู่ข้อความที่ผู้ใช้เห็นกับ Log ฝั่งเซิร์ฟเวอร์
- บริการเก็บ Log / error tracking และ helper กลางสำหรับ Log: **TBD** (ตอนนี้ใช้ `console.error`)

### `error.tsx`

- ต้องเป็น Client Component (`"use client"`) รับ `error: unknown` และ `retry()` (ดู `docs/routing.md`)
- แสดงข้อความทั่วไปภาษาไทย (เช่น "เกิดข้อผิดพลาด กรุณาลองใหม่") พร้อมปุ่มลองใหม่ และแสดง `error.digest` เป็นรหัสอ้างอิงได้
- **ห้ามแสดง `error.message` หรือ stack trace** — ใน production Next.js ซ่อนข้อความจาก Server Components ให้อยู่แล้ว แต่ในโหมด development ข้อความดิบจะถูกส่งมา และ error ที่เกิดใน Client Component ส่งข้อความดิบมาเสมอ

## ห้ามเปิดเผยรายละเอียดข้อผิดพลาดให้ฝั่งไคลเอนต์

- ห้ามส่ง `error.message`, `error.stack`, ข้อความจาก MongoDB/Mongoose หรือ error ของบริการภายนอกไปที่ client — ทั้งใน result object, ใน UI และใน response ของ Route Handler
- Route Handler (Webhook) ตอบ error ด้วย status code และข้อความทั่วไปเท่านั้น
- ข้อความที่ผู้ใช้เห็นมาจาก 2 ที่เท่านั้น: ข้อความใน Zod schema / result object ที่เขียนไว้เอง และข้อความทั่วไปใน `error.tsx`
