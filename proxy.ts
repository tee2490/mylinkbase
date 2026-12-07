import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/lib/auth/auth.config";
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/auth/safe-callback-url";

// ชั้นที่ 1 (docs/auth.md): ตรวจเซสชันแบบ optimistic จากคุกกี้ ไม่แตะฐานข้อมูล
// ปฏิเสธเป็นค่าเริ่มต้น — ทุกเส้นทางต้องเข้าสู่ระบบ ยกเว้นที่อยู่ใน PUBLIC_PATHS
const { auth } = NextAuth(authConfig);

const AUTH_PAGES = [/^\/sign-in\/?$/, /^\/sign-up\/?$/];
const PUBLIC_PATHS = [/^\/$/, /^\/user\/[^/]+\/?$/, ...AUTH_PAGES];

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isSignedIn = Boolean(req.auth?.user);

  // เข้าสู่ระบบอยู่แล้วแต่เปิดหน้าเข้าสู่ระบบ/สมัคร → ไป Dashboard
  if (isSignedIn && AUTH_PAGES.some((re) => re.test(pathname))) {
    return NextResponse.redirect(new URL(DEFAULT_SIGNED_IN_PATH, req.nextUrl.origin));
  }
  if (isSignedIn || PUBLIC_PATHS.some((re) => re.test(pathname))) return;

  const url = new URL("/sign-in", req.nextUrl.origin);
  url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
