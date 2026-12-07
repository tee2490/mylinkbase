# แผน: Dashboard — จัดการลิงก์ (เพิ่ม / แก้ไขในแถว / ลบ / เปิด-ปิด)

## เป้าหมาย
หน้า `/dashboard` ตามดีไซน์ "Linkbase — แดชบอร์ด" (เลย์เอาต์หลัก) ผู้ใช้ที่ตั้งชื่อผู้ใช้แล้วจัดการลิงก์ของตัวเองได้:
- **เพิ่มลิงก์:** ผ่าน Dialog
  - **ชื่อ:** ต้องกรอก ยาว 1–100 ตัว
  - **URL:** ต้องกรอก และต้องเป็น http/https ที่ถูกต้อง
  - ลิงก์ใหม่แสดงในรายการทันที (ใหม่สุดอยู่บน)
- **แก้ไข:** ในแถวโดยตรง (inline) ใช้กฎตรวจสอบเดียวกับการเพิ่ม
- **ลบ:** ต้องยืนยันใน Dialog ก่อน
- **เปิด/ปิดการแสดงลิงก์:** ด้วย Toggle ในแถว
- **ตัวอย่างสดใน PhoneFrame:** อัปเดตตามรายการ
- **หน้าโปรไฟล์ `/user/[handle]`:** แสดงลิงก์ที่เปิดอยู่

**นอกขอบเขต:**
- ส่วนของดีไซน์ที่ยังไม่มีฟังก์ชันรองรับ ไม่ใส่เลย: PromoBanner, NavRail, แท็บร้านค้า, คอลเลกชันใหม่, เลือกหลายรายการ, ลิงก์ที่เก็บไว้, ไอคอนโซเชียล, สวิตช์ส่วนท้าย Pro
- จำนวนคลิก, การเรียงลำดับแบบลาก และ thumbnail

## ไฟล์

### ข้อมูลและ validation
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `lib/validation/link-url.ts` | ไฟล์ pure ไม่มี zod: `LINK_TITLE_MAX = 100`, `LINK_URL_MAX = 2048`, `toSafeHref(url): string \| null` (ผ่านเฉพาะ `http:` / `https:`) และ `getLinkDomain(url)` (hostname ไม่มี `www.`) |
| สร้าง | `lib/validation/link.ts` | ข้อความ error ภาษาไทยทั้งหมด<br>• `linkInputSchema`:<br>&nbsp;&nbsp;– `title`: trim, 1–100 ("กรุณากรอกชื่อลิงก์" / "ชื่อลิงก์ยาวเกิน 100 ตัวอักษร")<br>&nbsp;&nbsp;– `url`: trim, ว่าง → "กรุณากรอก URL", ยาวไม่เกิน 2048, `z.httpUrl()` → "URL ไม่ถูกต้อง ต้องขึ้นต้นด้วย http:// หรือ https:// เช่น https://youtube.com/@you"<br>• `linkIdSchema`: ObjectId 24 ตัว hex<br>• `updateLinkSchema`: `linkInputSchema` + `linkId`<br>• `toggleLinkSchema`: `{ linkId, enabled: boolean }` |
| สร้าง | `lib/db/models/link.ts` | ฟิลด์ `userId` (ObjectId ref User, required), `title` (trim, max 100), `url` (trim, max 2048, `match` http/https), `enabled` (default true) พร้อม strict และ timestamps<br>Index: `{ userId: 1, createdAt: -1 }` |
| สร้าง | `lib/data/links.ts` | `getMyLinks = cache(async () => …)` ตาม `docs/data-fetching.md`:<br>• `requireUserId()` แล้ว `find({ userId })`<br>• `.sort({ createdAt: -1 })` และ `.select("title url enabled")`<br>• คืน DTO `{ id, title, url, enabled, domain }` |
| แก้ไข | `lib/data/public-profile.ts` | `PublicProfile` เพิ่ม `links: { id, title, url }[]` เฉพาะ `enabled: true` เรียงใหม่สุดก่อน ใช้ tag เดิม (`publicProfileTag(userId)`) |
| แก้ไข | `lib/rate-limit/consume-rate-limit.ts` | `LINK_CREATE_LIMIT` = 30 ครั้ง / 10 นาที ต่อ userId |

