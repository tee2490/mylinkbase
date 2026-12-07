# แผน: ระบบยืนยันตัวตน (MongoDB + NextAuth Credentials)

## เป้าหมาย
ผู้ใช้สมัครสมาชิกด้วย **อีเมล + รหัสผ่าน + ยืนยันรหัสผ่าน** (ไม่มี username) เข้าสู่ระบบ/ออกจากระบบด้วย Credentials ของ NextAuth v5 เห็นบัญชีของตัวเองที่ Header พร้อมเมนู Dropdown และเส้นทางส่วนตัวถูกป้องกัน 3 ชั้นตาม `docs/auth.md` รวมแผนตั้งค่า MongoDB เดิมไว้เป็นส่วนที่ 1
**นอกขอบเขต:** เลือก handle หลังสมัคร (ฟีเจอร์ถัดไป — ตอนนี้สมัครเสร็จไป `/dashboard`), ยืนยันอีเมล, ลืมรหัสผ่าน, OAuth, เนื้อหาจริงของ Dashboard, ตั้งค่า production/deploy

## ไฟล์

### ส่วนที่ 1 — ฐานข้อมูล (จากแผน MongoDB ที่อนุมัติแล้ว)
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `package.json` | เพิ่ม `mongoose` ^9.13.2, `server-only`; script `"db:check": "node --env-file=.env.local scripts/check-db.ts"` |
| สร้าง | `lib/db/connect-db.ts` | `import "server-only"` + `connectDb()` ตาม `docs/database.md` (แคชบน `globalThis`, `bufferCommands: false`, ล้าง promise เมื่อล้มเหลว, throw ถ้าไม่มี `MONGODB_URI`) |
| สร้าง | `scripts/check-db.ts` | ping DB → พิมพ์ `MongoDB connected: <db>`; ล้มเหลว = พิมพ์ error (ไม่พิมพ์ URI) exit 1; `serverSelectionTimeoutMS: 5000` |
| สร้าง | `.env.example` | `MONGODB_URI=`, `AUTH_SECRET=`, `AUTH_URL=`, `AUTH_TRUST_HOST=` พร้อมคำอธิบาย ไม่มีค่าจริง |
| แก้ไข | `.gitignore` | เพิ่ม `!.env.example` |

### ส่วนที่ 2 — โมเดล, validation, helpers
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `package.json` | เพิ่ม `next-auth@5.0.0-beta.32` (pin เพราะเป็น beta), `@node-rs/argon2`, `zod` |
| สร้าง | `lib/db/models/user.ts` | `UserModel`: `email` (required, unique, lowercase, trim, max 254), `passwordHash` (required, `select: false`), `handle` (ไม่บังคับ — ฟีเจอร์ถัดไป; unique แบบ `partialFilterExpression` เมื่อมีค่า), `{ strict: true, timestamps: true }` |
| สร้าง | `lib/db/models/rate-limit.ts` | `RateLimitModel`: `key` (unique), `count`, `expiresAt` (TTL index `expires: 0`) |
| สร้าง | `lib/types/action-result.ts` | `ActionResult<TData, TField>` ตาม `docs/errors-and-validation.md` |
| สร้าง | `lib/types/next-auth.d.ts` | module augmentation: `Session.user.id: string`, `JWT.id` |
| สร้าง | `lib/validation/auth.ts` | `emailSchema` (trim, lowercase, `z.email()`), `passwordSchema` (8–128 ตัว), `signUpSchema` (+ `confirmPassword` ต้องตรงกัน → error ที่ช่อง `confirmPassword`), `signInSchema` — ข้อความ error ภาษาไทย |
| สร้าง | `lib/auth/password.ts` | `hashPassword()` / `verifyPassword()` ด้วย argon2id (`@node-rs/argon2`) + `verifyAgainstDummyHash()` กัน timing attack ตอนไม่พบผู้ใช้ |
| สร้าง | `lib/auth/client-ip.ts` | `getClientIp(headers)` จาก `x-forwarded-for` (ตัวแรก) / `x-real-ip`, fallback `"unknown"` |
| สร้าง | `lib/rate-limit/consume-rate-limit.ts` | `consumeRateLimit(key, { limit, windowMs })` → `{ allowed, retryAfterSeconds }` ด้วย `updateOne` แบบ pipeline + upsert (atomic: หมดอายุแล้วเริ่มนับใหม่) — ค่าคงที่ `SIGN_IN_LIMIT` (5 ครั้ง/15 นาที ต่อ IP+อีเมล), `SIGN_UP_LIMIT` (5 ครั้ง/ชั่วโมง ต่อ IP) |

