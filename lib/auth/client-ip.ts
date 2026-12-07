import "server-only";

// อ่าน IP ของผู้ใช้จาก header ที่ reverse proxy/แพลตฟอร์มตั้งให้
// เชื่อถือได้เฉพาะเมื่อแอปอยู่หลัง proxy ที่เขียนทับ header นี้เอง (docs/security.md)
export function getClientIp(headers: Headers) {
  const forwardedFor = headers.get("x-forwarded-for");
  const first = forwardedFor?.split(",")[0]?.trim();
  if (first) return first;
  return headers.get("x-real-ip")?.trim() || "unknown";
}
