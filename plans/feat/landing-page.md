# แผน: หน้า Landing (`/`)

## เป้าหมาย
สร้างหน้า Landing สาธารณะ (ไม่ต้องเข้าสู่ระบบ) ตาม design `Linkbase — Landing page (minimal)` ประกอบด้วย 5 ส่วน: Hero (lime) → เหตุผล 3 ข้อ (sage) → FAQ (maroon) → CTA (plum) → Footer ใช้คอมโพเนนต์ที่สร้างใหม่ด้วย Tailwind ตามสูตรใน `docs/ui.md` และวางโทเคนของ design system ลงใน `globals.css` เป็นครั้งแรก
**นอกขอบเขต:** หน้า `/sign-in`, การสมัครจริง, DB, ธีม dark สลับได้ (ตั้งโทเคนไว้แต่ล็อก `data-theme="light"`), หน้าปลายทางของลิงก์ footer

## ไฟล์
| การกระทำ | ไฟล์ | รายละเอียด |
|---|---|---|
| แก้ไข | `package.json` | เพิ่ม `clsx`, `tailwind-merge` (ตาม `lib/cn.ts` ใน `docs/ui.md`) |
| สร้าง | `lib/cn.ts` | `cn()` = `twMerge(clsx())` — ใช้ `extendTailwindMerge` ลงทะเบียน `text-display-*`/`text-heading-*`/`text-title`/`text-body*`/`text-label`/`text-caption` เป็น font-size และ `shadow-*` ของระบบ ไม่ให้ถูกรวมทิ้งเมื่ออยู่คู่ `text-forest` |
| แก้ไข | `app/globals.css` | แทนค่า scaffold: ตัวแปรสีทั้ง light/dark ตาม `docs/design-system.md` (`[data-theme="dark"]`), `@theme inline` map `--color-*`, ฟอนต์ `--font-display`/`--font-sans`, radius (แทนค่าเริ่มต้น), type scale `--text-*` (+ line-height/weight/letter-spacing), `--container-profile/form/panel/page`, `@utility shadow-xs/card/raised/panel/float/focus`, `:lang(th)` line-height |
| แก้ไข | `app/layout.tsx` | `next/font/google`: `Inter_Tight` (700/800/900), `Inter`, `IBM_Plex_Sans_Thai` (400–700, `thai`+`latin`) → ตัวแปร CSS; `<html lang="th" data-theme="light">`; metadata `title: "Linkbase"` + description ภาษาไทย |
| แก้ไข | `app/page.tsx` | Server Component ประกอบ `HeroSection`, `WhySection`, `FaqSection`, `CtaSection`, `SiteFooter` ภายใน `<main>` (default export ตามข้อยกเว้นไฟล์ route) |
| สร้าง | `components/ui/icon.tsx` | `Icon({ name, size, label })` — path ของไอคอนเป็น JSX (ห้าม `dangerouslySetInnerHTML` ตาม `docs/security.md`) เฉพาะที่หน้านี้ใช้: `link` `design` `chart` `chevron-down` `share` `camera` `play` `mail` |
| สร้าง | `components/ui/button.tsx` | `Button` ตาม `docs/ui.md` (variants/sizes/shape/block) + `href` → เรนเดอร์ `next/link` |
| สร้าง | `components/ui/icon-button.tsx` | `IconButton` (ใช้ใน PhoneFrame: `raised sm`) |
| สร้าง | `components/ui/text-field.tsx` | `TextField` (label/prefix/hint/error, `useId`) — Server Component ได้ (ไม่มี state) |
| สร้าง | `components/ui/logo.tsx` | `Logo({ size, markOnly })` — SVG + wordmark |
| สร้าง | `components/ui/avatar.tsx` | `Avatar` (ไม่มีรูป → silhouette) |
| สร้าง | `components/ui/social-icon.tsx` | `SocialIcon` (`plain`, 44px) — ลิงก์ภายนอกใช้ `rel="noopener noreferrer"` ตาม `docs/security.md` |
| สร้าง | `components/ui/profile-header.tsx` | `ProfileHeader` + prop `headingLevel` (หน้านี้มี `<h1>` แล้ว → ใช้ `p`/`h2`) |
| สร้าง | `components/ui/link-button.tsx` | `LinkButton` classic; `href` ไม่บังคับ — ไม่มี `href` = การ์ดตัวอย่างที่ไม่นำทาง; `onMore={false}` ซ่อน ⋮ |
| สร้าง | `components/ui/phone-frame.tsx` | `PhoneFrame({ width, footer, children })` ห่อด้วย `<aside aria-label="ตัวอย่างหน้าโปรไฟล์">` |
| สร้าง | `components/ui/accordion.tsx` | `"use client"` — เปิดทีละข้อ, `aria-expanded` + `aria-controls`/`id` (ปิด TBD ใน `docs/ui.md`), tone `plain`/`maroon` |
| สร้าง | `components/landing/hero-section.tsx` | header (Logo, "เข้าสู่ระบบ" → `/sign-in`, ปุ่ม `brand` "สมัครฟรี" → `/sign-in`), H1, คำโปรย, `HandleSignupForm`, PhoneFrame ตัวอย่าง `nadia.makes` |
| สร้าง | `components/landing/handle-signup-form.tsx` | `<form action="/sign-in" method="get">` + `TextField name="handle" prefix="linkbase.ee/" required maxLength={30}` + ปุ่ม submit (prop `buttonLabel`, `buttonVariant`) — ไม่มี JS/Server Action/DB |
| สร้าง | `components/landing/why-section.tsx` | grid `auto-fit minmax(240px,1fr)` 3 ข้อ + `<h2>` แบบ `sr-only` |
| สร้าง | `components/landing/faq-section.tsx` | หัวข้อ + "ติดต่อทีมงาน" (`#`) + `Accordion tone="maroon" defaultOpen={0}` |
| สร้าง | `components/landing/faq-items.ts` | ข้อมูล FAQ 5 ข้อ (ตัดข้อ "ข้อมูลปลอดภัยไหม?" และตัดประโยคราคา `[ราคาของคุณ]` ออกจากข้อ "ใช้ฟรีไหม?") |
| สร้าง | `components/landing/cta-section.tsx` | หัวข้อ `text-lime` บน `bg-plum` + `HandleSignupForm` ปุ่ม `lime` "เริ่มใช้ฟรี" |
| สร้าง | `components/landing/site-footer.tsx` | Logo, คำโปรย, `<nav aria-label="ลิงก์ท้ายหน้า">` 3 กลุ่ม (`href="#"`), © 2026, SocialIcon 3 ตัว (`#`) |
| แก้ไข | `CLAUDE.md` | แก้ประโยคในส่วน Design system ที่บอกว่า `globals.css`/`layout.tsx` ยังเป็นค่า scaffold และ `cn()` ยังไม่ได้ติดตั้ง |

