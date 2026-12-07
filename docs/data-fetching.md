# Linkbase — การดึงข้อมูลและการแคช

เอกสารนี้กำหนดวิธีอ่านข้อมูล ขอบเขตของ Query การแคชด้วย API ของ Next.js 16.5 (Cache Components) และการล้างแคชหลังแก้ไขข้อมูล ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- การเชื่อมต่อและ Schema: [`docs/database.md`](database.md)
- `requireUserId()` และหน้าโปรไฟล์สาธารณะ: [`docs/auth.md`](auth.md)
- Server Actions และ `ActionResult`: [`docs/errors-and-validation.md`](errors-and-validation.md)
- อ้างอิงของ Next.js (อ่านจากแพ็กเกจที่ติดตั้ง): `node_modules/next/dist/docs/app/getting-started/caching.md`, `.../getting-started/revalidating.md`, `.../getting-started/fetching-data.md`, `.../api-reference/directives/use-cache.md`, `.../api-reference/functions/cacheTag.md`

## หลักการ

| กฎ | รายละเอียด |
|---|---|
| อ่านข้อมูลใน **Server Components** | เรียกฐานข้อมูลโดยตรงผ่านฟังก์ชันใน `lib/data/` |
| **ห้าม `fetch` ไปยัง API routes ภายในแอป** | ไม่มี Route Handler สำหรับให้แอปเรียกตัวเอง (ดู `docs/routing.md`) |
| ข้อมูลส่วนตัว → จำกัดด้วย `userId` | `userId` จาก `requireUserId()` เท่านั้น |
| หน้าโปรไฟล์สาธารณะ → จำกัดด้วย `handle` | อ่านอย่างเดียว เฉพาะฟิลด์สาธารณะ |
| **ข้อมูลส่วนตัวไม่แคชเป็นค่าเริ่มต้น** | ไม่ใส่ `"use cache"` ในฟังก์ชันที่อ่านข้อมูลส่วนตัว |
| ข้อมูลสาธารณะแคชด้วย `"use cache"` + Cache tags | ล้างแคชด้วย `revalidateTag` ใน Server Action หลังแก้ไขข้อมูล (ดู `docs/data-mutations.md`) |
| **Client Components ห้าม Query ฐานข้อมูล** | รับข้อมูลผ่าน props จาก Server Component |

## Data Access Layer — `lib/data/`

ฟังก์ชันอ่านข้อมูลทั้งหมดอยู่ใน `lib/data/` (หนึ่งไฟล์ต่อหนึ่งหัวข้อ ชื่อ kebab-case) Server Component เรียกฟังก์ชันเหล่านี้ ไม่เรียก Model ของ Mongoose เอง

```
lib/data/
  cache-tags.ts      # ฟังก์ชันสร้างชื่อ Cache tag (ที่เดียวในโปรเจกต์)
  account.ts         # ข้อมูลส่วนตัว: handle ของผู้ใช้ที่เข้าสู่ระบบ (getUserHandle)
  links.ts           # ข้อมูลส่วนตัว: ลิงก์ของผู้ใช้ที่เข้าสู่ระบบ (getMyLinks)
  public-profile.ts  # ข้อมูลสาธารณะ: โปรไฟล์ตาม handle
```

- ทุกไฟล์ใน `lib/data/` ขึ้นต้นด้วย `import "server-only"` — import จาก Client Component จะ error ตอน build
- ส่งออกเป็น **DTO (plain object)** ที่มีเฉพาะฟิลด์ที่หน้าจอต้องใช้ — ใช้ `.lean()` + `.select()` และแปลง `_id` / `ObjectId` เป็น `string`
- **ห้ามคืน Mongoose document** — เป็น class instance ที่ serialize ข้าม `"use cache"` หรือส่งเป็น props ให้ Client Component ไม่ได้ และอาจพาฟิลด์ที่ไม่ควรเปิดเผยออกไป

## ข้อมูลส่วนตัว (ไม่แคช)

