# Linkbase — Design tokens สำหรับ Next.js + Tailwind

เอกสารนี้สรุปโทเคนทั้งหมดของ Linkbase Design System ในรูปที่วิศวกรนำไปใช้ได้ทันที ค่าทุกค่ามาจาก `tokens.json` และ `components/bundle.css` ของระบบนี้ ส่วนที่ระบบยังไม่ได้กำหนดเขียนว่า **TBD** (ยังไม่กำหนด)

- คอมโพเนนต์ เลย์เอาต์ และการเข้าถึง: ดู [`docs/ui.md`](ui.md)
- ไฟล์ `globals.css` ฉบับเต็ม (ตัวแปรทั้งสองธีม + `@theme inline`), `next/font` และ config ของ Tailwind v3: ดู section **Next.js + Tailwind CSS** (`nextjs-tailwind.md`)

## หลักการตั้งชื่อ

| ชั้น | รูปแบบ | ตัวอย่าง |
|---|---|---|
| CSS variable | `--<token>` | `--surface-muted`, `--radius-lg`, `--shadow-card` |
| คลาสสี Tailwind | `bg-<token>` / `text-<token>` / `border-<token>` | `bg-lime text-forest` |
| คลาสอื่น | ตามสเกลของ Tailwind ที่ map ไว้ | `rounded-xl`, `shadow-card`, `text-heading-md` |

ธีมสลับด้วย attribute `data-theme="light" | "dark"` บน `<html>` — โทเคนสีของแอปเปลี่ยนค่าเอง ไม่ต้องเขียน `dark:` ซ้ำ ส่วนสีแบรนด์คงที่ทุกธีม

```html
<html lang="th" data-theme="dark">
```

## สี (Color)

### พื้นผิวและเส้น (App neutrals)

| โทเคน | Light | Dark | คลาส Tailwind | ใช้กับ |
|---|---|---|---|---|
| `surface` | `#ffffff` | `#111311` | `bg-surface` `text-surface` `border-surface` | พื้นหลังหลักของแอป (หน้า Welcome, Dashboard, แผง Content) — ink และ ink-muted อ่านได้บนพื้นนี้ทั้งสองธีม |
| `surface-muted` | `#f3f3f1` | `#1c1f1b` | `bg-surface-muted` `text-surface-muted` `border-surface-muted` | ช่องกรอกข้อมูล, ปุ่ม secondary แบบ pill, IconButton, UrlPill — ink อ่านได้ 15:1 / ink-muted 4.8:1 |
| `surface-muted-hover` | `#e8e9e4` | `#272b25` | `bg-surface-muted-hover` `text-surface-muted-hover` `border-surface-muted-hover` | สถานะ hover ของ surface-muted |
| `surface-canvas` | `#eceef1` | `#17191d` | `bg-surface-canvas` `text-surface-canvas` `border-surface-canvas` | พื้นหลังหน้าโปรไฟล์สาธารณะ (หลังปุ่มลิงก์) และกรอบ PhoneFrame |
| `surface-card` | `#ffffff` | `#22251f` | `bg-surface-card` `text-surface-card` `border-surface-card` | การ์ด: LinkButton บนโปรไฟล์, LinkCard ใน Dashboard, แผงลอย |
| `backdrop` | `#a5a8ac` | `#08090a` | `bg-backdrop` `text-backdrop` `border-backdrop` | ฉากหลังรอบคอลัมน์โปรไฟล์บนจอเดสก์ท็อป — ห้ามวางตัวอักษรตรงบนสีนี้ |
| `line` | `#e0e2d9` | `#33372f` | `border-line` `bg-line` | เส้นขอบการ์ด, เส้นคั่น (ตกแต่ง ไม่ใช่ขอบของคอนโทรล) |
| `line-strong` | `#8a8e82` | `#6d7267` | `border-line-strong` `bg-line-strong` | ขอบของคอนโทรล (ปุ่ม outline), รางของ Toggle ตอนปิด — 3.3:1 บน surface |

