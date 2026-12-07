import { cn } from "@/lib/cn";

import { IconButton } from "./icon-button";

type LinkButtonProps = {
  title: string;
  // ไม่ส่ง href = การ์ดตัวอย่าง (เช่นใน PhoneFrame) ที่ไม่นำทาง
  href?: string;
  // false = ซ่อนปุ่ม ⋮
  onMore?: false | (() => void);
  // ป้ายของปุ่ม ⋮ — ระบุการกระทำจริงเมื่อมี (เช่น "คัดลอกลิงก์ …")
  moreLabel?: string;
  className?: string;
};

export function LinkButton({ title, href, onMore, moreLabel = "ตัวเลือกเพิ่มเติม", className }: LinkButtonProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-14 items-center rounded-lg bg-surface-card px-[52px] py-2 text-ink shadow-card",
        "transition duration-150 ease-[ease] hover:-translate-y-px hover:scale-[1.01] hover:shadow-raised",
        className,
      )}
    >
      {href ? (
        <a
          href={href}
          // ลิงก์ของผู้ใช้ชี้ออกนอกแอปเสมอ (docs/security.md)
          target="_blank"
          rel="noopener noreferrer"
          aria-label={title}
          className="absolute inset-0 z-[1] rounded-[inherit] focus-visible:outline-none focus-visible:shadow-focus"
        />
      ) : null}
      <span className="flex-1 text-center text-base leading-[22px] font-semibold">{title}</span>
      {onMore !== false ? (
        <IconButton
          icon="more"
          label={moreLabel}
          variant="plain"
          size="sm"
          onClick={onMore}
          className="absolute top-1/2 right-2 z-[2] -mt-4"
        />
      ) : null}
    </div>
  );
}
