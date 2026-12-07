// กฎชื่อผู้ใช้ (handle) แบบ pure — ไม่ import zod จึงใช้ได้ทั้ง Client Component และเซิร์ฟเวอร์
// schema ของ Zod อยู่ที่ lib/validation/handle.ts และ Mongoose ใช้ HANDLE_PATTERN ตัวเดียวกัน

export const HANDLE_MIN_LENGTH = 3;
export const HANDLE_MAX_LENGTH = 30;
export const HANDLE_PATTERN = /^[a-z0-9_-]+$/;

export const HANDLE_RULES_TEXT = "ใช้ได้เฉพาะ a–z, 0–9, ขีดกลาง (-) และขีดล่าง (_)";

// ใช้กับค่าที่ผู้ใช้พิมพ์: ตัวพิมพ์เล็ก ไม่มีช่องว่าง และไม่ยาวเกินกำหนด
export function normalizeHandleInput(value: string) {
  return value.toLowerCase().replace(/\s+/g, "").slice(0, HANDLE_MAX_LENGTH);
}

// คืนข้อความ error ภาษาไทย หรือ null ถ้ารูปแบบถูกต้อง (ไม่ได้ตรวจว่าชื่อว่างหรือไม่)
export function getHandleFormatError(handle: string): string | null {
  if (handle.length === 0) return "กรุณากรอกชื่อผู้ใช้";
  if (!HANDLE_PATTERN.test(handle)) return HANDLE_RULES_TEXT;
  if (handle.length < HANDLE_MIN_LENGTH) return `ต้องมีอย่างน้อย ${HANDLE_MIN_LENGTH} ตัวอักษร`;
  if (handle.length > HANDLE_MAX_LENGTH) return `ต้องไม่เกิน ${HANDLE_MAX_LENGTH} ตัวอักษร`;
  return null;
}

const SUGGESTION_SUFFIXES = ["-th", "_official", "-page", "_1", "-2"];
const LONGEST_SUFFIX = Math.max(...SUGGESTION_SUFFIXES.map((suffix) => suffix.length));

// ชื่อแนะนำเมื่อชื่อที่ต้องการถูกใช้แล้ว — ผู้เรียกต้องกรองชื่อที่มีคนใช้แล้วออกเอง
export function buildHandleCandidates(handle: string): string[] {
  const base = handle.replace(/[^a-z0-9_-]/g, "").slice(0, HANDLE_MAX_LENGTH - LONGEST_SUFFIX);
  if (base.length === 0) return [];
  return SUGGESTION_SUFFIXES.map((suffix) => `${base}${suffix}`).filter(
    (candidate) => candidate !== handle && getHandleFormatError(candidate) === null,
  );
}
