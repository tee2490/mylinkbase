# Linkbase — การทดสอบ (Testing)

เอกสารนี้กำหนดชนิดของการทดสอบ เครื่องมือ ตำแหน่งไฟล์ และกฎการแยกฐานข้อมูลสำหรับทดสอบ ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

- Zod schema ที่ใช้ร่วมกัน: [`docs/errors-and-validation.md`](errors-and-validation.md)
- Server Actions: [`docs/data-mutations.md`](data-mutations.md)
- ข้อมูลลับและไฟล์ env: [`docs/security.md`](security.md)

## ภาพรวม

| ชนิด | เครื่องมือ | ทดสอบอะไร | ไฟล์ที่ commit |
|---|---|---|---|
| **Unit test** | Vitest | Pure functions และ Zod schemas | `*.test.ts` วางข้างไฟล์ที่ถูกทดสอบ |
| **QA แบบ End-to-end** | Playwright MCP ขับเคลื่อนผ่าน skill `run-qa-suite` | การใช้งานจริงผ่านเบราว์เซอร์ รวม Server Actions, การเข้าสู่ระบบ และฐานข้อมูล | ไม่มี |

## Unit test (Vitest)

### ขอบเขต

- ทดสอบเฉพาะ **Pure functions** (ผลลัพธ์ขึ้นกับ input เท่านั้น ไม่แตะ I/O) และ **Zod schemas** เช่น
  - `lib/validation/auth.ts` — ค่าที่ผ่าน/ไม่ผ่าน และข้อความ error ภาษาไทย
  - `lib/auth/safe-callback-url.ts` — path ภายในผ่าน, URL ภายนอก/`//`/`/\` ได้ค่าเริ่มต้น
- **ไม่**เขียน unit test ให้ Server Actions, คอมโพเนนต์ React, โมเดล Mongoose หรือโค้ดที่ต้องต่อฐานข้อมูล — ส่วนเหล่านี้ทดสอบผ่าน QA แบบ End-to-end
- ฟังก์ชันที่ต้องการ unit test ให้แยกไว้ในไฟล์ที่ไม่ import `server-only`, Mongoose หรือ `next/*` เพื่อให้ import ได้ตรง ๆ

### ตำแหน่งและการตั้งชื่อ

- วางไฟล์เทสต์**ข้างไฟล์ที่ถูกทดสอบ** ตั้งชื่อ `<ชื่อไฟล์>.test.ts` เช่น `lib/validation/auth.ts` → `lib/validation/auth.test.ts`
- ไม่มีโฟลเดอร์ `__tests__/` หรือ `tests/` แยก

### กฎ

- **ห้ามใช้ Mock** กับโค้ดที่ทดสอบ — ถ้าฟังก์ชันต้อง mock จึงจะทดสอบได้ แปลว่าไม่ใช่ Pure function ให้ไปทดสอบผ่าน QA แทน
- เทสต์ทุกตัวเป็นอิสระต่อกัน (ดู "ความเป็นอิสระของเทสต์")
- เครื่องมือ: Vitest 4 (devDependency — Vitest 5 ต้องใช้ `@types/node` ≥ 22 ซึ่งยังไม่ได้อัปเกรด) รันด้วย `npm test` (`vitest run`) config อยู่ที่ `vitest.config.ts` (`environment: "node"`, หาไฟล์ `**/*.test.ts`, ใช้ alias `@/*` ผ่าน `resolve.tsconfigPaths` ของ Vite)
- import ฟังก์ชันที่ทดสอบด้วย path แบบ relative (`./auth`) และ import `describe`/`it`/`expect` จาก `vitest` ตรง ๆ (ไม่เปิด globals)

## QA แบบ End-to-end (Playwright MCP)

- ขับเคลื่อนด้วย skill `run-qa-suite` ซึ่งสั่งเบราว์เซอร์ผ่าน Playwright MCP ตาม **QA Scenarios** ในแผนของ branch (`plans/<branch>.md`)
- **ไม่มี** โฟลเดอร์ `/e2e`, **ไม่มี** `playwright.config.ts` และ**ไม่มี**ไฟล์ `.spec.ts` ที่ commit ไว้ — ห้ามสร้างไฟล์เหล่านี้
- **Server Actions ทดสอบผ่าน QA นี้เท่านั้น** โดยกดใช้งานจริงผ่าน UI กับแอปที่รันอยู่และฐานข้อมูลทดสอบจริง — ไม่ใช้การ Mock
- รายงานผลตามจริงทีละ scenario (ผ่าน/ไม่ผ่าน พร้อมสิ่งที่เห็น) ห้ามสรุปว่าผ่านถ้าไม่ได้รันจริง

## ฐานข้อมูลสำหรับทดสอบ

- การรัน QA **ต้อง**ใช้ฐานข้อมูลทดสอบแยกต่างหาก กำหนดด้วย `MONGODB_URI_TEST` ในไฟล์ **`.env.test`**
- **ห้ามใช้ฐานข้อมูลของ Development (`MONGODB_URI` ใน `.env.local`) หรือ Production เด็ดขาด**
- `.env.test` ถูก ignore ด้วยกฎ `.env*` ใน `.gitignore` อยู่แล้ว — ห้าม commit และห้ามพิมพ์ค่า URI ลงในแชทหรือ log (`docs/security.md`)
- ก่อนเริ่ม QA ต้องตรวจว่า:
  1. มี `MONGODB_URI_TEST` ใน `.env.test` — ถ้าไม่มี ให้**หยุด**และแจ้งผู้ใช้ ห้าม fallback ไปใช้ `MONGODB_URI`
  2. ค่า `MONGODB_URI_TEST` ไม่ตรงกับ `MONGODB_URI` ใน `.env.local` — ถ้าตรงกัน ให้หยุด
- แอปอ่าน `MONGODB_URI` เสมอ (`lib/db/connect-db.ts`) ตอนรัน QA ต้องเปิดแอปโดยให้ `MONGODB_URI` มีค่าเท่ากับ `MONGODB_URI_TEST` — เปิดด้วย **`npm run qa:server`** (`scripts/qa.ts`) ซึ่งตรวจเงื่อนไขด้านล่างแล้วเปิด `next dev --port 3000` โดยตั้ง `MONGODB_URI` = `MONGODB_URI_TEST` ใน `process.env` (Next.js ไม่เขียนทับค่าที่มีอยู่แล้วใน `process.env` ด้วย `.env.local`) ห้ามรัน QA กับ dev server ที่เปิดไว้เอง — ค่าอื่น เช่น `AUTH_SECRET` ยังอ่านจาก `.env.local`
- ฐานข้อมูลทดสอบล้างได้ทุกเมื่อ ห้ามเก็บข้อมูลที่ต้องการไว้ในนั้น

## ความเป็นอิสระของเทสต์

- เทสต์ทุกตัว (ทั้ง unit test และ QA scenario) ต้อง**เป็นอิสระต่อกัน** — ไม่ใช้สถานะร่วมกัน (shared state) และ**ไม่ขึ้นกับลำดับการรัน** รันตัวเดียว รันสลับลำดับ หรือรันซ้ำต้องได้ผลเหมือนเดิม
- แต่ละเทสต์เตรียมข้อมูลของตัวเอง ห้ามอาศัยข้อมูลหรือเซสชันที่เทสต์อื่นสร้างไว้ เช่น scenario "เข้าสู่ระบบ" ต้องสมัครบัญชีเองก่อน ไม่ใช้บัญชีจาก scenario "สมัครสมาชิก"
- ใช้ข้อมูลที่ไม่ชนกัน เช่น อีเมลที่มีส่วนสุ่มต่อท้าย (`qa-<สุ่ม>@example.com`) และเปิดเบราว์เซอร์ด้วยคุกกี้ว่างทุก scenario
- **ระวังตัวนับ rate limit** (`ratelimits` collection, `docs/security.md`) ซึ่งเป็นสถานะร่วมข้าม scenario — การสมัครจำกัด 5 ครั้งต่อชั่วโมงต่อ IP จึงต้องล้างข้อมูลในฐานข้อมูลทดสอบ (อย่างน้อย `ratelimits`) ก่อนแต่ละ scenario ไม่ใช่อาศัยว่าเทสต์ก่อนหน้าใช้โควตาไปเท่าไร — ล้างด้วย **`npm run qa:reset-db`** (`scripts/qa.ts`) ซึ่งลบเอกสารในทุก collection ของฐานข้อมูลทดสอบด้วย `deleteMany` (ไม่ drop เพื่อคง index เช่น unique email และ TTL) และปฏิเสธถ้า URI ตรงกับของ Development
- Unit test ห้ามมีตัวแปรระดับ module ที่เทสต์หนึ่งแก้แล้วอีกเทสต์อ่าน
