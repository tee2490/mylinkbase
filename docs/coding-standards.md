# Linkbase — มาตรฐานการเขียนโค้ด

เอกสารนี้กำหนดภาษา เครื่องมือ และรูปแบบการเขียนโค้ดของ Linkbase ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- โครงสร้างโฟลเดอร์และการตั้งชื่อไฟล์/คอมโพเนนต์/Server Actions: [`docs/architecture.md`](architecture.md)

## TypeScript

- เขียนโค้ดทั้งหมดด้วย **TypeScript** (`.ts` / `.tsx`) — ไม่เพิ่มไฟล์ `.js` / `.jsx` ใหม่ ยกเว้นไฟล์ config ที่เครื่องมือบังคับ
- เปิด **Strict mode** (`"strict": true` ใน `tsconfig.json` — เปิดอยู่แล้ว ห้ามปิด)
- **ห้ามใช้ชนิด `any`** — ถ้ายังไม่รู้ชนิด ใช้ `unknown` แล้ว narrow ด้วยการตรวจชนิด หรือประกาศ type/interface ให้ชัด
- **ห้ามใช้ `@ts-ignore` หากไม่มีคอมเมนต์อธิบายเหตุผลกำกับไว้** — ในทางปฏิบัติให้ใช้ `@ts-expect-error` พร้อมเหตุผล (ESLint ของโปรเจกต์บล็อก `@ts-ignore` ทั้งหมด แต่ยอม `@ts-expect-error` ที่มีคำอธิบาย) ข้อดีคือถ้า error หายไปแล้ว TypeScript จะเตือนให้ลบออก

```ts
// ❌
const data: any = await res.json();
// @ts-ignore
legacyFn(data);

// ✅
const data: unknown = await res.json();
// @ts-expect-error -- ชนิดของ legacy-lib ผิด รอแก้ใน v3
legacyFn(data);
```

## การจัดรูปแบบและตรวจสอบโค้ด

| เครื่องมือ | หน้าที่ | คำสั่ง |
|---|---|---|
| **Prettier** | จัดรูปแบบโค้ด (เว้นวรรค ขึ้นบรรทัด เครื่องหมายคำพูด) | **TBD** — ยังไม่ได้ติดตั้งและยังไม่มีไฟล์ config |
| **ESLint** | ตรวจสอบโค้ดด้วยการตั้งค่าของ Next.js (`eslint-config-next` core-web-vitals + typescript ใน `eslint.config.mjs`) | `npm run lint` |

- ห้ามแก้รูปแบบโค้ดด้วยมือให้ต่างจากที่ Prettier จัด — ให้ Prettier เป็นตัวตัดสิน
- ESLint ดูแลคุณภาพโค้ด ไม่ใช่รูปแบบ — เมื่อติดตั้ง Prettier ให้ปิดกฎด้านรูปแบบของ ESLint ที่ชนกับ Prettier (`eslint-config-prettier`)
- โค้ดต้องผ่าน `npm run lint` และ `npx tsc --noEmit` โดยไม่มี error

## ลำดับการ Import

เรียงเป็น 3 กลุ่ม คั่นแต่ละกลุ่มด้วยบรรทัดว่าง:

1. **แพ็กเกจภายนอก** — `react`, `next/*`, `mongoose`, `next-auth`, …
2. **Alias ภายในโปรเจกต์** — `@/lib/...`, `@/components/...`
3. **Relative** — `./...`, `../...`

```ts
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireUserId } from "@/lib/auth/require-user-id";
import { Button } from "@/components/ui/button";

import { LinkRow } from "./link-row";
```

- Import ภายในโปรเจกต์ที่อยู่คนละโฟลเดอร์ให้ใช้ alias `@/` แทน `../../`

## คอมโพเนนต์

- เขียนเป็น **Function declaration** (`function Name() {}`) ไม่ใช้ arrow function ที่เก็บในตัวแปร
- **กำหนดชนิดของ Props** ทุกครั้ง ด้วย `type <Component>Props` ประกาศไว้เหนือคอมโพเนนต์
- ชื่อคอมโพเนนต์เป็น PascalCase ชื่อไฟล์เป็น kebab-case (ตาม `docs/architecture.md`)

```tsx
// components/dashboard/link-card.tsx
type LinkCardProps = {
  title: string;
  url: string;
  enabled: boolean;
};

export function LinkCard({ title, url, enabled }: LinkCardProps) {
  // ...
}
```

## Export

- **ไม่ใช้ Default export** — ใช้ named export เสมอ
- **ยกเว้นไฟล์ Route ของ Next.js** ที่บังคับให้ใช้ default export: `page.tsx`, `layout.tsx`, `template.tsx`, `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`, `default.tsx` รวมถึงไฟล์ config ที่เครื่องมือบังคับ (`next.config.ts`, `eslint.config.mjs`)
- ไฟล์ที่ Next.js ยอมให้เลือกได้ ให้ใช้ named export: `route.ts` (`export const GET`, `export const POST`) และ `proxy.ts` (`export const proxy` / `export function proxy`)

## งาน Async

- ใช้ **`async` / `await` เสมอ** — **ห้ามต่อ `.then()` / `.catch()`**
- จัดการ error ด้วย `try` / `catch`
- งานที่ไม่ขึ้นต่อกันให้รันพร้อมกันด้วย `await Promise.all([...])` แทนการ `await` ทีละตัว

```ts
// ❌
fetchProfile(handle).then((profile) => setProfile(profile)).catch(console.error);

// ✅
try {
  const [profile, links] = await Promise.all([getProfile(handle), getLinks(handle)]);
} catch (error) {
  // ...
}
```

## การโยนข้อผิดพลาด

- **โยนเป็นออบเจ็กต์ `Error` จริงเสมอ** (`Error` หรือ subclass ของมัน) — **ห้ามโยนเป็นข้อความ (string)** หรือค่าอื่น
- ใน `catch` ค่าที่จับได้มีชนิดเป็น `unknown` — ตรวจด้วย `error instanceof Error` ก่อนใช้งาน

```ts
// ❌
throw "Link not found";

// ✅
throw new Error("Link not found");
```

## การบังคับใช้ด้วยเครื่องมือ

| กฎ | สถานะใน ESLint ตอนนี้ |
|---|---|
| ห้าม `any` | บังคับแล้ว (`@typescript-eslint/no-explicit-any`) |
| `@ts-ignore` / `@ts-expect-error` ต้องมีเหตุผล | บังคับแล้ว (`@typescript-eslint/ban-ts-comment` — บล็อก `@ts-ignore`, ยอม `@ts-expect-error` ที่มีคำอธิบาย) |
| ลำดับการ Import | ยังไม่บังคับ — **TBD** (`import/order` มีอยู่ใน `eslint-config-next` แต่ยังไม่ได้เปิด) |
| ห้ามโยน string | ยังไม่บังคับ — **TBD** (`@typescript-eslint/only-throw-error`) |
| ห้าม `.then()` | ยังไม่บังคับ — **TBD** |
| ห้าม Default export | ยังไม่บังคับ — **TBD** (`import/no-default-export` พร้อมยกเว้นไฟล์ Route) |
| Function declaration สำหรับคอมโพเนนต์ | ยังไม่บังคับ — **TBD** (`react/function-component-definition`) |

กฎที่ยังไม่บังคับด้วยเครื่องมือต้องตรวจเองตอนรีวิวโค้ด