- เรียก `requireUserId()` ในฟังก์ชันอ่านข้อมูลเอง แล้วใส่ `userId` ในเงื่อนไข Query เสมอ
- **ไม่ใส่ `"use cache"`** — ข้อมูลถูกอ่านใหม่ทุก request
- ห่อด้วย `React.cache` เพื่อให้หลายคอมโพเนนต์ใน request เดียวกันใช้ผลลัพธ์ร่วมกัน (memoize เฉพาะใน request นั้น ไม่ข้าม request และไม่ข้ามผู้ใช้)
- คอมโพเนนต์ที่อ่านเซสชัน/ข้อมูลส่วนตัวต้องอยู่หลัง `<Suspense>` (หรือ `loading.tsx`) เพราะเปิด `cacheComponents` — ไม่อย่างนั้น dev overlay จะแจ้ง blocking-route

```ts
// lib/data/links.ts
import "server-only";
import { cache } from "react";

import { requireUserId } from "@/lib/auth/require-user-id";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import { getLinkDomain } from "@/lib/validation/link-url";

export type LinkItem = { id: string; title: string; url: string; enabled: boolean; domain: string };

export const getMyLinks = cache(async (): Promise<LinkItem[]> => {
  const userId = await requireUserId();
  await connectDb();
  const links = await LinkModel.find({ userId }).sort({ createdAt: -1 }).select("title url enabled").lean();
  return links.map((link) => ({
    id: link._id.toString(),
    title: link.title,
    url: link.url,
    enabled: link.enabled,
    domain: getLinkDomain(link.url),
  }));
});
```

```tsx
// app/(dashboard)/dashboard/page.tsx
import { Suspense } from "react";

import { LinkList } from "@/components/dashboard/link-list"; // Client Component
import { getMyLinks } from "@/lib/data/links";

export default function DashboardPage() {
  return (
    <Suspense fallback={null /* skeleton: TBD */}>
      <MyLinks />
    </Suspense>
  );
}

async function MyLinks() {
  const links = await getMyLinks();
  return <LinkList links={links} />;
}
```

- ถ้าข้อมูลส่วนตัวบางชุดจำเป็นต้องแคชจริง (เช่นคำนวณหนัก) ทำได้เป็นรายกรณีเท่านั้น: อ่าน `userId` นอก scope แล้วส่งเป็น argument เข้า `"use cache"` พร้อม tag ที่มี `userId` — ต้องบันทึกเหตุผลไว้ในเอกสารนี้ ห้ามใช้ `"use cache: remote"` กับข้อมูลส่วนตัว

## ข้อมูลสาธารณะ (แคช)

หน้าโปรไฟล์สาธารณะ `/user/[handle]` อ่านข้อมูลด้วย `getPublicProfile(handle)` ซึ่งแคชด้วย API ของ Cache Components:

- `"use cache"` บรรทัดแรกของฟังก์ชัน — `handle` ที่เป็น argument กลายเป็นส่วนหนึ่งของ cache key
- `cacheLife(...)` คู่กับ `"use cache"` ทุกครั้ง (Next.js แนะนำ) — ใช้ `"max"` เพราะล้างแคชด้วย tag ทุกครั้งที่ข้อมูลเปลี่ยน
- `cacheTag(...)` ติด tag ทั้งตาม `handle` และตาม `userId` ของเจ้าของโปรไฟล์
- ห้ามเรียก `cookies()`, `headers()`, `auth()` หรือ `requireUserId()` ภายใน `"use cache"` (Next.js จะ error)
- คืนเฉพาะฟิลด์สาธารณะ และเฉพาะลิงก์ที่เปิดใช้งาน — ห้ามคืน `userId`, อีเมล หรือข้อมูลบัญชี
- กรณีไม่พบ handle ให้คืน `null` (ค่าที่ serialize ได้) แล้วให้หน้าเรียก `notFound()` — ไม่ throw ภายใน `"use cache"` เพราะชนิดของ error จะหายเมื่อข้าม serialization

```ts
// lib/data/cache-tags.ts
export function publicProfileTag(userId: string) {
  return `public-profile:user:${userId}`;
}

export function publicProfileHandleTag(handle: string) {
  return `public-profile:handle:${handle}`;
}
```

