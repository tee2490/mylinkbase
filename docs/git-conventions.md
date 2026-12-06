# Linkbase — ข้อตกลงการใช้ Git

เอกสารนี้กำหนดรูปแบบข้อความ commit การตั้งชื่อ branch และขั้นตอน Pull request ส่วนที่ยังไม่ได้ตัดสินใจเขียนว่า **TBD**

## Commit messages — Conventional Commits

```
<type>(<scope>): <subject>

<body (ถ้ามี)>
```

| type | ใช้เมื่อ |
|---|---|
| `feat` | เพิ่มความสามารถใหม่ให้ผู้ใช้ |
| `fix` | แก้ bug |
| `docs` | แก้เฉพาะเอกสาร (`docs/`, `CLAUDE.md`, `README.md`, คอมเมนต์) |
| `refactor` | ปรับโครงสร้างโค้ดโดยพฤติกรรมไม่เปลี่ยน |
| `test` | เพิ่มหรือแก้เทสต์ |
| `chore` | งานดูแลที่ไม่กระทบโค้ดของแอป (dependencies, config, เครื่องมือ) |

ใช้ได้เฉพาะ 6 type นี้

**หัวข้อ (subject):**

- **สั้น** — ทั้งบรรทัดแรกไม่เกิน 72 ตัวอักษร
- **ขึ้นต้นด้วยคำกริยารูปคำสั่ง (Imperative)** เป็นภาษาอังกฤษ ตัวพิมพ์เล็ก: `add`, `fix`, `remove`, `update` — ไม่ใช่ `added`, `adds`, `adding`
- ไม่ลงท้ายด้วยจุด
- อ่านต่อจากประโยค "If applied, this commit will …" ได้
- `scope` ใส่หรือไม่ก็ได้ ใช้ชื่อฟีเจอร์หรือส่วนของแอป (`auth`, `links`, `profile`, `db`)

```
feat(links): add toggle to hide a link from the public profile
fix(auth): redirect to sign-in when the session expires
docs: add security guidelines
refactor(db): extract cached connection into connect-db
test(validation): cover invalid link URLs
chore: add zod and mongoose dependencies
```

- **body** อธิบาย *ทำไม* ถึงเปลี่ยน (ไม่ต้องอธิบายว่าเปลี่ยนอะไร — ดูจาก diff ได้) ขึ้นบรรทัดว่างหลังหัวข้อ เขียนภาษาไทยหรืออังกฤษก็ได้
- หนึ่ง commit ทำเรื่องเดียว — ถ้าต้องใช้คำว่า "and" ในหัวข้อ มักควรแยกเป็นสอง commit

## ชื่อ Branch

```
<type>/<feature>
```

- `type` ใช้ชุดเดียวกับ commit (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`)
- `feature` เป็น kebab-case สั้น ๆ บอกว่า branch นี้ทำอะไร
- ตัวอย่าง: `feat/add-links`, `fix/session-redirect`, `docs/security`, `chore/claude-code-setup`

## ขั้นตอนการทำงาน

1. **แต่ละฟีเจอร์พัฒนาบน branch ของตัวเอง** — แตก branch จาก `main` ล่าสุด
2. Commit บน branch นั้นตามรูปแบบด้านบน
3. เปิด **Pull request** เข้า `main`
4. ผ่าน **Human review** (คนตรวจทานและ approve)
5. Merge ผ่าน Pull request แล้วลบ branch

**ห้าม Commit ลงบน `main` โดยตรงเด็ดขาด** และห้าม merge เข้า `main` นอก Pull request (รวมถึง merge ในเครื่องแล้ว push)

## Pull requests

**ประวัติ commit ต้องสะอาด:**

- ก่อนขอ review: rebase บน `main` ล่าสุด และรวม commit แก้เล็กน้อย ("fix typo", "wip", "address review") เข้ากับ commit ที่เกี่ยวข้อง
- ทุก commit ใน PR ต้องเป็นไปตาม Conventional Commits
- ไม่มี merge commit จาก `main` อยู่ใน branch (ใช้ rebase แทน merge เมื่อต้องอัปเดต branch)
- วิธี merge ของ PR: **TBD** — แนะนำ **Squash and merge** โดยให้ชื่อ PR เป็นรูปแบบ Conventional Commit (กลายเป็นหัวข้อ commit บน `main`)

**ก่อน merge:**

- ผ่าน Human review อย่างน้อย 1 คน — การ approve ต้องมาจากคน ไม่ใช่ AI agent หรือบอต
- ผ่าน `npm run lint` และ `npm run build` (CI อัตโนมัติ: **TBD**)
- ไม่มี conflict กับ `main`

**คำอธิบาย PR:** อธิบายว่าเปลี่ยนอะไรและทำไม ระบุเอกสารใน `docs/` ที่เกี่ยวข้อง และวิธีทดสอบ

**การบังคับใช้บน GitHub:** ตั้ง branch protection ของ `main` ให้ต้องผ่าน Pull request, ต้องมี approval อย่างน้อย 1 และห้าม push ตรง: **TBD** (ยังไม่ได้ตั้ง)

## สำหรับ AI agents (Claude Code)

- ทำงานบน branch ตามรูปแบบ `<type>/<feature>` เสมอ — ถ้าอยู่บน `main` ให้สร้าง branch ใหม่ก่อน commit
- Commit และ push เมื่อผู้ใช้สั่งเท่านั้น
- **ห้าม merge Pull request และห้าม merge เข้า `main` เอง** — ขั้นตอนนั้นเป็นของคนหลัง Human review
- ห้าม approve Pull request แทนคน
