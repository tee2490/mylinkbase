---
name: run-qa-suite
description: รัน QA แบบ End-to-end บนเครื่อง (Local) ของ Linkbase ตาม QA Scenarios ใน plans/<branch>.md โดยใช้ Playwright MCP ควบคุมแอปที่ localhost:3000 ซึ่งต่อฐานข้อมูลทดสอบ (MONGODB_URI_TEST ใน .env.test) และรีเซ็ตฐานข้อมูลทดสอบก่อนทุก scenario — ถ้า scenario ล้มเหลวให้หาสาเหตุ แก้โค้ด แล้วรันใหม่ (ความล้มเหลวเดิมแก้ได้ไม่เกิน 3 ครั้ง) เมื่อผ่านทั้งหมดรายงานสรุปแล้วหยุด ใช้ทุกครั้งที่ผู้ใช้ขอให้รัน QA ทดสอบแอป ทดสอบฟีเจอร์ในเบราว์เซอร์ หรือไล่ QA scenarios (เช่น "รัน QA", "ทดสอบแอป", "เทสต์ฟีเจอร์นี้ในเบราว์เซอร์", "run QA", "run the QA suite", "test the app") — ไม่ใช่สำหรับเขียน unit test (นั่นคือ write-tests)
---

# run-qa-suite

รัน QA Scenarios ของ branch ปัจจุบันกับแอปที่ `http://localhost:3000` ผ่าน Playwright MCP (`mcp__playwright__*`) ตาม `docs/testing.md`

## กฎที่ห้ามละเมิด

- **ใช้ฐานข้อมูลทดสอบเท่านั้น** — แอปต้องถูกเปิดด้วย `npm run qa:server` เสมอ ห้ามใช้ dev server ที่เปิดไว้อยู่แล้ว และห้าม fallback ไปใช้ `MONGODB_URI` ของ Development หรือ Production
- **ห้ามอ่านหรือพิมพ์ค่า** ใน `.env.test` / `.env.local` ลงในแชทหรือ log และห้ามแก้ไฟล์ env ใด ๆ (hook บล็อกอยู่แล้ว) — ถ้าขาดค่า ให้บอกชื่อตัวแปรให้ผู้ใช้เพิ่มเอง
- ห้ามสร้าง `/e2e`, `playwright.config.ts` หรือไฟล์ `.spec.ts` (`docs/testing.md`)
- ห้ามแก้ QA Scenarios หรือลดความคาดหวังเพื่อให้ผ่าน — ถ้า scenario ขัดกับแผนหรือ `docs/` เอง ให้หยุดถามผู้ใช้
- ไม่ commit ไม่ push ไม่เปิด PR

## ขั้นตอน

### 1. โหลด QA Scenarios

1. หาชื่อ branch: `git branch --show-current`
2. อ่าน `./plans/<current-branch>.md` (เช่น `feat/auth` → `plans/feat/auth.md`) แล้วดึงรายการในส่วน **QA Scenarios** ทุกข้อ (หมวด Happy path, Auth boundary, Validation, Edge case)
3. ถ้าอยู่บน `main`, ไม่มีไฟล์แผน หรือแผนไม่มี QA Scenarios ให้**หยุด**และบอกผู้ใช้
4. อ่าน `docs/testing.md` และเอกสารใน `docs/` ที่แผนอ้างถึง เพื่อรู้พฤติกรรมที่ถูกต้อง

### 2. ตรวจฐานข้อมูลทดสอบและเปิดแอป

1. ตรวจว่ามีคีย์ใน `.env.test` โดยไม่แสดงค่า: `grep -c "^MONGODB_URI_TEST=." .env.test` — ถ้าไม่มีไฟล์หรือได้ `0` ให้**หยุด**และขอให้ผู้ใช้เพิ่ม `MONGODB_URI_TEST` ใน `.env.test`
2. ตรวจว่าพอร์ต 3000 ว่าง (เช่น `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000` ต้องเชื่อมต่อไม่ได้) — ถ้ามีเซิร์ฟเวอร์อยู่แล้ว **ห้ามใช้ต่อ** เพราะยืนยันไม่ได้ว่าต่อฐานข้อมูลไหน ให้หยุดและขอให้ผู้ใช้ปิด dev server ก่อน
3. เปิดแอปด้วย `npm run qa:server` แบบ background (`run_in_background`) — สคริปต์ `scripts/qa.ts` จะ:
   - ปฏิเสธถ้าไม่มี `MONGODB_URI_TEST` หรือค่าตรงกับ `MONGODB_URI` ใน `.env.local`
   - เปิด `next dev --port 3000` โดยตั้ง `MONGODB_URI` = `MONGODB_URI_TEST` ใน `process.env` (Next.js ไม่เขียนทับค่าที่มีอยู่แล้วด้วย `.env.local`)
