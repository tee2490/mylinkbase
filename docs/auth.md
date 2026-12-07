# Linkbase — การยืนยันตัวตนและสิทธิ์การเข้าถึง (NextAuth)

เอกสารนี้กำหนดวิธีเข้าสู่ระบบ จัดการเซสชัน ป้องกันเส้นทาง และตรวจสิทธิ์ความเป็นเจ้าของข้อมูลใน Linkbase ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- โครงสร้างโฟลเดอร์และการตั้งชื่อ: [`docs/architecture.md`](architecture.md)
- แผนผังเส้นทางและ route groups: [`docs/routing.md`](routing.md)
- การจำกัด Query ด้วย `userId`: [`docs/database.md`](database.md)
- อ้างอิงของ Next.js (อ่านจากแพ็กเกจที่ติดตั้ง): `node_modules/next/dist/docs/app/guides/authentication.md`, `.../guides/authentication-with-cache-components.md`, `.../guides/data-security.md`, `.../api-reference/file-conventions/proxy.md`

## ภาพรวม

**NextAuth** ดูแลการเข้าสู่ระบบ (Sign-in), เซสชัน (Sessions) และกลไกความปลอดภัยของคุกกี้/โทเคน — ห้ามเขียนระบบเซสชันหรือเข้ารหัสคุกกี้เอง

การป้องกันมี **3 ชั้น** และต้องมีครบทุกชั้น ชั้นใดชั้นหนึ่งไม่พอ:

| ชั้น | ที่ไหน | ทำอะไร |
|---|---|---|
| 1. Proxy | `proxy.ts` | ตรวจแบบเร็ว (optimistic) ว่ามีเซสชันไหม ถ้าไม่มีให้ redirect ไปหน้าเข้าสู่ระบบ — ไม่แตะฐานข้อมูล |
| 2. ฝั่งเซิร์ฟเวอร์ | ทุก Server Action และทุกจุดที่อ่านข้อมูลส่วนตัว | เรียก `requireUserId()` เพื่อยืนยันเซสชันและได้ `userId` |
| 3. ฐานข้อมูล | ทุก Query | ตรวจความเป็นเจ้าของ (Ownership check) ด้วยเงื่อนไข `userId` |

> **Middleware → Proxy:** ใน Next.js 16 ไฟล์ `middleware.ts` ถูกเลิกใช้และเปลี่ยนชื่อเป็น `proxy.ts` (export ฟังก์ชันชื่อ `proxy` — โปรเจกต์นี้ไม่ใช้ default export ดู `docs/coding-standards.md`) ความสามารถเหมือนเดิม — ในเอกสารนี้ "Middleware" หมายถึง `proxy.ts`

## เวอร์ชันและการตั้งค่า

- ใช้ **NextAuth v5 (Auth.js)** — `next-auth@beta` รองรับ Next.js 16 และมี `auth()` ตัวเดียวใช้ได้ทั้งใน Proxy, Server Components และ Server Actions (v4 ซึ่งเป็น stable ใช้ API แบบเก่าที่ไม่เหมาะกับ App Router)
- ผู้ให้บริการเข้าสู่ระบบ (Providers): **Credentials** (อีเมล + รหัสผ่าน) — สมัครที่ `/sign-up` ด้วยอีเมล + รหัสผ่าน + ยืนยันรหัสผ่าน (ไม่มี username; เลือก handle ในขั้นตอนถัดไป)
- Adapter: **ไม่ใช้** — Credentials บังคับใช้เซสชันแบบ JWT และผู้ใช้เก็บใน `UserModel` (`lib/db/models/user.ts`) ผ่าน Mongoose ตาม `docs/database.md`
- รหัสผ่านเก็บเป็น hash แบบ **argon2id** (`@node-rs/argon2`, m=19 MiB, t=2, p=1 ตาม OWASP) ใน `lib/auth/password.ts` — `passwordHash` ใช้ `select: false` และเมื่อไม่พบผู้ใช้ยัง verify กับ hash หลอก เพื่อไม่ให้เวลาตอบสนองบอกว่ามีบัญชีหรือไม่

