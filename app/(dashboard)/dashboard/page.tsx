import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { DashboardEditor } from "@/components/dashboard/dashboard-editor";
import { requireOnboardedUser } from "@/lib/auth/require-user-id";
import { getMyLinks } from "@/lib/data/links";

export const metadata: Metadata = {
  title: "แดชบอร์ด — Linkbase",
};

// อ่านเซสชันและข้อมูลส่วนตัวตอน request — ต้องอยู่หลัง <Suspense> (Cache Components)
async function DashboardContent() {
  // auth() เรียก crypto ก่อนอ่านคุกกี้ — รอ request จริงก่อน (ดู components/auth/account-nav.tsx)
  await connection();
  const [{ handle }, links] = await Promise.all([requireOnboardedUser(), getMyLinks()]);
  return <DashboardEditor handle={handle} links={links} />;
}

function DashboardFallback() {
  return (
    <div className="mx-auto w-full max-w-[1400px] p-[clamp(16px,3vw,32px)]">
      <div className="max-w-[720px] rounded-[32px] bg-surface p-[clamp(20px,3vw,40px)] shadow-panel">
        <p className="text-body-lg text-ink-muted">กำลังโหลด…</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
