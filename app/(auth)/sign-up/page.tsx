import { Suspense } from "react";
import Link from "next/link";

import { SignUpForm } from "@/components/auth/sign-up-form";
import { getHandleFormatError, normalizeHandleInput } from "@/lib/validation/handle-rules";

type SignUpFormWithHandleProps = {
  searchParams: PageProps<"/sign-up">["searchParams"];
};

// ?handle= จากหน้า Landing — ส่งต่อเฉพาะค่าที่รูปแบบถูกต้อง (อ่าน searchParams หลัง <Suspense>)
async function SignUpFormWithHandle({ searchParams }: SignUpFormWithHandleProps) {
  const { handle } = await searchParams;
  const requested = typeof handle === "string" ? normalizeHandleInput(handle) : "";
  return <SignUpForm handle={getHandleFormatError(requested) === null ? requested : undefined} />;
}

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-display-md text-ink">สร้างบัญชี Linkbase</h1>
        <p className="text-body text-ink-muted">ใช้ฟรี ไม่ต้องใช้บัตรเครดิต เลือกชื่อผู้ใช้ได้ในขั้นตอนถัดไป</p>
      </div>
      <Suspense fallback={<SignUpForm disabled />}>
        <SignUpFormWithHandle searchParams={searchParams} />
      </Suspense>
      <p className="text-body-sm text-ink-muted">
        มีบัญชีแล้ว?{" "}
        <Link
          href="/sign-in"
          className="rounded-xs font-semibold text-ink underline focus-visible:shadow-focus focus-visible:outline-none"
        >
          เข้าสู่ระบบ
        </Link>
      </p>
    </>
  );
}