| ไฟล์ | หน้าที่ |
|---|---|
| `lib/auth/auth.config.ts` | config ส่วนที่ไม่แตะฐานข้อมูล (pages, session, callbacks) — `proxy.ts` ใช้ไฟล์นี้เพื่อไม่ดึง Mongoose/argon2 เข้ามา |
| `lib/auth/auth.ts` | config เต็ม + Credentials provider (`authorize`: Zod → rate limit → ตรวจรหัสผ่าน) และ export `{ handlers, auth, signIn, signOut }` |
| `lib/auth/require-user-id.ts` | Auth helper ของชั้นที่ 2 |
| `lib/auth/safe-callback-url.ts` | รับ `callbackUrl` เฉพาะ path ภายในแอป (กัน open redirect) |
| `lib/actions/auth.ts` | Server Actions: `signUp`, `signInWithCredentials`, `signOutAction` |
| `lib/types/next-auth.d.ts` | เพิ่ม `id` ให้ชนิดของ `session.user` |
| `app/api/auth/[...nextauth]/route.ts` | Route Handler ของ NextAuth: `export const { GET, POST } = handlers` |
| `proxy.ts` (root ของ repo) | ชั้นที่ 1 |

Environment variables (ห้าม commit):

| ตัวแปร | ใช้กับ |
|---|---|
| `AUTH_SECRET` | เข้ารหัส/ลงนามคุกกี้และ JWT — สร้างด้วย `npx auth secret` ใช้ค่าคนละชุดในแต่ละ environment |
| `AUTH_URL` | URL ของแอปใน production (ถ้า host ไม่ได้ตั้งให้อัตโนมัติ) |
| `AUTH_TRUST_HOST` | ตั้งเป็น `true` เมื่อรันหลัง reverse proxy ที่เชื่อถือได้ (เช่น `next start` บนเซิร์ฟเวอร์ของตัวเอง) |

## เซสชัน

- ใช้กลยุทธ์ **JWT** (ค่าเริ่มต้นของ NextAuth) — เก็บในคุกกี้ที่เข้ารหัส ทำให้ Proxy ตรวจเซสชันได้โดยไม่ต้อง Query ฐานข้อมูล
- ใส่ `id` ของผู้ใช้ลงใน `session.user.id` ผ่าน callbacks `jwt` / `session` — นี่คือ `userId` ที่ใช้ทั้งแอป
- ใส่ข้อมูลในโทเคนให้น้อยที่สุด (id และข้อมูลแสดงผลจำเป็น) ห้ามใส่ข้อมูลอ่อนไหว
- อายุเซสชันและการต่ออายุ (`maxAge`, `updateAge`): **TBD** (ค่าเริ่มต้นของ NextAuth: 30 วัน)

## ชั้นที่ 1: Proxy (ป้องกันเป็นค่าเริ่มต้น)

ทุกเส้นทางภายใต้ `app/(dashboard)/` ต้องมีเซสชันที่ยืนยันตัวตนแล้วจึงจะเข้าถึงได้

**ข้อควรรู้:** route group `(dashboard)` **ไม่ปรากฏใน URL** — Proxy เห็นแค่ path จริง (เช่น `/dashboard`) จึงจับคู่ด้วยชื่อ `(dashboard)` ไม่ได้ เพื่อให้ "ป้องกันเป็นค่าเริ่มต้น" จริง Proxy จึงใช้แบบ **ปฏิเสธเป็นค่าเริ่มต้น + รายการเส้นทางสาธารณะ (allowlist)**: ทุกเส้นทางต้องมีเซสชัน ยกเว้นที่อยู่ในรายการด้านล่าง หน้าใหม่ใน `(dashboard)` จึงได้รับการป้องกันทันทีโดยไม่ต้องแก้ Proxy

| เส้นทางสาธารณะ | เหตุผล |
|---|---|
| `/` | หน้า Landing |
| `/user/[handle]` | หน้าโปรไฟล์สาธารณะ |
| `/sign-in` | หน้าเข้าสู่ระบบ ต้องเข้าได้ก่อนล็อกอิน (ตั้ง `pages: { signIn: "/sign-in" }` ใน config ของ NextAuth) |
| `/sign-up` | หน้าสมัครสมาชิก |

