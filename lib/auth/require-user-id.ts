import "server-only";

import { redirect } from "next/navigation";

import { auth } from "./auth";

// ชั้นที่ 2 ของการป้องกัน (docs/auth.md) — เรียกเป็นบรรทัดแรกของทุก Server Action และทุกจุดที่อ่านข้อมูลส่วนตัว
export async function requireUserId() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in");
  return userId;
}