### Server Actions
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| สร้าง | `lib/actions/links.ts` | ทุกตัวทำ 5 ขั้นตอน: `requireUserId` → Zod → จำกัดด้วย `userId` → เขียน → `revalidateTag(publicProfileTag(userId), "max")` + `revalidatePath("/dashboard")` และคืน `ActionResult`<br>• `createLink(prev, formData)` — rate limit แล้ว `create`<br>• `updateLink(prev, formData)` — `updateOne({ _id, userId }, …, { runValidators: true })`; `matchedCount 0` → formError "ไม่พบลิงก์นี้"<br>• `deleteLink(linkId)` — `deleteOne({ _id, userId })`; `deletedCount 0` → "ไม่พบลิงก์นี้"<br>• `toggleLinkVisibility(linkId, enabled)` |

### หน้าและคอมโพเนนต์
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `app/(dashboard)/layout.tsx` | แถบบนตามดีไซน์:<br>• Logo `markOnly` ลิงก์ไป `/dashboard`<br>• `UrlPill` `linkbase.ee/<handle>` ตรงกลาง ใน `<Suspense>`<br>• `AccountNav` (UserMenu เดิม) โดยปุ่ม Avatar ใช้ชื่อ handle<br>• พื้นหลัง `bg-surface-muted` และเนื้อหา `max-w-[1400px]` ไม่มี padding/กรอบของ main เดิม |
| แก้ไข | `components/auth/account-nav.tsx`, `user-menu.tsx` | ส่ง `name` (handle หรืออีเมล) ให้ Avatar — แก้เฉพาะ props |
| แก้ไข | `app/(dashboard)/dashboard/page.tsx` | `<Suspense>` → `connection()` → `requireOnboardedUser()` + `getMyLinks()` (`Promise.all`) → `<DashboardEditor handle links />` |
| สร้าง | `components/dashboard/dashboard-editor.tsx` | `"use client"` สองคอลัมน์ตาม `docs/ui.md` §3 (`flex-[1_1_480px] max-w-[720px]` + ตัวอย่าง 360px/300px `sticky top-6`; จอ < 700px ตัวอย่างอยู่ใต้แผง พร้อมปุ่มลอย "ดูตัวอย่าง" `#preview`)<br>• `useOptimistic` สำหรับ toggle และการลบ<br>• แผง: H1 "เนื้อหา", Avatar lg + @handle, ปุ่ม `primary lg` "เพิ่มลิงก์" (ไอคอน plus), รายการ `LinkRow`<br>• ไม่มีลิงก์ → ข้อความว่าง "ยังไม่มีลิงก์ เพิ่มลิงก์แรกของคุณ" |
| สร้าง | `components/dashboard/add-link-dialog.tsx` | `Dialog` + ฟอร์ม `useActionState(createLink)`:<br>• `TextField` "ชื่อลิงก์" (placeholder "เช่น ช่อง YouTube ของฉัน") และ "URL" (`type=url`, `inputMode=url`, placeholder "https://")<br>• ปุ่ม ยกเลิก (ghost) / เพิ่มลิงก์ (primary)<br>• สำเร็จ → ปิด Dialog, ล้างฟอร์ม และโฟกัสกลับปุ่มเพิ่มลิงก์ |
| สร้าง | `components/dashboard/link-row.tsx` | โหมดดู = `LinkCard` (ชื่อ, โดเมน, Toggle, เมนู ⋮)<br>โหมดแก้ไข = ฟอร์ม inline ในกรอบเดียวกัน:<br>• TextField ชื่อ + URL และปุ่ม ยกเลิก / บันทึก ด้วย `useActionState(updateLink)` และ hidden `linkId`<br>• Esc ยกเลิก; สำเร็จ → กลับโหมดดู โฟกัสปุ่ม ⋮ |
| สร้าง | `components/dashboard/link-row-menu.tsx` | เมนู disclosure ของปุ่ม ⋮ (รูปแบบเดียวกับ `UserMenu`: `aria-expanded`, ปิดด้วย Esc/คลิกนอก) มีรายการ "แก้ไข" และ "ลบ" |
| สร้าง | `components/dashboard/delete-link-dialog.tsx` | `Dialog` "ลบลิงก์นี้?" แสดงชื่อลิงก์ ปุ่ม ยกเลิก / ลบลิงก์ → `deleteLink`; error → `role="alert"` |
| สร้าง | `components/dashboard/live-preview.tsx` | `aside#preview` "ตัวอย่างหน้าโปรไฟล์แบบสด":<br>• จุดสี `success` + "ตัวอย่างสด · อัปเดตทันทีที่คุณแก้ไข"<br>• `PhoneFrame` (`footer={false}`) + `ProfileHeader` (`headingLevel="p"`) + `LinkButton` ของลิงก์ที่เปิดอยู่ (ไม่มี href) หรือ "ยังไม่มีลิงก์ที่แสดงอยู่"<br>• ปุ่ม secondary "เปิดหน้าจริง" → `/user/<handle>` |
| สร้าง | `components/ui/dialog.tsx` | `<dialog>` + `showModal()` (โฟกัสถูกกักไว้ในกล่องและคืนกลับเองตอนปิด)<br>• props `open`, `onClose`, `title`, `description?`, `children`<br>• ปิดเมื่อกด Esc (event `cancel`) หรือคลิกฉากหลัง<br>• `aria-labelledby` ผูกกับหัวเรื่อง<br>• สไตล์ `rounded-3xl bg-surface p-6 shadow-float w-[min(480px,calc(100vw-32px))] backdrop:bg-backdrop` |
| สร้าง | `components/ui/toggle.tsx` | ตามสเปก Toggle ใน `docs/ui.md` (`role="switch"`, `aria-checked`, `label` บังคับ) |
| สร้าง | `components/ui/link-card.tsx` | ตามสเปก LinkCard:<br>• ไอคอน 48px, ชื่อ `truncate` (จอ < 1024 ใช้ `line-clamp-2`), เมตาเป็นโดเมน, สถานะปิดตามสเปก<br>• ช่องท้ายแถวรับ `toggle` + `actions` (ReactNode) |
| แก้ไข | `components/ui/link-button.tsx` | เมื่อมี `href` ใส่ `target="_blank" rel="noopener noreferrer"` (`docs/security.md`) |
| แก้ไข | `components/ui/icon.tsx` | เพิ่ม `plus`, `external` (มีในรายการไอคอนของ `docs/ui.md` แต่ยังไม่มีในโค้ด) |
| แก้ไข | `app/user/[handle]/page.tsx` | ใต้ `ProfileHeader` แสดง `<nav aria-label="ลิงก์"><ul>` ของ `LinkButton` `gap-3`; href ผ่าน `toSafeHref` (ไม่ผ่านกฎ = ไม่ render) |

