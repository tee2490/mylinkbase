# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## ภาษา

ใช้ภาษาไทยเป็นหลักในการตอบผู้ใช้และในเอกสารของโปรเจกต์ (ศัพท์เทคนิค ชื่อไฟล์ คำสั่ง และโค้ดคงเป็นภาษาอังกฤษ)

## โปรเจกต์

Linkbase — แอป "link in bio" ประกอบด้วยหน้า Landing (การตลาด), หน้า Welcome (onboarding เลือกชื่อผู้ใช้), หน้า Dashboard (แก้ไขลิงก์) และหน้า Public profile ที่ `linkbase.ee/<handle>` ตอนนี้ repo ยังเป็นโครงเปล่าจาก `create-next-app` สเปกของผลิตภัณฑ์อยู่ใน `docs/` (ภาษาไทย)

## คำสั่ง

```bash
npm install        # ไม่มี node_modules ใน repo ต้องรันก่อนทุกอย่าง (รวมถึงก่อนอ่าน node_modules/next/dist/docs/)
npm run dev        # next dev ที่ http://localhost:3000
npm run build      # build production (ตรวจ type ด้วย)
npm run lint       # eslint (flat config: eslint-config-next core-web-vitals + typescript)
npx tsc --noEmit   # ตรวจ type อย่างเดียว
```

`npm test` รัน unit test ด้วย Vitest — แนวทางการทดสอบ (Vitest สำหรับ unit test, QA ผ่าน Playwright MCP + skill `run-qa-suite`, ฐานข้อมูลทดสอบ `MONGODB_URI_TEST`) อยู่ใน `docs/testing.md`

## รายละเอียดของ stack (ตรวจก่อนเขียนโค้ด)

- **Next.js 16.5 / React 19.3** ใช้ App Router ใน `app/` (ไม่มี `src/`) ตาม AGENTS.md API ต่างจาก Next.js รุ่นเก่า — อ่าน `node_modules/next/dist/docs/` ก่อน
- `next.config.ts` เปิด `cacheComponents` และ `partialPrefetching` (มีผลต่อการดึงข้อมูลและ caching) และ `experimental.agentFeedback`
- `middleware.ts` ถูกเลิกใช้ใน Next.js 16 และเปลี่ยนชื่อเป็น `proxy.ts` — ใช้ `proxy.ts` เสมอ
- Layout/page ใช้ route types ที่ generate เป็น global เช่น `LayoutProps<"/">` (ไม่ต้อง import)
- **Tailwind CSS v4** ต่อผ่าน loader ของ Turbopack (`@tailwindcss/turbopack` กับ `*.css` ใน `next.config.ts`) — ไม่มี PostCSS config และไม่มี `tailwind.config.*` โทเคนธีมใส่ใน `app/globals.css` ผ่าน `@theme inline` / `@utility`
- Path alias `@/*` → root ของ repo

## Live Docs (Context7)

- ก่อนเขียนโค้ดที่ใช้ Next.js, Mongoose, NextAuth, Zod หรือไลบรารีอื่น ๆ ต้องดึงเอกสารฉบับปัจจุบันผ่าน Context7 ก่อน**ทุกครั้ง** (`resolve-library-id` → `query-docs`) โดยส่ง `version` ตามที่ติดตั้งใน `package.json` / `package-lock.json`
- **ห้ามอาศัยข้อมูลจากการฝึก (training data)** สำหรับรูปแบบการเรียกใช้ API (API signatures), การตั้งค่า (config) หรือพฤติกรรมที่ขึ้นกับเวอร์ชัน
- ถ้า Context7 ไม่มีข้อมูลของไลบรารีใด (ไม่พบ, error หรือไม่มีเวอร์ชันที่ตรง) ให้**แจ้งผู้ใช้ก่อนดำเนินการต่อ**
- Next.js: อ่านเอกสารใน `node_modules/next/dist/docs/` ตาม AGENTS.md ด้วย — เอกสารชุดนี้ตรงกับเวอร์ชันที่ติดตั้งพอดี ถ้าขัดกับ Context7 ให้ยึดเอกสารใน `node_modules`

## Skills (`.claude/skills/`)

