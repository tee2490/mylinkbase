import { cn } from "@/lib/cn";

const sizes = { xs: 32, sm: 48, md: 64, lg: 96, xl: 120 } as const;

type AvatarProps = {
  name?: string;
  size?: keyof typeof sizes;
  className?: string;
};

// ยังไม่รองรับรูปจริง (src) — แสดง silhouette ตามสถานะ "ไม่มีรูป" ใน docs/ui.md
export function Avatar({ name, size = "md", className }: AvatarProps) {
  const px = sizes[size];
  return (
    <span
      role="img"
      aria-label={name ?? "รูปโปรไฟล์"}
      className={cn("inline-block flex-none overflow-hidden rounded-full bg-line-strong", className)}
      style={{ width: px, height: px }}
    >
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden className="fill-surface-card">
        <circle cx="32" cy="25" r="11" />
        <path d="M10 60c2-12 11-19 22-19s20 7 22 19z" />
      </svg>
    </span>
  );
}
