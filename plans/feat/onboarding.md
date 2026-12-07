# แผน: Onboarding — เลือกชื่อผู้ใช้ (หน้า Welcome)

## เป้าหมาย
หลังสมัครสมาชิก ผู้ใช้ต้องเลือกชื่อผู้ใช้ (`handle`) ที่หน้า `/welcome` ก่อน ตามดีไซน์ "Welcome · เลือกชื่อผู้ใช้"
- **กฎของชื่อ:** ไม่ซ้ำ ยาว 3–30 ตัว ใช้ได้เฉพาะ `a–z 0–9 - _`
- **ตรวจชื่อว่างแบบ live:** แสดง ✓ "ว่างอยู่" หรือ "มีคนใช้แล้ว" พร้อมชิปชื่อแนะนำ
- **ช่องติ๊กรับข่าวสาร:** ไม่ติ๊กไว้ก่อน
- **ตัวอย่างโปรไฟล์ฝั่งขวา:** อัปเดตตามที่พิมพ์
- **บันทึกแล้ว:** ไป `/dashboard`
- **ยังไม่มี handle:** ทุกเส้นทางที่ต้องเข้าสู่ระบบจะพากลับมา `/welcome`
- **หน้า `/user/[handle]` แบบขั้นต่ำ:** แสดง Avatar และ @handle อ่านข้อมูลผ่านแคชที่มี tag

**นอกขอบเขต:**
- เปลี่ยน handle ภายหลัง
- หน้า "เรียบร้อย!" ในดีไซน์ (ผู้ใช้ขอให้ไป `/dashboard` ทันที)
- ลิงก์และโมเดล Link
- ชื่อสงวน เช่น `admin`
- ระบบส่งอีเมลข่าวสาร
- Dark theme ของแผงสี mustard (TBD ใน design-system)

## ไฟล์

### ข้อมูลและ validation
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `lib/validation/handle-rules.ts` | ไฟล์ pure ไม่มี zod ใช้ได้ทั้ง client และ server: `HANDLE_MIN = 3`, `HANDLE_MAX = 30`, `HANDLE_PATTERN = /^[a-z0-9_-]+$/`, `normalizeHandleInput(s)` (ตัวพิมพ์เล็ก ตัดช่องว่าง ตัดที่ 30 ตัว) และ `getHandleFormatError(h): string \| null` (ข้อความไทย) |
| สร้าง | `lib/validation/handle.ts` | `handleSchema` ใช้ zod: trim → lowercase → `superRefine` ด้วย `getHandleFormatError`; `setHandleSchema` = `{ handle, marketingOptIn }` (checkbox `"on"` → boolean) |
| แก้ไข | `lib/db/models/user.ts` | เพิ่ม `match` ให้ handle (regex เดียวกัน) และ `marketingOptIn: { type: Boolean, default: false }`, `marketingOptInAt: Date`; คง partial unique index บน `handle` ไว้ |
| สร้าง | `lib/data/cache-tags.ts` | `publicProfileTag(userId)`, `publicProfileHandleTag(handle)` ตาม `docs/data-fetching.md` |
| สร้าง | `lib/data/public-profile.ts` | `getPublicProfile(handle)`: `"use cache"` + `cacheLife("max")` + `cacheTag` ทั้งสองแบบ → `{ handle } \| null`; query `{ handle: { $eq: h, $type: "string" } }` ให้ตรงกับ filter ของ partial index |
| แก้ไข | `lib/rate-limit/consume-rate-limit.ts` | เพิ่ม `HANDLE_CHECK_LIMIT` (60 ครั้ง/นาที ต่อ userId) |

