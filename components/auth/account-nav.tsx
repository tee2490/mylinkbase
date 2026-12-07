import Link from "next/link";
import { connection } from "next/server";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth/auth";
import { cn } from "@/lib/cn";

import { UserMenu } from "./user-menu";

type AccountNavProps = {
  // สีลิงก์ "เข้าสู่ระบบ" ตามพื้นหลังของ header
  tone?: "forest" | "ink";
};

// อ่านเซสชันตอน request — ต้องอยู่หลัง <Suspense> เพราะเปิด Cache Components (docs/auth.md)
export async function AccountNav({ tone = "ink" }: AccountNavProps) {
  // auth() เรียก crypto.getRandomValues() ก่อนอ่านคุกกี้ — บอก Next.js ให้รอ request จริงก่อน ไม่งั้น prerender จะ error
  await connection();
  const session = await auth();
  const email = session?.user?.email;

  return (
    <nav aria-label="บัญชี" className="flex items-center gap-2">
      {email ? (
        <UserMenu email={email} name={session.user.handle ?? undefined} />
      ) : (
        <>
          <Link
            href="/sign-in"
            className={cn(
              "inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold focus-visible:shadow-focus focus-visible:outline-none",
              tone === "forest" ? "text-forest" : "text-ink",
            )}
          >
            เข้าสู่ระบบ
          </Link>
          <Button href="/sign-up" variant={tone === "forest" ? "brand" : "primary"} size="md">
            สมัครฟรี
          </Button>
        </>
      )}
    </nav>
  );
}

export function AccountNavFallback() {
  return <div aria-hidden className="h-12 w-11" />;
}
