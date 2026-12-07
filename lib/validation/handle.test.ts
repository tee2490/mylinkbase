import { describe, expect, it } from "vitest";
import { z } from "zod";

import { handleSchema, setHandleSchema } from "./handle";
import { HANDLE_RULES_TEXT } from "./handle-rules";

// อ่าน error ในรูปเดียวกับที่ Server Action ส่งกลับให้ฟอร์ม (lib/actions/onboarding.ts)
function fieldErrorsOf(result: { success: boolean; error?: z.ZodError }) {
  if (result.success || !result.error) return {};
  return z.flattenError(result.error).fieldErrors as Record<string, string[] | undefined>;
}

function messagesOf(result: { success: boolean; error?: z.ZodError }) {
  return result.error?.issues.map((issue) => issue.message) ?? [];
}

describe("handleSchema", () => {
  it("ตัดช่องว่างหัวท้ายและแปลงเป็นตัวพิมพ์เล็ก", () => {
    expect(handleSchema.parse("  Nadia_Makes ")).toBe("nadia_makes");
  });

  it("รับชื่อที่มีขีดกลางและตัวเลข", () => {
    expect(handleSchema.parse("shop-2026")).toBe("shop-2026");
  });

  it("ปฏิเสธชื่อที่สั้นกว่า 3 ตัวอักษร", () => {
    expect(messagesOf(handleSchema.safeParse("ab"))).toEqual(["ต้องมีอย่างน้อย 3 ตัวอักษร"]);
  });

  it("ปฏิเสธชื่อที่มีจุด", () => {
    expect(messagesOf(handleSchema.safeParse("nadia.makes"))).toEqual([HANDLE_RULES_TEXT]);
  });

  it("ปฏิเสธช่องว่างตรงกลางชื่อ", () => {
    expect(messagesOf(handleSchema.safeParse("a b"))).toEqual([HANDLE_RULES_TEXT]);
  });

  it("ค่าที่มีแต่ช่องว่างถือว่าไม่ได้กรอก", () => {
    expect(messagesOf(handleSchema.safeParse("   "))).toEqual(["กรุณากรอกชื่อผู้ใช้"]);
  });

  it.each([null, undefined, 123])("ปฏิเสธค่าที่ไม่ใช่ข้อความ (%s)", (value) => {
    expect(messagesOf(handleSchema.safeParse(value))).toEqual(["กรุณากรอกชื่อผู้ใช้"]);
  });
});

describe("setHandleSchema", () => {
  it("checkbox ที่ติ๊ก (\"on\") เป็น true", () => {
    expect(setHandleSchema.parse({ handle: "nadia", marketingOptIn: "on" })).toEqual({
      handle: "nadia",
      marketingOptIn: true,
    });
  });

  it("checkbox ที่ไม่ได้ติ๊ก (formData.get คืน null) เป็น false", () => {
    expect(setHandleSchema.parse({ handle: "nadia", marketingOptIn: null }).marketingOptIn).toBe(false);
  });

  it("ไม่มีฟิลด์ marketingOptIn เป็น false", () => {
    expect(setHandleSchema.parse({ handle: "nadia" }).marketingOptIn).toBe(false);
  });

  it("ปฏิเสธค่า marketingOptIn อื่นนอกจาก \"on\"", () => {
    const result = setHandleSchema.safeParse({ handle: "nadia", marketingOptIn: "yes" });
    expect(result.success).toBe(false);
    expect(fieldErrorsOf(result).marketingOptIn).toBeDefined();
  });

  it("ส่ง error ของชื่อผู้ใช้กลับเป็น fieldErrors.handle", () => {
    const result = setHandleSchema.safeParse({ handle: "a b", marketingOptIn: null });
    expect(fieldErrorsOf(result).handle).toEqual([HANDLE_RULES_TEXT]);
  });
});
