import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { publicProfileHandleTag, publicProfileTag } from "@/lib/data/cache-tags";
import { connectDb } from "@/lib/db/connect-db";
import { UserModel } from "@/lib/db/models/user";

// ฟิลด์สาธารณะเท่านั้น — ห้ามมี userId หรืออีเมล (docs/auth.md)
export type PublicProfile = {
  handle: string;
};

export async function getPublicProfile(handle: string): Promise<PublicProfile | null> {
  "use cache";
  cacheLife("max");
  cacheTag(publicProfileHandleTag(handle));

  await connectDb();
  // $type ตรงกับ partialFilterExpression ของ index บน handle — planner จึงใช้ partial index ได้
  const user = await UserModel.findOne({ handle: { $eq: handle, $type: "string" } })
    .select("_id handle")
    .lean();
  if (!user?.handle) return null;

  cacheTag(publicProfileTag(user._id.toString()));
  return { handle: user.handle };
}