### ตัวอักษรและการกระทำ (Ink & action)

| โทเคน | Light | Dark | คลาส Tailwind | ใช้กับ |
|---|---|---|---|---|
| `ink` | `#1e2330` | `#f3f3f1` | `text-ink` `bg-ink` `border-ink` | ข้อความหลักและหัวเรื่องบน surface / surface-muted / surface-card / surface-canvas |
| `ink-muted` | `#676b5f` | `#a6ab9d` | `text-ink-muted` `bg-ink-muted` `border-ink-muted` | ข้อความรอง เช่น '0 clicks · udemy.com', คำอธิบายใต้หัวเรื่อง — ≥4.8:1 บน surface และ surface-muted |
| `action` | `#000000` | `#f3f3f1` | `bg-action` `text-action` `border-action` | ปุ่มหลักของแอป (+ Add), เมนู NavRail ที่ถูกเลือก — ข้อความบนนี้ใช้ on-action |
| `action-hover` | `#2b2f3a` | `#d9dad5` | `bg-action-hover` `text-action-hover` `border-action-hover` | hover ของปุ่ม action |
| `on-action` | `#ffffff` | `#111311` | `text-on-action` `bg-on-action` `border-on-action` | ข้อความ/ไอคอนบน action (21:1 / 16:1) |
| `chrome` | `#000000` | = Light | `bg-chrome` `text-chrome` `border-chrome` | แถบโปรโมชันด้านบน (PromoBanner) — คงเป็นสีดำทุกธีม |
| `on-chrome` | `#ffffff` | = Light | `text-on-chrome` `bg-on-chrome` `border-on-chrome` | ข้อความบน chrome |
| `paper` | `#ffffff` | = Light | `text-paper` `bg-paper` `border-paper` | สีขาวคงที่สำหรับข้อความบนสีแบรนด์อิ่มตัว (cobalt, fuchsia, plum, olive) และ thumb ของ Toggle ในทุกธีม |

### แบรนด์ (คงที่ทุกธีม)

| โทเคน | Light | Dark | คลาส Tailwind | ใช้กับ |
|---|---|---|---|---|
| `lime` | `#d2e823` | = Light | `text-lime` `bg-lime` `border-lime` | สีประจำแบรนด์อันดับหนึ่ง: พื้น Hero ของหน้า Landing, ปุ่ม lime — ข้อความบนพื้นนี้ใช้ forest (6.9:1) |
| `forest` | `#254f1a` | = Light | `text-forest` `bg-forest` `border-forest` | ปุ่ม CTA บนพื้น lime และหัวเรื่องบน lime; ข้อความบน forest ใช้ lime (6.6:1) |
| `cobalt` | `#2665d6` | = Light | `text-cobalt` `bg-cobalt` `border-cobalt` | พื้นส่วน Feature สีน้ำเงิน — หัวเรื่องขนาด ≥24px ใช้ lime (3.9:1), ข้อความเล็กใช้ paper (5.4:1) |
| `maroon` | `#780016` | = Light | `text-maroon` `bg-maroon` `border-maroon` | พื้นส่วน Share และ FAQ — ข้อความบนนี้ใช้ orchid (7.2:1) หรือ paper |
| `maroon-deep` | `#5e0011` | = Light | `bg-maroon-deep` `text-maroon-deep` `border-maroon-deep` | การ์ด Accordion บนพื้น maroon — ข้อความ orchid 8.8:1 |
| `orchid` | `#e9c0e9` | = Light | `text-orchid` `bg-orchid` `border-orchid` | ปุ่มสีชมพูบน maroon, หัวเรื่องบน maroon; ข้อความบน orchid ใช้ maroon (7.2:1) |
| `plum` | `#502274` | = Light | `bg-plum` `text-plum` `border-plum` | พื้นส่วน CTA ท้ายหน้าและ Footer — ข้อความใช้ paper (11:1) หรือ lime |
| `fuchsia` | `#c724d4` | = Light | `bg-fuchsia` `text-fuchsia` `border-fuchsia` | การ์ดตกแต่ง/StatTile สีบานเย็น — ข้อความใช้ paper (4.5:1) |
| `mustard` | `#d8a530` | = Light | `bg-mustard` `text-mustard` `border-mustard` | พื้นภาพประกอบ (แผงขวาของหน้า Welcome) — ข้อความบนนี้ใช้ ink (7:1) |
| `olive` | `#6b7341` | = Light | `bg-olive` `text-olive` `border-olive` | StatTile โทนมะกอก — ข้อความใช้ paper (5.0:1) |
| `sage` | `#e8efd6` | = Light | `bg-sage` `text-sage` `border-sage` | พื้นส่วน Analytics สีเขียวอ่อน — ข้อความใช้ ink หรือ forest |
| `spark` | `#43e660` | = Light | `text-spark` `bg-spark` `border-spark` | สีเน้นเขียวสด: ขอบและข้อความของ Badge 'Upgrade' บน chrome (12:1) — ห้ามใช้เป็นข้อความบนพื้นสว่าง (1.6:1) |