### Auth และการบังคับ onboarding
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `lib/auth/auth.ts` | `authorize` คืน `{ id, email, handle }`; override callback `jwt` ในไฟล์นี้ (config เต็มที่ใช้ DB ได้) ให้ `trigger === "update"` อ่าน handle ใหม่จาก DB ด้วย `token.id` โดยไม่เชื่อ payload จาก client; export `unstable_update` เพิ่ม |
| แก้ไข | `lib/auth/auth.config.ts` | `jwt` ใส่ `token.handle` ตอน sign-in; `session` ใส่ `session.user.handle` (string หรือ null) |
| แก้ไข | `lib/types/next-auth.d.ts` | `Session.user.handle: string \| null`, `User.handle?` |
| แก้ไข | `proxy.ts` | ล็อกอินแล้ว + ไม่มี handle + ไม่ใช่ `/welcome` หรือเส้นทางสาธารณะ → `/welcome`; มี handle + เปิด `/welcome` → `/dashboard`; ล็อกอินแล้วเปิด `/sign-in` หรือ `/sign-up` → `/welcome` หรือ `/dashboard` ตามสถานะ |
| แก้ไข | `lib/auth/require-user-id.ts` | เพิ่ม `requireOnboardedUser()`: ถ้าไม่มี `session.user.handle` → `redirect("/welcome")` แล้วคืน `{ userId, handle }` |
| แก้ไข | `app/(dashboard)/dashboard/page.tsx` | ใช้ `requireOnboardedUser()` เป็นชั้นที่ 2 (ไม่พึ่ง proxy อย่างเดียว) |

### Server Actions
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `lib/actions/onboarding.ts` | `checkHandleAvailability(handle)`: `requireUserId` → Zod → rate limit → `exists` → `ActionResult<{ available, suggestions }>`; suggestions สร้างจาก base + `-th`, `_official`, `-page`, base+ตัวเลข แล้วกรองตัวที่ว่างด้วย query `$in` ครั้งเดียว (สูงสุด 3 ชื่อ) |
| สร้าง | (ไฟล์เดียวกัน) | `setHandle(_prev, formData)`: `requireUserId` → Zod → rate limit → `updateOne({ _id: userId, handle: { $exists: false } }, { $set: { handle, marketingOptIn, marketingOptInAt? } }, { runValidators: true })` แล้วจัดการผล:<br>• E11000 → `fieldErrors.handle = ["linkbase.ee/x มีคนใช้แล้ว"]` + `suggestions`<br>• ไม่ match (ตั้งชื่อไว้แล้ว) → ข้ามไป redirect<br>• สำเร็จ → `unstable_update({})` → `revalidateTag(publicProfileTag(userId), "max")` + `revalidateTag(publicProfileHandleTag(handle), "max")` + `revalidatePath("/dashboard")` → `redirect("/dashboard")` |
| แก้ไข | `lib/actions/auth.ts` | `signUp` เปลี่ยน `redirectTo` เป็น `/welcome` และพก `?handle=` ไปด้วยถ้าค่าที่ส่งมาจาก Landing ผ่านกฎ |

### หน้าและ UI
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `app/(onboarding)/welcome/page.tsx` | `<Suspense>` → `connection()` + `requireUserId()` แล้วอ่าน handle จาก DB (ถ้ามีแล้ว → `/dashboard` กัน token เก่า) และอ่าน `?handle=` ที่ผ่านกฎ เป็นค่าเริ่มต้น → `<WelcomeScreen initialHandle />` |
| สร้าง | `components/onboarding/welcome-screen.tsx` | `"use client"` เลย์เอาต์สองฝั่งตามดีไซน์และ `docs/ui.md` §2<br>• ฝั่งฟอร์ม `flex-[1_1_560px] min-w-0`: Logo, H1 `font-display` "ยินดีต้อนรับสู่ Linkbase!", คำอธิบาย, `HandleForm`, กฎชื่อ "ใช้ได้ 3–30 ตัว: a–z, 0–9, ขีดกลาง (-) และขีดล่าง (_)" + ลิงก์ช่วยเหลือ `href="#"`<br>• ฝั่งตัวอย่าง `aside` `bg-mustard text-ink` ซ่อนเมื่อจอ < 900px (`hidden min-[900px]:flex`) |
| สร้าง | `components/onboarding/handle-form.tsx` | `"use client"`<br>• `useActionState(setHandle)` และ `TextField prefix="linkbase.ee/"` (`autoComplete="username"`, `autoCapitalize="none"`, `spellCheck={false}`, `maxLength={30}`)<br>• ตรวจรูปแบบทันที แล้ว debounce 400ms → `checkHandleAvailability` ใน `useTransition` และไม่สนผลที่มาช้ากว่าค่าปัจจุบัน<br>• บรรทัด ✓ `role="status"` `text-success`<br>• ชิปชื่อแนะนำเป็น `<button type="button">` `rounded-full bg-surface-muted min-h-11`<br>• checkbox รับข่าวสารผูกกับ `<label>` จริง ไม่ติ๊กไว้ก่อน<br>• `Button primary lg rounded block` disabled จนกว่าชื่อจะว่าง<br>• ส่ง `onHandleChange` ให้ตัวอย่าง |
| สร้าง | `components/onboarding/profile-preview.tsx` | `UrlPill`, `PhoneFrame width={300} footer={false}`, `ProfileHeader name="@handle" avatarSize="md" headingLevel="p"` และ `LinkButton` 3 ปุ่ม (`onMore={false}`) |
| สร้าง | `components/ui/url-pill.tsx` | ตามสเปก UrlPill ใน `docs/ui.md`; ปุ่มแชร์แสดงเฉพาะเมื่อส่ง `onShare` |
| แก้ไข | `components/ui/icon.tsx` | เพิ่มไอคอน `check` (ใช้กับบรรทัด ✓) |
| สร้าง | `app/user/[handle]/page.tsx` | `<Suspense>` → อ่าน `params` → ตรวจรูปแบบ (ไม่ผ่าน → `notFound()`) → `getPublicProfile` → ไม่พบ → `notFound()`; แสดง `ProfileHeader` (h1, @handle) กลางจอ `max-w-profile` |
| แก้ไข | `app/(auth)/sign-up/page.tsx`, `components/auth/sign-up-form.tsx` | ส่ง `?handle=` จาก Landing ต่อเป็น hidden input |

