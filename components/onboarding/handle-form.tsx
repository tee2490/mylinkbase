"use client";

import {
  useActionState,
  useEffect,
  useId,
  useState,
  useTransition,
} from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { TextField } from "@/components/ui/text-field";
import {
  checkHandleAvailability,
  setHandle,
  type HandleAvailability,
} from "@/lib/actions/onboarding";
import { cn } from "@/lib/cn";
import {
  getHandleFormatError,
  HANDLE_MAX_LENGTH,
  normalizeHandleInput,
} from "@/lib/validation/handle-rules";

const CHECK_DELAY_MS = 400;
const IDLE_HINT = "ชื่อนี้จะอยู่ในลิงก์ของคุณ เช่น linkbase.ee/nadia";

type CheckState =
  | { handle: string; result: HandleAvailability }
  | { handle: string; error: string };

type HandleFormProps = {
  handle: string;
  onHandleChange: (handle: string) => void;
  // true ระหว่างรอข้อมูลจากเซิร์ฟเวอร์ (Suspense fallback) — ฟอร์มจริงจะมาแทนที่ จึงห้ามรับ input ที่จะหายไป
  disabled?: boolean;
};

export function HandleForm({
  handle,
  onHandleChange,
  disabled = false,
}: HandleFormProps) {
  const [state, formAction, pending] = useActionState(setHandle, null);
  const [check, setCheck] = useState<CheckState | null>(null);
  const [, startTransition] = useTransition();
  const suggestionsLabelId = useId();

  const formatError = handle ? getHandleFormatError(handle) : null;
  const shouldCheck = handle.length > 0 && formatError === null;

  // ตรวจชื่อว่างหลังหยุดพิมพ์ — ผลที่กลับมาช้าแต่เป็นของค่าเก่าจะไม่ถูกใช้ (เทียบ check.handle กับ handle)
  useEffect(() => {
    if (!shouldCheck) return;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const response = await checkHandleAvailability(handle);
        setCheck(
          response.ok
            ? { handle, result: response.data }
            : {
                handle,
                error:
                  response.formError ??
                  response.fieldErrors?.handle?.[0] ??
                  "ตรวจสอบชื่อไม่สำเร็จ",
              },
        );
      });
    }, CHECK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [handle, shouldCheck]);

  const currentCheck = check?.handle === handle ? check : null;
  const serverResult =
    state && !state.ok && state.submittedHandle === handle ? state : null;
  const serverError = serverResult
    ? (serverResult.fieldErrors?.handle?.[0] ?? serverResult.formError)
    : undefined;

  const result =
    currentCheck && "result" in currentCheck ? currentCheck.result : null;
  const checkError =
    currentCheck && "error" in currentCheck ? currentCheck.error : undefined;
  const isTaken = result?.available === false;
  const error =
    formatError ??
    serverError ??
    checkError ??
    (isTaken ? `linkbase.ee/${handle} มีคนใช้แล้ว` : undefined);
  const isAvailable = !error && result?.available === true;
  const isChecking = shouldCheck && !currentCheck && !serverError;
  const suggestions = serverResult?.suggestions?.length
    ? serverResult.suggestions
    : (result?.suggestions ?? []);
  const marketingError = serverResult?.fieldErrors?.marketingOptIn?.[0];

  return (
    <form
      action={formAction}
      aria-label="เลือกชื่อผู้ใช้"
      noValidate
      className="mt-8"
    >
      <fieldset
        disabled={disabled}
        aria-busy={disabled || undefined}
        className="flex min-w-0 flex-col gap-4"
      >
        <TextField
          label="ชื่อผู้ใช้"
          name="handle"
          prefix="linkbase.ee/"
          placeholder="ชื่อของคุณ"
          value={handle}
          onChange={(event) =>
            onHandleChange(normalizeHandleInput(event.target.value))
          }
          error={error}
          hint={handle ? undefined : IDLE_HINT}
          maxLength={HANDLE_MAX_LENGTH}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />

        <p
          role="status"
          className={cn(
            "-mt-2 flex items-center gap-2 text-sm leading-5 font-semibold empty:hidden",
            isAvailable ? "text-success" : "text-ink-muted",
          )}
        >
          {isAvailable ? (
            <>
              <Icon name="check" size={18} strokeWidth={2.5} />
              linkbase.ee/{handle} ว่างอยู่ ใช้ได้เลย
            </>
          ) : isChecking ? (
            "กำลังตรวจสอบ…"
          ) : null}
        </p>

        {error && suggestions.length > 0 ? (
          <div className="-mt-1 flex flex-col gap-2">
            <p
              id={suggestionsLabelId}
              className="text-sm leading-5 text-ink-muted"
            >
              ชื่อที่ยังว่าง:
            </p>
            <div
              role="group"
              aria-labelledby={suggestionsLabelId}
              className="flex flex-wrap gap-2"
            >
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onHandleChange(suggestion)}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full bg-surface-muted px-4 text-[15px] font-semibold text-ink",
                    "transition duration-150 ease-[ease] hover:bg-surface-muted-hover focus-visible:shadow-focus focus-visible:outline-none",
                  )}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <label className="flex min-h-11 cursor-pointer items-start gap-3 pt-1 text-sm leading-[22px] text-ink-muted">
          <input
            type="checkbox"
            name="marketingOptIn"
            aria-invalid={marketingError ? true : undefined}
            className="mt-px size-5 flex-none cursor-pointer accent-action focus-visible:shadow-focus focus-visible:outline-none"
          />
          <span>
            รับข่าวสาร เคล็ดลับ และข้อเสนอจาก Linkbase ทางอีเมล (ยกเลิกได้ทุกเมื่อ)
          </span>
        </label>

        <Button
          type="submit"
          size="lg"
          shape="rounded"
          block
          disabled={!isAvailable || pending}
        >
          {pending ? "กำลังบันทึก…" : "ดำเนินการต่อ"}
        </Button>
      </fieldset>
    </form>
  );
}
