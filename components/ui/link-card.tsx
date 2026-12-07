import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Icon, type IconName } from "./icon";

type LinkCardProps = {
  title: string;
  // บรรทัดเมตาใต้ชื่อ เช่น โดเมนของลิงก์
  meta?: string;
  icon?: IconName;
  enabled?: boolean;
  // ท้ายแถว: Toggle และปุ่มเมนู ⋮ (ส่งมาจากฟีเจอร์ — ui ไม่ import จาก components/<feature>/)
  toggle?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

// แถวแก้ไขลิงก์ใน Dashboard (docs/ui.md → LinkCard)
export function LinkCard({ title, meta, icon = "link", enabled = true, toggle, actions, className }: LinkCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl border border-line bg-surface-card py-3 pr-2 pl-3 min-[700px]:gap-4 min-[700px]:py-4 min-[700px]:pr-4 min-[700px]:pl-5",
        className,
      )}
    >
      <span
        className={cn(
          "grid size-10 flex-none place-items-center rounded-md bg-surface-muted text-ink shadow-xs min-[700px]:size-12",
          !enabled && "opacity-50",
        )}
      >
        <Icon name={icon} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p
          className={cn(
            "line-clamp-2 text-[17px] leading-6 font-semibold break-words lg:truncate",
            enabled ? "text-ink" : "text-ink-muted",
          )}
        >
          {title}
        </p>
        {meta ? <p className="truncate text-sm text-ink-muted">{meta}</p> : null}
      </div>
      {toggle || actions ? (
        <div className="flex flex-none items-center gap-2">
          {toggle}
          {actions}
        </div>
      ) : null}
    </div>
  );
}
