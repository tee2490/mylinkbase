import "server-only";

import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { connectDb } from "@/lib/db/connect-db";
import { UserModel } from "@/lib/db/models/user";
import { consumeRateLimit, resetRateLimit, SIGN_IN_LIMIT } from "@/lib/rate-limit/consume-rate-limit";
import { signInSchema } from "@/lib/validation/auth";

import { authConfig } from "./auth.config";
import { getClientIp } from "./client-ip";
import { verifyAgainstDummyHash, verifyPassword } from "./password";

export class RateLimitedError extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt(params) {
      const token = authConfig.callbacks.jwt(params);
      // trigger "update" มาจาก unstable_update() หลังตั้งชื่อผู้ใช้ — client ก็ POST /api/auth/session เองได้
      // จึงอ่าน handle จากฐานข้อมูลเสมอ ไม่เชื่อข้อมูลที่ส่งมา (params.session)
      if (params.trigger === "update" && typeof token.id === "string") {
        await connectDb();
        const user = await UserModel.findById(token.id).select("handle").lean();
        token.handle = user?.handle ?? null;
      }
      return token;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "อีเมล", type: "email" },
        password: { label: "รหัสผ่าน", type: "password" },
      },
      // จำกัดอัตราไว้ที่นี่ (ไม่ใช่ใน Server Action) เพราะใครก็ POST ไปที่ /api/auth/callback/credentials ตรงได้
      async authorize(credentials, request) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const rateLimitId = `${getClientIp(request.headers)}:${email}`;
        const { allowed } = await consumeRateLimit(SIGN_IN_LIMIT, rateLimitId);
        if (!allowed) throw new RateLimitedError();

        await connectDb();
        const user = await UserModel.findOne({ email }).select("+passwordHash").lean();
        if (!user) {
          await verifyAgainstDummyHash(password);
          return null;
        }

        const valid = await verifyPassword(user.passwordHash, password);
        if (!valid) return null;

        await resetRateLimit(SIGN_IN_LIMIT, rateLimitId);

        // ใส่ในโทเคนเฉพาะที่จำเป็น (docs/auth.md)
        return { id: user._id.toString(), email: user.email, handle: user.handle ?? null };
      },
    }),
  ],
});
