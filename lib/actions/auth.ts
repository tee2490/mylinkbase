"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { headers } from "next/headers";
import { z } from "zod";

import { signIn, signOut } from "@/lib/auth/auth";
import { getClientIp } from "@/lib/auth/client-ip";
import { hashPassword } from "@/lib/auth/password";
import { DEFAULT_SIGNED_IN_PATH, safeCallbackUrl } from "@/lib/auth/safe-callback-url";
import { connectDb } from "@/lib/db/connect-db";
import { UserModel } from "@/lib/db/models/user";
import { consumeRateLimit, SIGN_UP_LIMIT } from "@/lib/rate-limit/consume-rate-limit";
import type { ActionResult } from "@/lib/types/action-result";
import { signInSchema, signUpSchema, type SignInField, type SignUpField } from "@/lib/validation/auth";

const INVALID_CREDENTIALS = "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
const TOO_MANY_ATTEMPTS = "ลองหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่";

export type SignUpResult = ActionResult<void, SignUpField>;
export type SignInResult = ActionResult<void, SignInField>;

function isDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

// แปลง AuthError เป็นข้อความสำหรับผู้ใช้ — error อื่น (รวม redirect ของ Next.js) ต้อง throw ต่อ
function toSignInFormError(error: unknown) {
  if (!(error instanceof AuthError)) throw error;
  if (error instanceof CredentialsSignin && error.code === "rate_limited") return TOO_MANY_ATTEMPTS;
  if (error.type === "CredentialsSignin") return INVALID_CREDENTIALS;
  console.error("signIn failed", { type: error.type });
  throw error;
}

export async function signUp(_prevState: SignUpResult | null, formData: FormData): Promise<SignUpResult> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { email, password } = parsed.data;

  const ip = getClientIp(await headers());
  const { allowed } = await consumeRateLimit(SIGN_UP_LIMIT, ip);
  if (!allowed) return { ok: false, formError: TOO_MANY_ATTEMPTS };

  await connectDb();
  try {
    await UserModel.create({ email, passwordHash: await hashPassword(password) });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { ok: false, fieldErrors: { email: ["อีเมลนี้ถูกใช้แล้ว"] } };
    }
    console.error("signUp: failed to create user", { name: error instanceof Error ? error.name : "Unknown" });
    throw error;
  }

  // สมัครเสร็จเข้าสู่ระบบให้ทันที — signIn redirect ด้วยการ throw จึงต้องอยู่นอก try ที่กลืน error
  try {
    await signIn("credentials", { email, password, redirectTo: DEFAULT_SIGNED_IN_PATH });
  } catch (error) {
    return { ok: false, formError: toSignInFormError(error) };
  }
  return { ok: true, data: undefined };
}

export async function signInWithCredentials(
  _prevState: SignInResult | null,
  formData: FormData,
): Promise<SignInResult> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    return { ok: false, formError: toSignInFormError(error) };
  }
  return { ok: true, data: undefined };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
