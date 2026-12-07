import "server-only";

import { connectDb } from "@/lib/db/connect-db";
import { UserModel } from "@/lib/db/models/user";

// ข้อมูลส่วนตัว — ไม่แคช และผู้เรียกต้องได้ userId จาก requireUserId() (docs/data-fetching.md)
export async function getUserHandle(userId: string): Promise<string | null> {
  await connectDb();
  const user = await UserModel.findById(userId).select("handle").lean();
  return user?.handle ?? null;
}