| Skill | ใช้เมื่อ |
|---|---|
| `plan-feature` | เริ่มฟีเจอร์ใหม่ — วางแผนใน Plan Mode รออนุมัติ แล้วบันทึกที่ `plans/<branch>.md` ก่อนเขียนโค้ด |
| `create-feature` | ลงมือเขียนโค้ดตามแผนที่อนุมัติแล้ว (ไม่เขียนเทสต์ ไม่รัน QA ไม่ commit) |
| `write-tests` | เขียน Unit test (Vitest) ของฟีเจอร์ตาม `docs/testing.md` (ไม่รันเทสต์ ไม่รัน QA ไม่ commit) |
| `run-qa-suite` | รัน QA Scenarios จาก `plans/<branch>.md` ผ่าน Playwright MCP กับแอปที่ต่อฐานข้อมูลทดสอบ (`npm run qa:server`, `npm run qa:reset-db`) แก้โค้ดเมื่อล้มเหลวได้ไม่เกิน 3 ครั้งต่อความล้มเหลว (ไม่ commit) |
| `vercel-react-best-practices` | **ทุกครั้งที่เขียน รีวิว หรือ refactor** โค้ด React/Next.js: คอมโพเนนต์, หน้า/layout, การดึงข้อมูล, Server Actions, ขนาด bundle, ปัญหา re-render/ประสิทธิภาพ — ระหว่าง `create-feature` และตอนรีวิวโค้ด ให้เปิดเฉพาะไฟล์กฎใน `rules/` ที่ตรงกับงาน (ไม่ต้องอ่าน `AGENTS.md` ทั้งไฟล์) |

**ลำดับความสำคัญเมื่อขัดกัน:** `docs/` ของโปรเจกต์ → เอกสาร Next.js ใน `node_modules/next/dist/docs/` → `vercel-react-best-practices` (เป็นแนวทางทั่วไป ไม่ได้เขียนสำหรับ Next.js 16 + Cache Components) กฎของ skill นี้ที่**ไม่ใช้**ในโปรเจกต์:
- `server-cache-lru` (LRU cache ในหน่วยความจำข้าม request) — แคชข้าม request ใช้ `"use cache"` + `cacheTag` ตาม `docs/data-fetching.md` และห้ามเก็บ state ในหน่วยความจำของ process (`docs/security.md`)
- `client-swr-dedup` (SWR) — Client Components ไม่ดึงข้อมูลเอง รับผ่าน props จาก Server Components (`docs/data-fetching.md`)
- `async-dependencies` (`better-all`) — ห้ามเพิ่ม dependency ใหม่โดยไม่ถามผู้ใช้ ใช้ `Promise.all` ตาม `docs/coding-standards.md`
- `async-api-routes` — งานเขียนข้อมูลใช้ Server Actions ไม่ใช่ API routes (`docs/routing.md`) และ `requireUserId()` ต้องมาก่อนงานอื่นเสมอ (`docs/data-mutations.md`)
- `rendering-hydration-no-flicker` (inline `<script>`) — ต้องผ่าน CSP ใน `docs/security.md` ก่อน ถ้าจำเป็นให้ถามผู้ใช้

## Design system (`docs/design-system.md`, `docs/ui.md`)

เอกสารสองไฟล์นี้คือแหล่งอ้างอิงหลักของ UI ค่าที่เขียนว่า **TBD** คือยังไม่กำหนดโดยตั้งใจ — ห้ามคิดโทเคนขึ้นเอง ไฟล์ที่เอกสารอ้างถึง (`components/bundle.css`, `components/index.d.ts`, `tokens.json`, `nextjs-tailwind.md`) **ไม่มีใน repo นี้** โทเคนทั้งหมด (สีทั้งสองธีม ฟอนต์ มุมโค้ง สเกลตัวอักษร ความกว้าง เงา) อยู่ใน `app/globals.css` แล้ว และ `app/layout.tsx` โหลดฟอนต์ผ่าน `next/font/google` พร้อม `<html lang="th" data-theme="light">` (ยังไม่มีตัวสลับธีม) คอมโพเนนต์ที่สร้างแล้วอยู่ใน `components/ui/`

