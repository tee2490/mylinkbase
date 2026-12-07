"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { createLink, type LinkFormResult } from "@/lib/actions/links";

import { LinkFields } from "./link-fields";

type AddLinkDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AddLinkDialog({ open, onClose }: AddLinkDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="เพิ่มลิงก์" description="ใส่ชื่อที่จะแสดงบนปุ่ม และ URL ปลายทาง">
      {/* mount ใหม่ทุกครั้งที่เปิด — ฟอร์มและ error จากครั้งก่อนจึงถูกล้าง */}
      {open ? <AddLinkForm onDone={onClose} /> : null}
    </Dialog>
  );
}

function AddLinkForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [state, formAction, pending] = useActionState(async (prev: LinkFormResult | null, formData: FormData) => {
    const result = await createLink(prev, formData);
    if (result.ok) onDone();
    return result;
  }, null);
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  const formError = state && !state.ok ? state.formError : undefined;

  return (
    <form action={formAction} noValidate aria-label="เพิ่มลิงก์ใหม่" className="flex flex-col gap-4">
      {formError ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}
      <LinkFields
        title={title}
        url={url}
        onTitleChange={setTitle}
        onUrlChange={setUrl}
        errors={fieldErrors}
        autoFocus
      />
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onDone} disabled={pending}>
          ยกเลิก
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังเพิ่ม…" : "เพิ่มลิงก์"}
        </Button>
      </div>
    </form>
  );
}
