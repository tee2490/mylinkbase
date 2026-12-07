"use client";

import { useActionState, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { LinkCard } from "@/components/ui/link-card";
import { Toggle } from "@/components/ui/toggle";
import { updateLink, type LinkFormResult } from "@/lib/actions/links";
import type { LinkItem } from "@/lib/data/links";

import { LinkFields } from "./link-fields";
import { LinkRowMenu } from "./link-row-menu";

type LinkRowProps = {
  link: LinkItem;
  onToggle: (enabled: boolean) => void;
  onRequestDelete: () => void;
};

export function LinkRow({ link, onToggle, onRequestDelete }: LinkRowProps) {
  const [editing, setEditing] = useState(false);
  // คืนโฟกัสให้ปุ่ม ⋮ หลังออกจากโหมดแก้ไข (ref callback ทำงานตอนปุ่ม mount ใหม่)
  const focusMenuOnMount = useRef(false);

  function stopEditing() {
    focusMenuOnMount.current = true;
    setEditing(false);
  }

  if (editing) return <LinkEditForm link={link} onDone={stopEditing} />;

  return (
    <LinkCard
      title={link.title}
      meta={link.domain}
      enabled={link.enabled}
      toggle={
        <Toggle
          checked={link.enabled}
          onCheckedChange={onToggle}
          label={`แสดงลิงก์ ${link.title} บนหน้าโปรไฟล์`}
        />
      }
      actions={
        <LinkRowMenu
          linkTitle={link.title}
          onEdit={() => setEditing(true)}
          onDelete={onRequestDelete}
          buttonRef={(element) => {
            if (element && focusMenuOnMount.current) {
              focusMenuOnMount.current = false;
              element.focus();
            }
          }}
        />
      }
    />
  );
}

type LinkEditFormProps = {
  link: LinkItem;
  onDone: () => void;
};

// แก้ไขในแถว — กฎเดียวกับการเพิ่ม (updateLinkSchema) ช่องกรอกเป็น controlled เพื่อไม่ให้ค่าหายเมื่อ React reset ฟอร์มหลัง action
function LinkEditForm({ link, onDone }: LinkEditFormProps) {
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [state, formAction, pending] = useActionState(async (prev: LinkFormResult | null, formData: FormData) => {
    const result = await updateLink(prev, formData);
    if (result.ok) onDone();
    return result;
  }, null);
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  const formError = state && !state.ok ? state.formError : undefined;

  return (
    <form
      action={formAction}
      noValidate
      aria-label={`แก้ไขลิงก์ ${link.title}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDone();
      }}
      className="flex min-w-0 flex-col gap-4 rounded-xl border-2 border-ink bg-surface-card p-4"
    >
      {formError ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}
      <input type="hidden" name="linkId" value={link.id} />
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
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "กำลังบันทึก…" : "บันทึก"}
        </Button>
      </div>
    </form>
  );
}
