"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { requireUserId } from "@/lib/auth/require-user-id";
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/safe-callback-url";
import { publicProfileTag } from "@/lib/data/cache-tags";
import { connectDb } from "@/lib/db/connect-db";
import { LinkModel } from "@/lib/db/models/link";
import { consumeRateLimit, LINK_CREATE_LIMIT } from "@/lib/rate-limit/consume-rate-limit";
import type { ActionResult } from "@/lib/types/action-result";
import {
  linkIdSchema,
  linkInputSchema,
  toggleLinkSchema,
  updateLinkSchema,
  type LinkField,
} from "@/lib/validation/link";

const NOT_FOUND = "ไม่พบลิงก์นี้";
const TOO_MANY_REQUESTS = "ทำรายการบ่อยเกินไป กรุณาลองใหม่ภายหลัง";

export type LinkFormResult = ActionResult<void, LinkField>;
export type LinkActionResult = ActionResult<void, never>;

// ขั้นที่ 5 ของทุก action (docs/data-mutations.md)
function revalidateLinks(userId: string) {
  revalidateTag(publicProfileTag(userId), "max");
  revalidatePath(DEFAULT_SIGNED_IN_PATH);
}

export async function createLink(_prevState: LinkFormResult | null, formData: FormData): Promise<LinkFormResult> {
  const userId = await requireUserId();

  const parsed = linkInputSchema.safeParse({ title: formData.get("title"), url: formData.get("url") });
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const { allowed } = await consumeRateLimit(LINK_CREATE_LIMIT, userId);
  if (!allowed) return { ok: false, formError: TOO_MANY_REQUESTS };

  await connectDb();
  await LinkModel.create({ ...parsed.data, userId });

  revalidateLinks(userId);
  return { ok: true, data: undefined };
}

export async function updateLink(_prevState: LinkFormResult | null, formData: FormData): Promise<LinkFormResult> {
  const userId = await requireUserId();

  const parsed = updateLinkSchema.safeParse({
    linkId: formData.get("linkId"),
    title: formData.get("title"),
    url: formData.get("url"),
  });
  if (!parsed.success) {
    const { linkId, ...fieldErrors } = z.flattenError(parsed.error).fieldErrors;
    if (linkId) return { ok: false, formError: NOT_FOUND };
    return { ok: false, fieldErrors };
  }
  const { linkId, ...data } = parsed.data;

  await connectDb();
  // จำกัดด้วย userId — ลิงก์ของคนอื่นตอบเหมือนลิงก์ที่ไม่มีอยู่
  const result = await LinkModel.updateOne({ _id: linkId, userId }, { $set: data }, { runValidators: true });
  if (result.matchedCount === 0) return { ok: false, formError: NOT_FOUND };

  revalidateLinks(userId);
  return { ok: true, data: undefined };
}

export async function deleteLink(linkId: string): Promise<LinkActionResult> {
  const userId = await requireUserId();

  const parsed = linkIdSchema.safeParse(linkId);
  if (!parsed.success) return { ok: false, formError: NOT_FOUND };

  await connectDb();
  const result = await LinkModel.deleteOne({ _id: parsed.data, userId });
  if (result.deletedCount === 0) return { ok: false, formError: NOT_FOUND };

  revalidateLinks(userId);
  return { ok: true, data: undefined };
}

export async function toggleLinkVisibility(linkId: string, enabled: boolean): Promise<LinkActionResult> {
  const userId = await requireUserId();

  const parsed = toggleLinkSchema.safeParse({ linkId, enabled });
  if (!parsed.success) return { ok: false, formError: NOT_FOUND };

  await connectDb();
  const result = await LinkModel.updateOne(
    { _id: parsed.data.linkId, userId },
    { $set: { enabled: parsed.data.enabled } },
    { runValidators: true },
  );
  if (result.matchedCount === 0) return { ok: false, formError: NOT_FOUND };

  revalidateLinks(userId);
  return { ok: true, data: undefined };
}
