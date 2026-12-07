"use client";

import { startTransition, useOptimistic, useRef, useState } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { deleteLink, toggleLinkVisibility } from "@/lib/actions/links";
import type { LinkItem } from "@/lib/data/links";

import { AddLinkDialog } from "./add-link-dialog";
import { DeleteLinkDialog } from "./delete-link-dialog";
import { LinkRow } from "./link-row";
import { LivePreview } from "./live-preview";

type DashboardEditorProps = {
  handle: string;
  links: LinkItem[];
};

type OptimisticAction = { type: "toggle"; id: string; enabled: boolean } | { type: "delete"; id: string };

function applyOptimistic(links: LinkItem[], action: OptimisticAction) {
  if (action.type === "delete") return links.filter((link) => link.id !== action.id);
  return links.map((link) => (link.id === action.id ? { ...link, enabled: action.enabled } : link));
}

const FALLBACK_ERROR = "ทำรายการไม่สำเร็จ กรุณาลองใหม่";

// แผงแก้ไข + ตัวอย่างสด (docs/ui.md → หน้า Dashboard) — ข้อมูลมาจาก Server Component ผ่าน props
// เพิ่ม/แก้ไข: action เรียก revalidatePath จึงได้ links ใหม่ทันที · เปิด-ปิด/ลบ: useOptimistic แล้วย้อนกลับเองถ้าล้มเหลว
export function DashboardEditor({ handle, links }: DashboardEditorProps) {
  const [optimisticLinks, dispatchOptimistic] = useOptimistic(links, applyOptimistic);
  const [addOpen, setAddOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<LinkItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Button ไม่ส่งต่อ ref — ห่อด้วย div แล้วโฟกัสปุ่มข้างใน
  const addButtonWrapperRef = useRef<HTMLDivElement>(null);

  function handleToggle(link: LinkItem, enabled: boolean) {
    setError(null);
    startTransition(async () => {
      dispatchOptimistic({ type: "toggle", id: link.id, enabled });
      const result = await toggleLinkVisibility(link.id, enabled);
      if (!result.ok) setError(result.formError ?? FALLBACK_ERROR);
    });
  }

  function handleDelete(link: LinkItem) {
    setPendingDelete(null);
    setError(null);
    // แถวที่ลบหายไป — ย้ายโฟกัสไปที่ปุ่มเพิ่มลิงก์แทน
    addButtonWrapperRef.current?.querySelector("button")?.focus();
    startTransition(async () => {
      dispatchOptimistic({ type: "delete", id: link.id });
      const result = await deleteLink(link.id);
      if (!result.ok) setError(result.formError ?? FALLBACK_ERROR);
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-[clamp(16px,2.5vw,40px)] p-[clamp(16px,3vw,32px)] pb-24 min-[700px]:flex-row min-[700px]:items-start min-[700px]:pb-[clamp(16px,3vw,32px)]">
      <main className="flex min-w-0 flex-col gap-6 rounded-[32px] bg-surface p-[clamp(20px,3vw,40px)] shadow-panel min-[700px]:max-w-[720px] min-[700px]:flex-[1_1_480px]">
        <h1 className="text-heading-lg text-ink">เนื้อหา</h1>

        <div className="flex min-w-0 items-center gap-4">
          <Avatar size="lg" name={handle} className="max-[699px]:size-16" />
          <p className="min-w-0 truncate text-[22px] leading-7 font-bold text-ink">{handle}</p>
        </div>

        <div ref={addButtonWrapperRef}>
          <Button size="lg" block onClick={() => setAddOpen(true)}>
            <Icon name="plus" />
            เพิ่มลิงก์
          </Button>
        </div>

        {error ? (
          <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
            {error}
          </p>
        ) : null}

        {optimisticLinks.length > 0 ? (
          <ul aria-label="ลิงก์ของคุณ" className="flex flex-col gap-3">
            {optimisticLinks.map((link) => (
              <li key={link.id} className="min-w-0">
                <LinkRow
                  link={link}
                  onToggle={(enabled) => handleToggle(link, enabled)}
                  onRequestDelete={() => setPendingDelete(link)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-line-strong px-4 py-12 text-center text-body text-ink-muted">
            ยังไม่มีลิงก์ เพิ่มลิงก์แรกของคุณ
          </p>
        )}
      </main>

      <LivePreview handle={handle} links={optimisticLinks} />

      <a
        href="#preview"
        className="fixed right-4 bottom-6 z-10 inline-flex min-h-12 items-center rounded-full bg-action px-5 text-[15px] font-semibold text-on-action shadow-float focus-visible:shadow-focus focus-visible:outline-none min-[700px]:hidden"
      >
        ดูตัวอย่าง
      </a>

      <AddLinkDialog open={addOpen} onClose={() => setAddOpen(false)} />
      <DeleteLinkDialog link={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={handleDelete} />
    </div>
  );
}
