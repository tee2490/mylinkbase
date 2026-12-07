import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { WelcomeScreen } from "@/components/onboarding/welcome-screen";
import { requireUserId } from "@/lib/auth/require-user-id";
import { getUserHandle } from "@/lib/data/account";
import { getHandleFormatError, normalizeHandleInput } from "@/lib/validation/handle-rules";

export const metadata: Metadata = {
  title: "เลือกชื่อผู้ใช้ — Linkbase",
};

type WelcomeContentProps = {
  searchParams: PageProps<"/welcome">["searchParams"];
};

// อ่านเซสชันและ searchParams ตอน request — ต้องอยู่หลัง <Suspense> (Cache Components)
async function WelcomeContent({ searchParams }: WelcomeContentProps) {
  // auth() เรียก crypto ก่อนอ่านคุกกี้ — รอ request จริงก่อน (ดู components/auth/account-nav.tsx)
  await connection();
  const userId = await requireUserId();
  const [existingHandle, params] = await Promise.all([getUserHandle(userId), searchParams]);

  if (existingHandle) return <WelcomeScreen existingHandle={existingHandle} />;

  // ?handle= จากหน้า Landing → เติมให้เฉพาะเมื่อรูปแบบถูกต้อง
  const requested = typeof params.handle === "string" ? normalizeHandleInput(params.handle) : "";
  const initialHandle = getHandleFormatError(requested) === null ? requested : "";
  return <WelcomeScreen initialHandle={initialHandle} />;
}

export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <Suspense fallback={<WelcomeScreen loading />}>
      <WelcomeContent searchParams={searchParams} />
    </Suspense>
  );
}
