"use client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { LinkItem } from "@/lib/data/links";

type DeleteLinkDialogProps = {
  link: LinkItem | null;
  onCancel: () => void;
  onConfirm: (link: LinkItem) => void;
};

// ยืนยันก่อนลบ — ปุ่มลบใช้ primary เพราะระบบยังไม่มี variant สำหรับการกระทำอันตราย (docs/ui.md)
export function DeleteLinkDialog({ link, onCancel, onConfirm }: DeleteLinkDialogProps) {
  return (
    <Dialog
      open={link !== null}
      onClose={onCancel}
      title="ลบลิงก์นี้?"
      description={
        link ? (
          <>
            <strong className="font-semibold break-words text-ink">{link.title}</strong> จะถูกลบถาวร
            และหายจากหน้าโปรไฟล์ของคุณ
          </>
        ) : null
      }
    >
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} autoFocus>
          ยกเลิก
        </Button>
        <Button onClick={() => link && onConfirm(link)}>ลบลิงก์</Button>
      </div>
    </Dialog>
  );
}