`/welcome` **ไม่ใช่**เส้นทางสาธารณะ (ต้องเข้าสู่ระบบ) แต่ได้รับการยกเว้นจากการบังคับ onboarding — ดู [Onboarding](#onboarding-ชื่อผู้ใช้)
| `/api/auth/*` | Route Handler ของ NextAuth (ตัดออกด้วย matcher) |
| `/_next/static`, `/_next/image`, ไฟล์ใน `public/` | ไฟล์ static (ตัดออกด้วย matcher) |

```ts
// proxy.ts — โครงร่าง (ไฟล์จริงสร้าง auth จาก authConfig และ redirect ผู้ที่ล็อกอินแล้วออกจาก /sign-in และ /sign-up ด้วย)
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

const SIGN_IN_PATH = "/sign-in";
const PUBLIC_PATHS = [/^\/$/, /^\/user\/[^/]+\/?$/, /^\/sign-in\/?$/, /^\/sign-up\/?$/];

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;

  // เข้าสู่ระบบอยู่แล้วแต่เปิดหน้าเข้าสู่ระบบ → ไป Dashboard
  if (req.auth && pathname.startsWith(SIGN_IN_PATH)) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
  }
  if (req.auth || PUBLIC_PATHS.some((re) => re.test(pathname))) return;

  const url = new URL(SIGN_IN_PATH, req.nextUrl.origin);
  url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
```

- Proxy ทำแค่ **optimistic check** (มีคุกกี้เซสชันที่ถอดได้หรือไม่) — ห้าม Query ฐานข้อมูลใน Proxy
- `matcher` ต้องเป็นค่าคงที่ (วิเคราะห์ตอน build) ห้ามใช้ตัวแปร
- เอกสารของ Next.js เตือนว่า Server Actions ถูกเรียกเป็น POST ไปที่ route ที่ใช้มัน ถ้า matcher เปลี่ยนหรือย้าย action ไป route อื่น การป้องกันของ Proxy อาจหายไปเงียบ ๆ — **จึงห้ามพึ่ง Proxy อย่างเดียว**

## Onboarding (ชื่อผู้ใช้)

ผู้ใช้ต้องตั้งชื่อผู้ใช้ (`handle`) ที่ `/welcome` ก่อนใช้หน้าอื่นที่ต้องเข้าสู่ระบบ

- **handle อยู่ใน JWT** (`token.handle` → `session.user.handle`, `null` ถ้ายังไม่ตั้ง) เพราะ Proxy ห้าม Query ฐานข้อมูล
  - ตอนเข้าสู่ระบบ: `authorize` คืน `handle` และ callback `jwt` ใน `auth.config.ts` ใส่ลงโทเคน
  - หลังตั้งชื่อ: Server Action เรียก `unstable_update({})` → callback `jwt` ใน `lib/auth/auth.ts` (`trigger === "update"`) **อ่าน handle ใหม่จากฐานข้อมูล** ไม่เชื่อข้อมูลที่ส่งมา เพราะ client ก็ POST `/api/auth/session` เองได้
- **Proxy**: ล็อกอินแล้ว + ไม่มี handle + ไม่ใช่ `/welcome` หรือหน้าสาธารณะ → `/welcome`; มี handle แล้วเปิด `/welcome` → `/dashboard`; เปิด `/sign-in` / `/sign-up` → `/welcome` หรือ `/dashboard` ตามสถานะ
- **ชั้นที่ 2**: หน้าใน `(dashboard)` ใช้ `requireOnboardedUser()` (`lib/auth/require-user-id.ts`) แทน `requireUserId()` — ไม่มี handle → `redirect("/welcome")` และคืน `{ userId, handle }` ส่วน Server Action ใช้ `requireUserId()` ตามเดิม
- **โทเคนเก่า** (เช่น ตั้งชื่อจากอุปกรณ์อื่น): หน้า `/welcome` อ่าน handle จากฐานข้อมูล ถ้ามีแล้วแสดงปุ่ม "ไปที่แดชบอร์ด" ที่เรียก action `continueToDashboard` (อัปเดตโทเคนแล้ว redirect) — redirect ตรง ๆ จะวนกับ Proxy

## ชั้นที่ 2: ตรวจตัวตนบนเซิร์ฟเวอร์ในทุก Server Action

ทุก Server Action ต้องเรียก `requireUserId()` **เป็นบรรทัดแรก** ก่อนทำอย่างอื่น — รวมถึง action ที่ถูกเรียกจากหน้าใน `(dashboard)` ซึ่ง Proxy ป้องกันอยู่แล้ว เพราะ Server Action เป็น endpoint ที่ใครก็ส่ง POST มาตรง ๆ ได้

```ts
// lib/auth/require-user-id.ts
import "server-only";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function requireUserId() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in");
  return userId;
}
```

- `userId` มาจาก `requireUserId()` เท่านั้น — **ห้าม**รับจาก argument, form data, URL หรือ cookie ที่ client ส่งมา
- Server Component ที่อ่านข้อมูลส่วนตัวก็ต้องเรียก `requireUserId()` เช่นกัน (ไม่พึ่ง Proxy หรือ layout)
- ตรวจ input ของ Server Action ทุกตัวด้วย Zod ทันทีหลัง `requireUserId()` ก่อนเข้าถึงฐานข้อมูล (ดู [`docs/errors-and-validation.md`](errors-and-validation.md))
- ไฟล์ใน `lib/auth/` ต้องมี `import "server-only"` เพื่อกันไม่ให้ถูก import เข้า Client Component (ต้องติดตั้งแพ็กเกจ `server-only`)

## ชั้นที่ 3: Ownership checks ที่ระดับฐานข้อมูล

ผู้ใช้อ่านและแก้ไขได้ **เฉพาะลิงก์ของตัวเอง** — ทุก Query ใส่ `userId` จาก `requireUserId()` ในเงื่อนไขเสมอ (รายละเอียดใน [`docs/database.md`](database.md#การจำกัดขอบเขตข้อมูลตามผู้ใช้-query-scoping))

```ts
"use server";

export async function updateLink(linkId: string, input: LinkInput): Promise<ActionResult> {
  const userId = await requireUserId();
  const parsed = updateLinkSchema.safeParse({ linkId, ...input }); // Zod — ดู docs/errors-and-validation.md
  if (!parsed.success) return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const { linkId: id, ...data } = parsed.data;
  await connectDb();
  const result = await LinkModel.updateOne({ _id: id, userId }, { $set: data }, { runValidators: true });
  if (result.matchedCount === 0) return { ok: false, formError: "ไม่พบลิงก์นี้" }; // ไม่บอกว่าเป็นของคนอื่น
  return { ok: true, data: undefined };
}
```

- ถ้าไม่พบเอกสาร (ไม่มีอยู่ หรือเป็นของคนอื่น) ให้ตอบเหมือนกันว่า "ไม่พบ" เพื่อไม่เปิดเผยว่าเอกสารนั้นมีอยู่ — เป็นกรณีที่คาดการณ์ได้ จึงส่งกลับเป็น result object ไม่ throw
- ใช้ `runValidators: true` กับ update เพื่อให้ Mongoose validation ทำงาน

## หน้าโปรไฟล์สาธารณะ `/user/[handle]`

- เปิดให้ทุกคนเข้าถึง ไม่ต้องเข้าสู่ระบบ และไม่เรียก `requireUserId()`
- เป็นข้อยกเว้นเดียวของกฎ "ทุก Query กรองด้วย `userId`": ค้นด้วย `handle` และเป็น **อ่านอย่างเดียว**
- เลือกเฉพาะฟิลด์สาธารณะด้วย `.select()` และแสดงเฉพาะลิงก์ที่เปิดใช้งาน — ห้ามส่ง `userId`, อีเมล หรือข้อมูลบัญชีออกไปที่ client
- รายการฟิลด์สาธารณะ: **TBD**
- หมายเหตุ: mockup ใน `docs/ui.md` ใช้ URL แบบ `linkbase.ee/<handle>` ส่วนเส้นทางจริงในแอปคือ `/user/[handle]`

## Cache Components

`next.config.ts` เปิด `cacheComponents` อยู่ จึงต้องทำตาม `guides/authentication-with-cache-components.md`:

- การอ่านเซสชัน (`auth()`) เกิดตอน request — ส่วนที่ขึ้นกับผู้ใช้ต้องอยู่หลัง `<Suspense>`
- ห้ามเรียก `auth()` ภายในฟังก์ชันที่มี `"use cache"` — ถ้าจะแคชข้อมูลที่ขึ้นกับผู้ใช้ ให้ดึง `userId` ออกมาก่อนแล้วส่งเป็น argument เข้าไป

## แนวปฏิบัติด้านความปลอดภัย

- ใช้ค่าเริ่มต้นด้านความปลอดภัยของคุกกี้ NextAuth (`HttpOnly`, `Secure` บน HTTPS, `SameSite=Lax`) — ห้ามปิด
- CSRF: NextAuth ป้องกัน route ของตัวเอง ส่วน Server Actions ใช้ POST และ Next.js ตรวจ origin ให้ — ห้ามเปลี่ยนข้อมูลผ่าน GET
- `callbackUrl` หลังเข้าสู่ระบบต้องเป็น path ภายในแอปเท่านั้น (NextAuth ตรวจให้ ห้าม override callback `redirect` ให้ไปโดเมนอื่น)
- ข้อความ error ของการเข้าสู่ระบบต้องไม่บอกว่าบัญชีมีอยู่หรือไม่
- Rate limiting ของการเข้าสู่ระบบ, Security headers และการจัดการข้อมูลลับ: ดู [`docs/security.md`](security.md)