### สถานะ (Status)

| โทเคน | Light | Dark | คลาส Tailwind | ใช้กับ |
|---|---|---|---|---|
| `success` | `#1e7a35` | `#43e660` | `text-success` `bg-success` `border-success` | Toggle ที่เปิดอยู่, ตัวเลขเชิงบวก — 5.4:1 บน surface ทั้งสองธีม |
| `success-soft` | `#dff5e3` | `#173a20` | `bg-success-soft` `text-success-soft` `border-success-soft` | พื้น Badge สถานะ success — ข้อความใช้ success |
| `danger` | `#c4252c` | `#ff6b6b` | `text-danger` `bg-danger` `border-danger` | ข้อความ error, ขอบช่องกรอกที่ผิด, การลบ — 5.6:1 บน surface |
| `danger-soft` | `#fde4e4` | `#3d1618` | `bg-danger-soft` `text-danger-soft` `border-danger-soft` | พื้น Badge/แจ้งเตือน error — ข้อความใช้ danger |
| `focus` | `#2665d6` | `#7fa8ff` | `ring-focus` `outline-focus` | วงแหวนโฟกัสคีย์บอร์ด (ดู shadow-focus) — 3:1 ขึ้นไปบนทุก surface |


> คลาสในตารางคือคลาสที่ใช้บ่อย สีทุกตัวใช้ได้กับ utility สีทุกชนิดของ Tailwind (`bg-`, `text-`, `border-`, `ring-`, `fill-`, `stroke-`, `outline-`, `divide-` ฯลฯ) เพราะ map ผ่าน `--color-<token>`

### คู่สีที่อนุญาตและค่าความต่าง (Contrast)

คำนวณตามสูตร WCAG 2.x จากค่า hex ในตารางด้านบน

