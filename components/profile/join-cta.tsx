import Link from "next/link";

import { Logo } from "@/components/ui/logo";

// ยังไม่มีหน้าปลายทาง — แสดงเป็นข้อความธรรมดาเพื่อไม่ให้มีลิงก์เสีย (plans/feat/public-profile.md)
const FOOTER_ITEMS = ["การตั้งค่าคุกกี้", "รายงาน", "ความเป็นส่วนตัว"];

export function JoinCta() {
  return (
    <div className="mt-12 flex flex-col items-center gap-3 text-center">
      <Link
        href="/sign-up"
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-action px-5 text-[15px] font-semibold text-on-action transition-opacity duration-150 hover:opacity-90 focus-visible:shadow-focus focus-visible:outline-none"
      >
        <Logo markOnly size={22} className="pointer-events-none" />
        สร้าง Linkbase ของคุณเอง
      </Link>
      <p className="flex flex-wrap justify-center gap-x-1 text-xs leading-4 text-ink-muted">
        {FOOTER_ITEMS.map((item, index) => (
          <span key={item} className="inline-flex items-center gap-1">
            {index > 0 ? <span aria-hidden="true">·</span> : null}
            <span className="px-2 py-3">{item}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
