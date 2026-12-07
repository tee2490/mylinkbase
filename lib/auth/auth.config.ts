import type { NextAuthConfig } from "next-auth";

// config ที่ไม่แตะฐานข้อมูล — proxy.ts ใช้ไฟล์นี้เพื่อไม่ดึง Mongoose/argon2 เข้ามา
// Provider ที่ต้องใช้ DB อยู่ใน lib/auth/auth.ts
export const authConfig = {
  pages: { signIn: "/sign-in" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      // user มีค่าเฉพาะตอนเข้าสู่ระบบ
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (typeof token.id === "string") session.user.id = token.id;
      return session;
    },
  },
} satisfies NextAuthConfig;
