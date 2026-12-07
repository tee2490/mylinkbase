import { Suspense } from "react";
import Link from "next/link";

import { SignInForm } from "@/components/auth/sign-in-form";

async function SignInFormWithCallback({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { callbackUrl } = await searchParams;
  return <SignInForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : undefined} />;
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-display-md text-ink">เข้าสู่ระบบ</h1>
        <p className="text-body text-ink-muted">ยินดีต้อนรับกลับ เข้าสู่ระบบเพื่อจัดการลิงก์ของคุณ</p>
      </div>
      <Suspense fallback={<SignInForm />}>
        <SignInFormWithCallback searchParams={searchParams} />
      </Suspense>
      <p className="text-body-sm text-ink-muted">
        ยังไม่มีบัญชี?{" "}
        <Link
          href="/sign-up"
          className="rounded-xs font-semibold text-ink underline focus-visible:shadow-focus focus-visible:outline-none"
        >
          สมัครฟรี
        </Link>
      </p>
    </>
  );
}
