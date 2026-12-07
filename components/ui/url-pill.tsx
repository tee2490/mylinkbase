import { cn } from "@/lib/cn";

import { IconButton } from "./icon-button";

type UrlPillProps = {
  url: string;
  // ไม่ส่ง = ไม่แสดงปุ่มแชร์ (เช่น ตัวอย่างในหน้า Welcome)
  onShare?: () => void;
  className?: string;
};

export function UrlPill({ url, onShare, className }: UrlPillProps) {
  return (
    <div
      className={cn(
        "inline-flex h-12 max-w-full min-w-0 items-center gap-3 rounded-full bg-surface-muted pl-4 text-[17px] font-medium text-ink",
        onShare ? "pr-2" : "pr-4",
        className,
      )}
    >
      <span className="min-w-0 truncate">{url}</span>
      {onShare ? <IconButton icon="share" label="แชร์ลิงก์" variant="plain" size="sm" onClick={onShare} /> : null}
    </div>
  );
}
