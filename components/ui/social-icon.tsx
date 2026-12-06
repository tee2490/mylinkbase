import { cn } from "@/lib/cn";

import { Icon, type IconName } from "./icon";

const variants = {
  plain: "size-11 text-ink hover:bg-surface-muted",
  solid: "size-14 bg-ink text-surface",
} as const;

type SocialIconProps = {
  icon: IconName;
  label: string;
  href?: string;
  variant?: keyof typeof variants;
  className?: string;
};

export function SocialIcon({ icon, label, href = "#", variant = "plain", className }: SocialIconProps) {
  const isExternal = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={cn(
        "inline-grid flex-none place-items-center rounded-full transition duration-150 ease-[ease] hover:scale-[1.06]",
        "focus-visible:outline-none focus-visible:shadow-focus",
        variants[variant],
        className,
      )}
    >
      <Icon name={icon} size={26} />
    </a>
  );
}
