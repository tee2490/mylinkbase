// กฎ URL ของลิงก์แบบ pure — ไม่ import zod จึงใช้ได้ทั้ง Client Component และเซิร์ฟเวอร์
// schema ของ Zod อยู่ที่ lib/validation/link.ts

export const LINK_TITLE_MAX_LENGTH = 100;
export const LINK_URL_MAX_LENGTH = 2048;
export const LINK_URL_PATTERN = /^https?:\/\//i;

const SAFE_PROTOCOLS = new Set(["http:", "https:"]);

// ตรวจ protocol ซ้ำตอนแสดงผล (docs/security.md) — คืน null ถ้าไม่ใช่ http/https หรือ parse ไม่ได้
export function toSafeHref(url: string): string | null {
  try {
    const parsed = new URL(url);
    return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

// โดเมนที่แสดงใต้ชื่อลิงก์ เช่น "https://www.youtube.com/@you" → "youtube.com"
export function getLinkDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
