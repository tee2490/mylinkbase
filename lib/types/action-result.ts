// ผลลัพธ์ของ Server Action ที่ส่งกลับให้ฟอร์ม (docs/errors-and-validation.md)
export type ActionResult<TData = void, TField extends string = string> =
  | { ok: true; data: TData }
  | {
      ok: false;
      fieldErrors?: Partial<Record<TField, string[]>>;
      formError?: string;
    };
