# Linkbase — ความปลอดภัย

เอกสารนี้กำหนดการจัดการข้อมูลลับ Security headers การจำกัดอัตราการเรียกใช้ และการแสดงผลเนื้อหาที่ผู้ใช้สร้างขึ้น ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- การยืนยันตัวตน เซสชัน และ Ownership checks: [`docs/auth.md`](auth.md)
- การตรวจ input ด้วย Zod และการไม่เปิดเผย error ดิบ: [`docs/errors-and-validation.md`](errors-and-validation.md)
- อ้างอิงของ Next.js: `node_modules/next/dist/docs/app/guides/environment-variables.md`, `.../guides/content-security-policy.md`, `.../guides/data-security.md`

## ข้อมูลลับ (Secrets)

- ข้อมูลลับ (connection string, `AUTH_SECRET`, client secret ของ Provider, API key) **เก็บใน Environment variables เท่านั้น** — ห้ามใส่ในโค้ด ในไฟล์ config ใน test หรือในเอกสาร
- ค่าจริงสำหรับเครื่องนักพัฒนาอยู่ใน **`.env.local`** ซึ่ง **ต้องอยู่ใน `.gitignore`** ส่วนค่าบน production ตั้งในระบบของแพลตฟอร์มที่ deploy (**TBD**)
- **Commit `.env.example`** เป็นแม่แบบ: มีชื่อตัวแปรครบทุกตัวพร้อมคำอธิบาย แต่ **ไม่มีค่าจริง** (เว้นว่างหรือใส่ placeholder) — เพิ่มตัวแปรใหม่เมื่อไรต้องเพิ่มใน `.env.example` ด้วย
- **ห้ามใช้ prefix `NEXT_PUBLIC_` กับข้อมูลลับ** — ตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_` ถูกฝังลงใน JavaScript ที่ส่งไปเบราว์เซอร์ตอน build
- อ่านข้อมูลลับเฉพาะในโค้ดฝั่งเซิร์ฟเวอร์ (ไฟล์ที่มี `import "server-only"`)
- ถ้าข้อมูลลับหลุดเข้า repo ให้ถือว่ารั่วแล้ว: เปลี่ยนค่าใหม่ทันที (การลบออกจาก commit ไม่พอ)

`.gitignore` ใช้กฎ `.env*` ตามด้วย `!.env.example` — ไฟล์ env ทุกไฟล์ถูก ignore ยกเว้นแม่แบบ ตัวแปรปัจจุบันดูได้ที่ `.env.example` (`MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_TRUST_HOST`)

## Security headers

ตั้งค่าใน `headers()` ของ **`next.config.ts`** (โปรเจกต์นี้ใช้ไฟล์ config แบบ TypeScript ไม่ใช่ `next.config.js`) ให้มีผลกับทุกเส้นทาง (`source: "/(.*)"`)

| Header | ค่า | ป้องกันอะไร |
|---|---|---|
| `Content-Security-Policy` | ดูด้านล่าง | XSS และการโหลดสคริปต์/ทรัพยากรจากแหล่งที่ไม่อนุญาต |
| `X-Frame-Options` | `DENY` | Clickjacking (ฝังหน้าใน iframe ของเว็บอื่น) — คู่กับ `frame-ancestors 'none'` ใน CSP |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | ไม่ส่ง path/query ของหน้าเราไปเว็บอื่น |

```ts
// next.config.ts (เฉพาะส่วน headers)
const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  // ...config เดิม
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
```

- ใช้ **CSP แบบไม่มี nonce** ตามเอกสาร Next.js — CSP แบบ nonce บังคับให้ทุกหน้า render แบบ dynamic และใช้ร่วมกับ static shell / Partial Prerendering ไม่ได้ ซึ่งขัดกับ `cacheComponents` และ `partialPrefetching` ที่เปิดอยู่
- `'unsafe-eval'` ใส่เฉพาะโหมด development (React ใช้ `eval` แสดง stack ของ error) — ห้ามมีใน production
- ฟอนต์จาก `next/font/google` ถูกโหลดมาเก็บเป็นไฟล์ของแอปเอง จึงใช้ `font-src 'self'` ได้
- รูปภาพจากภายนอก (Avatar, thumbnail ของลิงก์, รูปจาก OAuth Provider): **TBD** — ถ้ามี ต้องเพิ่มโดเมนใน `img-src` ทีละโดเมน ห้ามใช้ `*` หรือ `https:` ทั้งหมดโดยไม่จำเป็น
- เพิ่มบริการภายนอก (analytics, script ของบุคคลที่สาม) ต้องเพิ่มโดเมนใน CSP และบันทึกเหตุผลไว้ในเอกสารนี้
- Header เพิ่มเติมที่แนะนำ (ยังไม่บังคับ): `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `Strict-Transport-Security` (ขึ้นกับแพลตฟอร์มที่ deploy)

