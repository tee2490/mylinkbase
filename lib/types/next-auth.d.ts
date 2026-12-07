import type { DefaultSession } from "next-auth";

// session.user.id คือ userId ที่ใช้ทั้งแอป (ตั้งใน callbacks ของ lib/auth/auth.config.ts)
// session.user.handle เป็น null จนกว่าผู้ใช้จะตั้งชื่อผู้ใช้ที่ /welcome
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      handle: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    handle?: string | null;
  }
}