### เอกสาร
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `docs/database.md` | โมเดล Link จริงและ compound index |
| แก้ไข | `docs/data-fetching.md` | `links.ts` มีจริงแล้ว และ DTO ของ public profile |
| แก้ไข | `docs/errors-and-validation.md` | schema ลิงก์จริง (`z.httpUrl`) |
| แก้ไข | `docs/security.md` | ตัวเลข rate limit การสร้างลิงก์ |
| แก้ไข | `docs/ui.md` | Dialog, Toggle, LinkCard (เนื้อหาเมนู ⋮ = แก้ไข/ลบ) และตัดออกจาก TBD; หน้า Dashboard ระบุส่วนที่ยังไม่ทำ |

## หมายเหตุทางเทคนิค
- **Server Actions:** ทำตาม `docs/data-mutations.md` ครบ 5 ขั้นตอน
  - `linkId` ตรวจรูปแบบด้วย Zod กัน `CastError`
  - ลิงก์ของคนอื่นและลิงก์ที่ไม่มีอยู่ตอบเหมือนกันว่า "ไม่พบลิงก์นี้" (`docs/auth.md`)
- **"แสดงทันที":**
  - เพิ่มและแก้ไข: `revalidatePath("/dashboard")` ใน action ทำให้ Server Component ส่ง `links` ใหม่มาใน response เดียวกับ action
  - toggle และลบ: ใช้ `useOptimistic` ให้ UI เปลี่ยนก่อนเซิร์ฟเวอร์ตอบ ถ้า action ล้มเหลว ค่าจะย้อนกลับเองและแสดง `role="alert"`
- **Cache:** หน้าโปรไฟล์สาธารณะแคชด้วย tag `publicProfileTag(userId)` อยู่แล้ว ทุก action ล้าง tag นี้ (ตาราง Mutation ใน `docs/data-mutations.md`)
- **ความปลอดภัยของ URL:**
  - ตอนบันทึก: ใช้ `z.httpUrl()` ซึ่งตรวจทั้ง protocol http/https และ hostname ที่เป็นโดเมน
  - ตอนแสดงผล: ตรวจซ้ำด้วย `toSafeHref`
  - ลิงก์ภายนอกใส่ `rel="noopener noreferrer"` (`docs/security.md`)
  - ข้อความทั้งหมดแสดงผ่าน React จึงถูก escape เอง
- **Index:**
  - ใช้ `{ userId: 1, createdAt: -1 }` รองรับทั้ง query ของ Dashboard และหน้าโปรไฟล์ (เรียงใหม่สุดก่อน) เพราะ prefix `userId` ใช้แทน `index: true` เดี่ยวได้
  - จึง**ไม่ใส่** `index: true` แยกบน `userId` ซึ่งต่างจากตัวอักษรของ `docs/database.md` จะบันทึกเหตุผลในเอกสาร