## Rate limiting

จำกัดอัตราการเรียกใช้เพื่อป้องกันการใช้งานในทางที่ผิด อย่างน้อย 2 จุด:

| จุด | Key ที่ใช้นับ | ตำแหน่งที่ตรวจ | เมื่อเกินกำหนด |
|---|---|---|---|
| **การพยายามเข้าสู่ระบบ** | IP + อีเมล — **5 ครั้ง / 15 นาที** (เข้าสู่ระบบสำเร็จแล้วล้างตัวนับ จึงนับเฉพาะครั้งที่ผิดติดกัน) | ใน flow ของ NextAuth (เช่น `authorize` ของ Credentials provider หรือ wrapper ของ Route Handler `/api/auth`) — Proxy ไม่ได้ครอบ `/api/auth` | ปฏิเสธการเข้าสู่ระบบด้วยข้อความทั่วไป ไม่บอกว่าบัญชีมีอยู่หรือไม่ |
| **การสมัครสมาชิก** | IP — **5 ครั้ง / ชั่วโมง** | ใน Server Action `signUp` หลังตรวจ Zod และก่อนสร้างผู้ใช้ | ส่งกลับ `formError` "ลองหลายครั้งเกินไป…" |
| **ตรวจชื่อผู้ใช้ว่าง / ตั้งชื่อผู้ใช้** | `userId` — **60 ครั้ง / นาที** (`HANDLE_LIMIT` ใช้ตัวนับร่วมกัน) | ใน Server Action `checkHandleAvailability` และ `setHandle` หลัง `requireUserId()` และ Zod | ส่งกลับ `formError` "ทำรายการบ่อยเกินไป…" — กันการไล่เช็กว่ามีชื่อผู้ใช้ใดอยู่บ้าง |
| **การสร้างลิงก์** | `userId` — **30 ครั้ง / 10 นาที** (`LINK_CREATE_LIMIT`) | ใน Server Action หลัง `requireUserId()` และก่อนเขียนข้อมูล | ส่งกลับ `{ ok: false, formError: "ทำรายการบ่อยเกินไป กรุณาลองใหม่ภายหลัง" }` — เป็นกรณีคาดการณ์ได้ ไม่ throw |

- ตัวนับต้องเก็บในที่ที่ใช้ร่วมกันได้ทุก instance — **ห้ามเก็บในหน่วยความจำของ process** เพราะบน serverless แต่ละ request อาจเป็นคนละ instance
- ที่เก็บตัวนับ: collection `ratelimits` ใน MongoDB (`RateLimitModel`) ที่มี TTL index บน `expiresAt` — ใช้ `consumeRateLimit(rule, identifier)` ใน `lib/rate-limit/consume-rate-limit.ts` (อัปเดตแบบ atomic; ค่า `SIGN_IN_LIMIT`, `SIGN_UP_LIMIT`, `HANDLE_LIMIT`, `LINK_CREATE_LIMIT` อยู่ในไฟล์เดียวกัน)
- การเข้าสู่ระบบจำกัดใน `authorize` ไม่ใช่ใน Server Action เพราะใครก็ POST ไปที่ `/api/auth/callback/credentials` ตรงได้
- IP อ่านด้วย `getClientIp()` (`lib/auth/client-ip.ts`) จาก `x-forwarded-for` (ค่าแรก) แล้ว `x-real-ip` — **เชื่อถือได้เฉพาะเมื่อแอปอยู่หลัง reverse proxy/แพลตฟอร์มที่เขียนทับ header นี้เอง** ถ้าเปิดแอปตรงสู่อินเทอร์เน็ต ผู้โจมตีปลอม header เพื่อหลบ limit ได้ — header ที่เชื่อถือได้ของแพลตฟอร์มที่ deploy: **TBD**
- ขอบเขตอื่นที่ควรพิจารณา: การแก้ไขโปรไฟล์ — **TBD**

