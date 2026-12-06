// PreToolUse hook: ปฏิเสธการแก้ไขไฟล์ .env และ .env.local ด้วยเครื่องมือแก้ไขไฟล์
import { basename } from "node:path";

const PROTECTED_FILES = new Set([".env", ".env.local"]);

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

const input = JSON.parse(raw);
const filePath = input.tool_input?.file_path ?? input.tool_input?.notebook_path ?? "";
const fileName = basename(filePath).toLowerCase();

if (PROTECTED_FILES.has(fileName)) {
  process.stderr.write(`ไฟล์ ${fileName} ได้รับการป้องกันไว้ ห้ามแก้ไข — ถามผู้ใช้ก่อน\n`);
  // Exit code 2 = Claude Code บล็อกการเรียกเครื่องมือนี้ และส่งข้อความใน stderr กลับไปให้ Claude อ่าน
  process.exit(2);
}

process.exit(0);