## หมายเหตุทางเทคนิค
- **Server Components ทั้งหน้า** ยกเว้น `Accordion` (`"use client"`) ตาม `docs/architecture.md` — ไม่มีการอ่าน/เขียนข้อมูล จึงไม่แตะ `docs/database.md`, `docs/data-fetching.md` (หน้าเป็น static ทั้งหน้า ไม่ต้องใช้ `"use cache"`)
- **Auth:** `/` อยู่ใน allowlist สาธารณะของ `docs/auth.md` และ `docs/routing.md` (`app/page.tsx`) — ยังไม่มี `proxy.ts` จึงไม่มีอะไรต้องแก้
- **ฟอร์มสมัคร:** GET ไป `/sign-in?handle=<ค่า>` ตามที่เลือก — `/sign-in` จะ 404 จนกว่าจะทำฟีเจอร์ auth; หน้าปลายทางต้องตรวจ handle ด้วย Zod อีกครั้ง (ฝั่ง Landing มีแค่ `required` + `maxLength` ของเบราว์เซอร์ เพราะกฎชื่อผู้ใช้ฝั่งเซิร์ฟเวอร์ยัง TBD)
- **ความต่างจาก design ที่ตั้งใจ (ตามกฎใน docs):**
  - ส่วน sage: design ใช้ `#1e2330`/`#4f5448` (ค่าหลังไม่ใช่โทเคน) → ใช้ `text-forest` ตามกฎ "บน `bg-sage` ใช้ `text-forest`" ใน `docs/design-system.md`
  - ค่าเฉพาะหน้า (`max-w-[1200px]`, `px-[clamp(20px,5vw,64px)]`, `py-[clamp(56px,8vw,112px)]`, ขนาดหัวเรื่อง `clamp()`) ใช้ตามตาราง Landing ใน `docs/ui.md` → arbitrary values
  - ข้อความเล็กตาม design (15px, 13px) เป็น arbitrary ตามที่ `docs/design-system.md` ระบุว่ายังไม่เป็นโทเคน
- ไอคอนโซเชียลใน footer ใช้ `camera`/`play`/`mail` ตาม design (ไม่ใช่ไอคอนแบรนด์ทางการ)
- ก่อนเขียนโค้ด ดึงเอกสารผ่าน Context7: Tailwind v4 (`@theme`, `@utility`, `--text-*--line-height`), `tailwind-merge` (`extendTailwindMerge` กับ v4), Next.js 16.5 `next/font/google` + `node_modules/next/dist/docs/`

## เอกสารอ้างอิง
- `docs/architecture.md`, `docs/coding-standards.md`, `docs/routing.md`, `docs/auth.md`, `docs/security.md`, `docs/ui.md`, `docs/design-system.md`
- `docs/database.md` — ไม่เกี่ยว (ไม่มีข้อมูล)

## QA Scenarios
1. [Happy path] ผู้ใช้ที่ไม่ได้เข้าสู่ระบบเปิด `/` บนจอ 1440px → เห็น 5 ส่วนครบตาม design, H1 "ลิงก์เดียว รวมทุกอย่างที่คุณเป็น", PhoneFrame อยู่ขวาของข้อความ
2. [Happy path] พิมพ์ `nadia` ในช่อง Hero แล้วกด "รับลิงก์ของคุณ" → ไปที่ `/sign-in?handle=nadia`
3. [Auth boundary] เปิด `/` ในหน้าต่าง incognito (ไม่มี session) → หน้าโหลด 200 ไม่ถูก redirect ไป `/sign-in`
4. [Validation] กด "เริ่มใช้ฟรี" ในส่วน CTA โดยไม่กรอกชื่อ → เบราว์เซอร์ไม่ส่งฟอร์มและแจ้งให้กรอกช่องนี้ (URL ไม่เปลี่ยน)
5. [Edge case] เปิดบนจอกว้าง 320px → ไม่มีแถบเลื่อนแนวนอน, PhoneFrame ลงไปอยู่ใต้ข้อความ, ปุ่มฟอร์มขึ้นบรรทัดใหม่เต็มความกว้าง
6. [Edge case] ใช้คีย์บอร์ด Tab ไล่ทั้งหน้า แล้วกด Enter ที่คำถาม FAQ ข้อ 2 → ทุกคอนโทรลมีวงแหวนโฟกัส, ข้อ 2 เปิด (`aria-expanded="true"`) และข้อ 1 ปิด
