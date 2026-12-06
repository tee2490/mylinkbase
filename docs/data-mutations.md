# Linkbase — การเขียนข้อมูล (Data mutations)

เอกสารนี้กำหนดขั้นตอนมาตรฐานของ Server Action ทุกตัวที่เขียนข้อมูล ตั้งแต่ตรวจเซสชันจนถึงรีเฟรชหน้าที่ได้รับผลกระทบ ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- `requireUserId()` และ Ownership checks: [`docs/auth.md`](auth.md)
- Zod schema และ `ActionResult`: [`docs/errors-and-validation.md`](errors-and-validation.md)
- Cache tags ที่ต้องล้าง: [`docs/data-fetching.md`](data-fetching.md)
- อ้างอิงของ Next.js: `node_modules/next/dist/docs/app/getting-started/revalidating.md`, `.../api-reference/functions/revalidateTag.md`, `.../api-reference/functions/revalidatePath.md`

## หลักการ

- **การเขียนข้อมูลทั้งหมดต้องทำผ่าน Server Actions เท่านั้น** — ห้ามทำผ่าน API routes (Route Handlers ใน `app/api/` สงวนไว้สำหรับ Webhook/Callback ตาม `docs/routing.md`)
- Server Action ทุกตัวทำตาม **5 ขั้นตอน** ด้านล่างตามลำดับ
- ส่งกลับ **Typed result** (`ActionResult`) ที่มี **ข้อมูล (data) หรือ ข้อผิดพลาดจากการตรวจสอบ** อย่างใดอย่างหนึ่ง
- **ไม่ throw** สำหรับกรณีล้มเหลวที่คาดการณ์ไว้ — throw เฉพาะข้อผิดพลาดที่ไม่คาดคิด (ดู `docs/errors-and-validation.md`)
- ตำแหน่งไฟล์ Server Actions: **TBD**

## 5 ขั้นตอนของทุก Server Action

| ลำดับ | ขั้นตอน | วิธีทำ | ถ้าล้มเหลว |
|---|---|---|---|
| 1 | **ตรวจเซสชัน** — เป็นอันดับแรกเสมอ | `const userId = await requireUserId()` | redirect ไป `/sign-in` |
| 2 | **ตรวจ input** ด้วย Zod schema ที่ตรงกับ action | `schema.safeParse(...)` ด้วย schema จาก `lib/validation/` | ส่งกลับ `{ ok: false, fieldErrors }` |
| 3 | **จำกัดขอบเขต Query** ด้วย `userId` | ใส่ `userId` ในเงื่อนไขของทุก Query (`{ _id, userId }`) และใน document ที่สร้างใหม่ | ไม่พบ/ไม่ใช่เจ้าของ → `{ ok: false, formError: "ไม่พบ…" }` |
| 4 | **เขียนข้อมูล** | `await connectDb()` แล้ว `create` / `updateOne` (`runValidators: true`) / `deleteOne` | ข้อผิดพลาดที่คาดการณ์ได้ (เช่น duplicate key) → result; อื่น ๆ → throw |
| 5 | **รีเฟรชหน้าที่ได้รับผลกระทบ** | `revalidateTag(...)` และ/หรือ `revalidatePath(...)` — **หลัง**เขียนสำเร็จเท่านั้น | — |

แล้วจึง `return { ok: true, data }`

