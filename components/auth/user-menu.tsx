"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { signOutAction } from "@/lib/actions/auth";

type UserMenuProps = {
  email: string;
  // ชื่อที่ใช้สร้างอักษรย่อของ Avatar (handle ถ้ามี)
  name?: string;
};

const itemClassName =
  "flex min-h-11 w-full items-center rounded-md px-3 text-left text-body text-ink hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none";

// เมนูบัญชีแบบ disclosure (ปุ่ม + แผง) — Dropdown ยังไม่มีสเปกใน docs/ui.md จึงใช้โทเคนที่มีอยู่
export function UserMenu({ email, name }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="เมนูบัญชี"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="inline-grid size-11 place-items-center rounded-full focus-visible:shadow-focus focus-visible:outline-none"
      >
        <Avatar size="xs" name={name ?? email} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 z-10 mt-2 w-64 max-w-[calc(100vw-40px)] rounded-lg bg-surface-card p-2 text-ink shadow-float"
      >
        <p className="truncate px-3 py-2 text-body-sm text-ink-muted" title={email}>
          {email}
        </p>
        <div className="my-1 border-t border-line" />
        <Link href="/dashboard" className={itemClassName} onClick={() => setOpen(false)}>
          แดชบอร์ด
        </Link>
        <form action={signOutAction}>
          <button type="submit" className={itemClassName}>
            ออกจากระบบ
          </button>
        </form>
      </div>
    </div>
  );
}