| ตัวอักษร / องค์ประกอบ | บนพื้น | Light | Dark | เกณฑ์ |
|---|---|---|---|---|
| `ink` | `surface` | 15.7:1 | 16.8:1 | ≥4.5:1 |
| `ink-muted` | `surface` | 5.5:1 | 7.9:1 | ≥4.5:1 |
| `ink-muted` | `surface-muted` | 4.9:1 | 7.1:1 | ≥4.5:1 |
| `ink-muted` | `surface-canvas` | 4.7:1 | 7.5:1 | ≥4.5:1 |
| `on-action` | `action` | 21.0:1 | 16.8:1 | ≥4.5:1 |
| `forest` | `lime` | 6.9:1 | 6.9:1 | ≥4.5:1 |
| `lime` | `forest` | 6.9:1 | 6.9:1 | ≥4.5:1 |
| `lime` | `cobalt` | 3.9:1 | 3.9:1 | ≥3:1 เฉพาะตัวอักษร ≥24px |
| `paper` | `cobalt` | 5.4:1 | 5.4:1 | ≥4.5:1 |
| `orchid` | `maroon` | 7.3:1 | 7.3:1 | ≥4.5:1 |
| `maroon` | `orchid` | 7.3:1 | 7.3:1 | ≥4.5:1 |
| `orchid` | `maroon-deep` | 8.9:1 | 8.9:1 | ≥4.5:1 |
| `paper` | `plum` | 11.5:1 | 11.5:1 | ≥4.5:1 |
| `lime` | `plum` | 8.4:1 | 8.4:1 | ≥4.5:1 |
| `paper` | `fuchsia` | 4.5:1 | 4.5:1 | ≥4.5:1 |
| `paper` | `olive` | 5.1:1 | 5.1:1 | ≥4.5:1 |
| `ink` | `mustard` | 7.0:1 | 2.0:1 | ≥4.5:1 |
| `ink` | `sage` | 13.3:1 | 1.1:1 | ≥4.5:1 |
| `spark` | `chrome` | 12.7:1 | 12.7:1 | ≥4.5:1 |
| `success` | `surface` | 5.4:1 | 11.3:1 | ≥4.5:1 |
| `success` | `success-soft` | 4.7:1 | 7.7:1 | ≥4.5:1 |
| `danger` | `surface` | 5.8:1 | 6.7:1 | ≥4.5:1 |
| `danger` | `danger-soft` | 4.8:1 | 5.7:1 | ≥4.5:1 |
| `line-strong` | `surface` | 3.3:1 | 3.8:1 | ≥3:1 (ขอบคอนโทรล) |

**ปัญหาที่ระบบยังไม่ได้แก้ (TBD):** ในธีม Dark ค่า `ink` เปลี่ยนเป็นสีอ่อน แต่ `sage` และ `mustard` เป็นสีแบรนด์คงที่ จึงอ่านไม่ออก (1.1:1 และ 2.0:1)
- บน `sage` ให้ใช้ `text-forest` แทน `text-ink` (8.0:1 ทั้งสองธีม)
- บน `mustard` ยังไม่มีโทเคนสีเข้มคงที่ที่ผ่าน 4.5:1 (`forest` ได้ 4.2:1) — ค่าสีตัวอักษรบน `mustard` ในธีม Dark: **TBD**
- `paper` บน `fuchsia` ผ่านพอดี (4.53:1) — ห้ามใช้ตัวอักษรบางกว่า 400 หรือเล็กกว่า 14px

### กฎการใช้สีแบรนด์

| พื้น | หัวเรื่อง / ปุ่ม | ข้อความเล็ก |
|---|---|---|
| `bg-lime` | `text-forest` · ปุ่ม `bg-forest text-lime` | `text-forest` |
| `bg-cobalt` | `text-lime` (≥24px เท่านั้น) | `text-paper` |
| `bg-maroon` | `text-orchid` · ปุ่ม `bg-orchid text-maroon` | `text-orchid` / `text-paper` |
| `bg-sage` | `text-forest` | `text-forest` (Light ใช้ `text-ink` ได้) |
| `bg-plum` | `text-lime` / `text-paper` | `text-paper` |
| `bg-chrome` | `text-on-chrome` · Badge `text-spark` | `text-on-chrome` |

ห้าม: `spark` เป็นตัวอักษรบนพื้นสว่าง (1.6:1), `lime` เป็นตัวอักษรบนพื้นขาว, gradient ทุกชนิด

## ตัวอักษร (Typography)

### ตระกูลฟอนต์

