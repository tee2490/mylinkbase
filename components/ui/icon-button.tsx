import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

import { Icon, type IconName } from "./icon";

const variants = {
  muted: "bg-surface-muted text-ink hover:bg-surface-muted-hover",
  plain: "bg-transparent text-ink-muted hover:bg-surface-muted hover:text-ink",
  raised: "bg-surface-card text-ink shadow-card hover:shadow-raised",
  inverse: "bg-action text-on-action",
} as const;

const sizes = {
  sm: "size-8 before:absolute before:-inset-1.5",
  md: "size-10",
  lg: "size-14",
} as const;

const iconSizes = { sm: 16, md: 20, lg: 22 } as const;

type IconButtonProps = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
  icon: IconName;
  label: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function IconButton({
  icon,
  label,
  variant = "muted",
  size = "md",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-grid flex-none place-items-center rounded-full transition duration-150 ease-[ease]",
        "focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      <Icon name={icon} size={iconSizes[size]} />
    </button>
  );
}
