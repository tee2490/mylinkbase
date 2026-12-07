# แผน: หน้าโปรไฟล์สาธารณะ `/user/[handle]` ตามดีไซน์

## เป้าหมาย
หน้า `/user/[handle]` ตามดีไซน์ "Public profile":
- **การเข้าถึง:** เปิดได้โดยไม่ต้องเข้าสู่ระบบ
- **เนื้อหา:** ชื่อผู้ใช้ `@handle` และลิงก์ที่เปิดอยู่ทั้งหมด เรียงใหม่สุดก่อนเหมือนใน Dashboard
- **ลิงก์:** แต่ละอันเปิดในแท็บใหม่
- **ปุ่มแชร์โปรไฟล์ และปุ่ม ⋮ ของแต่ละลิงก์:** คัดลอก URL พร้อม Toast
- **ชิปโลโก้ และปุ่ม "สร้าง Linkbase ของคุณเอง":** มีครบ
- **ท้ายหน้า:** แถว "การตั้งค่าคุกกี้ · รายงาน · ความเป็นส่วนตัว"
- **handle ที่ไม่มีในระบบ:** แสดงหน้า 404 ของโปรไฟล์

**นอกขอบเขต:**
- bio และไอคอนโซเชียล (ยังไม่มีข้อมูลในระบบ)
- หน้าปลายทางของลิงก์ท้ายหน้า
- การนับคลิก
- HTTP 404 จริงผ่าน proxy (ผู้ใช้เลือก soft 404)

## ไฟล์
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `app/user/[handle]/page.tsx` | เลย์เอาต์ตาม `docs/ui.md` §4 (รายละเอียดใต้ตาราง) |
| สร้าง | `app/user/[handle]/not-found.tsx` | กล่องเดียวกับหน้าโปรไฟล์: ชิปโลโก้, H1 "ไม่พบหน้านี้", ข้อความ "ยังไม่มีใครใช้ชื่อผู้ใช้นี้ — จองชื่อนี้ได้เลย" และปุ่มดำ "สร้าง Linkbase ของคุณเอง" |
| สร้าง | `components/profile/profile-card.tsx` | Server: โครงหน้า `bg-backdrop` + กล่อง `max-w-profile` ใช้ร่วมกันระหว่าง page และ not-found |
| สร้าง | `components/profile/join-cta.tsx` | Server: ปุ่มดำ "สร้าง Linkbase ของคุณเอง" → `/sign-up` และแถวท้ายหน้า |
| สร้าง | `components/profile/profile-share.tsx` | `"use client"` (รายละเอียดใต้ตาราง) |
| แก้ไข | `components/ui/link-button.tsx` | เพิ่ม prop `moreLabel?` (ค่าเริ่มต้น "ตัวเลือกเพิ่มเติม") เพื่อให้ปุ่ม ⋮ บอกการกระทำจริงได้ — props เดิมไม่เปลี่ยน |
| แก้ไข | `docs/ui.md` | §4 หน้า Public profile: สิ่งที่สร้างแล้ว, ส่วนที่ตัดออก, Toast ที่ใช้งานจริง และหน้า 404 ของโปรไฟล์ |
| แก้ไข | `docs/routing.md` | `/user/[handle]` มี `not-found.tsx` และบันทึกว่าเป็น soft 404 (HTTP 200 + `noindex`) เพราะ Cache Components |

**`app/user/[handle]/page.tsx`**
- `generateMetadata`: title `@handle — Linkbase` จาก `getPublicProfile` ที่แคชอยู่แล้ว; ไม่พบ → title "ไม่พบหน้านี้ — Linkbase"
- **โครงหน้า:** `bg-backdrop` + กล่อง `max-w-profile rounded-3xl bg-surface-canvas shadow-float`; จอ < 640px เต็มจอไม่มีมุมและเงา
- **แถวบน:** ชิปโลโก้ 44px → `/`
- **ส่วนหัว:** `ProfileHeader` (`@handle`, avatar `lg`)
- **รายการลิงก์:** `<nav aria-label="ลิงก์ของ @handle"><ul>` เว้น `gap-3`
- **ท้ายหน้า:** `JoinCta`

**`components/profile/profile-share.tsx`**
- `ProfileShareButton`: IconButton `share` `raised` 44px "แชร์โปรไฟล์นี้"
- `ProfileLinkList`: LinkButton ต่อหนึ่งลิงก์; `onMore` คัดลอก URL ของลิงก์ และ `moreLabel` = `คัดลอกลิงก์ <title>`
- `Toast` `role="status"` หายไปเองใน 2.2 วินาที
- รับ props เฉพาะ `handle` และ `links: { id, title, href }[]` ที่ผ่าน `toSafeHref` แล้ว

## หมายเหตุทางเทคนิค
- **ข้อมูล:**
  - ใช้ `getPublicProfile(handle)` ตัวเดิม (`"use cache"` + `cacheLife("max")` + tags) ไม่แก้ query
  - ได้เฉพาะลิงก์ `enabled: true` เรียง `createdAt` ใหม่สุดก่อน
  - ฟิลด์สาธารณะเท่านั้น ไม่มี userId/อีเมล (`docs/auth.md`, `docs/data-fetching.md`)
