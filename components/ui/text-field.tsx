import { useId, type ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

type TextFieldProps = Omit<ComponentPropsWithoutRef<"input">, "prefix"> & {
  label?: string;
  prefix?: string;
  hint?: string;
  error?: string;
};

export function TextField({
  label,
  prefix,
  hint,
  error,
  id,
  className,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-msg`;
  const message = error ?? hint;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {label ? (
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
        </label>
      ) : null}
      <div
        className={cn(
          "flex h-14 min-w-0 items-center rounded-md border-2 border-transparent bg-surface-muted px-4 transition duration-150 ease-[ease]",
          "hover:bg-surface-muted-hover focus-within:border-ink focus-within:bg-surface",
          error && "border-danger",
        )}
      >
        {prefix ? (
          <span className="mr-0.5 whitespace-nowrap text-base text-ink-muted">{prefix}</span>
        ) : null}
        <input
          {...inputProps}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="h-full w-full min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-muted"
        />
      </div>
      {message ? (
        <p
          id={messageId}
          className={cn("text-[13px] leading-[18px]", error ? "text-danger" : "text-ink-muted")}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