| ตระกูล | Stack | คลาส Tailwind | โหลดด้วย `next/font/google` |
|---|---|---|---|
| `display` | `"Inter Tight", "IBM Plex Sans Thai", system-ui, sans-serif` | `font-display` | `Inter_Tight` น้ำหนัก 700 / 800 / 900 → `--font-inter-tight` |
| `sans` | `Inter, "IBM Plex Sans Thai", system-ui, sans-serif` | `font-sans` (ค่าเริ่มต้นของ `body`) | `Inter` → `--font-inter` |
| ภาษาไทย (fallback ของทั้งสอง) | `"IBM Plex Sans Thai"` | — | `IBM_Plex_Sans_Thai` 400–700, subsets `thai`, `latin` → `--font-plex-thai` |
| Monospace | **TBD** | — | — |

### สเกลตัวอักษร (Type scale)

| สไตล์ | ตระกูล | ขนาด | Line height | น้ำหนัก | Letter spacing | คลาส Tailwind | ใช้กับ |
|---|---|---|---|---|---|---|---|
| `display-2xl` | display | 88px | 84px | 800 | -0.04em | `font-display text-display-2xl` | หัวเรื่อง Hero หน้า Landing (มือถือลดเป็น display-lg) |
| `display-xl` | display | 64px | 62px | 800 | -0.035em | `font-display text-display-xl` | หัวเรื่องของแต่ละ section สีบนหน้า Landing |
| `display-lg` | display | 48px | 50px | 800 | -0.03em | `font-display text-display-lg` | หัวเรื่องหน้า Onboarding / Welcome |
| `display-md` | display | 36px | 40px | 800 | -0.02em | `font-display text-display-md` | หัวเรื่องรอง, ตัวเลขใน StatTile ขนาดใหญ่ |
| `heading-lg` | sans | 32px | 40px | 700 | -0.02em | `text-heading-lg` | หัวเรื่องแผงใน Dashboard |
| `heading-md` | sans | 24px | 30px | 700 | -0.01em | `text-heading-md` | ชื่อโปรไฟล์, หัวเรื่องการ์ด |
| `title` | sans | 18px | 24px | 600 | 0 | `text-title` | ชื่อลิงก์ใน LinkCard, หัวข้อ Accordion |
| `body-lg` | sans | 18px | 28px | 400 | 0 | `text-body-lg` | คำอธิบายใต้หัวเรื่อง Display |
| `body` | sans | 16px | 24px | 400 | 0 | `text-body` | ข้อความทั่วไป, ชื่อปุ่มลิงก์บนโปรไฟล์ (ใช้ weight 600) |
| `body-sm` | sans | 14px | 20px | 400 | 0 | `text-body-sm` | ข้อมูลเมตา, helper text |
| `label` | sans | 16px | 20px | 600 | 0 | `text-label` | ข้อความในปุ่มและแท็บ |
| `caption` | sans | 12px | 16px | 500 | 0 | `text-caption` | Footer, ป้ายกำกับเล็ก, ชื่อเมนูใน NavRail (13px) |

- คลาส `text-*` ตั้งขนาด line-height น้ำหนัก และ letter-spacing พร้อมกัน แต่**ไม่**ตั้งตระกูลฟอนต์ — หัวเรื่อง Display ต้องใส่ `font-display` คู่เสมอ
- มือถือ: ลด Display ลงหนึ่งขั้น เช่น `text-display-lg md:text-display-2xl`
- ภาษาไทย: เพิ่ม line-height ~4px (หรือ `leading-relaxed`) และห้ามใช้ letter-spacing ติดลบกับข้อความไทยที่เล็กกว่า 24px
- ขนาดที่คอมโพเนนต์ใช้นอกสเกล (เช่น 13px ใน Badge, 15px ใน bio, 17px ใน LinkCard, 20px ใน Tabs) เป็นค่าภายในคอมโพเนนต์ — ยังไม่เป็นโทเคน (**TBD**)

```tsx
<h1 className="font-display text-display-lg text-forest md:text-display-2xl">A link in bio built for you.</h1>
<p className="text-body-lg text-ink-muted">เลือกชื่อผู้ใช้ของคุณ เปลี่ยนภายหลังได้เสมอ</p>
```

