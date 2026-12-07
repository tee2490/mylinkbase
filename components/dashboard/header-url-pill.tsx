import { connection } from "next/server";

import { UrlPill } from "@/components/ui/url-pill";
import { auth } from "@/lib/auth/auth";

// แสดงอย่างเดียว ไม่ใช่การป้องกันสิทธิ์ — page.tsx ตรวจเองด้วย requireOnboardedUser()
export async function HeaderUrlPill() {
  await connection();
  const session = await auth();
  const handle = session?.user?.handle;
  if (!handle) return null;
  return <UrlPill url={`linkbase.ee/${handle}`} />;
}
