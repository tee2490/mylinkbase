import Link from "next/link";

import { SignUpForm } from "@/components/auth/sign-up-form";

// ?handle= จากหน้า Landing ยังไม่ใช้ — การเลือก handle เป็นฟีเจอร์ถัดไป
export default function SignUpPage() {
  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-display-md text-ink">สร้างบัญชี Linkbase</h1>
        <p className="text-body text-ink-muted">ใช้ฟรี ไม่ต้องใช้บัตรเครดิต เลือกชื่อผู้ใช้ได้ในขั้นตอนถัดไป</p>
      </div>
      <SignUpForm />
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
