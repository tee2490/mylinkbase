import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { IconButton } from "./icon-button";
import { Logo } from "./logo";

type PhoneFrameProps = {
  children: ReactNode;
  width?: number | string;
  // false = ซ่อนส่วนท้าย
  footer?: ReactNode | false;
  className?: string;
};

export function PhoneFrame({ children, width, footer, className }: PhoneFrameProps) {
  return (
    <aside
      aria-label="ตัวอย่างหน้าโปรไฟล์"
      className={cn(
        "flex min-h-[560px] w-80 max-w-full flex-col overflow-hidden rounded-3xl bg-surface-canvas p-4 shadow-float",
        className,
      )}
      style={width !== undefined ? { width } : undefined}
    >
      <div className="mb-6 flex items-center justify-between">
        <span className="grid size-8 place-items-center rounded-full bg-surface-card shadow-card">
          <Logo markOnly size={20} />
        </span>
        <IconButton icon="share" label="แชร์โปรไฟล์" variant="raised" size="sm" tabIndex={-1} />
      </div>
      <div className="flex flex-1 flex-col gap-3">{children}</div>
      {footer !== false ? (
        <div className="mt-auto pt-6 text-center text-[11px] leading-[14px] text-ink-muted">
          {footer ?? "รายงาน · ความเป็นส่วนตัว"}
        </div>
      ) : null}
    </aside>
  );
}