กฎสำคัญที่ใช้ข้ามหลายไฟล์:
- **ธีม**: สลับด้วย `data-theme="light" | "dark"` บน `<html>` โทเคนสีเชิงความหมาย (`surface`, `ink`, `action`, …) เปลี่ยนค่าเองตามธีม จึงไม่ต้องเขียน `dark:` สีแบรนด์ (`lime`, `forest`, `cobalt`, `maroon`, `orchid`, `plum`, …) คงที่ทุกธีม
- **คู่สี**: ใช้เฉพาะคู่พื้น/ตัวอักษรที่อยู่ในตาราง contrast (เช่น `bg-lime` → `text-forest`, `bg-maroon` → `text-orchid`) ห้าม gradient, ห้ามตัวอักษร `spark` บนพื้นสว่าง และห้าม `lime` บนพื้นขาว
- **ฟอนต์**: `next/font/google` — `Inter_Tight` (display, `font-display`), `Inter` (body), `IBM_Plex_Sans_Thai` เป็น fallback ภาษาไทย คลาส `text-*` ของสเกลตัวอักษรตั้งขนาด/line-height/น้ำหนัก/letter-spacing แต่**ไม่**ตั้งตระกูลฟอนต์ — หัวเรื่อง display ต้องใส่ `font-display` คู่ด้วย ห้ามใช้ letter-spacing ติดลบกับข้อความไทยที่เล็กกว่า 24px
- **ระยะห่าง**: ใช้เฉพาะขั้น 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24, 32 ของ Tailwind
- **มุมโค้ง**: ค่าของระบบ**แทนที่**ค่าเริ่มต้นของ Tailwind (`rounded-md` = 12px) องค์ประกอบยิ่งใหญ่ยิ่งโค้ง ปุ่ม/Badge/Avatar/Toggle ใช้ `rounded-full` เสมอ
- เงาเป็น `@utility` ที่เปลี่ยนตามธีม (`shadow-card`, `shadow-raised`, `shadow-panel`, `shadow-float`, `shadow-focus`)
- **คอมโพเนนต์**: สร้างคอมโพเนนต์ต้นแบบใหม่ด้วย Tailwind โดยคง props ชุดเดิม รวมคลาสด้วย helper `cn()` (`lib/cn.ts`, `clsx` + `tailwind-merge` — ถ้าเพิ่มโทเคน `text-*` หรือ `shadow-*` ใหม่ ต้องลงทะเบียนใน `extendTailwindMerge` ด้วย) ปุ่ม `primary` ใช้ได้ครั้งเดียวต่อมุมมอง
- **การเข้าถึง (WCAG 2.2 AA)**: `<html lang="th">`; โฟกัสใช้ `focus-visible:outline-none focus-visible:shadow-focus`; disabled ใช้ `disabled:opacity-45 disabled:cursor-not-allowed`; พื้นที่กด ≥ 44px; คอนโทรลที่มีแต่ไอคอนต้องมี `label`; ใช้ `<button>` / `<a href>` / `<input>` + `<label>` จริง (ห้าม `onClick` บน div); ห้ามซ้อน interactive; ข้อความสถานะใช้ `role="status"`; error ของฟอร์มใช้ `aria-invalid` + `aria-describedby`; checkbox ยินยอมห้ามติ๊กไว้ก่อน; ใส่ `min-w-0` บน flex child เพื่อไม่ให้เกิดแถบเลื่อนแนวนอนที่ 320px
- เลย์เอาต์ของแต่ละหน้า (Landing, Welcome, Dashboard, Public profile) และเบรกพอยต์ใน mockup อยู่ใน `docs/ui.md` → "รูปแบบเลย์เอาต์ (Layout patterns)"

## Doc Convention (ข้อตกลงการจัดทำเอกสาร)

ทุกครั้งที่สร้างไฟล์ใหม่ในโฟลเดอร์ `docs/` ให้เพิ่มไฟล์นั้นลงในส่วน "Project Docs" ด้านล่างทันที พร้อมคำอธิบายหนึ่งบรรทัดว่าไฟล์ครอบคลุมเรื่องอะไรและควรอ่านเมื่อใด ถ้าย้าย เปลี่ยนชื่อ หรือลบไฟล์ใน `docs/` ให้แก้รายการนี้ให้ตรงกันด้วย

## Project Docs

