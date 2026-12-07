import "server-only";

import { redirect } from "next/navigation";

import { auth } from "./auth";
import { WELCOME_PATH } from "./safe-callback-url";

// ชั้นที่ 2 ของการป้องกัน (docs/auth.md) — เรียกเป็นบรรทัดแรกของทุก Server Action และทุกจุดที่อ่านข้อมูลส่วนตัว
export async function requireUserId() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in");
  return userId;
}

// สำหรับหน้าใน (dashboard) — ผู้ใช้ที่ยังไม่ได้ตั้งชื่อผู้ใช้ต้องไปที่ /welcome ก่อน (ไม่พึ่ง proxy.ts อย่างเดียว)
export async function requireOnboardedUser() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in");
  const handle = session.user.handle;
  if (!handle) redirect(WELCOME_PATH);
  return { userId, handle };
}