### เอกสาร
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `docs/routing.md`, `docs/auth.md` | เพิ่ม `/welcome` (route group `(onboarding)`) และกฎ redirect ของ onboarding ทั้งใน proxy และ `requireOnboardedUser()` |
| แก้ไข | `docs/database.md`, `docs/ui.md` | กฎชื่อผู้ใช้จริงคือ `a–z 0–9 - _` (แทน TBD และกฎ `.` ใน mockup), ฟิลด์ `marketingOptIn`, index |
| แก้ไข | `docs/security.md` | ตาราง rate limit: ตรวจชื่อว่าง/ตั้งชื่อ 60 ครั้ง/นาที ต่อ userId |
| แก้ไข | `docs/data-fetching.md` | `lib/data/` มีไฟล์จริงแล้ว และ query ใส่ `$type` ให้ตรงกับ partial index |

## หมายเหตุทางเทคนิค
- **กฎชื่อขัดกับดีไซน์และเอกสาร:** ดีไซน์และเอกสารใช้ `a–z 0–9 . _` และห้ามขึ้นต้นหรือลงท้ายด้วย `.` / `_` แต่ผู้ใช้กำหนดเป็น `a–z 0–9 - _` แผนนี้ยึดตามผู้ใช้ ไม่มีกฎขึ้นต้น/ลงท้าย และจะแก้เอกสารให้ตรงกัน
- **ข้อความใน token:** proxy ห้าม query DB (`docs/auth.md`) จึงเก็บ `handle` ไว้ใน JWT และ token ถูกตั้งค่าฝั่งเซิร์ฟเวอร์เท่านั้น
  - **ตอนเข้าสู่ระบบ:** ได้ handle จาก `authorize`
  - **หลังตั้งชื่อ:** ใช้ `unstable_update` ซึ่งอ่านค่าใหม่จาก DB ใน `jwt` callback ไม่ใช้ข้อมูลจาก client
  - **token เก่าตอนเข้าหน้า `/welcome`:** หน้าเช็ก DB อีกครั้ง ถ้ามี handle อยู่แล้วจะพาไป `/dashboard`
