"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { unstable_update } from "@/lib/auth/auth";
import { requireUserId } from "@/lib/auth/require-user-id";
import { DEFAULT_SIGNED_IN_PATH, WELCOME_PATH } from "@/lib/auth/safe-callback-url";
import { getUserHandle } from "@/lib/data/account";
import { publicProfileHandleTag, publicProfileTag } from "@/lib/data/cache-tags";
import { connectDb } from "@/lib/db/connect-db";
import { UserModel } from "@/lib/db/models/user";
import { consumeRateLimit, HANDLE_LIMIT } from "@/lib/rate-limit/consume-rate-limit";
import type { ActionResult } from "@/lib/types/action-result";
import { handleSchema, setHandleSchema, type SetHandleField } from "@/lib/validation/handle";
import { buildHandleCandidates } from "@/lib/validation/handle-rules";

const TOO_MANY_REQUESTS = "ทำรายการบ่อยเกินไป กรุณาลองใหม่ภายหลัง";
const MAX_SUGGESTIONS = 3;

export type HandleAvailability = { handle: string; available: boolean; suggestions: string[] };
export type CheckHandleResult = ActionResult<HandleAvailability, "handle">;
// submittedHandle ให้ฟอร์มรู้ว่า error เป็นของค่าที่ส่งไปครั้งไหน
export type SetHandleResult = ActionResult<void, SetHandleField> & {
  submittedHandle?: string;
  suggestions?: string[];
};

function isDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function takenMessage(handle: string) {
  return `linkbase.ee/${handle} มีคนใช้แล้ว`;
}

// $type: "string" ให้ตรงกับ partialFilterExpression ของ index บน handle
async function findTakenHandles(handles: string[]) {
  const users = await UserModel.find({ handle: { $in: handles, $type: "string" } })
    .select("handle")
    .lean();
  return new Set(users.map((user) => user.handle));
}

async function findAvailableSuggestions(handle: string) {
  const candidates = buildHandleCandidates(handle);
  if (candidates.length === 0) return [];
  const taken = await findTakenHandles(candidates);
  return candidates.filter((candidate) => !taken.has(candidate)).slice(0, MAX_SUGGESTIONS);
}

// อ่านอย่างเดียว แต่ต้องเรียกจาก Client Component ระหว่างพิมพ์ — ห้ามใช้ API route (docs/routing.md)
// จึงตรวจเซสชันและจำกัดอัตราเหมือน action ที่เขียนข้อมูล
export async function checkHandleAvailability(input: string): Promise<CheckHandleResult> {
  const userId = await requireUserId();

  const parsed = handleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: { handle: z.flattenError(parsed.error).formErrors } };
  }
  const handle = parsed.data;

  const { allowed } = await consumeRateLimit(HANDLE_LIMIT, userId);
  if (!allowed) return { ok: false, formError: TOO_MANY_REQUESTS };

  await connectDb();
  const taken = await findTakenHandles([handle]);
  if (!taken.has(handle)) return { ok: true, data: { handle, available: true, suggestions: [] } };

  return {
    ok: true,
    data: { handle, available: false, suggestions: await findAvailableSuggestions(handle) },
  };
}

export async function setHandle(_prevState: SetHandleResult | null, formData: FormData): Promise<SetHandleResult> {
  const userId = await requireUserId();

  const parsed = setHandleSchema.safeParse({
    handle: formData.get("handle"),
    marketingOptIn: formData.get("marketingOptIn"),
  });
  const submittedHandle = typeof formData.get("handle") === "string" ? String(formData.get("handle")) : "";
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors, submittedHandle };
  }
  const { handle, marketingOptIn } = parsed.data;

  const { allowed } = await consumeRateLimit(HANDLE_LIMIT, userId);
  if (!allowed) return { ok: false, formError: TOO_MANY_REQUESTS, submittedHandle: handle };

  await connectDb();
  let result;
  try {
    // ตั้งได้ครั้งเดียว: จับคู่เฉพาะผู้ใช้คนนี้ที่ยังไม่มี handle — ชื่อซ้ำกันด้วย unique index (E11000)
    result = await UserModel.updateOne(
      { _id: userId, handle: { $exists: false } },
      {
        $set: {
          handle,
          marketingOptIn,
          ...(marketingOptIn ? { marketingOptInAt: new Date() } : {}),
        },
      },
      { runValidators: true },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return {
        ok: false,
        fieldErrors: { handle: [takenMessage(handle)] },
        submittedHandle: handle,
        suggestions: await findAvailableSuggestions(handle),
      };
    }
    console.error("setHandle: failed to update user", { name: error instanceof Error ? error.name : "Unknown" });
    throw error;
  }

  if (result.matchedCount === 1) {
    revalidateTag(publicProfileTag(userId), "max");
    // ล้างผล null ที่อาจแคชไว้ตอนยังไม่มีใครใช้ชื่อนี้
    revalidateTag(publicProfileHandleTag(handle), "max");
    revalidatePath(DEFAULT_SIGNED_IN_PATH);
  }

  // ใส่ handle ใหม่ลงในโทเคน (jwt callback อ่านจากฐานข้อมูล) — proxy.ts จึงไม่พากลับมา /welcome
  await unstable_update({});
  redirect(DEFAULT_SIGNED_IN_PATH);
}

// โทเคนเก่า (ตั้งชื่อผู้ใช้จากอุปกรณ์อื่น) — อัปเดตโทเคนจากฐานข้อมูลแล้วไป Dashboard
export async function continueToDashboard() {
  const userId = await requireUserId();
  const handle = await getUserHandle(userId);
  if (!handle) redirect(WELCOME_PATH);

  await unstable_update({});
  redirect(DEFAULT_SIGNED_IN_PATH);
}
