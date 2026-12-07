# Linkbase — UI: คอมโพเนนต์ เลย์เอาต์ และการเข้าถึง

คู่มือสำหรับสร้างหน้าจอ Linkbase ด้วย Next.js + Tailwind ค่าทั้งหมดมาจาก `components/bundle.css`, `components/index.d.ts` และหน้า mockup ที่ออกแบบไว้ ส่วนที่ระบบยังไม่ได้กำหนดเขียนว่า **TBD**

- โทเคน (สี ตัวอักษร ระยะห่าง มุมโค้ง เงา เบรกพอยต์ การเคลื่อนไหว): [`docs/design-system.md`](design-system.md)
- Props ฉบับเต็ม: `components/index.d.ts`
- คอมโพเนนต์ต้นแบบในระบบนี้เป็น React 18 (`window.Linkbase`) สำหรับดูตัวอย่าง — ในแอป Next.js ให้สร้างใหม่ด้วย Tailwind ตามสูตรคลาสในเอกสารนี้ โดยคง props ชุดเดียวกัน

```ts
// lib/cn.ts — ใช้ในทุกตัวอย่าง
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
```

## สารบัญคอมโพเนนต์

| กลุ่ม | คอมโพเนนต์ |
|---|---|
| Actions | [Button](#button) · [IconButton](#iconbutton) |
| Forms | [TextField](#textfield) · [Toggle](#toggle) |
| Navigation | [Tabs](#tabs) · [NavRail](#navrail) · [PromoBanner](#promobanner) |
| Identity | [Logo](#logo) · [Avatar](#avatar) · [Badge](#badge) · [UrlPill](#urlpill) · [SocialIcon](#socialicon) · [ProfileHeader](#profileheader) |
| Links | [LinkButton](#linkbutton) · [LinkCard](#linkcard) |
| Marketing | [StatTile](#stattile) · [Accordion](#accordion) |
| Layout | [PhoneFrame](#phoneframe) |
| Overlays | [Dialog](#dialog) · [เมนู ⋮ (disclosure)](#เมนู--disclosure) |
| Primitives | [Icon](#icon) |

## สถานะที่ใช้ร่วมกันทุกคอมโพเนนต์

| สถานะ | การแสดงผล | Tailwind |
|---|---|---|
| Focus (คีย์บอร์ด) | วงแหวน 2px สี `focus` ห่างจากขอบ 2px | `focus-visible:outline-none focus-visible:shadow-focus` |
| Disabled | ความทึบ 45% + เคอร์เซอร์ห้าม | `disabled:opacity-45 disabled:cursor-not-allowed` |
| Loading | **TBD** (ยังไม่มีสปินเนอร์หรือ skeleton ในระบบ) | — |

---

## Button

ปุ่มทรง pill สำหรับทุกการกระทำ — `primary` (ดำ) ใช้ได้ครั้งเดียวต่อมุมมอง

### Variants

| variant | ใช้ที่ | ปกติ | Hover |
|---|---|---|---|
| `primary` | แอป: การกระทำหลัก (+ เพิ่มลิงก์) | `bg-action text-on-action` | `hover:bg-action-hover` |
| `secondary` | แอป: การกระทำรอง (คอลเลกชันใหม่) | `bg-surface-muted text-ink` | `hover:bg-surface-muted-hover` |
| `outline` | ฟอร์มที่ต้องการน้ำหนักเบา | `bg-surface text-ink border border-line-strong` | `hover:bg-surface-muted` |
| `ghost` | ยกเลิก, การกระทำรองในฟอร์ม | `bg-transparent text-ink` | `hover:bg-surface-muted` |
| `brand` | CTA บนพื้น `lime` | `bg-forest text-lime` | `hover:brightness-[1.07]` |
| `lime` | CTA บนพื้นเข้ม (`plum`, `cobalt`) | `bg-lime text-forest` | `hover:brightness-[1.07]` |
| `orchid` | CTA บนพื้น `maroon` | `bg-orchid text-maroon` | `hover:brightness-[1.07]` |

### ขนาดและรูปทรง

| prop | ค่า | Tailwind |
|---|---|---|
| `size="sm"` | สูง 36px, padding 16px, ตัวอักษร 14px | `h-9 px-4 text-sm` |
| `size="md"` (ค่าเริ่มต้น) | สูง 48px, padding 24px, 16px | `h-12 px-6 text-base` |
| `size="lg"` | สูง 56px, padding 32px, 18px | `h-14 px-8 text-lg` |
| `shape="pill"` (ค่าเริ่มต้น) | มุม 9999px | `rounded-full` |
| `shape="rounded"` | มุม 12px — เฉพาะปุ่มเต็มความกว้างในฟอร์ม | `rounded-md` |
| `block` | เต็มความกว้าง | `flex w-full` |
| `iconLeft` / `iconRight` | ไอคอน 20px (16px เมื่อ `sm`), ห่างข้อความ 8px | `gap-2` |
| `href` | เรนเดอร์เป็น `<a>` | — |

### States

| สถานะ | การแสดงผล |
|---|---|
| Default / Hover | ตามตาราง Variants |
| Active (กด) | ย่อเหลือ 98% (`active:scale-[.98]`) |
| Focus | `shadow-focus` |
| Disabled | ความทึบ 45%, ไม่ย่อเมื่อกด |
| Loading | **TBD** |

```tsx
const variants = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  secondary: "bg-surface-muted text-ink hover:bg-surface-muted-hover",
  outline: "bg-surface text-ink border-line-strong hover:bg-surface-muted",
  ghost: "bg-transparent text-ink hover:bg-surface-muted",
  brand: "bg-forest text-lime hover:brightness-[1.07]",
  lime: "bg-lime text-forest hover:brightness-[1.07]",
  orchid: "bg-orchid text-maroon hover:brightness-[1.07]",
} as const;
const sizes = { sm: "h-9 px-4 text-sm", md: "h-12 px-6 text-base", lg: "h-14 px-8 text-lg" } as const;

export function Button({ variant = "primary", size = "md", shape = "pill", block, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap border border-transparent font-semibold leading-none",
        "transition duration-150 ease-[ease] active:scale-[.98]",
        "focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
        shape === "pill" ? "rounded-full" : "rounded-md",
        variants[variant], sizes[size], block && "flex w-full", className,
      )}
      {...props}
    />
  );
}
```

**การเข้าถึง:** ข้อความขึ้นต้นด้วยคำกริยา sentence case · ปุ่ม `sm` สูง 36px ต่ำกว่าเกณฑ์ 44px — ใช้เฉพาะเมื่อมีพื้นที่ว่างรอบปุ่มเพียงพอ หรือใช้ `md` ขึ้นไปบนจอสัมผัส

---

## IconButton

ปุ่มวงกลมที่มีแค่ไอคอน — ต้องมี `label` เสมอ (ใช้เป็น `aria-label` และ `title`)

| variant | ปกติ | Hover | ใช้ที่ |
|---|---|---|---|
| `muted` (ค่าเริ่มต้น) | `bg-surface-muted text-ink` | `hover:bg-surface-muted-hover` | ปุ่มบนหัวแผง |
| `plain` | `bg-transparent text-ink-muted` | `hover:bg-surface-muted hover:text-ink` | เมนู ⋮ ในการ์ด |
| `raised` | `bg-surface-card shadow-card` | `hover:shadow-raised` | บนพื้น `surface-canvas` |
| `inverse` | `bg-action text-on-action` | **TBD** | ปุ่มเน้น |

| size | ขนาดที่เห็น | พื้นที่กด | ไอคอน |
|---|---|---|---|
| `sm` | 32px | 44px (ขยายด้วย `::before` inset −6px) | 16px |
| `md` | 40px | 40px | 20px |
| `lg` | 56px | 56px | 22px |

```tsx
<button aria-label="แชร์" title="แชร์"
  className="relative inline-grid size-8 place-items-center rounded-full text-ink-muted transition duration-150 ease-[ease]
             before:absolute before:-inset-1.5 hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:shadow-focus">
  <Icon name="share" size={16} />
</button>
```

**การเข้าถึง:** `md` (40px) ต่ำกว่า 44px — บนจอสัมผัสให้ขยายพื้นที่กดเป็น 44px (หน้า Public profile ตั้ง `size-11`)

---

## TextField

ช่องกรอกพื้นเทา สูง 56px รองรับข้อความนำหน้า (`prefix`) เช่น `linkbase.ee/`

| ส่วน | สไตล์ | Tailwind |
|---|---|---|
| Label | 14px / 600 / `ink` | `text-sm font-semibold text-ink` |
| กล่อง | `surface-muted`, มุม 12px, ขอบ 2px โปร่งใส, padding 16px | `flex h-14 min-w-0 items-center rounded-md border-2 border-transparent bg-surface-muted px-4` |
| Prefix | 16px / `ink-muted` | `whitespace-nowrap text-base text-ink-muted` |
| Input | 17px / `ink`, placeholder `ink-muted` | `h-full w-full min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-muted` |
| Hint / Error | 13px / 18px | `text-[13px] leading-[18px] text-ink-muted` / `text-danger` |

| สถานะ | การแสดงผล | Tailwind (บนกล่อง) |
|---|---|---|
| Default | พื้น `surface-muted` | — |
| Hover | พื้น `surface-muted-hover` | `hover:bg-surface-muted-hover` |
| Focus | พื้น `surface` + ขอบ `ink` 2px | `focus-within:border-ink focus-within:bg-surface` |
| Error | ขอบ `danger` + ข้อความ error ใต้ช่อง | `border-danger` |
| Disabled | **TBD** | — |
| Success / ใช้ได้ | **TBD** ในคอมโพเนนต์ (หน้า Welcome แสดงบรรทัด ✓ สี `success` แยกต่างหาก) | — |

```tsx
<div className="flex min-w-0 flex-col gap-2">
  <label htmlFor="handle" className="text-sm font-semibold text-ink">ชื่อผู้ใช้</label>
  <div className={cn("flex h-14 min-w-0 items-center rounded-md border-2 border-transparent bg-surface-muted px-4 transition duration-150 ease-[ease]",
                     "hover:bg-surface-muted-hover focus-within:border-ink focus-within:bg-surface", error && "border-danger")}>
    <span className="mr-0.5 whitespace-nowrap text-base text-ink-muted">linkbase.ee/</span>
    <input id="handle" aria-invalid={!!error} aria-describedby="handle-msg"
      className="h-full w-full min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-muted" />
  </div>
  <p id="handle-msg" className={cn("text-[13px] leading-[18px]", error ? "text-danger" : "text-ink-muted")}>{error ?? hint}</p>
</div>
```

**การเข้าถึง:** ไม่มี label ที่มองเห็นต้องใส่ `aria-label` · error ผูกด้วย `aria-describedby` + `aria-invalid` · ข้อความ error บอกวิธีแก้ · กล่องและ input ต้องมี `min-w-0` เพื่อไม่ล้นจอมือถือ

---

## Toggle

สวิตช์ `role="switch"` สำหรับการตั้งค่าที่มีผลทันที (แสดง/ซ่อนลิงก์, ส่วนท้าย)

| ส่วน | ค่า |
|---|---|
| ราง | 48 × 28px, มุม full · ปิด `bg-line-strong` · เปิด `bg-success` |
| Thumb | 22px, `bg-paper shadow-xs`, ห่างขอบ 3px, เลื่อน 20px เมื่อเปิด |
| พื้นที่กด | 52 × 44px (`::before` inset −8px −2px) |
| Transition | 200ms `ease` |

| สถานะ | การแสดงผล |
|---|---|
| Off / On | ตามตาราง |
| Focus | `shadow-focus` |
| Disabled | ความทึบ 45% |
| Hover | **TBD** (ไม่มีการเปลี่ยนแปลง) |

```tsx
<button type="button" role="switch" aria-checked={on} aria-label="แสดงลิงก์" onClick={() => setOn(!on)}
  className={cn("relative h-7 w-12 flex-none rounded-full transition-colors duration-200 ease-[ease] before:absolute before:-inset-x-0.5 before:-inset-y-2",
                "focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-45", on ? "bg-success" : "bg-line-strong")}>
  <span className={cn("absolute left-[3px] top-[3px] size-[22px] rounded-full bg-paper shadow-xs transition-transform duration-200 ease-[ease]", on && "translate-x-5")} />
</button>
```

**การเข้าถึง:** `label` จำเป็น · สถานะเปิด/ปิดสื่อด้วยตำแหน่ง thumb ด้วย ไม่ใช่สีอย่างเดียว

**โค้ด:** `components/ui/toggle.tsx` — props `checked`, `onCheckedChange(checked)`, `label` (บังคับ) และ props อื่นของ `<button>` (เช่น `disabled`)

---

## Tabs

แท็บขีดเส้นใต้สำหรับสลับมุมมองภายในแผง (ลิงก์ / ร้านค้า)

| สถานะ | การแสดงผล | Tailwind |
|---|---|---|
| ปกติ | 20px / 500 / `ink-muted` | `text-xl font-medium text-ink-muted` |
| Hover | `ink` | `hover:text-ink` |
| เลือกอยู่ | `ink` + เส้นใต้ 3px สี `ink` มุม full | `aria-selected:text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-ink` |
| Focus | `shadow-focus` มุม 6px | `focus-visible:shadow-focus focus-visible:rounded-xs` |

ระยะห่างระหว่างแท็บ 24px (`gap-6`), padding `pt-2 pb-3`

**การเข้าถึง:** มี `role="tablist"` / `role="tab"` / `aria-selected` แล้ว · การเลื่อนด้วยลูกศรซ้าย-ขวา, `aria-controls` และ `role="tabpanel"`: **TBD** (ต้องเพิ่มเองในแอป)

---

## NavRail

เมนูหลักของ Dashboard: ไอคอนในวงกลม 56px + ป้ายชื่อ 13px

| สถานะ | ไอคอน | ป้ายชื่อ |
|---|---|---|
| ปกติ | `bg-surface-muted text-ink` | `text-[13px] font-medium text-ink-muted` |
| Hover | `bg-surface-muted-hover` | — |
| ปัจจุบัน (`aria-current="page"`) | `bg-action text-on-action` + วงแหวน 3px `surface` / 5px `action` | `font-semibold text-ink` |
| Focus | `shadow-focus` ที่วงกลม | — |

| Layout | จอ ≥ 1024px | จอ < 1024px (ใน mockup) |
|---|---|---|
| ตำแหน่ง | แนวตั้งซ้าย กว้าง 96px, ห่างกัน 20px, `sticky top-6` | แถบล่าง `fixed inset-x-0 bottom-0` พื้น `surface` ขอบบน `line` |
| ขนาดไอคอน | 56px | 40px |

**การเข้าถึง:** ห่อด้วย `<nav aria-label="เมนูหลัก">` · ป้ายชื่อต้องแสดงเสมอ (ห้ามเหลือแค่ไอคอน) · เมื่อเป็นแถบล่าง ต้องเพิ่ม padding ล่างให้เนื้อหาไม่ถูกบัง (mockup ใช้ 112px)

---

## PromoBanner

แถบดำเต็มความกว้างเหนือแอป: ข้อความหนึ่งประโยค + Badge `spark` "อัปเกรด"

| ส่วน | ค่า |
|---|---|
| แถบ | `min-h-14 bg-chrome text-on-chrome px-4 py-2`, จัดกลาง, `flex-wrap gap-4` |
| ข้อความ | 16px / 22px / 500 |
| ปุ่ม | Badge `spark` ขนาด action: สูง 44px, ขอบใน 1.5px `spark`, hover พื้น `rgba(67,230,96,.12)` |

ปุ่มปิดแถบ (dismiss): **TBD** · **การเข้าถึง:** ใช้ `role="region"` + `aria-label` · ห้ามแสดงพร้อมกันเกินหนึ่งข้อความ

---

## Logo

เครื่องหมาย (สี่เหลี่ยม `lime` มุม 16/64 + pill `forest` สามแท่ง) คู่กับ wordmark "Linkbase" ใน `font-display` 800 ระยะตัวอักษร −0.03em

| prop | ค่า |
|---|---|
| `size` | ความสูงเครื่องหมาย px (ค่าเริ่มต้น 32) — wordmark = 0.9 × size |
| `markOnly` | แสดงเฉพาะเครื่องหมาย (ต้องมี `role="img" aria-label="Linkbase"`) |

```tsx
<svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
  <rect width="64" height="64" rx="16" className="fill-lime" />
  <rect x="14" y="14" width="26" height="9" rx="4.5" className="fill-forest" />
  <rect x="14" y="27.5" width="36" height="9" rx="4.5" className="fill-forest" />
  <rect x="14" y="41" width="36" height="9" rx="4.5" className="fill-forest" />
</svg>
```

พื้นที่ว่างรอบโลโก้ ≥ ครึ่งหนึ่งของความสูงเครื่องหมาย · ห้ามเปลี่ยนสี ยืด หมุน หรือใส่เงา · ไฟล์ SVG อยู่ในกลุ่ม Logos

---

## Avatar

| size | px | ใช้ที่ |
|---|---|---|
| `xs` | 32 | ปุ่มบัญชีบนแถบบน |
| `sm` | 48 | — |
| `md` (ค่าเริ่มต้น) | 64 | ตัวอย่างโปรไฟล์ใน PhoneFrame |
| `lg` | 96 | โปรไฟล์สาธารณะ, หัวแผง Dashboard |
| `xl` | 120 | — |

| สถานะ | การแสดงผล |
|---|---|
| มีรูป | `rounded-full object-cover` |
| ไม่มีรูป | พื้น `bg-line-strong` + เงาคนสี `fill-surface-card` |
| กำลังโหลด / รูปเสีย | **TBD** |

**การเข้าถึง:** `alt` = ชื่อผู้ใช้ · ถ้าอยู่ข้างชื่อที่มองเห็นแล้ว ใช้ `alt=""`

---

## Badge

ป้ายสถานะ pill สูง 28px, padding 12px, 13px / 600

| tone | Tailwind | ใช้ที่ |
|---|---|---|
| `neutral` (ค่าเริ่มต้น) | `bg-surface-muted text-ink` | สถานะทั่วไป (Draft) |
| `lime` | `bg-lime text-forest` | ของใหม่ |
| `success` | `bg-success-soft text-success` | สถานะดี |
| `danger` | `bg-danger-soft text-danger` | ลิงก์เสีย, error |
| `inverse` | `bg-action text-on-action` | แพ็กเกจ Pro |
| `spark` | `bg-transparent text-spark shadow-[inset_0_0_0_1.5px_var(--spark)]` | Upgrade — **บนพื้น `chrome` เท่านั้น** |

**การเข้าถึง:** สีต้องมีความหมายและมีข้อความกำกับเสมอ — ห้ามใช้สีอย่างเดียว

---

## UrlPill

แสดง URL สาธารณะของผู้ใช้ + ปุ่มแชร์: `inline-flex h-12 items-center gap-3 rounded-full bg-surface-muted pl-4 pr-2 text-[17px] font-medium` · ข้อความยาวตัดด้วย `truncate` · ปุ่มแชร์เป็น IconButton `plain sm`

ไฟล์: `components/ui/url-pill.tsx` — ปุ่มแชร์แสดงเฉพาะเมื่อส่ง `onShare` (ตัวอย่างในหน้า Welcome ไม่มีปุ่มแชร์ จึงใช้ `pr-4`)

สถานะ "คัดลอกแล้ว": **TBD** ในคอมโพเนนต์ (หน้า Public profile แสดง toast แยก)

---

## SocialIcon

| variant | ขนาด | สไตล์ | ใช้ที่ |
|---|---|---|---|
| `plain` (ค่าเริ่มต้น) | 44px | `text-ink hover:bg-surface-muted` | ใต้ชื่อในโปรไฟล์ |
| `solid` | 56px | `bg-ink text-surface` | หน้า Landing |

Hover: `scale(1.06)` 150ms · Focus: `shadow-focus`

**การเข้าถึง:** `label` จำเป็น (ชื่อแพลตฟอร์ม) · ไอคอนแบรนด์โซเชียลทางการไม่อยู่ในระบบ — ใช้แพ็กเกจของแพลตฟอร์มนั้น (เช่น `simple-icons`) ส่งเป็น `children`

---

## ProfileHeader

จัดกึ่งกลาง: Avatar (`lg`) → ชื่อ 24px / 700 (`mt-4`) → bio 15px / `ink-muted` / สูงสุด 36ch (`mt-2`) → แถว SocialIcon (`mt-2 gap-1`, `flex-wrap`)

ชื่อเป็น `<h1>` ในคอมโพเนนต์ต้นแบบ — ถ้าหน้ามี `<h1>` อื่นแล้ว ต้องเปลี่ยนระดับหัวเรื่องให้เหมาะสม

---

## LinkButton

ปุ่มลิงก์บนโปรไฟล์สาธารณะ

| layout | โครงสร้าง |
|---|---|
| `classic` (ค่าเริ่มต้น) | การ์ด `bg-surface-card rounded-lg shadow-card`, สูงอย่างน้อย 56px, padding `py-2 px-[52px]`, ชื่อกึ่งกลาง 16px / 600 · `thumbnail` 40px `rounded-sm` ชิดซ้าย |
| `featured` | ภาพ 16:9 `rounded-md` เต็มความกว้างเหนือชื่อ, padding 8px, ชื่อ 15px — ไม่เกินสองอันต่อโปรไฟล์ |

| สถานะ | การแสดงผล |
|---|---|
| ปกติ | `shadow-card` |
| Hover | `-translate-y-px scale-[1.01] shadow-raised` 150ms |
| Focus | `shadow-focus` ทั้งการ์ด (บน `<a>` ที่คลุมการ์ด) |
| Pressed / Visited / Disabled | **TBD** |

```tsx
<div className="relative flex min-h-14 items-center rounded-lg bg-surface-card px-[52px] py-2 text-ink shadow-card transition duration-150 ease-[ease] hover:-translate-y-px hover:scale-[1.01] hover:shadow-raised">
  <a href={href} aria-label={title} className="absolute inset-0 z-[1] rounded-[inherit] focus-visible:outline-none focus-visible:shadow-focus" />
  <span className="flex-1 text-center text-base font-semibold">{title}</span>
  <IconButton icon="more" label="ตัวเลือกเพิ่มเติม" variant="plain" size="sm" className="absolute right-2 top-1/2 z-[2] -mt-4" />
</div>
```

**การเข้าถึง:** ห้ามซ้อนปุ่มใน `<a>` — ใช้ `<a>` แบบ overlay + ปุ่ม ⋮ ที่ `z-index` สูงกว่า (ตามตัวอย่าง) · ชื่อลิงก์ห้ามตัด ให้ขึ้นบรรทัดใหม่ · เรียงใน `<ul>` / `<li>` ภายใน `<nav>`

**ความปลอดภัย:** เมื่อมี `href` คอมโพเนนต์ใส่ `target="_blank" rel="noopener noreferrer"` ให้เสมอ และหน้าที่ render ต้องตรวจ URL ด้วย `toSafeHref()` (`lib/validation/link-url.ts`) ก่อนส่ง `href` (ดู `docs/security.md`) · ในตัวอย่างสดของ Dashboard ใช้แบบไม่มี `href` และ `onMore={false}`

---

## LinkCard

แถวแก้ไขลิงก์ใน Dashboard

| ส่วน | ค่า |
|---|---|
| การ์ด | `flex items-center gap-4 rounded-xl border border-line bg-surface-card py-4 pl-5 pr-4` |
| Thumbnail / ไอคอน | 48px `rounded-md bg-surface-muted shadow-xs` |
| ชื่อ | 17px / 24px / 600 `truncate` (จอ < 1024px ใน mockup: ขึ้นได้ 2 บรรทัดด้วย `line-clamp-2`) |
| เมตา | 14px `ink-muted` รูปแบบ `N clicks · domain` — ตอนนี้ยังไม่มีระบบนับคลิก จึงแสดงเฉพาะ `domain` |
| ท้ายแถว | Toggle (ถ้า `showToggle`) + IconButton `more` `plain` |
| จอ < 700px (ไม่มีใน mockup) | `gap-3 py-3 pl-3 pr-2` และไอคอน 40px — เพื่อให้ชื่อมีที่พอที่จอ 320px |

| สถานะ | การแสดงผล |
|---|---|
| เปิด | ตามตาราง |
| ปิด (`enabled=false`) | ชื่อ `text-ink-muted`, thumbnail `opacity-50` |
| Hover / Dragging / Selected | **TBD** |
| เนื้อหาเมนู ⋮ | "แก้ไข" (สลับแถวเป็นฟอร์มแก้ไขในที่ — TextField ชื่อ + URL, ปุ่ม ยกเลิก / บันทึก, Esc ยกเลิก) · "ลบ" (เปิด Dialog ยืนยัน) · "ย้าย": **TBD** |

**โค้ด:** `components/ui/link-card.tsx` — props `title`, `meta`, `icon`, `enabled`, `toggle` และ `actions` (ReactNode — ฟีเจอร์ส่ง Toggle และเมนู ⋮ เข้ามาเอง เพราะ `components/ui/` ห้าม import จากโฟลเดอร์ฟีเจอร์) · แถวในแดชบอร์ดอยู่ที่ `components/dashboard/link-row.tsx`

---

## StatTile

การ์ดตัวเลขสีจัด `min-h-[140px] rounded-xl p-5 flex flex-col justify-between gap-4` · ตัวเลข `font-display` 36px / 800 · ป้าย 14px / 600

| tone | Tailwind | Contrast |
|---|---|---|
| `olive` (ค่าเริ่มต้น) | `bg-olive text-paper` | 5.1:1 |
| `orchid` | `bg-orchid text-maroon` | 7.3:1 |
| `fuchsia` | `bg-fuchsia text-paper` | 4.5:1 |
| `cobalt` | `bg-cobalt text-paper` | 5.4:1 |
| `lime` | `bg-lime text-forest` | 6.9:1 |

ใช้บนหน้า Landing เป็นหลัก — สถิติใน Dashboard จริง: **TBD**

---

## Accordion

รายการคำถาม-คำตอบ เปิดได้ทีละข้อ

| tone | การ์ด | ใช้ที่ |
|---|---|---|
| `plain` (ค่าเริ่มต้น) | `bg-surface-muted text-ink` | ทั่วไป |
| `maroon` | `bg-maroon-deep text-orchid` | section FAQ พื้น `maroon` |

| ส่วน | ค่า |
|---|---|
| การ์ด | `rounded-lg overflow-hidden`, ห่างกัน 12px |
| คำถาม (ปุ่ม) | `flex w-full justify-between gap-4 px-6 py-5 text-[17px] font-semibold text-left` + chevron 20px |
| คำตอบ | `px-6 pb-5 text-[15px] leading-6` |

| สถานะ | การแสดงผล |
|---|---|
| ปิด / เปิด | `aria-expanded` · chevron หมุน 180° (200ms) |
| Focus | ขอบใน 2px `focus` (`focus-visible:shadow-[inset_0_0_0_2px_var(--focus)]`) |
| Hover | **TBD** |

**การเข้าถึง:** `aria-controls` + `id` ของแผงคำตอบ: **TBD** (ต้องเพิ่มในแอป) · แอนิเมชันเปิด/ปิด: **TBD**

---

## PhoneFrame

กรอบตัวอย่างโปรไฟล์: `flex w-80 min-h-[560px] flex-col rounded-3xl bg-surface-canvas p-4 shadow-float overflow-hidden`

| ส่วน | ค่า |
|---|---|
| แถบบน | ชิปโลโก้ 32px (`bg-surface-card shadow-card`) + IconButton แชร์ `raised sm`, ห่างเนื้อหา 24px |
| เนื้อหา | `flex flex-col gap-3` |
| ท้าย | 11px `ink-muted` จัดกลาง, `mt-auto pt-6` (`footer={false}` เพื่อซ่อน) |
| `width` | ค่าเริ่มต้น 320px · ใน Dashboard ใช้ `100%` ในกล่อง `max-w-80` |

**การเข้าถึง:** เป็นภาพตัวอย่าง — ห่อด้วย `<aside aria-label="ตัวอย่างหน้าโปรไฟล์">` · ลิงก์ภายในไม่ควรนำทางจริง (ปุ่ม ⋮ ซ่อนด้วย `onMore={false}`)

---

## Dialog

กล่องโต้ตอบแบบ modal — ยังไม่มีใน mockup จึงประกอบจากโทเคนที่มีอยู่ (ใช้ครั้งแรกใน Dashboard: เพิ่มลิงก์ / ยืนยันลบ)

| ส่วน | ค่า |
|---|---|
| Element | `<dialog>` + `showModal()` — เบราว์เซอร์กักโฟกัสไว้ในกล่อง ทำให้ส่วนอื่น inert และคืนโฟกัสเมื่อปิด |
| กล่อง | `w-[min(480px,calc(100vw-32px))] rounded-3xl bg-surface p-6 shadow-float` เนื้อหา `flex flex-col gap-5` |
| ฉากหลัง | `backdrop:bg-backdrop/70` |
| หัวเรื่อง | `<h2>` `text-heading-md` ผูกด้วย `aria-labelledby` · คำอธิบาย (ถ้ามี) `text-body text-ink-muted` ผูกด้วย `aria-describedby` |
| ปุ่ม | ชิดขวา `flex flex-wrap justify-end gap-2` — ยกเลิก `ghost` + ปุ่มหลัก `primary` (Dialog นับเป็นมุมมองของตัวเอง) |
| ปิด | Esc (event `cancel`) · คลิกฉากหลัง · ปุ่มยกเลิก — ทุกทางเรียก `onClose` ให้ state ของ React เป็นตัวควบคุม |
| การกระทำอันตราย (ลบ) | ใช้ `primary` ไปก่อน — variant danger: **TBD** |

**โค้ด:** `components/ui/dialog.tsx` — props `open`, `onClose`, `title`, `description?`, `children`

## เมนู ⋮ (disclosure)

ปุ่ม ⋮ (`aria-expanded` + `aria-controls`) เปิดแผง `absolute top-full right-0 mt-2 rounded-lg bg-surface-card p-2 shadow-float` รายการเป็น `<button>` สูง ≥ 44px `rounded-md px-3 hover:bg-surface-muted` · ปิดเมื่อกด Esc (คืนโฟกัสให้ปุ่ม ⋮) คลิกนอกแผง หรือเลือกรายการ — รูปแบบเดียวกับเมนูบัญชี (`components/auth/user-menu.tsx`) ไม่ใช้ `role="menu"` จึงไม่ต้องรองรับปุ่มลูกศร · ตัวอย่าง: `components/dashboard/link-row-menu.tsx`

---

## Icon

ไอคอนเส้น 24×24, เส้น 2px ปลายและมุมมน, สีตาม `currentColor`

`plus` `more` `share` `link` `content` `header` `design` `settings` `chart` `sparkle` `bolt` `arrow-left` `external` `sliders` `folder-plus` `archive` `list-checks` `chevron-down` `x` `image` `globe` `mail` `play` `camera`

| prop | ค่าเริ่มต้น | หมายเหตุ |
|---|---|---|
| `size` | 20 | 16 ในปุ่ม sm, 22 ใน NavRail |
| `strokeWidth` | 2 | |
| `label` | — | ถ้าไม่ส่ง ไอคอนเป็น `aria-hidden` |

ไฟล์ SVG แยกอยู่ในกลุ่ม Icons (หมึก `#1e2330`) — ใน Next.js import เป็น SVGR แล้วแทน `#1e2330` ด้วย `currentColor` · ไอคอนที่ไม่มีในชุด (เช่น เครื่องหมายถูก ✓): **TBD**

---

# รูปแบบเลย์เอาต์ (Layout patterns)

## 1. หน้า Landing (การตลาด)

```
┌──────────── section bg-lime (Hero) ────────────┐
│ Logo · เข้าสู่ระบบ · [สมัครฟรี]                │
│ ┌ ข้อความ (flex 1 1 460px) ┐ ┌ PhoneFrame ┐   │  ← flex-wrap: จอแคบ ภาพลงไปใต้ข้อความ
│ │ H1 display · sub · ฟอร์ม │ │  280px     │   │
│ └──────────────────────────┘ └────────────┘   │
├──────────── section bg-sage (เหตุผล 3 ข้อ) ─────┤  grid auto-fit minmax(240px,1fr)
├──────────── section bg-maroon (FAQ) ───────────┤  หัวข้อ flex 1 1 280px + Accordion flex 2 1 480px
├──────────── section bg-plum (CTA) ─────────────┤  จัดกลาง max-w 880px
└──────────── footer bg-surface ─────────────────┘
```

| ค่า | Tailwind |
|---|---|
| เนื้อหากว้างสุด | `mx-auto max-w-[1200px]` (โทเคน `width-container` = 1280px) |
| Padding แนวนอน | `px-[clamp(20px,5vw,64px)]` |
| Padding แนวตั้ง section | `py-[clamp(56px,8vw,112px)]` (โทเคน: `py-16` มือถือ / `py-24` เดสก์ท็อป) |
| หัวเรื่อง Hero | `font-display text-[clamp(44px,6.4vw,84px)]` |
| ฟอร์มสมัคร | `flex flex-wrap gap-3 max-w-[560px]`: ช่องกรอก `flex-[3_1_240px] min-w-0`, ปุ่ม `flex-[1_0_auto]` |

## 2. หน้า Welcome (Onboarding — เลือกชื่อผู้ใช้)

```
┌──────── ฟอร์ม (flex 1 1 560px) ────────┬──── ตัวอย่าง (flex 1 1 520px) ────┐
│ Logo                                    │ bg-mustard                         │
│        H1 · คำอธิบาย                    │   UrlPill linkbase.ee/<handle>     │
│        TextField prefix + สถานะ        │   PhoneFrame อัปเดตตามที่พิมพ์       │
│        ช่องติ๊กรับข่าวสาร (ไม่ติ๊กไว้ก่อน) │                                    │
│        [ดำเนินการต่อ] block rounded     │   ← ซ่อนเมื่อจอ < 900px             │
│ กฎชื่อผู้ใช้ · ช่วยเหลือ                  │                                    │
└─────────────────────────────────────────┴────────────────────────────────────┘
```

ฟอร์มกว้างสุด 520px จัดกลางแนวตั้ง · ปุ่มดำเนินการต่อ disabled จนกว่าชื่อจะใช้ได้ · กฎชื่อผู้ใช้จริง: 3–30 ตัว `a–z 0–9 - _` (mockup เดิมใช้ `a–z 0–9 . _` — ยึดกฎจริง ดู `docs/database.md`) · ตรวจชื่อว่างแบบ live (debounce 400ms) แสดง ✓ `text-success` ใน `role="status"` หรือ "มีคนใช้แล้ว" + ชิปชื่อแนะนำ (`<button>` `rounded-full bg-surface-muted min-h-11`) · ตั้งชื่อสำเร็จไป `/dashboard` ทันที (ไม่มีหน้า "เรียบร้อย!" ยกเว้นกรณีโทเคนเก่า) · คอมโพเนนต์: `components/onboarding/`

## 3. หน้า Dashboard

```
┌──────────── PromoBanner (bg-chrome) ───────────────────────────┐
├── แถบบน: Logo · UrlPill (กลาง) · Avatar ─────────────────────────┤
│ ┌NavRail┐ ┌──── แผงแก้ไข max-w-panel ────┐ ┌── ตัวอย่างสด ──┐   │
│ │ 96px  │ │ rounded-2xl shadow-panel      │ │ 360px sticky   │   │
│ │sticky │ │ หัวเรื่อง · Tabs · โปรไฟล์     │ │ PhoneFrame     │   │
│ │       │ │ [+ เพิ่มลิงก์] [คอลเลกชันใหม่] │ │ อัปเดตทันที     │   │
│ │       │ │ LinkCard × n                  │ │                │   │
│ └───────┘ └───────────────────────────────┘ └────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

| ช่วงจอ (ใน mockup) | NavRail | แผงแก้ไข | ตัวอย่าง |
|---|---|---|---|
| ≥ 1180px | ซ้าย | `flex-[1_1_480px] max-w-[720px]` | 360px ขวา, `sticky top-6` |
| 1024–1179px | ซ้าย | เหมือนเดิม | 300px |
| 700–1023px | แถบล่าง `fixed` | เหมือนเดิม | 300px ขวา |
| < 700px | แถบล่าง | เต็มความกว้าง | ใต้แผงแก้ไข + ปุ่มลอย "ดูตัวอย่าง" (`fixed right-4 bottom-24`, ลิงก์ `#preview`) |

พื้นหลังแอป `bg-surface-muted` · แผง `bg-surface rounded-[32px] p-[clamp(20px,3vw,40px)] shadow-panel` · เบรกพอยต์อย่างเป็นทางการ: **TBD** (ดู design-system.md)

**สิ่งที่สร้างแล้ว** (`app/(dashboard)/`, `components/dashboard/`):
- **แถบบน:** Logo (markOnly) · UrlPill `linkbase.ee/<handle>` · เมนูบัญชี
- **แผงแก้ไข:** H1 "เนื้อหา" · Avatar `lg` + handle · ปุ่ม `primary lg block` "เพิ่มลิงก์" (เปิด Dialog แทนฟอร์ม inline ใน mockup) · LinkCard × n (ใหม่สุดก่อน) หรือข้อความว่าง
- **ตัวอย่างสด:** `aside#preview` จุด `bg-success` + "ตัวอย่างสด · อัปเดตทันทีที่คุณแก้ไข" · PhoneFrame (`footer={false}`) แสดงเฉพาะลิงก์ที่เปิดอยู่ · ปุ่ม `secondary` "เปิดหน้าจริง"
- **< 700px:** ปุ่มลอย "ดูตัวอย่าง" ใช้ `bottom-6` (ยังไม่มี NavRail แถบล่าง จึงไม่ต้องเว้น `bottom-24`)
- **ยังไม่ทำ:** PromoBanner · NavRail · Tabs (ลิงก์/ร้านค้า) · คอลเลกชันใหม่ · เลือกหลายรายการ · ลิงก์ที่เก็บไว้ · ไอคอนโซเชียล · สวิตช์ส่วนท้าย Pro · จำนวนคลิก

## 4. หน้า Public profile

```
┌──────────── bg-backdrop (เดสก์ท็อป) ─────────────┐
│     ┌──── max-w-profile (580px) ────┐            │
│     │ bg-surface-canvas rounded-3xl │            │
│     │ shadow-float                  │            │
│     │ [โลโก้]                [แชร์] │            │
│     │       ProfileHeader           │            │
│     │  <nav><ul> LinkButton × n     │  gap-3     │
│     │   [สร้าง Linkbase ของคุณเอง]  │            │
│     │   คุกกี้ · รายงาน · ความเป็นส่วนตัว │       │
│     └───────────────────────────────┘            │
└──────────────────────────────────────────────────┘
```

| ช่วงจอ (ใน mockup) | การแสดงผล |
|---|---|
| ≥ 640px | คอลัมน์ 580px มุม 40px ลอยบน `bg-backdrop`, padding นอก `clamp(24px,4vw,48px)` |
| < 640px หรือสูง ≤ 500px (มือถือแนวนอน) | เต็มจอ `bg-surface-canvas`, ไม่มีมุมโค้งและเงา, `min-h-screen` |

Toast "คัดลอกแล้ว": `fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm text-surface max-w-[calc(100vw-48px)] text-center` + `role="status"`, หายไปใน 2.2 วินาที (ค่าใน mockup — โทเคน: **TBD**)

**สิ่งที่สร้างแล้ว** (`app/user/[handle]/`, `components/profile/`):
- **โครง:** `ProfileCard` — ลอยเมื่อจอ ≥ 640px และสูง > 500px หรือกว้าง ≥ 1024px (นอกนั้นเต็มจอ) · ชิปโลโก้ 44px `bg-surface-card shadow-card` → `/` · ปุ่มแชร์ IconButton `share` `raised` 44px
- **เนื้อหา:** ProfileHeader `@handle` avatar `lg` · `<nav aria-label="ลิงก์ของ @handle">` LinkButton เฉพาะลิงก์ที่เปิดอยู่ (ใหม่สุดก่อน, href ผ่าน `toSafeHref`, เปิดแท็บใหม่)
- **คัดลอก:** ปุ่ม ⋮ ของลิงก์ (`moreLabel` = "คัดลอกลิงก์ …") และปุ่มแชร์ คัดลอก URL แล้วแสดง Toast ข้างบน · ล้มเหลว → "คัดลอกไม่สำเร็จ"
- **ท้ายหน้า:** `JoinCta` ปุ่ม `bg-action text-on-action` "สร้าง Linkbase ของคุณเอง" → `/sign-up` · แถว "การตั้งค่าคุกกี้ · รายงาน · ความเป็นส่วนตัว" เป็น**ข้อความธรรมดา**จนกว่าจะมีหน้าปลายทาง
- **404:** `not-found.tsx` ใช้กล่องเดียวกัน — H1 "ไม่พบหน้านี้" + "ยังไม่มีใครใช้ชื่อผู้ใช้นี้ — จองชื่อนี้ได้เลย" + JoinCta
- **ยังไม่ทำ:** bio · ไอคอนโซเชียล (ยังไม่มีข้อมูลในระบบ)

## สิ่งที่ยังไม่มีรูปแบบ (TBD)

Toast เป็นคอมโพเนนต์ · Empty state เป็นคอมโพเนนต์ (Dashboard แท็บร้านค้าใช้ markup เอง) · Skeleton / Loading · Pagination · Table · Drag-and-drop เรียงลิงก์ · ธีมที่ผู้ใช้เลือกสำหรับโปรไฟล์

---

# การเข้าถึง (Accessibility)

เป้าหมาย: WCAG 2.2 ระดับ AA

## ข้อกำหนดที่ระบบรองรับแล้ว

| หัวข้อ | กฎ | วิธีทำใน Tailwind / React |
|---|---|---|
| Contrast ตัวอักษร | ≥ 4.5:1 (≥ 3:1 สำหรับ ≥ 24px) ในทุกธีม | ใช้เฉพาะคู่สีในตาราง Contrast ของ design-system.md |
| Contrast ขอบคอนโทรลและวงแหวนโฟกัส | ≥ 3:1 | ขอบปุ่ม outline / ราง Toggle ปิดใช้ `line-strong` (3.3:1) · โฟกัสใช้ `focus` |
| โฟกัสคีย์บอร์ด | ทุกคอนโทรลมีวงแหวนที่มองเห็น | `focus-visible:outline-none focus-visible:shadow-focus` — ห้ามเอา outline ออกโดยไม่ใส่แทน |
| พื้นที่กด | ≥ 44 × 44px | ปุ่ม `md`/`lg`, ช่องกรอก 56px, Toggle และ IconButton `sm` ขยายด้วย `::before` |
| ชื่อของคอนโทรลไอคอน | IconButton, SocialIcon, Toggle ต้องมี `label` | prop บังคับใน `index.d.ts` |
| สีไม่ใช่ตัวบอกเดียว | สถานะมีข้อความหรือรูปทรงกำกับ | Badge มีข้อความ · Toggle เลื่อน thumb · error มีข้อความใต้ช่อง |
| องค์ประกอบจริง | ใช้ `<button>`, `<a href>`, `<input>` + `<label>` | ห้าม `onClick` บน `<div>` / `<span>` |
| ลิงก์ซ้อนปุ่ม | ห้ามซ้อน interactive | LinkButton ใช้ `<a>` overlay + ปุ่ม ⋮ แยกชั้น |
| ภาษา | `lang="th"` บน `<html>` | ข้อความอังกฤษยาวใช้ `lang="en"` บน element นั้น |
| ภาษาไทย | line-height เพิ่ม ~4px, ไม่ใช้ letter-spacing ติดลบที่ < 24px | `:lang(th) { line-height: 1.7 }` (ใน `nextjs-tailwind.md`) |
| Landmarks | `<header>`, `<nav aria-label>`, `<main>`, `<aside aria-label>`, `<footer>` | ใช้ในทุกเลย์เอาต์ด้านบน |
| ข้อความสถานะ | การแจ้ง "คัดลอกแล้ว", "ชื่อนี้ว่าง" ประกาศให้ screen reader | `role="status"` |
| การเลื่อนแนวนอน | ไม่มีแถบเลื่อนแนวนอนที่ 320px | ใส่ `min-w-0` บน flex child ที่มีข้อความหรือ input |
| ฟอร์ม | error ผูกกับช่อง, ไม่ติ๊กยินยอมไว้ก่อน | `aria-invalid` + `aria-describedby`, checkbox ไม่ `defaultChecked` |

## รายการที่ยังไม่ได้กำหนด (TBD)

| หัวข้อ | สถานะ |
|---|---|
| `prefers-reduced-motion` | TBD — LinkButton / SocialIcon / ปุ่มยังมี transform เมื่อ hover/กด |
| การเลื่อนด้วยลูกศรใน Tabs, `aria-controls` / `role="tabpanel"` | TBD |
| `aria-controls` ของ Accordion | TBD |
| Skip link ("ข้ามไปยังเนื้อหา") | TBD |
| การจัดการโฟกัสใน Modal / เมนู | TBD (ยังไม่มีคอมโพเนนต์) |
| ข้อความบน `mustard` ในธีม Dark | TBD (ดู design-system.md) |
| การรองรับ Windows High Contrast (`forced-colors`) | TBD — เงาวงแหวนโฟกัสหายในโหมดนี้ ควรเพิ่ม `forced-colors:outline` |
| การทดสอบกับ screen reader จริง (VoiceOver, TalkBack, NVDA) | TBD — ยังไม่ได้ทดสอบ |
