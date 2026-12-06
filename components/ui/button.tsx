import type { ComponentPropsWithoutRef } from "react";
import Link from "next/link";

import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  secondary: "bg-surface-muted text-ink hover:bg-surface-muted-hover",
  outline: "bg-surface text-ink border-line-strong hover:bg-surface-muted",
  ghost: "bg-transparent text-ink hover:bg-surface-muted",
  brand: "bg-forest text-lime hover:brightness-[1.07]",
  lime: "bg-lime text-forest hover:brightness-[1.07]",
  orchid: "bg-orchid text-maroon hover:brightness-[1.07]",
} as const;

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-12 px-6 text-base",
  lg: "h-14 px-8 text-lg",
} as const;

export type ButtonVariant = keyof typeof variants;

type ButtonStyleProps = {
  variant?: ButtonVariant;
  size?: keyof typeof sizes;
  shape?: "pill" | "rounded";
  block?: boolean;
};

type ButtonProps = ButtonStyleProps &
  (
    | ({ href?: undefined } & ComponentPropsWithoutRef<"button">)
    | ({ href: string } & Omit<ComponentPropsWithoutRef<typeof Link>, "href">)
  );

function buttonClassName({
  variant = "primary",
  size = "md",
  shape = "pill",
  block,
  className,
}: ButtonStyleProps & { className?: string }) {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap border border-transparent font-semibold leading-none",
    "transition duration-150 ease-[ease] active:scale-[.98]",
    "focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
    shape === "pill" ? "rounded-full" : "rounded-md",
    variants[variant],
    sizes[size],
    block && "flex w-full",
    className,
  );
}

export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant, size, shape, block, className, ...linkProps } = props;
    return (
      <Link
        {...linkProps}
        className={buttonClassName({ variant, size, shape, block, className })}
      />
    );
  }

  const { variant, size, shape, block, className, type = "button", ...buttonProps } = props;
  return (
    <button
      {...buttonProps}
      type={type}
      className={buttonClassName({ variant, size, shape, block, className })}
    />
  );
}