4. ยืนยันจาก output ของเซิร์ฟเวอร์ว่ามีบรรทัด `QA server: starting next dev ... with MONGODB_URI_TEST` และไม่มี error `QA:` แล้วรอจน `http://localhost:3000` ตอบ 200 (ใช้ Monitor หรือ `curl --retry` — ห้าม `sleep` วนเอง)

### 3. รันแต่ละ scenario

ทำทีละ scenario ตามลำดับในแผน แต่**ห้ามให้ scenario ใดพึ่งผลของ scenario อื่น**:

1. **รีเซ็ตฐานข้อมูลทดสอบ**: `npm run qa:reset-db` ต้องได้ `Test database reset: ...` — ถ้าล้มเหลว ให้หยุด ห้ามรันต่อ
2. **ล้างสถานะเบราว์เซอร์**: ล้างคุกกี้ (`mcp__playwright__browser_run_code_unsafe` กับ `await page.context().clearCookies()`) หรือปิดเบราว์เซอร์ (`browser_close`) ก่อนเริ่ม
3. **เตรียมข้อมูลเอง**: ถ้า scenario ต้องมีบัญชีอยู่ก่อน ให้สร้างผ่าน UI ในขั้นนี้ ใช้ค่าตัวอย่างจากแผน หรืออีเมลที่ไม่ชนกัน (`qa-<สุ่ม>@example.com`)
4. **ทำตามขั้นตอน** ด้วย `browser_navigate`, `browser_snapshot`, `browser_fill_form` / `browser_type`, `browser_click`, `browser_press_key`, `browser_wait_for` — อ้างอิง element จาก snapshot (role/label) ไม่เดา selector
5. **ตรวจผลลัพธ์** เทียบกับ "→ ผลลัพธ์ที่ควรเกิด" ทุกข้อ: URL ปลายทาง, ข้อความที่เห็น (ตรงตัวอักษร), สถานะ `aria-invalid`/`role="alert"` และไม่มี error ใน `browser_console_messages`
6. บันทึกผล: ผ่าน / ไม่ผ่าน พร้อมสิ่งที่เห็นจริง

### 4. เมื่อ scenario ล้มเหลว

1. **วิเคราะห์สาเหตุ** จาก snapshot, console, `browser_network_requests` และ log ของเซิร์ฟเวอร์ (output ของ `qa:server`) — แยกให้ได้ว่าเป็นบั๊กในโค้ด หรือขั้นตอนการทดสอบของตัวเองผิด (เช่น กดผิดปุ่ม) ถ้าเป็นอย่างหลัง ให้ทำ scenario ใหม่โดยไม่นับเป็นครั้งแก้
2. **แก้ในโค้ด** ตามข้อตกลงใน `docs/` (และ `vercel-react-best-practices` สำหรับโค้ด React/Next.js) แก้เฉพาะสาเหตุ ไม่ขยายขอบเขต — ถ้าต้องเปลี่ยนแนวทางสำคัญหรือแตะไฟล์นอกฟีเจอร์ ให้หยุดถามผู้ใช้
3. รัน `npx tsc --noEmit` และ `npm run lint` แล้ว**รัน scenario นั้นใหม่ตั้งแต่ขั้นรีเซ็ตฐานข้อมูล**
4. **ความล้มเหลวเดิมแก้ได้ไม่เกิน 3 ครั้ง** — ถ้าครั้งที่ 3 ยังไม่ผ่าน ให้**หยุดทั้งชุด**และรายงานว่าอะไรเป็นตัวขัดขวาง: scenario ไหน, สิ่งที่คาดหวังกับสิ่งที่เห็น, สาเหตุที่วิเคราะห์ได้, สิ่งที่ลองแก้ทั้ง 3 ครั้ง และไฟล์ที่ถูกแก้ไปแล้ว
5. ถ้ามีการแก้โค้ดระหว่างทาง เมื่อไล่ครบแล้วให้**รันทุก scenario ซ้ำอีกรอบ** (รีเซ็ตทุกครั้ง) เพื่อยืนยันว่าการแก้ไม่ทำให้ scenario อื่นพัง

### 5. ปิดงานและรายงาน

1. ปิดเบราว์เซอร์ (`browser_close`) และหยุดเซิร์ฟเวอร์ QA (TaskStop งาน background ของ `qa:server`)
2. เมื่อผ่านทั้งหมด (All green) รายงานสรุปสั้น ๆ:
   - ตาราง scenario × หมวด × ผล (ผ่าน)
   - การแก้โค้ดที่เกิดขึ้นระหว่างรัน (ไฟล์และสาเหตุ) หรือ "ไม่มี"
3. จากนั้น**หยุด** — ไม่ commit และไม่เริ่มงานอื่น รอผู้ใช้สั่ง
