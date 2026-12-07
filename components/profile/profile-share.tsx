"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { LinkButton } from "@/components/ui/link-button";

type PublicLink = { id: string; title: string; href: string };

const COPY_FAILED = "คัดลอกไม่สำเร็จ";
const TOAST_MS = 2200;

const ToastContext = createContext<(message: string) => void>(() => {});

// คัดลอกลงคลิปบอร์ด — คืน false เมื่อเบราว์เซอร์ไม่อนุญาต (ไม่ใช่ HTTPS / สิทธิ์ถูกปฏิเสธ)
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ผู้ให้ Toast "คัดลอกแล้ว" (docs/ui.md §4) — role="status" ให้ screen reader อ่าน
export function ProfileToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(next: string) {
    setMessage(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), TOAST_MS);
  }

  return (
    <ToastContext value={show}>
      {children}
      <p
        role="status"
        className={
          message
            ? "fixed bottom-6 left-1/2 z-10 w-max max-w-[calc(100vw-48px)] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-center text-sm leading-5 font-medium text-surface shadow-float"
            : "sr-only"
        }
      >
        {message}
      </p>
    </ToastContext>
  );
}

export function ProfileShareButton({ handle }: { handle: string }) {
  const toast = use(ToastContext);

  async function share() {
    const ok = await copyText(`${window.location.origin}/user/${handle}`);
    toast(ok ? `คัดลอก linkbase.ee/${handle} แล้ว` : COPY_FAILED);
  }

  return <IconButton icon="share" label="แชร์โปรไฟล์นี้" variant="raised" className="size-11" onClick={share} />;
}

// href ทุกตัวผ่าน toSafeHref ฝั่ง Server มาแล้ว (docs/security.md)
export function ProfileLinkList({ handle, links }: { handle: string; links: PublicLink[] }) {
  const toast = use(ToastContext);

  async function copyLink(link: PublicLink) {
    const ok = await copyText(link.href);
    toast(ok ? `คัดลอกลิงก์ "${link.title}" แล้ว` : COPY_FAILED);
  }

  return (
    <nav aria-label={`ลิงก์ของ @${handle}`} className="mt-8">
      <ul className="flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.id}>
            <LinkButton
              title={link.title}
              href={link.href}
              onMore={() => copyLink(link)}
              moreLabel={`คัดลอกลิงก์ ${link.title}`}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