### ส่วนที่ 3 — NextAuth และการป้องกันเส้นทาง
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `lib/auth/auth.config.ts` | config ที่ไม่แตะ DB: `pages: { signIn: "/sign-in" }`, `session: { strategy: "jwt" }`, callbacks `jwt` (ใส่ `token.id`) / `session` (ใส่ `session.user.id`), `providers: []` |
| สร้าง | `lib/auth/auth.ts` | `NextAuth({ ...authConfig, providers: [Credentials({ authorize })] })` → export `handlers, auth, signIn, signOut`; `authorize`: Zod → rate limit (IP จาก `request`) → หา user `+passwordHash` → verify → คืน `{ id, email }` เท่านั้น; ผิด = `null`, เกินลิมิต = throw `RateLimitedError extends CredentialsSignin` (`code = "rate_limited"`) |
| สร้าง | `lib/auth/require-user-id.ts` | ตาม `docs/auth.md` |
| สร้าง | `app/api/auth/[...nextauth]/route.ts` | `export const { GET, POST } = handlers` |
| สร้าง | `proxy.ts` | ตามโครงใน `docs/auth.md` ใช้ `NextAuth(authConfig).auth` (ไม่ดึง Mongoose/argon2 เข้า proxy); allowlist `/`, `/user/[handle]`, `/sign-in`, `/sign-up`; ผู้ที่ล็อกอินแล้วเปิด `/sign-in` หรือ `/sign-up` → `/dashboard` |

