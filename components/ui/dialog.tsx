"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

// Modal ด้วย <dialog> + showModal(): เบราว์เซอร์กักโฟกัสไว้ในกล่อง ทำให้ส่วนอื่น inert
// และคืนโฟกัสให้ปุ่มที่เปิดเมื่อปิด — ยังไม่มีสเปกใน docs/ui.md จึงใช้โทเคนที่มีอยู่
export function Dialog({ open, onClose, title, description, children, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Esc → event cancel: ให้ state ของ React เป็นตัวปิด
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // คลิกฉากหลัง (target เป็นตัว dialog เอง ไม่ใช่เนื้อหาข้างใน)
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "m-auto w-[min(480px,calc(100vw-32px))] max-w-none rounded-3xl bg-surface p-0 text-ink shadow-float backdrop:bg-backdrop/70",
        className,
      )}
    >
      <div className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-2">
          <h2 id={titleId} className="text-heading-md text-ink">
            {title}
          </h2>
          {description ? (
            <div id={descriptionId} className="text-body text-ink-muted">
              {description}
            </div>
          ) : null}
        </div>
        {children}
      </div>
    </dialog>
  );
}
