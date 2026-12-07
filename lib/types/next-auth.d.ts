import type { DefaultSession } from "next-auth";

// session.user.id คือ userId ที่ใช้ทั้งแอป (ตั้งใน callbacks ของ lib/auth/auth.config.ts)
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}