- [`docs/architecture.md`](docs/architecture.md) — สถาปัตยกรรมของแอป: App Router, การแบ่ง Server/Client Components, โครงสร้างโฟลเดอร์ `lib/` และ `components/`, และการตั้งชื่อไฟล์/คอมโพเนนต์/Server Actions — อ่านก่อนสร้างไฟล์ route คอมโพเนนต์ หรือโค้ดใน `lib/` ใหม่
- [`docs/auth.md`](docs/auth.md) — NextAuth: การเข้าสู่ระบบและเซสชัน, การป้องกันเส้นทาง 3 ชั้น (`proxy.ts` → `requireUserId()` ในทุก Server Action → ownership check ด้วย `userId`), หน้าโปรไฟล์สาธารณะ `/user/[handle]` และแนวปฏิบัติด้านความปลอดภัย — อ่านก่อนเพิ่มหน้าใน `(dashboard)`, เขียน Server Action หรือแตะเรื่องการเข้าสู่ระบบ
- [`docs/coding-standards.md`](docs/coding-standards.md) — มาตรฐานการเขียนโค้ด: TypeScript strict (ห้าม `any`, ห้าม `@ts-ignore` ที่ไม่มีเหตุผล), Prettier + ESLint, ลำดับ import, คอมโพเนนต์แบบ function declaration, ห้าม default export (ยกเว้นไฟล์ Route), async/await, throw เฉพาะ `Error` — อ่านก่อนเขียนหรือรีวิวโค้ดทุกครั้ง
- [`docs/data-fetching.md`](docs/data-fetching.md) — อ่านข้อมูลใน Server Components ผ่าน `lib/data/` (ห้าม fetch API ภายใน), ข้อมูลส่วนตัวไม่แคช, ข้อมูลโปรไฟล์สาธารณะแคชด้วย `"use cache"` + `cacheLife` + `cacheTag` (ตาราง tag อยู่ที่นี่), Client Components รับข้อมูลผ่าน props เท่านั้น — อ่านก่อนเขียนโค้ดที่อ่านข้อมูลหรือแคช
- [`docs/data-mutations.md`](docs/data-mutations.md) — การเขียนข้อมูลผ่าน Server Actions เท่านั้น (ห้าม API routes), 5 ขั้นตอนของทุก action: ตรวจเซสชัน → Zod → จำกัดด้วย `userId` → เขียน → `revalidateTag` / `revalidatePath`, ส่งกลับ `ActionResult` และไม่ throw กรณีที่คาดการณ์ได้ — อ่านก่อนเขียน Server Action ทุกตัว
- [`docs/database.md`](docs/database.md) — MongoDB + Mongoose: Connection helper แบบการเชื่อมต่อเดียวที่แคชไว้, กฎของ Schema (strict, timestamps, index), ตำแหน่งโมเดล และการจำกัด Query ด้วย `userId` ของผู้ใช้ที่เข้าสู่ระบบ — อ่านก่อนเขียนโมเดล Query หรือ Server Action ที่แตะฐานข้อมูล
- [`docs/design-system.md`](docs/design-system.md) — design tokens ทั้งหมด (สี คู่สีและ contrast ฟอนต์และสเกลตัวอักษร ระยะห่าง มุมโค้ง เงา ขนาด เบรกพอยต์ motion) พร้อมคลาส Tailwind — อ่านเมื่อต้องตั้งค่า `globals.css`/ธีม หรือเลือกสี ฟอนต์ ระยะห่างให้ UI ใดก็ตาม
- [`docs/errors-and-validation.md`](docs/errors-and-validation.md) — ตรวจ input ของ Server Action ด้วย Zod (schema ร่วมใน `lib/validation/`), ส่ง validation errors กลับเป็น `ActionResult` (ห้าม throw), throw unexpected errors ให้ `error.tsx` รับ, การบันทึก Log และห้ามเปิดเผย error ดิบ/stack trace ให้ client — อ่านก่อนเขียน Server Action, ฟอร์ม หรือ `error.tsx`
- [`docs/git-conventions.md`](docs/git-conventions.md) — Conventional Commits (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`) หัวข้อสั้นแบบ imperative, ชื่อ branch `<type>/<feature>`, ห้าม commit ตรงลง `main`, merge ผ่าน PR ที่ประวัติสะอาดและผ่าน Human review เท่านั้น — อ่านก่อน commit, สร้าง branch หรือเปิด PR
- [`docs/routing.md`](docs/routing.md) — แผนผังเส้นทาง: หน้าสาธารณะ (`/`, `/user/[handle]`), route group `(dashboard)` ที่ต้องเข้าสู่ระบบ, `(auth)` สำหรับ `/sign-in`, กฎการสร้าง layout/loading/error และการสงวน `app/api` ไว้สำหรับ Webhook/Callback เท่านั้น (งานอื่นใช้ Server Actions) — อ่านก่อนเพิ่มหน้า เส้นทาง หรือ Route Handler ใหม่
- [`docs/security.md`](docs/security.md) — ข้อมูลลับใน env เท่านั้น (`.env.local` ไม่ commit, `.env.example` เป็นแม่แบบ), Security headers (CSP, X-Frame-Options, Referrer-Policy) ใน `next.config.ts`, rate limit การเข้าสู่ระบบและการสร้างลิงก์, การ escape เนื้อหาของผู้ใช้และตรวจ protocol ของ URL, `rel="noopener noreferrer"` สำหรับลิงก์ภายนอก — อ่านก่อนเพิ่ม env, แก้ `next.config.ts`, แสดงผลข้อมูลผู้ใช้ หรือเขียน action ที่ต้องจำกัดอัตรา
- [`docs/testing.md`](docs/testing.md) — การทดสอบ: Vitest สำหรับ Pure functions และ Zod schemas (`*.test.ts` วางข้างไฟล์), QA แบบ End-to-end ผ่าน Playwright MCP + skill `run-qa-suite` (ไม่มีไฟล์ e2e/spec ใน repo, ไม่ Mock Server Actions), ฐานข้อมูลทดสอบแยก `MONGODB_URI_TEST` ใน `.env.test` และกฎความเป็นอิสระของเทสต์ — อ่านก่อนเขียนเทสต์หรือรัน QA
- [`docs/ui.md`](docs/ui.md) — สเปกคอมโพเนนต์ (variants, states, สูตรคลาส Tailwind) รูปแบบเลย์เอาต์ของหน้า Landing / Welcome / Dashboard / Public profile และข้อกำหนดการเข้าถึง — อ่านเมื่อสร้างหรือแก้คอมโพเนนต์ หน้าจอ หรือเลย์เอาต์