- **`unstable_update` เป็น API ที่ยัง unstable:** ตรวจแล้วจาก Context7 และ `node_modules/next-auth/index.d.ts` ว่ามีอยู่ใน beta.32 ถ้าเรียกแล้วไม่ทำงานใน Server Action จะหยุดถามก่อน ไม่เปลี่ยนแนวทางเอง
- **`checkHandleAvailability` เป็น Server Action ที่อ่านอย่างเดียว:** ไม่ตรงกับหลัก "อ่านผ่าน Server Components" แต่จำเป็นต้องเรียกจาก client แบบ interactive และห้ามใช้ API routes ตาม `docs/routing.md` จึงใส่ `requireUserId` และ rate limit ไว้
- **ตั้งชื่อแข่งกัน:** ป้องกันด้วย unique index (E11000) และใช้ filter `handle: { $exists: false }` ทำให้ตั้งชื่อได้ครั้งเดียว
- **Index:** ใช้ partial unique index เดิม `{ handle: 1 }` ที่มี filter `{ handle: { $type: "string" } }`
  - ใช้ได้ทั้งกันชื่อซ้ำและค้นหาโปรไฟล์ เพราะผู้ใช้ที่ยังไม่ตั้งชื่อไม่มีฟิลด์นี้
  - query ของโปรไฟล์ใส่ `$type: "string"` ให้ตรงกับ filter เพื่อให้ planner ใช้ partial index ได้แน่นอน จะตรวจด้วย `explain()` ระหว่าง QA
  - **ไม่เพิ่ม `index: true` ซ้ำ** ซึ่งขัดกับตัวอักษรของ `docs/database.md` แต่ตรงเจตนา เพราะ unique index ใช้ค้นหาได้อยู่แล้ว
- **Cache tags:** ตั้ง handle แล้วเรียก `revalidateTag` ตามตาราง Mutation ใน `docs/data-mutations.md` เพื่อล้างผล `null` ที่แคชไว้ของชื่อนั้นด้วย
- **Cache Components:**
  - `/welcome` และ `/user/[handle]` อ่าน `auth()`, `searchParams` และ `params` หลัง `<Suspense>` ทั้งหมด
  - `/welcome` เรียก `connection()` ก่อน `auth()` เหมือน `AccountNav`
- **ตัวอย่างโปรไฟล์ฝั่งขวา:** ข้อความที่ผู้ใช้พิมพ์แสดงผ่าน React เท่านั้น จึงถูก escape เอง

## เอกสารอ้างอิง
- `docs/architecture.md`, `docs/database.md`, `docs/coding-standards.md`
- `docs/auth.md`, `docs/routing.md`, `docs/data-fetching.md`, `docs/data-mutations.md`, `docs/errors-and-validation.md`, `docs/security.md`
- `docs/ui.md` (§2 Welcome, TextField, UrlPill), `docs/design-system.md` (mustard + ink 7:1)
- `node_modules/next/dist/docs/app/guides/authentication-with-cache-components.md`, `.../api-reference/functions/connection.md`

## QA Scenarios
1. [Happy path] สมัคร `nadia@example.com` → ไป `/welcome` → พิมพ์ `Nadia_Makes` → ช่องกรอกกลายเป็น `nadia_makes`, ✓ "ว่างอยู่", ตัวอย่างแสดง `linkbase.ee/nadia_makes` → ติ๊กรับข่าวสาร → กดดำเนินการต่อ → ไป `/dashboard` → เปิด `/user/nadia_makes` เห็น @nadia_makes
2. [Auth boundary] ผู้ใช้ที่ยังไม่มี handle เปิด `/dashboard` → ถูกพาไป `/welcome`; หลังตั้งชื่อแล้วเปิด `/welcome` → ถูกพาไป `/dashboard`; ยังไม่ล็อกอินเปิด `/welcome` → `/sign-in?callbackUrl=%2Fwelcome`
3. [Validation] พิมพ์ `ab` → "ต้องมีอย่างน้อย 3 ตัวอักษร"; พิมพ์ `nadia.makes` → error เรื่องอักขระที่ใช้ได้; ปุ่มดำเนินการต่อ disabled ทั้งสองกรณี; ส่งฟอร์มตรงด้วย `handle=a b` → ได้ fieldError และ DB ไม่เปลี่ยน
4. [Edge case] ผู้ใช้ A ตั้ง `nadia_makes` แล้ว ผู้ใช้ B พิมพ์ `nadia_makes` → "linkbase.ee/nadia_makes มีคนใช้แล้ว" พร้อมชิปแนะนำ 1–3 ชื่อ → กดชิปแล้วส่ง → สำเร็จ
5. [Edge case] จาก Landing ส่ง `?handle=nadia` → สมัคร → `/welcome` เติม `nadia` ไว้ให้แล้ว; เปิด `/user/ghost-handle` ที่ไม่มีอยู่ → 404
