import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { publicProfileHandleTag, publicProfileTag } from "@/lib/data/cache-tags";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import { UserModel } from "@/lib/db/models/user";

// ฟิลด์สาธารณะเท่านั้น — ห้ามมี userId หรืออีเมล (docs/auth.md)
export type PublicProfile = {
  handle: string;
  links: { id: string; title: string; url: string }[];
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
  // เฉพาะลิงก์ที่เปิดแสดง — ทุก action ของลิงก์ล้าง tag ตาม userId ข้างบน
  const links = await LinkModel.find({ userId: user._id, enabled: true })
    .sort({ createdAt: -1 })
    .select("title url")
    .lean();

  return {
    handle: user.handle,
    links: links.map((link) => ({ id: link._id.toString(), title: link.title, url: link.url })),
  };
}
