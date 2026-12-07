import { Suspense } from "react";
import { connection } from "next/server";

import { auth } from "@/lib/auth/auth";
import { requireOnboardedUser } from "@/lib/auth/require-user-id";

// หน้าชั่วคราว — เนื้อหาจริงของ Dashboard เป็นฟีเจอร์ภายหลัง
async function Welcome() {
  // auth() เรียก crypto ก่อนอ่านคุกกี้ — รอ request จริงก่อน (ดู components/auth/account-nav.tsx)
  await connection();
  await requireOnboardedUser();
  const session = await auth();

  return (
    <p className="text-body-lg text-ink-muted">
      ยินดีต้อนรับ <span className="font-semibold text-ink">{session?.user?.email}</span>
    </p>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto flex max-w-panel flex-col gap-3 rounded-2xl bg-surface p-[clamp(20px,3vw,40px)] shadow-panel">
      <h1 className="font-display text-display-md text-ink">แดชบอร์ด</h1>
      <Suspense fallback={<p className="text-body-lg text-ink-muted">กำลังโหลด…</p>}>
        <Welcome />
      </Suspense>
    </div>
  );
}
