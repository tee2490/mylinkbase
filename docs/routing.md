# Linkbase — เส้นทาง (Routing)

เอกสารนี้กำหนดเส้นทางของแอป การจัดกลุ่มด้วย route group ไฟล์พิเศษของแต่ละเส้นทาง และขอบเขตของ Route Handlers ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- การป้องกันเส้นทางและเซสชัน: [`docs/auth.md`](auth.md)
- โครงสร้างโฟลเดอร์และการตั้งชื่อ: [`docs/architecture.md`](architecture.md)

## แผนผังเส้นทาง

| URL | ไฟล์ | ประเภท |
|---|---|---|
| `/` | `app/page.tsx` | สาธารณะ — หน้า Landing |
| `/user/[handle]` | `app/user/[handle]/page.tsx` | สาธารณะ — หน้าโปรไฟล์สาธารณะ |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | ต้องยืนยันตัวตน — หน้า Dashboard |
| `/add-links` | `app/(dashboard)/add-links/page.tsx` | ต้องยืนยันตัวตน — หน้าเพิ่มลิงก์ |
| `/welcome` | `app/(onboarding)/welcome/page.tsx` | ต้องยืนยันตัวตน — Onboarding: เลือกชื่อผู้ใช้หลังสมัคร |
| `/sign-in` | `app/(auth)/sign-in/page.tsx` | เส้นทางการยืนยันตัวตน — หน้าเข้าสู่ระบบ |
| `/sign-up` | `app/(auth)/sign-up/page.tsx` | เส้นทางการยืนยันตัวตน — หน้าสมัครสมาชิก |
| `/api/auth/[...nextauth]` | `app/api/auth/[...nextauth]/route.ts` | Route Handler — callback ของ NextAuth / OAuth |

```
app/
  layout.tsx                    # root layout (<html lang="th">)
  page.tsx                      # /
  user/[handle]/page.tsx        # /user/[handle]
  user/[handle]/not-found.tsx   # UI เมื่อไม่พบ handle
  (dashboard)/
    layout.tsx                  # เลย์เอาต์ร่วมของ Dashboard (NavRail, แถบบน)
    dashboard/page.tsx          # /dashboard
    add-links/page.tsx          # /add-links
  (onboarding)/
    welcome/page.tsx            # /welcome (ไม่มี layout — หน้าเต็มจอสองฝั่ง)
  (auth)/
    layout.tsx                  # เลย์เอาต์ของหน้าเข้าสู่ระบบ
    sign-in/page.tsx            # /sign-in
    sign-up/page.tsx            # /sign-up
  api/
    auth/[...nextauth]/route.ts # NextAuth
```

**Route group ไม่ปรากฏใน URL** — `(dashboard)` และ `(auth)` ใช้จัดกลุ่มไฟล์และแชร์ layout เท่านั้น URL จริงมาจากโฟลเดอร์ข้างใน (เช่น `app/(dashboard)/dashboard/page.tsx` → `/dashboard`) และเส้นทางในกลุ่มต่างกันต้องไม่ได้ URL ซ้ำกัน

## เส้นทางสาธารณะ (Public routes)

- `/` (Landing) และ `/user/[handle]` (โปรไฟล์สาธารณะ) เข้าได้โดยไม่ต้องเข้าสู่ระบบ
- `/user/[handle]` ที่ไม่มีอยู่ (หรือรูปแบบ handle ผิด) เรียก `notFound()` → แสดง `app/user/[handle]/not-found.tsx` — เพราะเปิด Cache Components หน้าที่ส่ง shell ไปแล้วจะได้ **HTTP 200 + `<meta name="robots" content="noindex">`** (soft 404) ไม่ใช่ 404 จริง (ดู `node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md` → Status codes) — ตัดสินใจไม่เช็ก handle ใน `proxy.ts` เพราะ proxy ไม่แตะฐานข้อมูล (`docs/auth.md`)
- อยู่ในรายการเส้นทางสาธารณะ (allowlist) ของ `proxy.ts` — การเพิ่มหน้าสาธารณะใหม่ต้องเพิ่มลงในรายการนั้นด้วย มิฉะนั้น Proxy จะบังคับให้เข้าสู่ระบบ
- ข้อมูลที่หน้าโปรไฟล์สาธารณะแสดงได้: ดู `docs/auth.md` → "หน้าโปรไฟล์สาธารณะ"

## เส้นทางที่ต้องยืนยันตัวตน — `(dashboard)`

- ครอบคลุมหน้า Dashboard และหน้าเพิ่มลิงก์ (`add-links`) และหน้าส่วนตัวที่จะเพิ่มในอนาคต
- **Middleware (`proxy.ts`)** ป้องกันทุกเส้นทางในกลุ่มนี้ — ผู้ใช้ที่ยังไม่ได้ยืนยันตัวตนจะถูกพาไปที่ `/sign-in?callbackUrl=<path เดิม>` และกลับมาที่หน้าเดิมหลังเข้าสู่ระบบ
- Proxy ใช้แบบปฏิเสธเป็นค่าเริ่มต้น หน้าใหม่ใน `(dashboard)` จึงได้รับการป้องกันทันทีโดยไม่ต้องแก้ Proxy
- Proxy ไม่ใช่ชั้นเดียว — Server Component ที่อ่านข้อมูลส่วนตัวและทุก Server Action ยังต้องเรียก `requireUserId()` (ดู `docs/auth.md`) ห้ามพึ่งการตรวจใน `(dashboard)/layout.tsx` เพราะ layout ไม่ render ใหม่ทุกครั้งที่เปลี่ยนหน้า

