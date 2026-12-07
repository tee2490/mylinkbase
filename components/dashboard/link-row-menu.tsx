"use client";

import { useEffect, useId, useRef, useState, type Ref } from "react";

import { Icon } from "@/components/ui/icon";

type LinkRowMenuProps = {
  linkTitle: string;
  onEdit: () => void;
  onDelete: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
};

const itemClassName =
  "flex min-h-11 w-full items-center rounded-md px-3 text-left text-body text-ink hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none";

// เมนู ⋮ ของ LinkCard แบบ disclosure (รูปแบบเดียวกับ UserMenu) — Dropdown ยังไม่มีสเปกใน docs/ui.md
export function LinkRowMenu({ linkTitle, onEdit, onDelete, buttonRef }: LinkRowMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        containerRef.current?.querySelector<HTMLButtonElement>("button[aria-expanded]")?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function choose(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`ตัวเลือกของลิงก์ ${linkTitle}`}
        title="ตัวเลือกเพิ่มเติม"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="relative inline-grid size-8 flex-none place-items-center rounded-full text-ink-muted transition duration-150 ease-[ease] before:absolute before:-inset-1.5 hover:bg-surface-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
      >
        <Icon name="more" size={16} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-10 mt-2 w-40 rounded-lg bg-surface-card p-2 text-ink shadow-float"
      >
        <button type="button" className={itemClassName} onClick={() => choose(onEdit)}>
          แก้ไข
        </button>
        <button type="button" className={itemClassName} onClick={() => choose(onDelete)}>
          ลบ
        </button>
      </div>
    </div>
  );
}