## ระยะห่าง (Spacing)

ฐาน 4px — ตรงกับสเกลเริ่มต้นของ Tailwind (`--spacing: 0.25rem`) ทุกขั้น ไม่ต้องตั้งค่าเพิ่ม

| โทเคน | ค่า | คลาส Tailwind (ตัวอย่าง) | ใช้กับ |
|---|---|---|---|
| `space-1` | 4px | `p-1` `gap-1` `m-1` | ช่องว่างระหว่างไอคอนโซเชียล |
| `space-2` | 8px | `p-2` `gap-2` `m-2` | gap ระหว่างไอคอนกับข้อความในปุ่ม, padding การ์ด featured |
| `space-3` | 12px | `p-3` `gap-3` `m-3` | ระยะระหว่าง LinkButton บนโปรไฟล์ |
| `space-4` | 16px | `p-4` `gap-4` `m-4` | padding ในช่องกรอก, gap ใน LinkCard |
| `space-5` | 20px | `p-5` `gap-5` `m-5` | padding ของ LinkCard และ StatTile |
| `space-6` | 24px | `p-6` `gap-6` `m-6` | padding แนวนอนของปุ่ม md, ระยะระหว่างบล็อกในแผง |
| `space-8` | 32px | `p-8` `gap-8` `m-8` | padding ของแผง Dashboard (มือถือ) |
| `space-10` | 40px | `p-10` `gap-10` `m-10` | padding ของแผง Dashboard (เดสก์ท็อป) |
| `space-12` | 48px | `p-12` `gap-12` `m-12` | ระยะระหว่างกลุ่มเนื้อหาในหน้า Welcome |
| `space-16` | 64px | `p-16` `gap-16` `m-16` | padding แนวตั้งของ section (มือถือ) |
| `space-24` | 96px | `p-24` `gap-24` `m-24` | padding แนวตั้งของ section สีบนหน้า Landing |
| `space-32` | 128px | `p-32` `gap-32` `m-32` | padding ส่วน Hero บนเดสก์ท็อป |

ใช้เฉพาะขั้นที่อยู่ในตาราง ขั้นอื่นของ Tailwind (เช่น `p-7`, `p-11`) ไม่อยู่ในระบบ

## มุมโค้ง (Radius)

| โทเคน | ค่า | คลาส Tailwind | ใช้กับ |
|---|---|---|---|
| `radius-xs` | 6px | `rounded-xs` | ภาพย่อขนาดเล็ก, checkbox |
| `radius-sm` | 8px | `rounded-sm` | ภาพ thumbnail ใน LinkButton |
| `radius-md` | 12px | `rounded-md` | ช่องกรอกข้อมูล, ปุ่มทรง rounded (Continue), ภาพ thumbnail ใน LinkCard |
| `radius-lg` | 16px | `rounded-lg` | LinkButton บนโปรไฟล์, Accordion |
| `radius-xl` | 24px | `rounded-xl` | LinkCard ใน Dashboard, StatTile, การ์ด Feature |
| `radius-2xl` | 32px | `rounded-2xl` | แผง Content ใน Dashboard, การ์ดภาพบนหน้า Landing |
| `radius-3xl` | 40px | `rounded-3xl` | กรอบโปรไฟล์บนเดสก์ท็อป และ PhoneFrame |
| `radius-full` | 9999px | `rounded-full` | ปุ่มทุกตัว (pill), Badge, UrlPill, Avatar, Toggle |

> ใน Tailwind v4 ค่าเหล่านี้**แทนที่**ค่าเริ่มต้นของ `rounded-xs` … `rounded-3xl` (เช่น `rounded-md` = 12px ไม่ใช่ 6px)