## Onboarding — `(onboarding)`

- `/welcome` ให้ผู้ใช้ที่เพิ่งสมัครเลือกชื่อผู้ใช้ (`handle`) — สมัครเสร็จ `signUp` พามาที่นี่ (พร้อม `?handle=` จากหน้า Landing ถ้ารูปแบบถูกต้อง)
- ต้องเข้าสู่ระบบ และ**ยังไม่มีชื่อผู้ใช้ = ทุกเส้นทางที่ต้องเข้าสู่ระบบพากลับมา `/welcome`** (หน้าสาธารณะยังเปิดได้) — ตั้งชื่อแล้วไป `/dashboard` และเปิด `/welcome` ซ้ำจะถูกพาไป `/dashboard`
- กฎการ redirect ทั้งใน Proxy และ `requireOnboardedUser()`: ดู [`docs/auth.md`](auth.md#onboarding-ชื่อผู้ใช้)

## เส้นทางการยืนยันตัวตน — `(auth)`

- หน้าเข้าสู่ระบบอยู่ที่ `/sign-in` และหน้าสมัครสมาชิกอยู่ที่ `/sign-up` หน้าอื่นที่เกี่ยวกับการยืนยันตัวตน (เช่น ออกจากระบบ, error ของการเข้าสู่ระบบ) ใส่ในกลุ่มนี้: **TBD**
- เป็นเส้นทางสาธารณะ (ต้องเข้าได้ก่อนล็อกอิน)
- ผู้ใช้ที่เข้าสู่ระบบอยู่แล้วและเปิด `/sign-in` หรือ `/sign-up` ให้ redirect ไป `/dashboard` (หรือ `/welcome` ถ้ายังไม่มีชื่อผู้ใช้)
- ออกจากระบบด้วย Server Action `signOutAction` (เมนูบัญชีที่ Header) ไม่มีหน้าแยก

## ไฟล์ layout / loading / error

แต่ละเส้นทางมี `layout.tsx`, `loading.tsx` และ `error.tsx` ของตัวเอง **ตามความจำเป็น** — ไม่ต้องสร้างทุกไฟล์ทุกเส้นทาง

| ไฟล์ | สร้างเมื่อ | ข้อควรรู้ |
|---|---|---|
| `layout.tsx` | กลุ่มเส้นทางมี UI ร่วมกัน (แถบนำทาง, กรอบหน้า) | Server Component เป็นค่าเริ่มต้น |
| `loading.tsx` | หน้ามีการดึงข้อมูลที่ใช้เวลา และควรแสดง UI ระหว่างรอ | เท่ากับห่อ `page` ด้วย `<Suspense>` — จำเป็นกับหน้าที่อ่านเซสชันเพราะเปิด `cacheComponents` (ดู `docs/auth.md`) |
| `error.tsx` | หน้าอาจเกิด error ที่ควรแสดง UI กู้คืนเฉพาะส่วน | **ต้องเป็น Client Component** (`"use client"`) รับ props `error: unknown` และ `retry()` |

- ไฟล์เหล่านี้ใช้ default export ได้ (ข้อยกเว้นใน `docs/coding-standards.md`)
- UI ของ loading (skeleton/spinner) ยังไม่มีในระบบ design: **TBD** (ดู `docs/ui.md`)

## Route Handlers (`app/api`)

**สงวนไว้สำหรับ Webhooks และ Callback จากบริการภายนอก (Third-party) เท่านั้น**

| ใช้ Route Handler | ใช้ Server Action |
|---|---|
| Callback ของ NextAuth / OAuth (`/api/auth/[...nextauth]`) | สร้าง แก้ไข ลบ ลิงก์และโปรไฟล์ |
| Webhook จากบริการภายนอก (ถ้ามีในอนาคต) | ส่งฟอร์มทุกชนิด, ตรวจชื่อผู้ใช้ว่าง |
| | งานอื่นทั้งหมดที่เรียกจาก UI ของแอป |

- **งานอื่นทั้งหมดต้องทำผ่าน Server Actions** — ห้ามสร้าง Route Handler เพื่อให้ UI ของแอปเองเรียกใช้
- การอ่านข้อมูลเพื่อแสดงผลทำใน Server Component โดยตรง ไม่ต้องผ่าน API
- Route Handler ของ Webhook ต้องตรวจลายเซ็น (signature) ของผู้ส่งก่อนทำงาน และใช้ named export (`export async function POST`)
- Route Handler ใน `app/api/` ไม่ต้องมีเซสชัน (Proxy ตัด `/api/auth` ออกจาก matcher) Webhook อื่นที่เพิ่มต้องตัดออกจาก matcher ด้วย และใช้การตรวจลายเซ็นแทนเซสชัน