### ส่วนที่ 4 — Server Actions
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `lib/actions/auth.ts` | `"use server"`: `signUp(_prev, formData): Promise<ActionResult<void, "email" \| "password" \| "confirmPassword">>` → Zod → rate limit IP → `connectDb` → hash → `UserModel.create` (E11000 → fieldError email "อีเมลนี้ถูกใช้แล้ว") → `signIn("credentials", { redirectTo: "/dashboard" })`; `signInWithCredentials(_prev, formData)` → Zod → `signIn(..., { redirectTo: safeCallbackUrl })`, จับ `AuthError` → `formError` ("อีเมลหรือรหัสผ่านไม่ถูกต้อง" / "ลองหลายครั้งเกินไป กรุณารอสักครู่"), error อื่น (รวม redirect) rethrow; `signOutAction()` → `signOut({ redirectTo: "/" })` |
| สร้าง | `lib/auth/safe-callback-url.ts` | รับเฉพาะ path ภายใน (`/` นำหน้า ไม่ใช่ `//` หรือ `/\`) ไม่งั้นได้ `/dashboard` |

### ส่วนที่ 5 — หน้าและ UI
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `app/(auth)/layout.tsx` | เลย์เอาต์ฟอร์มกลางจอแบบหน้า Welcome ใน `docs/ui.md` (Logo ลิงก์กลับ `/`, กล่องกว้างสุด 520px) |
| สร้าง | `app/(auth)/sign-in/page.tsx` | H1 "เข้าสู่ระบบ" + `<Suspense>` รอบฟอร์ม (อ่าน `searchParams.callbackUrl`) + ลิงก์ "ยังไม่มีบัญชี? สมัครฟรี" |
| สร้าง | `app/(auth)/sign-up/page.tsx` | H1 "สร้างบัญชี Linkbase" + ฟอร์ม + ลิงก์ "มีบัญชีแล้ว? เข้าสู่ระบบ" (รับ `?handle=` ได้แต่ยังไม่ใช้ — ฟีเจอร์ถัดไป) |
| สร้าง | `components/auth/sign-in-form.tsx` | `"use client"`, `useActionState(signInWithCredentials)`, TextField email/password (`autoComplete` ถูกต้อง), formError `role="alert"`, ปุ่ม block rounded disabled ขณะ pending |
| สร้าง | `components/auth/sign-up-form.tsx` | เหมือนกัน 3 ช่อง, fieldErrors ผูก `aria-invalid`/`aria-describedby` ผ่าน `TextField error`, `autoComplete="new-password"` |
| สร้าง | `components/auth/account-nav.tsx` | Server Component: `await auth()` → มีเซสชัน = `<UserMenu email />`, ไม่มี = ลิงก์ "เข้าสู่ระบบ" + ปุ่ม "สมัครฟรี" (`/sign-up`) |
| สร้าง | `components/auth/user-menu.tsx` | `"use client"` disclosure: ปุ่ม Avatar `xs` (`aria-expanded`, `aria-controls`, label "เมนูบัญชี") → แผง `bg-surface-card rounded-lg shadow-float`: อีเมล (ข้อความ), ลิงก์ "แดชบอร์ด", ปุ่ม "ออกจากระบบ" (`<form action={signOutAction}>`); ปิดด้วย Escape (คืนโฟกัสปุ่ม) และคลิกนอกเมนู; ทุกรายการสูง ≥ 44px |
| แก้ไข | `components/landing/hero-section.tsx` | แทน nav เดิมด้วย `<Suspense fallback={...ที่ว่างขนาดเท่ากัน}><AccountNav /></Suspense>` |
| แก้ไข | `components/landing/handle-signup-form.tsx` | `action="/sign-up"` |
| สร้าง | `app/(dashboard)/layout.tsx` | แถบบน: Logo + `<Suspense><AccountNav /></Suspense>` |
| สร้าง | `app/(dashboard)/dashboard/page.tsx` | หน้าชั่วคราว: `<Suspense>` → `requireUserId()` → "ยินดีต้อนรับ <อีเมล>" (เนื้อหาจริงเป็นฟีเจอร์ภายหลัง) |

### ส่วนที่ 6 — เอกสาร
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `docs/auth.md` | Provider = Credentials, Adapter = ไม่ใช้ (JWT), แยก `auth.config.ts`, hashing argon2id, `/sign-up`, ไฟล์ใหม่ |
| แก้ไข | `docs/routing.md` | เพิ่ม `/sign-up` ในแผนผังและ allowlist |
| แก้ไข | `docs/architecture.md` | ตำแหน่ง Server Actions = `lib/actions/<feature>.ts` (แทน TBD), เพิ่ม `lib/rate-limit/` |
| แก้ไข | `docs/security.md` | ค่า rate limit จริง + store = MongoDB TTL, ข้อควรระวังเรื่องเชื่อ `x-forwarded-for` (ต้องอยู่หลัง proxy ที่ตั้ง header เอง), ลบหมายเหตุ `.gitignore` |
| แก้ไข | `docs/database.md` | `import "server-only"`, `npm run db:check`, รายการโมเดล User/RateLimit |

## หมายเหตุทางเทคนิค
- **คุณต้องเพิ่มเองใน `.env.local`** (hook บล็อกผม): `MONGODB_URI=...` และ `AUTH_SECRET` — รัน `npx auth secret` ซึ่งเขียนลง `.env.local` ให้เอง
- **Credentials บังคับใช้เซสชันแบบ JWT** → ไม่ต้องใช้ Adapter (ตรงกับ `docs/database.md` ที่ให้เข้าถึง DB ผ่าน Mongoose เท่านั้น)
- **Proxy แยก config** (`auth.config.ts`) เพื่อไม่ bundle Mongoose/argon2 เข้า proxy — `mongoose`, `@node-rs/argon2` อยู่ใน `serverExternalPackages` ของ Next.js 16.5 แล้ว ไม่ต้องแก้ `next.config.ts`
- **Rate limit อยู่ใน `authorize`** ไม่ใช่ใน action เพราะใครก็ POST ไป `/api/auth/callback/credentials` ตรงได้ — sign-up อยู่ใน action
- **Cache Components:** ทุกจุดที่เรียก `auth()` / อ่าน `searchParams` อยู่หลัง `<Suspense>` (`guides/authentication-with-cache-components.md`) — หน้า Landing ยังเป็น static shell มีแค่ Header ส่วนบัญชีที่ stream เข้ามา
- **ข้อความ error:** เข้าสู่ระบบผิดไม่บอกว่ามีบัญชีหรือไม่ (`docs/auth.md`); **แต่สมัครด้วยอีเมลซ้ำจะบอกว่า "อีเมลนี้ถูกใช้แล้ว"** — เปิดเผยว่ามีบัญชี (ทางเลี่ยงที่สมบูรณ์ต้องมีอีเมลยืนยัน ซึ่งอยู่นอกขอบเขต) ลดความเสี่ยงด้วย rate limit การสมัคร
- `signIn()` ใน Server Action redirect ด้วยการ throw → ต้อง rethrow ทุก error ที่ไม่ใช่ `AuthError` (`docs/errors-and-validation.md`: ห้าม `requireUserId`/redirect อยู่ใน try/catch ที่กลืน error)
- **Dropdown menu ยังไม่มีสเปกใน `docs/ui.md` (TBD)** — ใช้โทเคนที่มี (`surface-card`, `rounded-lg`, `shadow-float`, focus ring) และรูปแบบ disclosure (ไม่ใช้ `role="menu"` ที่ต้องมีปุ่มลูกศร)
- เซสชัน: ค่าเริ่มต้นของ NextAuth (30 วัน) — ยังเป็น TBD ใน `docs/auth.md`
- ดึงเอกสาร Context7 ก่อนเขียน: next-auth v5 beta (Credentials, `AuthError`, `signIn` ใน action, types), Mongoose 9 (pipeline update + upsert, TTL), Zod 4, `@node-rs/argon2`

## เอกสารอ้างอิง
- `docs/architecture.md`, `docs/database.md`, `docs/coding-standards.md`, `docs/auth.md`, `docs/routing.md`, `docs/errors-and-validation.md`, `docs/data-mutations.md`, `docs/security.md`, `docs/ui.md`, `docs/design-system.md`
- `node_modules/next/dist/docs/app/guides/authentication.md`, `.../authentication-with-cache-components.md`

## QA Scenarios
1. [Happy path] สมัครด้วย `nadia@example.com` / `correct-horse-9` ทั้งสองช่อง → ไป `/dashboard` เห็น "ยินดีต้อนรับ nadia@example.com", Header แสดง Avatar; เปิดเมนู → เห็นอีเมล, "แดชบอร์ด", "ออกจากระบบ" → กดออกจากระบบ → กลับ `/` และ Header แสดง "เข้าสู่ระบบ"/"สมัครฟรี"
2. [Auth boundary] ไม่ได้ล็อกอิน เปิด `/dashboard` → ถูกพาไป `/sign-in?callbackUrl=%2Fdashboard`; เข้าสู่ระบบสำเร็จ → กลับมา `/dashboard`
3. [Validation] สมัครด้วยรหัสผ่าน `1234567` และยืนยัน `12345678` → ช่องรหัสผ่านขึ้น "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" และช่องยืนยันขึ้น "รหัสผ่านไม่ตรงกัน" ไม่มีผู้ใช้ถูกสร้าง
4. [Validation] เข้าสู่ระบบด้วย `nadia@example.com` รหัสผิด และด้วย `ghost@example.com` (ไม่มีบัญชี) → ทั้งสองได้ข้อความเดียวกัน "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
5. [Edge case] เข้าสู่ระบบผิด 6 ครั้งติดใน 15 นาทีด้วยอีเมลเดิม → ครั้งที่ 6 ได้ "ลองหลายครั้งเกินไป กรุณารอสักครู่" แม้รหัสถูก; สมัครด้วย `Nadia@Example.com` ซ้ำ → "อีเมลนี้ถูกใช้แล้ว"
6. [Edge case] เปิด `/sign-in?callbackUrl=https://evil.example` แล้วเข้าสู่ระบบ → ไป `/dashboard` ไม่ออกนอกแอป; ล็อกอินอยู่แล้วเปิด `/sign-up` → ถูกพาไป `/dashboard`