- **การยืนยันตัวตน:** `proxy.ts` มี `/user/[^/]+` ใน `PUBLIC_PATHS` อยู่แล้ว ไม่ต้องแก้ และหน้านี้ไม่อ่านเซสชัน
- **404:**
  - คง `notFound()` หลัง `<Suspense>`: รูปแบบ handle ผิดตัดทิ้งก่อนแตะ DB และ handle ที่ไม่มีอยู่ก็จบที่ `notFound()` เหมือนกัน
  - ตามเอกสารใน `node_modules/next/dist/docs/` (loading.md → Status codes): เมื่อเปิด Cache Components หน้าที่ส่ง shell แล้วได้ HTTP 200 + `<meta name="robots" content="noindex">` + UI จาก `not-found.tsx`
  - ผู้ใช้เลือกแนวทางนี้แทนการ query DB ใน proxy ซึ่งขัดกับ `docs/auth.md` ที่ว่า proxy ไม่แตะ DB
- **Metadata:** `generateMetadata` อ่าน `params` จึงถูกเลื่อนไป request time และ stream มากับเนื้อหาใน Suspense (เอกสาร generate-metadata → With Cache Components)
- **ความปลอดภัย** (`docs/security.md`):
  - href ทุกตัวผ่าน `toSafeHref` ฝั่ง Server ก่อนส่งให้ Client
  - `LinkButton` ใส่ `target="_blank" rel="noopener noreferrer"` อยู่แล้ว
  - ข้อความผู้ใช้แสดงผ่าน React (escape เอง) และไม่มี inline script จึงผ่าน CSP เดิม
- **Client Component:**
  - แยกเฉพาะส่วนที่ต้องใช้ `navigator.clipboard` และ state ของ Toast; ที่เหลือเป็น Server Component
  - คัดลอกโปรไฟล์ใช้ `window.location.origin + /user/<handle>`
  - คัดลอกไม่สำเร็จ (สิทธิ์ถูกปฏิเสธ หรือไม่ใช่ HTTPS) → Toast "คัดลอกไม่สำเร็จ"
- **ข้อความใน Toast:**
  - คัดลอกลิงก์: `คัดลอกลิงก์ "<title>" แล้ว`
  - แชร์โปรไฟล์: `คัดลอก linkbase.ee/<handle> แล้ว` ตามดีไซน์ ส่วน URL ที่คัดลอกจริงเป็นโดเมนที่แอปรันอยู่
- **แถวท้ายหน้า:** ยังไม่มีหน้าปลายทาง จึงแสดงเป็น**ข้อความธรรมดา ไม่ใช่ลิงก์** เพื่อไม่ให้มีลิงก์เสีย (`/cookies`, `/privacy` จะติด proxy ไปหน้า sign-in) และจะเปลี่ยนเป็น `<a>` เมื่อมีหน้าแล้ว
- **ต่างจากดีไซน์:**
  - ตัด bio และไอคอนโซเชียล
  - ปุ่มดำใช้ `bg-action text-on-action` (สลับตามธีม) แทนค่า hex คงที่ เพื่อใช้โทเคนตาม design system
- **ธีม:** ไม่ใช้สี hex จากดีไซน์ ใช้โทเคน `backdrop`, `surface-canvas`, `surface-card`, `ink`, `ink-muted` และเงา `shadow-float`/`shadow-card` จาก `app/globals.css`

## เอกสารอ้างอิง
- `docs/architecture.md`, `docs/coding-standards.md`, `docs/database.md`
- `docs/routing.md`, `docs/auth.md`, `docs/data-fetching.md`, `docs/security.md`
- `docs/ui.md` (§4 Public profile, LinkButton, ProfileHeader, IconButton, Logo), `docs/design-system.md`

## QA Scenarios
1. [Happy path] ผู้ใช้ A (`nadia_makes`) มีลิงก์ "Udemy" (`https://udemy.com`) แล้วเพิ่ม "YouTube" (`https://youtube.com/@nadia`) → ผู้ที่ยังไม่ล็อกอินเปิด `/user/nadia_makes` เห็น `@nadia_makes`, ลิงก์ "YouTube" อยู่ก่อน "Udemy" และทุกลิงก์มี `target="_blank"` + `rel="noopener noreferrer"`
2. [Happy path] กดปุ่ม ⋮ ของ "YouTube" → Toast `role="status"` "คัดลอกลิงก์ "YouTube" แล้ว"; กดปุ่มแชร์ → "คัดลอก linkbase.ee/nadia_makes แล้ว"; ปุ่ม "สร้าง Linkbase ของคุณเอง" ไป `/sign-up`
3. [Auth boundary] ผู้ใช้ B ที่ล็อกอินอยู่เปิด `/user/nadia_makes` → เห็นหน้าเดียวกัน ไม่ถูกพาไป dashboard หรือ sign-in; HTML ไม่มีอีเมลหรือ userId ของ A
4. [Validation] เปิด `/user/ไม่มีจริง` (รูปแบบผิด) และ `/user/nobody_here` (รูปแบบถูกแต่ไม่มี) → เห็น UI 404 "ไม่พบหน้านี้" พร้อม `<meta name="robots" content="noindex">`
5. [Edge case] A ปิด Toggle ของ "Udemy" ใน Dashboard → `/user/nadia_makes` ไม่แสดง "Udemy" (แคชถูกล้าง); ผู้ใช้ที่ไม่มีลิงก์เลยเห็นแค่ส่วนหัวและปุ่มสร้าง; ที่จอ 320px ไม่มีแถบเลื่อนแนวนอนและกล่องเต็มจอไม่มีมุมโค้ง
