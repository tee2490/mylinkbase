"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { signUp } from "@/lib/actions/auth";

// ไม่ import ค่าคงที่จาก lib/validation/auth เพื่อไม่ดึง zod ทั้งตัวเข้า bundle ของ client
const PASSWORD_MIN_LENGTH = 8;

type SignUpFormProps = {
  // ชื่อผู้ใช้ที่กรอกไว้ที่หน้า Landing — ส่งต่อให้ signUp พาไปเติมที่ /welcome
  handle?: string;
  // true ระหว่างรอ searchParams (Suspense fallback) — ฟอร์มจริงจะมาแทนที่ จึงห้ามรับ input ที่จะหายไป
  disabled?: boolean;
};

export function SignUpForm({ handle, disabled = false }: SignUpFormProps) {
  const [state, formAction, pending] = useActionState(signUp, null);
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  const formError = state && !state.ok ? state.formError : undefined;

  return (
    <form action={formAction} noValidate>
      <fieldset
        disabled={disabled}
        aria-busy={disabled || undefined}
        className="flex min-w-0 flex-col gap-5"
      >
        {formError ? (
          <p
            role="alert"
            className="rounded-md bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {formError}
          </p>
        ) : null}
        {handle ? <input type="hidden" name="handle" value={handle} /> : null}
        <TextField
          label="อีเมล"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          error={fieldErrors?.email?.[0]}
        />
        <TextField
          label="รหัสผ่าน"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          hint={`อย่างน้อย ${PASSWORD_MIN_LENGTH} ตัวอักษร`}
          error={fieldErrors?.password?.[0]}
        />
        <TextField
          label="ยืนยันรหัสผ่าน"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          error={fieldErrors?.confirmPassword?.[0]}
        />
        <Button
          type="submit"
          shape="rounded"
          size="lg"
          block
          disabled={pending}
        >
          {pending ? "กำลังสร้างบัญชี…" : "สร้างบัญชี"}
        </Button>
      </fieldset>
    </form>
  );
}
