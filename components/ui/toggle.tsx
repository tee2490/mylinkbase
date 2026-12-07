import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

type ToggleProps = Omit<ComponentPropsWithoutRef<"button">, "onChange" | "children" | "role"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  // จำเป็น — สวิตช์ไม่มีข้อความในตัว (docs/ui.md → Toggle)
  label: string;
};

export function Toggle({ checked, onCheckedChange, label, className, ...props }: ToggleProps) {
  return (
    <button
      {...props}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-7 w-12 flex-none rounded-full transition-colors duration-200 ease-[ease] before:absolute before:-inset-x-0.5 before:-inset-y-2",
        "focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45",
        checked ? "bg-success" : "bg-line-strong",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[3px] left-[3px] size-[22px] rounded-full bg-paper shadow-xs transition-transform duration-200 ease-[ease]",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}