- Action ที่ต้องจำกัดอัตราการเรียกใช้ (เช่น สร้างลิงก์) ตรวจ rate limit หลังขั้นตอนที่ 1 และก่อนเขียนข้อมูล แล้วส่งกลับ `formError` เมื่อเกินกำหนด (ดู [`docs/security.md`](security.md#rate-limiting))
- ขั้นตอนที่ 1 ต้องมาก่อนทุกอย่าง แม้หน้าที่เรียก action จะอยู่ใน `(dashboard)` ซึ่ง Proxy ป้องกันอยู่แล้ว
- ห้ามใส่ `requireUserId()` ไว้ใน `try` / `catch` — `redirect()` ทำงานด้วยการ throw ภายใน ถ้า catch ไว้การ redirect จะไม่เกิด
- `userId` มาจากขั้นตอนที่ 1 เท่านั้น ห้ามรับจาก input (ห้ามมีฟิลด์ `userId` ใน Zod schema ของ action)
- ถ้าเขียนข้อมูลไม่สำเร็จ ห้ามเรียก revalidate

## Typed result

ใช้ `ActionResult` จาก `lib/types/action-result.ts` (นิยามใน `docs/errors-and-validation.md`):

```ts
type ActionResult<TData = void, TField extends string = string> =
  | { ok: true; data: TData }
  | { ok: false; fieldErrors?: Partial<Record<TField, string[]>>; formError?: string };
```

| กรณี | ส่งกลับ |
|---|---|
| สำเร็จ | `{ ok: true, data }` — `data` คือสิ่งที่ UI ต้องใช้ต่อ (เช่น `id` ที่สร้าง) หรือ `undefined` |
| input ไม่ผ่าน Zod | `{ ok: false, fieldErrors }` |
| ไม่พบเอกสาร / ไม่ใช่เจ้าของ | `{ ok: false, formError: "ไม่พบ…" }` — ข้อความเดียวกันทั้งสองกรณี |
| ข้อมูลซ้ำ (เช่น `handle` ถูกใช้แล้ว, `E11000`) | `{ ok: false, fieldErrors: { handle: ["…"] } }` |
| ฐานข้อมูลล่ม / bug | **throw** → `error.tsx` |

## การรีเฟรชหน้าที่ได้รับผลกระทบ (ขั้นตอนที่ 5)

| ฟังก์ชัน | ใช้กับ | วิธีเรียก |
|---|---|---|
| `revalidateTag(tag, profile)` | ข้อมูลที่แคชด้วย `"use cache"` + `cacheTag` (หน้าโปรไฟล์สาธารณะ) | `revalidateTag(publicProfileTag(userId), "max")` — ต้องส่ง argument ที่สองเสมอ (แบบ argument เดียวเลิกใช้แล้ว) |
| `revalidatePath(path)` | หน้าที่ผู้ใช้กำลังดูอยู่และไม่ได้แคชด้วย tag (หน้าใน `(dashboard)`) | ใช้ path จริงใน URL เช่น `revalidatePath("/dashboard")` — route group ไม่อยู่ใน path; ถ้าเป็น pattern ที่มี dynamic segment ต้องส่ง `type` (`"page"` / `"layout"`) |

ผลของแต่ละแบบ (ตามเอกสาร Next.js 16.5):

- `revalidateTag(tag, "max")` — stale-while-revalidate: ผู้เข้าชมคนถัดไปอาจได้ข้อมูลเก่าหนึ่งครั้งระหว่างสร้างข้อมูลใหม่เบื้องหลัง เหมาะกับหน้าโปรไฟล์สาธารณะที่ยอมให้ช้าเล็กน้อยได้
- `revalidatePath(path)` ใน Server Action — อัปเดต UI ของหน้านั้นทันทีถ้าผู้ใช้กำลังดูอยู่
- ถ้าต้องการให้ข้อมูลที่แคชหายทันทีโดยไม่เสิร์ฟข้อมูลเก่าเลย ใช้ `revalidateTag(tag, { expire: 0 })` (Next.js แนะนำ `updateTag(tag)` ซึ่งให้ผลเท่ากันใน Server Actions)

| Mutation | เรียก |
|---|---|
| สร้าง / แก้ไข / ลบ / เปิด-ปิด / เรียงลิงก์ | `revalidateTag(publicProfileTag(userId), "max")` + `revalidatePath("/dashboard")` |
| แก้ไขข้อมูลโปรไฟล์ที่แสดงสาธารณะ | `revalidateTag(publicProfileTag(userId), "max")` + `revalidatePath("/dashboard")` |
| ตั้งหรือเปลี่ยน `handle` | `revalidateTag(publicProfileTag(userId), "max")` + `revalidateTag(publicProfileHandleTag(handleใหม่), "max")` + `revalidatePath("/dashboard")` |

- ชื่อ tag สร้างจาก `lib/data/cache-tags.ts` เท่านั้น
- ถ้า action ถูกเรียกจากหน้าอื่น (เช่น `/add-links`) ให้ revalidate path ของหน้านั้นด้วย หรือ `redirect()` ไปหน้าปลายทางหลังเขียนสำเร็จ

## ตัวอย่างเต็ม

```ts
"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { requireUserId } from "@/lib/auth/require-user-id";
import { publicProfileTag } from "@/lib/data/cache-tags";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import type { ActionResult } from "@/lib/types/action-result";
import { updateLinkSchema, type UpdateLinkInput } from "@/lib/validation/link";

export async function updateLink(
  _prevState: ActionResult<void, keyof UpdateLinkInput> | null,
  formData: FormData,
): Promise<ActionResult<void, keyof UpdateLinkInput>> {
  // 1. ตรวจเซสชัน
  const userId = await requireUserId();

  // 2. ตรวจ input ด้วย Zod
  const parsed = updateLinkSchema.safeParse({
    linkId: formData.get("linkId"),
    title: formData.get("title"),
    url: formData.get("url"),
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { linkId, ...data } = parsed.data;

  // 3 + 4. จำกัดด้วย userId แล้วเขียนข้อมูล
  await connectDb();
  const result = await LinkModel.updateOne({ _id: linkId, userId }, { $set: data }, { runValidators: true });
  if (result.matchedCount === 0) {
    return { ok: false, formError: "ไม่พบลิงก์นี้" };
  }

  // 5. รีเฟรชหน้าที่ได้รับผลกระทบ
  revalidateTag(publicProfileTag(userId), "max");
  revalidatePath("/dashboard");

  return { ok: true, data: undefined };
}
```

- `linkId` ต้องตรวจด้วย Zod ด้วย (เช่น รูปแบบ ObjectId 24 ตัว hex) — ถ้าไม่ตรวจ ค่าผิดรูปแบบจะทำให้ Mongoose throw `CastError` ซึ่งกลายเป็น unexpected error แทนที่จะเป็น result
- Action ที่ไม่ได้รับจาก `<form>` (เช่น ปุ่มเปิด/ปิดลิงก์) ใช้รูปแบบ argument ปกติได้ แต่ยังต้องทำครบ 5 ขั้นตอนและส่งกลับ `ActionResult`