กฎ: ยิ่งองค์ประกอบใหญ่ยิ่งโค้ง — thumbnail `rounded-sm` → ช่องกรอก `rounded-md` → LinkButton `rounded-lg` → LinkCard `rounded-xl` → แผง `rounded-2xl` → กรอบโทรศัพท์ `rounded-3xl` · ปุ่ม Badge Avatar Toggle `rounded-full` เสมอ

## เงา (Shadows)

เงาเปลี่ยนตามธีม จึงประกาศเป็น `@utility` ที่อ่านตัวแปรโดยตรง (ดูโค้ดใน `nextjs-tailwind.md`) ใช้กับ variant ได้ปกติ เช่น `hover:shadow-raised`

| โทเคน | Light | Dark | คลาส Tailwind | ใช้กับ |
|---|---|---|---|---|
| `shadow-xs` | `0 1px 2px rgba(30, 35, 48, 0.08)` | `0 1px 2px rgba(0, 0, 0, 0.4)` | `shadow-xs` | thumb ของ Toggle, ภาพ thumbnail |
| `shadow-card` | `0 1px 2px rgba(30, 35, 48, 0.06), 0 2px 8px rgba(30, 35, 48, 0.05)` | `0 1px 2px rgba(0, 0, 0, 0.5), 0 2px 8px rgba(0, 0, 0, 0.3)` | `shadow-card` | LinkButton บนโปรไฟล์ (พัก) |
| `shadow-raised` | `0 2px 4px rgba(30, 35, 48, 0.06), 0 8px 20px rgba(30, 35, 48, 0.08)` | `0 2px 4px rgba(0, 0, 0, 0.5), 0 8px 20px rgba(0, 0, 0, 0.4)` | `shadow-raised` | LinkButton ตอน hover, IconButton ลอย |
| `shadow-panel` | `0 0 0 1px rgba(30, 35, 48, 0.04), 0 8px 32px rgba(30, 35, 48, 0.06)` | `0 0 0 1px rgba(255, 255, 255, 0.06), 0 8px 32px rgba(0, 0, 0, 0.5)` | `shadow-panel` | แผง Content ใน Dashboard |
| `shadow-float` | `0 24px 64px rgba(30, 35, 48, 0.18)` | `0 24px 64px rgba(0, 0, 0, 0.6)` | `shadow-float` | PhoneFrame, กรอบโปรไฟล์บน backdrop, เมนูลอย |
| `shadow-focus` | `0 0 0 2px #ffffff, 0 0 0 4px #2665d6` | `0 0 0 2px #111311, 0 0 0 4px #7fa8ff` | `shadow-focus` | วงแหวนโฟกัสคีย์บอร์ดของทุกคอนโทรล (:focus-visible) |

## ขนาดคงที่ (Sizes)

| โทเคน | ค่า | คลาส Tailwind | ใช้กับ |
|---|---|---|---|
| `control-sm` | 36px | `h-9` | ความสูงปุ่ม sm |
| `control-md` | 48px | `h-12` | ความสูงปุ่ม md, UrlPill |
| `control-lg` | 56px | `h-14` | ความสูงปุ่ม lg, ช่องกรอก, LinkButton |
| `width-profile` | 580px | `max-w-profile` | ความกว้างสูงสุดของคอลัมน์โปรไฟล์สาธารณะ |
| `width-form` | 560px | `max-w-form` | ความกว้างสูงสุดของฟอร์ม Onboarding |
| `width-panel` | 640px | `max-w-panel` | ความกว้างแผง Content ใน Dashboard |
| `width-container` | 1280px | `max-w-page` | ความกว้างสูงสุดของเนื้อหาหน้า Landing |

ขนาดไอคอน: 16px (ปุ่ม sm), 20px (ค่าเริ่มต้น), 22px (NavRail, IconButton lg), 24px (กริดต้นฉบับ) — ยังไม่เป็นโทเคน

## เบรกพอยต์ (Breakpoints)