```ts
// lib/data/public-profile.ts (ฟิลด์เป็นตัวอย่าง — ฟิลด์สาธารณะจริง: TBD)
import "server-only";
import { cacheLife, cacheTag } from "next/cache";

import { publicProfileHandleTag, publicProfileTag } from "@/lib/data/cache-tags";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import { UserModel } from "@/lib/db/models/user";

export type PublicProfile = {
  handle: string;
  links: { id: string; title: string; url: string }[];
};

export async function getPublicProfile(handle: string): Promise<PublicProfile | null> {
  "use cache";
  cacheLife("max");
  cacheTag(publicProfileHandleTag(handle));

  await connectDb();
  // $type ตรงกับ partialFilterExpression ของ index บน handle — planner จึงใช้ partial index ได้
  const user = await UserModel.findOne({ handle: { $eq: handle, $type: "string" } }).select("_id handle").lean();
  if (!user) return null;

  cacheTag(publicProfileTag(user._id.toString()));
  const links = await LinkModel.find({ userId: user._id, enabled: true })
    .sort({ createdAt: -1 })
    .select("title url")
    .lean();

  return {
    handle: user.handle,
    links: links.map((link) => ({ id: link._id.toString(), title: link.title, url: link.url })),
  };
}
```

- Tag ตาม `userId` ทำให้ Server Action ที่รู้แค่ `userId` ล้างแคชได้โดยไม่ต้องหา `handle` และครอบคลุมกรณีเปลี่ยน `handle` (entry ของ handle เก่าก็ถูกล้าง)
- Tag ตาม `handle` ใช้ล้างผล `null` ที่แคชไว้ เมื่อมีคนจองชื่อผู้ใช้นั้นภายหลัง
- `params` ของ `/user/[handle]` เป็นข้อมูลตอน request — การ prerender / App Shell ของหน้านี้: **TBD** (ดู `guides/incremental-static-regeneration-cache-components.md`)

## การล้างแคชหลัง Mutations

ขั้นตอนการเขียนข้อมูลและการรีเฟรชหน้าที่ได้รับผลกระทบ (`revalidateTag` / `revalidatePath`) อยู่ใน [`docs/data-mutations.md`](data-mutations.md) — เอกสารนี้กำหนดเฉพาะ tag ที่ข้อมูลแคชติดไว้:

| ข้อมูลที่แคช | Tag |
|---|---|
| โปรไฟล์สาธารณะของผู้ใช้ | `publicProfileTag(userId)` |
| ผลการค้นหาโปรไฟล์ตาม handle (รวมผล `null`) | `publicProfileHandleTag(handle)` |

- ชื่อ tag สร้างจากฟังก์ชันใน `lib/data/cache-tags.ts` เท่านั้น — ห้ามพิมพ์ string ของ tag เองในโค้ด
- tag ยาวไม่เกิน 256 ตัวอักษรและเป็น case-sensitive
- เพิ่มข้อมูลแคชชุดใหม่ต้องเพิ่ม tag ในตารางนี้ และเพิ่ม mutation ที่ต้องล้าง tag นั้นใน `docs/data-mutations.md`

## Client Components

- **ห้าม Query ฐานข้อมูลโดยตรงเด็ดขาด** และห้าม import `lib/db/` หรือ `lib/data/` (มี `server-only` กันไว้)
- รับข้อมูลผ่าน **props** จาก Server Component — props ต้อง serialize ได้ (plain object, string, number, boolean, Date, array)
- การเปลี่ยนข้อมูลเรียก Server Action แล้วอาศัย `revalidatePath` / `revalidateTag` ให้หน้า re-render (ดู `docs/data-mutations.md`) — ไม่ต้อง `fetch` ข้อมูลใหม่เอง

## API ที่ไม่ใช้

| API | เหตุผล |
|---|---|
| `fetch("/api/...")` จาก Server Component | ห้ามเรียก API routes ภายในแอป — เรียก `lib/data/` โดยตรง |
| `unstable_cache` | API รุ่นเก่า — ใช้ `"use cache"` แทน |
| `export const revalidate` / `dynamic` ระดับ route | เป็นโมเดลการแคชแบบเก่า (ก่อน Cache Components) |
| `"use cache: private"` | ไม่จำเป็น — ข้อมูลส่วนตัวไม่แคช |

## ข้อควรรู้เรื่องที่เก็บแคช

- `"use cache"` เก็บแคชในหน่วยความจำของแต่ละ instance เป็นค่าเริ่มต้น — บน serverless entry อาจไม่อยู่ข้าม request และการล้าง tag ไม่กระจายข้าม instance เอง
- แคชทั้งหมดเริ่มใหม่ทุกครั้งที่ deploy (cache key รวม build id)
- แพลตฟอร์มที่ deploy และการตั้งค่า cache handler / `"use cache: remote"`: **TBD**
