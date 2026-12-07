# Linkbase — สถาปัตยกรรมและข้อตกลงของโค้ด

เอกสารนี้กำหนดโครงสร้างโฟลเดอร์ การแบ่ง Server/Client Components และการตั้งชื่อในแอป Linkbase ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- โทเคนของ design system: [`docs/design-system.md`](design-system.md)
- คอมโพเนนต์ เลย์เอาต์ และการเข้าถึง: [`docs/ui.md`](ui.md)

## Routing

แอปใช้ **App Router** — route ทั้งหมดอยู่ใน `app/` แผนผังเส้นทาง route groups และขอบเขตของ Route Handlers ดู [`docs/routing.md`](routing.md)

## Server Components และ Client Components

- **ค่าเริ่มต้นคือ Server Component** — ทุกไฟล์ใน `app/` และ `components/` เป็น Server Component เว้นแต่จำเป็นต้องเป็น Client
- ใช้ **Client Component** (`"use client"` บรรทัดแรกของไฟล์) **เฉพาะส่วนที่ต้องโต้ตอบกับผู้ใช้** เช่น state, event handler (`onClick`, `onChange`), hook ของ React หรือ API ของเบราว์เซอร์
- ทำให้ส่วนที่เป็น Client เล็กที่สุด: แยกเฉพาะชิ้นที่โต้ตอบได้ออกเป็นคอมโพเนนต์ของตัวเอง แล้วให้ Server Component ภายนอกเป็นคนดึงข้อมูลและส่ง props เข้ามา แทนที่จะใส่ `"use client"` ทั้งหน้า

| ตัวอย่าง | ประเภท | เหตุผล |
|---|---|---|
| หน้า Public profile, รายการ LinkButton | Server | แสดงผลอย่างเดียว ดึงข้อมูลบนเซิร์ฟเวอร์ |
| Toggle เปิด/ปิดลิงก์, Tabs, Accordion | Client | มี state และ event handler |
| ช่องกรอกชื่อผู้ใช้ที่ตรวจสถานะขณะพิมพ์ | Client | อัปเดตตามที่พิมพ์ |
| ปุ่มแชร์ / คัดลอกลิงก์ | Client | ใช้ Clipboard API ของเบราว์เซอร์ |

## โครงสร้างโฟลเดอร์

```
app/                    # routes (App Router)
components/
  ui/                   # UI primitives ที่ใช้ได้ทุกฟีเจอร์ (Button, TextField, Toggle, …)
  <feature>/            # คอมโพเนนต์เฉพาะฟีเจอร์ เช่น components/dashboard/, components/profile/
lib/
  db/                   # Database client
  auth/                 # ฟังก์ชันช่วยเรื่องการยืนยันตัวตน (Auth helpers)
  data/                 # Data Access Layer: ฟังก์ชันอ่านข้อมูลและ Cache tags (ดู docs/data-fetching.md)
  types/                # Types ที่ใช้ร่วมกัน
  validation/           # Zod schema ที่ใช้ร่วมกัน (ดู docs/errors-and-validation.md)
  actions/              # Server Actions แยกไฟล์ตามฟีเจอร์ เช่น lib/actions/auth.ts
  rate-limit/           # ตัวนับ rate limit ที่เก็บใน MongoDB (ดู docs/security.md)
  cn.ts                 # helper รวมคลาส Tailwind (ดู docs/ui.md)
```

- **`lib/`** — โค้ดที่ใช้ร่วมกันทั้งแอป แยก Database client, Auth helpers และ Types ไว้คนละโฟลเดอร์ ห้ามรวมไว้ในไฟล์เดียว
- **`components/ui/`** — UI primitives ตามสเปกใน `docs/ui.md` ไม่ผูกกับฟีเจอร์ใด ห้าม import จาก `components/<feature>/`
- **`components/<feature>/`** — คอมโพเนนต์ที่ใช้เฉพาะฟีเจอร์นั้น ประกอบขึ้นจาก `components/ui/`
- ฐานข้อมูล: MongoDB + Mongoose — ดู [`docs/database.md`](database.md) (โมเดลอยู่ใน `lib/db/models/`)
- ระบบยืนยันตัวตน: NextAuth — ดู [`docs/auth.md`](auth.md) (Auth helpers อยู่ใน `lib/auth/`, ป้องกันเส้นทางด้วย `proxy.ts`)
- ตำแหน่งไฟล์ Server Actions: `lib/actions/<feature>.ts` (ขึ้นต้นไฟล์ด้วย `"use server"`) — หนึ่งไฟล์ต่อหนึ่งฟีเจอร์

## การตั้งชื่อ

| สิ่งที่ตั้งชื่อ | รูปแบบ | ตัวอย่าง |
|---|---|---|
| ชื่อไฟล์และโฟลเดอร์ | kebab-case | `link-card.tsx`, `profile-header.tsx`, `lib/auth/get-session.ts` |
| ชื่อคอมโพเนนต์ | PascalCase | `LinkCard`, `ProfileHeader` |
| ชื่อ Server Actions | camelCase ขึ้นต้นด้วยคำกริยา | `createLink`, `updateProfile`, `deleteLink`, `toggleLinkVisibility` |

ไฟล์พิเศษของ App Router (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` ฯลฯ) ใช้ชื่อตามที่ Next.js กำหนด
