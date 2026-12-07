import "server-only";

import { cache } from "react";

import { requireUserId } from "@/lib/auth/require-user-id";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import { getLinkDomain } from "@/lib/validation/link-url";

export type LinkItem = { id: string; title: string; url: string; enabled: boolean; domain: string };

// ข้อมูลส่วนตัว — ไม่แคชข้าม request, memoize เฉพาะใน request เดียวด้วย React.cache (docs/data-fetching.md)
export const getMyLinks = cache(async (): Promise<LinkItem[]> => {
  const userId = await requireUserId();
  await connectDb();
  const links = await LinkModel.find({ userId }).sort({ createdAt: -1 }).select("title url enabled").lean();
  return links.map((link) => ({
    id: link._id.toString(),
    title: link.title,
    url: link.url,
    enabled: link.enabled,
    domain: getLinkDomain(link.url),
  }));
});
