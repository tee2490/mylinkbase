import { TextField } from "@/components/ui/text-field";
import type { LinkField } from "@/lib/validation/link";

type LinkFieldsProps = {
  title: string;
  url: string;
  onTitleChange: (value: string) => void;
  onUrlChange: (value: string) => void;
  errors?: Partial<Record<LinkField, string[]>>;
  autoFocus?: boolean;
};

// ช่องกรอกชื่อ + URL ที่ใช้ร่วมกันทั้งตอนเพิ่ม (Dialog) และแก้ไขในแถว — ไม่ใส่ maxLength ให้ข้อความ error ของ Zod เป็นตัวบอกกฎ
export function LinkFields({ title, url, onTitleChange, onUrlChange, errors, autoFocus }: LinkFieldsProps) {
  return (
    <>
      <TextField
        label="ชื่อลิงก์"
        name="title"
        placeholder="เช่น ช่อง YouTube ของฉัน"
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        required
        autoFocus={autoFocus}
        error={errors?.title?.[0]}
      />
      <TextField
        label="URL"
        name="url"
        type="url"
        inputMode="url"
        placeholder="https://"
        autoComplete="url"
        value={url}
        onChange={(event) => onUrlChange(event.target.value)}
        required
        error={errors?.url?.[0]}
      />
    </>
  );
}
