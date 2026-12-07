"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { continueToDashboard } from "@/lib/actions/onboarding";

import { HandleForm } from "./handle-form";
import { ProfilePreview } from "./profile-preview";

const HEADING_CLASS = "font-display text-[clamp(32px,4vw,48px)] leading-[1.15] font-extrabold tracking-[-0.01em] text-ink";

type WelcomeScreenProps = {
  initialHandle?: string;
  // มีค่าเมื่อฐานข้อมูลมีชื่อผู้ใช้แล้วแต่โทเคนยังเก่า (เช่น ตั้งชื่อจากอุปกรณ์อื่น)
  existingHandle?: string;
  // ใช้เป็น Suspense fallback — แสดงหน้าตาเดียวกันแต่ยังกรอกไม่ได้
  loading?: boolean;
};

// เลย์เอาต์สองฝั่งของหน้า Welcome (docs/ui.md → หน้า Welcome): ฟอร์มซ้าย · ตัวอย่างโปรไฟล์ขวา
export function WelcomeScreen({ initialHandle = "", existingHandle, loading = false }: WelcomeScreenProps) {
  const [handle, setHandle] = useState(existingHandle ?? initialHandle);

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      <main className="flex min-w-0 flex-[1_1_560px] flex-col px-[clamp(20px,5vw,72px)] py-[clamp(20px,4vw,48px)]">
        <Link
          href="/"
          aria-label="Linkbase หน้าแรก"
          className="inline-flex min-h-11 items-center self-start rounded-md focus-visible:shadow-focus focus-visible:outline-none"
        >
          <Logo size={32} />
        </Link>

        <div className="mx-auto flex w-full max-w-[520px] min-w-0 flex-1 flex-col justify-center py-[clamp(32px,6vh,64px)]">
          {existingHandle ? (
            <div className="flex flex-col gap-4">
              <span className="grid size-14 place-items-center rounded-full bg-lime text-forest">
                <Icon name="check" size={28} strokeWidth={2.5} />
              </span>
              <h1 className={HEADING_CLASS}>เรียบร้อย!</h1>
              <p className="text-body-lg text-ink-muted">
                <strong className="font-semibold text-ink">linkbase.ee/{existingHandle}</strong> เป็นของคุณแล้ว
              </p>
              <form action={continueToDashboard} className="mt-2">
                <Button type="submit" size="lg">
                  ไปที่แดชบอร์ด
                </Button>
              </form>
            </div>
          ) : (
            <>
              <h1 className={HEADING_CLASS}>ยินดีต้อนรับสู่ Linkbase!</h1>
              <p className="mt-3 text-[clamp(16px,1.4vw,18px)] leading-[1.65] text-ink-muted">
                เลือกชื่อผู้ใช้สำหรับหน้าโปรไฟล์ของคุณ
              </p>
              <HandleForm handle={handle} onHandleChange={setHandle} disabled={loading} />
            </>
          )}
        </div>

        <p className="text-[13px] leading-5 text-ink-muted">
          ใช้ได้ 3–30 ตัว: a–z, 0–9, ขีดกลาง (-) และขีดล่าง (_) ·{" "}
          <Link
            href="/#faq"
            className="rounded-xs font-semibold text-ink underline focus-visible:shadow-focus focus-visible:outline-none"
          >
            ต้องการความช่วยเหลือ?
          </Link>
        </p>
      </main>

      <ProfilePreview handle={handle} />
    </div>
  );
}
