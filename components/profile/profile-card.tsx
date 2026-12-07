import type { ReactNode } from "react";
import Link from "next/link";

import { Logo } from "@/components/ui/logo";

type ProfileCardProps = {
  // ปุ่มด้านขวาของแถวบน (เช่น ปุ่มแชร์)
  action?: ReactNode;
  children: ReactNode;
};

// โครงหน้าโปรไฟล์สาธารณะ (docs/ui.md §4): กล่อง 580px มุม 40px ลอยบน bg-backdrop เมื่อจอ ≥ 640px และสูง > 500px
// (หรือกว้าง ≥ 1024px) — นอกนั้น (มือถือ, มือถือแนวนอน) เต็มจอ ไม่มีมุมและเงา — ใช้ร่วมกันระหว่าง page และ not-found
export function ProfileCard({ action, children }: ProfileCardProps) {
  return (
    <div className="min-h-screen bg-surface-canvas text-ink lg:bg-backdrop lg:px-4 lg:py-[clamp(24px,4vw,48px)] [@media(min-width:640px)_and_(min-height:501px)]:bg-backdrop [@media(min-width:640px)_and_(min-height:501px)]:px-4 [@media(min-width:640px)_and_(min-height:501px)]:py-[clamp(24px,4vw,48px)]">
      <main className="relative mx-auto flex min-h-screen w-full max-w-profile min-w-0 flex-col bg-surface-canvas px-[clamp(16px,4vw,24px)] pt-5 pb-8 lg:min-h-0 lg:rounded-3xl lg:shadow-float [@media(min-width:640px)_and_(min-height:501px)]:min-h-0 [@media(min-width:640px)_and_(min-height:501px)]:rounded-3xl [@media(min-width:640px)_and_(min-height:501px)]:shadow-float">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="Linkbase หน้าแรก"
            className="grid size-11 place-items-center rounded-full bg-surface-card shadow-card focus-visible:shadow-focus focus-visible:outline-none"
          >
            <Logo markOnly size={26} />
          </Link>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}
