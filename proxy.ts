import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/lib/auth/auth.config";
import { DEFAULT_SIGNED_IN_PATH, WELCOME_PATH } from "@/lib/auth/safe-callback-url";

// ชั้นที่ 1 (docs/auth.md): ตรวจเซสชันแบบ optimistic จากคุกกี้ ไม่แตะฐานข้อมูล
// ปฏิเสธเป็นค่าเริ่มต้น — ทุกเส้นทางต้องเข้าสู่ระบบ ยกเว้นที่อยู่ใน PUBLIC_PATHS
const { auth } = NextAuth(authConfig);

const AUTH_PAGES = [/^\/sign-in\/?$/, /^\/sign-up\/?$/];
const PUBLIC_PATHS = [/^\/$/, /^\/user\/[^/]+\/?$/, ...AUTH_PAGES];
const WELCOME_PAGE = /^\/welcome\/?$/;

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.some((re) => re.test(pathname));

  if (req.auth?.user) {
    // ยังไม่ได้ตั้งชื่อผู้ใช้ → ทุกเส้นทางที่ต้องเข้าสู่ระบบพาไป /welcome (หน้าสาธารณะยังเปิดได้)
    const hasHandle = typeof req.auth.user.handle === "string";
    const home = hasHandle ? DEFAULT_SIGNED_IN_PATH : WELCOME_PATH;
    const isWelcome = WELCOME_PAGE.test(pathname);

    if (AUTH_PAGES.some((re) => re.test(pathname)) || (isWelcome && hasHandle)) {
      return NextResponse.redirect(new URL(home, req.nextUrl.origin));
    }
    if (!hasHandle && !isWelcome && !isPublic) {
      return NextResponse.redirect(new URL(WELCOME_PATH, req.nextUrl.origin));
    }
    return;
  }
  if (isPublic) return;

  const url = new URL("/sign-in", req.nextUrl.origin);
  url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