- **คอมโพเนนต์ที่ยังเป็น TBD ใน design system** (Modal/Dialog, Dropdown ⋮, เนื้อหาเมนู LinkCard):
  - สร้างจากโทเคนที่มีอยู่ ไม่คิดโทเคนใหม่
  - ปุ่มยืนยันลบใช้ `primary` เพราะยังไม่มี variant danger
  - จะบันทึกรูปแบบที่ใช้ลงใน `docs/ui.md`
- **ข้อขัดกับดีไซน์และเอกสาร:**
  - **ฟอร์มเพิ่มลิงก์:** ดีไซน์ใช้ฟอร์ม inline ในแผง แต่ผู้ใช้กำหนดให้เป็น Dialog จึงยึดตามผู้ใช้
  - **ข้อความ error:** ดีไซน์ใช้ "ใส่ชื่อที่จะแสดงบนปุ่ม" ส่วน `docs/errors-and-validation.md` ใช้ "กรุณากรอกชื่อลิงก์" — ยึดเอกสาร
  - **ป้ายเมตาในแถว:** ดีไซน์แสดง "N clicks · domain" แต่ยังไม่มีระบบนับคลิก จึงแสดงแค่โดเมน
- **Cache Components:** การอ่านเซสชันและข้อมูลส่วนตัวอยู่หลัง `<Suspense>` และเรียก `connection()` ก่อน `auth()` ตามแบบเดิม
- **Header:** UrlPill ใน layout อ่าน handle จากเซสชัน (ใน Suspense) เพื่อการแสดงผลเท่านั้น ไม่ใช่การป้องกันสิทธิ์ ส่วน `page.tsx` ยังเรียก `requireOnboardedUser()` เอง

## เอกสารอ้างอิง
- `docs/architecture.md`, `docs/database.md`, `docs/coding-standards.md`
- `docs/auth.md`, `docs/routing.md`, `docs/data-fetching.md`, `docs/data-mutations.md`, `docs/errors-and-validation.md`, `docs/security.md`
- `docs/ui.md` (Toggle, LinkCard, LinkButton, PhoneFrame, §3 Dashboard), `docs/design-system.md`

## QA Scenarios
1. [Happy path] ผู้ใช้ A (มีชื่อผู้ใช้ `nadia_makes`) กด "เพิ่มลิงก์" → กรอก "ช่อง YouTube ของฉัน" + `https://youtube.com/@nadia` → บันทึก → Dialog ปิด, แถวใหม่อยู่บนสุดพร้อมโดเมน `youtube.com`, ตัวอย่างสดแสดงปุ่มนั้น และ `/user/nadia_makes` มีลิงก์ที่มี `rel="noopener noreferrer"`
2. [Happy path] ผู้ใช้ A แก้ชื่อในแถวเป็น "YouTube ใหม่" → บันทึก → แถวแสดงชื่อใหม่; ปิด Toggle → ลิงก์หายจากตัวอย่างสดและจาก `/user/nadia_makes`; ลบด้วยเมนู ⋮ → กด "ยกเลิก" ลิงก์ยังอยู่ → ลบอีกครั้งแล้วยืนยัน → แถวหายไป
3. [Auth boundary] ผู้ใช้ B เรียก `updateLink` / `deleteLink` ด้วย `linkId` ของผู้ใช้ A (ส่งฟอร์มตรงด้วย id ของ A) → ได้ "ไม่พบลิงก์นี้" และลิงก์ของ A ไม่เปลี่ยน; ยังไม่ล็อกอินเปิด `/dashboard` → `/sign-in?callbackUrl=%2Fdashboard`
4. [Validation] เพิ่มลิงก์โดยเว้นว่างทั้งสองช่อง → "กรุณากรอกชื่อลิงก์" + "กรุณากรอก URL" (`aria-invalid`); ชื่อ 101 ตัว → "ชื่อลิงก์ยาวเกิน 100 ตัวอักษร"; URL `javascript:alert(1)` และ `ftp://x.com` → error URL ไม่ถูกต้อง; แก้ไข inline เป็น URL `youtube` → error เดียวกัน และข้อมูลไม่เปลี่ยน
5. [Edge case] ผู้ใช้ใหม่ที่ยังไม่มีลิงก์ → เห็นข้อความว่างและตัวอย่างสด "ยังไม่มีลิงก์ที่แสดงอยู่"; ชื่อ 100 ตัวพอดีบันทึกได้และแถวตัดข้อความโดยไม่มีแถบเลื่อนแนวนอนที่จอกว้าง 320px