## เนื้อหาที่ผู้ใช้สร้างขึ้น (User-generated content)

URL ชื่อลิงก์ ชื่อผู้ใช้ และข้อความอื่นที่ผู้ใช้กรอก **ต้องผ่านการ Escape ทุกครั้งที่แสดงผล**

- แสดงผลผ่าน JSX เท่านั้น (`{link.title}`) — React escape ข้อความให้อัตโนมัติ
- **ห้ามใช้ `dangerouslySetInnerHTML`** กับเนื้อหาที่ผู้ใช้สร้าง
- ห้ามต่อ string เป็น HTML เอง และห้ามใส่ข้อมูลผู้ใช้ลงใน `<script>`, inline event handler หรือ `style` ที่สร้างจาก string
- ที่อื่นที่แสดงข้อมูลผู้ใช้ต้อง escape ด้วย: `metadata` / `generateMetadata` (title, description), รูป Open Graph, ข้อความใน toast และ log ที่แสดงใน UI

### URL ของลิงก์

การ escape อย่างเดียว**ไม่พอ**สำหรับ URL — `javascript:alert(1)` ผ่านการ escape ได้แต่ยังรันสคริปต์เมื่อคลิก

- ตอนบันทึก: Zod schema รับเฉพาะ `http:` และ `https:` (ดู `lib/validation/link.ts` ใน `docs/errors-and-validation.md`)
- ตอนแสดงผล: ตรวจ protocol ซ้ำก่อนใส่ใน `href` (กันข้อมูลเก่าหรือข้อมูลที่เข้าฐานข้อมูลทางอื่น) — ถ้าไม่ใช่ `http:` / `https:` ห้าม render เป็นลิงก์
- แสดงโดเมนปลายทางให้ผู้ใช้เห็นได้ (เช่น "udemy.com" ใน LinkCard) โดยอ่านจาก `new URL(url).hostname`

## ลิงก์ที่ชี้ออกไปภายนอก (Outbound links)

ลิงก์ที่ชี้ออกนอกแอป (ลิงก์ของผู้ใช้บนหน้าโปรไฟล์สาธารณะ, ลิงก์ใน Dashboard, ไอคอนโซเชียล) ต้องมี **`rel="noopener noreferrer"`** เสมอ

```tsx
<a href={safeUrl} target="_blank" rel="noopener noreferrer">
  {title}
</a>
```

- `noopener` — หน้าปลายทางเข้าถึง `window.opener` ไม่ได้ (กัน reverse tabnabbing)
- `noreferrer` — ไม่ส่ง URL ของหน้าเราไปยังปลายทาง
- ใส่ไว้ในคอมโพเนนต์ที่ใช้ร่วมกัน (เช่น `LinkButton`, `LinkCard`, `SocialIcon` ใน `components/ui/`) เพื่อไม่ต้องจำใส่ทีละที่ — ห้ามเขียน `<a target="_blank">` ไปยังภายนอกเองโดยไม่ผ่านคอมโพเนนต์เหล่านี้
- ลิงก์ภายในแอปใช้ `next/link` ตามปกติ ไม่ต้องใส่ `rel`
