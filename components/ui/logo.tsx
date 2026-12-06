import { cn } from "@/lib/cn";

type LogoProps = {
  size?: number;
  markOnly?: boolean;
  className?: string;
};

function LogoMark({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className="flex-none">
      <rect width="64" height="64" rx="16" className="fill-lime" />
      <rect x="14" y="14" width="26" height="9" rx="4.5" className="fill-forest" />
      <rect x="14" y="27.5" width="36" height="9" rx="4.5" className="fill-forest" />
      <rect x="14" y="41" width="36" height="9" rx="4.5" className="fill-forest" />
    </svg>
  );
}

export function Logo({ size = 32, markOnly, className }: LogoProps) {
  if (markOnly) {
    return (
      <span role="img" aria-label="Linkbase" className={cn("inline-flex", className)}>
        <LogoMark size={size} />
      </span>
    );
  }

  return (
    <span
      className={cn("inline-flex items-center gap-[0.32em] text-ink", className)}
      style={{ fontSize: Math.round(size * 0.9) }}
    >
      <LogoMark size={size} />
      <span className="font-display leading-none font-extrabold tracking-[-0.03em]">Linkbase</span>
    </span>
  );
}