**TBD** — ระบบยังไม่ได้กำหนดเบรกพอยต์เป็นโทเคน

- ถ้าไม่ตั้งค่า โปรเจกต์จะใช้ค่าเริ่มต้นของ Tailwind: `sm` 640px · `md` 768px · `lg` 1024px · `xl` 1280px · `2xl` 1536px
- เพื่ออ้างอิงเท่านั้น: หน้า mockup ที่ออกแบบไว้ใช้จุดเปลี่ยนต่อไปนี้ (ยังไม่ได้รับรองเป็นโทเคน)

| หน้า | จุดเปลี่ยน | สิ่งที่เปลี่ยน |
|---|---|---|
| Public profile | < 640px, หรือสูง ≤ 500px และกว้าง ≤ 1024px | คอลัมน์เต็มจอ ไม่มี backdrop และมุมโค้ง |
| Dashboard | < 1180px | แผงตัวอย่างโทรศัพท์แคบลงเหลือ 300px |
| Dashboard | < 1024px | NavRail ย้ายเป็นแถบด้านล่างจอ |
| Dashboard | < 700px | ตัวอย่างโทรศัพท์ย้ายไปใต้แผงแก้ไข + ปุ่มลอย "ดูตัวอย่าง" |
| Welcome | < 900px | ซ่อนแผงตัวอย่างโปรไฟล์ |
| Landing | ไม่ใช้ media query (ใช้ `flex-wrap` + `clamp()`) | — |

## การเคลื่อนไหว (Motion)

**TBD** — ระบบยังไม่มีโทเคน motion (duration / easing) ค่าด้านล่างคือค่าที่คอมโพเนนต์ใช้อยู่จริงใน `bundle.css`

| การใช้งาน | Duration | Easing | Property | Tailwind |
|---|---|---|---|---|
| สีพื้น hover ของปุ่ม, IconButton, ช่องกรอก, NavRail | 150ms | `ease` | `background-color`, `border-color`, `box-shadow`, `filter` | `transition duration-150 ease-[ease]` |
| กดปุ่ม (active) | 150ms | `ease` | `transform: scale(.98)` | `active:scale-[.98]` |
| LinkButton hover | 150ms | `ease` | `translateY(-1px) scale(1.01)` + `shadow-card` → `shadow-raised` | `hover:-translate-y-px hover:scale-[1.01] hover:shadow-raised` |
| SocialIcon hover | 150ms | `ease` | `scale(1.06)` | `hover:scale-[1.06]` |
| Toggle (พื้นและ thumb) | 200ms | `ease` | `background-color`, `transform: translateX(20px)` | `duration-200` |
| Accordion chevron | 200ms | `ease` | `rotate(180deg)` | `duration-200 rotate-180` |
| ปุ่มแบรนด์ hover | 150ms | `ease` | `filter: brightness(1.07)` | `hover:brightness-[1.07]` |

- การรองรับ `prefers-reduced-motion`: **TBD** (คอมโพเนนต์ยังไม่ได้ปิด transform เมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว)
- การเปิด/ปิด Accordion, เมนู, toast, การเปลี่ยนหน้า: **TBD** (ปัจจุบันแสดง/ซ่อนทันทีไม่มีแอนิเมชัน)

## อื่น ๆ

| หมวด | ค่า |
|---|---|
| Opacity สถานะ disabled | 0.45 (ปุ่ม, Toggle) — ใช้จริงในคอมโพเนนต์ ยังไม่เป็นโทเคน |
| Opacity ภาพของลิงก์ที่ปิด (LinkCard) | 0.5 — เช่นเดียวกัน |
| Z-index scale | **TBD** |
| Border width | 1px (เส้นขอบการ์ด, ปุ่ม outline), 2px (ช่องกรอกตอนโฟกัส/error) — ยังไม่เป็นโทเคน |
| Grid / จำนวนคอลัมน์ของเลย์เอาต์ | **TBD** |
