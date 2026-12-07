import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  emailSchema,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  passwordSchema,
  signInSchema,
  signUpSchema,
} from "./auth";

// อ่าน error ในรูปเดียวกับที่ Server Action ส่งกลับให้ฟอร์ม (lib/actions/auth.ts)
function fieldErrorsOf(result: { success: boolean; error?: z.ZodError }) {
  if (result.success || !result.error) return {};
  return z.flattenError(result.error).fieldErrors as Record<string, string[] | undefined>;
}

function messagesOf(result: { success: boolean; error?: z.ZodError }) {
  return result.error?.issues.map((issue) => issue.message) ?? [];
}

describe("emailSchema", () => {
  it("ตัดช่องว่างหัวท้ายและแปลงเป็นตัวพิมพ์เล็ก", () => {
    expect(emailSchema.parse("  Nadia@Example.COM ")).toBe("nadia@example.com");
  });

  it("รับอีเมลที่ยาว 254 ตัวอักษรพอดี", () => {
    const email = `${"a".repeat(248)}@b.com`;
    expect(email).toHaveLength(254);
    expect(emailSchema.safeParse(email).success).toBe(true);
  });

  it("ปฏิเสธค่าว่างด้วยข้อความ 'กรุณากรอกอีเมล'", () => {
    expect(messagesOf(emailSchema.safeParse(""))).toEqual(["กรุณากรอกอีเมล"]);
  });

  it("ถือว่ามีแต่ช่องว่างเป็นค่าว่าง", () => {
    expect(messagesOf(emailSchema.safeParse("   "))).toEqual(["กรุณากรอกอีเมล"]);
  });

  it("ปฏิเสธค่าที่ไม่ใช่ข้อความ (เช่น null จาก formData.get) ด้วยข้อความ 'กรุณากรอกอีเมล'", () => {
    expect(messagesOf(emailSchema.safeParse(null))).toEqual(["กรุณากรอกอีเมล"]);
  });

  it("ปฏิเสธอีเมลที่ยาวเกิน 254 ตัวอักษร", () => {
    const email = `${"a".repeat(249)}@b.com`;
    expect(email).toHaveLength(255);
    expect(messagesOf(emailSchema.safeParse(email))).toEqual(["อีเมลยาวเกินไป"]);
  });

  it.each(["not-an-email", "nadia@", "@example.com", "nadia example@example.com"])(
    "ปฏิเสธรูปแบบที่ไม่ใช่อีเมล: %s",
    (value) => {
      expect(messagesOf(emailSchema.safeParse(value))).toEqual(["รูปแบบอีเมลไม่ถูกต้อง"]);
    },
  );
});

describe("passwordSchema", () => {
  it(`รับรหัสผ่านที่ยาว ${PASSWORD_MIN_LENGTH} ตัวอักษรพอดี`, () => {
    expect(passwordSchema.safeParse("x".repeat(PASSWORD_MIN_LENGTH)).success).toBe(true);
  });

  it(`รับรหัสผ่านที่ยาว ${PASSWORD_MAX_LENGTH} ตัวอักษรพอดี`, () => {
    expect(passwordSchema.safeParse("x".repeat(PASSWORD_MAX_LENGTH)).success).toBe(true);
  });

  it("ไม่ตัดช่องว่างของรหัสผ่าน", () => {
    expect(passwordSchema.parse("  pass word  ")).toBe("  pass word  ");
  });

  it("ปฏิเสธรหัสผ่านที่สั้นกว่า 8 ตัวอักษร", () => {
    expect(messagesOf(passwordSchema.safeParse("1234567"))).toEqual([
      "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร",
    ]);
  });

  it("ปฏิเสธรหัสผ่านที่ยาวเกิน 128 ตัวอักษร", () => {
    expect(messagesOf(passwordSchema.safeParse("x".repeat(PASSWORD_MAX_LENGTH + 1)))).toEqual([
      "รหัสผ่านต้องไม่เกิน 128 ตัวอักษร",
    ]);
  });

  it("ปฏิเสธค่าที่ไม่ใช่ข้อความด้วยข้อความ 'กรุณากรอกรหัสผ่าน'", () => {
    expect(messagesOf(passwordSchema.safeParse(null))).toEqual(["กรุณากรอกรหัสผ่าน"]);
  });
});

describe("signUpSchema", () => {
  it("รับข้อมูลที่ถูกต้องและคืนอีเมลที่ปรับรูปแล้ว", () => {
    const result = signUpSchema.parse({
      email: "Nadia@Example.com",
      password: "correct-horse-9",
      confirmPassword: "correct-horse-9",
    });
    expect(result).toEqual({
      email: "nadia@example.com",
      password: "correct-horse-9",
      confirmPassword: "correct-horse-9",
    });
  });

  it("แจ้ง 'รหัสผ่านไม่ตรงกัน' ที่ช่อง confirmPassword เมื่อรหัสผ่านไม่ตรงกัน", () => {
    const errors = fieldErrorsOf(
      signUpSchema.safeParse({
        email: "nadia@example.com",
        password: "correct-horse-9",
        confirmPassword: "correct-horse-8",
      }),
    );
    expect(errors).toEqual({ confirmPassword: ["รหัสผ่านไม่ตรงกัน"] });
  });

  it("แจ้งทั้งรหัสผ่านสั้นเกินและไม่ตรงกันพร้อมกัน (1234567 / 12345678)", () => {
    const errors = fieldErrorsOf(
      signUpSchema.safeParse({
        email: "nadia@example.com",
        password: "1234567",
        confirmPassword: "12345678",
      }),
    );
    expect(errors).toEqual({
      password: ["รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"],
      confirmPassword: ["รหัสผ่านไม่ตรงกัน"],
    });
  });

  it("แจ้ง error ทุกช่องเมื่อฟอร์มว่าง (ค่า null จาก formData.get)", () => {
    const errors = fieldErrorsOf(
      signUpSchema.safeParse({ email: null, password: null, confirmPassword: null }),
    );
    expect(errors).toEqual({
      email: ["กรุณากรอกอีเมล"],
      password: ["กรุณากรอกรหัสผ่าน"],
      confirmPassword: ["กรุณายืนยันรหัสผ่าน"],
    });
  });

  it("แจ้ง 'กรุณายืนยันรหัสผ่าน' เมื่อช่องยืนยันเป็นค่าว่าง", () => {
    const errors = fieldErrorsOf(
      signUpSchema.safeParse({
        email: "nadia@example.com",
        password: "correct-horse-9",
        confirmPassword: "",
      }),
    );
    expect(errors.confirmPassword?.[0]).toBe("กรุณายืนยันรหัสผ่าน");
  });
});

describe("signInSchema", () => {
  it("รับข้อมูลที่ถูกต้องและคืนอีเมลที่ปรับรูปแล้ว", () => {
    expect(signInSchema.parse({ email: " Nadia@Example.com", password: "correct-horse-9" })).toEqual({
      email: "nadia@example.com",
      password: "correct-horse-9",
    });
  });

  it("ไม่ตรวจความยาวขั้นต่ำของรหัสผ่าน (ไม่บอกกฎรหัสผ่านตอนเข้าสู่ระบบ)", () => {
    expect(signInSchema.safeParse({ email: "nadia@example.com", password: "1" }).success).toBe(true);
  });

  it("แจ้ง 'กรุณากรอกรหัสผ่าน' เมื่อรหัสผ่านว่าง", () => {
    const errors = fieldErrorsOf(signInSchema.safeParse({ email: "nadia@example.com", password: "" }));
    expect(errors).toEqual({ password: ["กรุณากรอกรหัสผ่าน"] });
  });

  it("ปฏิเสธรหัสผ่านที่ยาวเกิน 128 ตัวอักษรด้วยข้อความทั่วไป", () => {
    const errors = fieldErrorsOf(
      signInSchema.safeParse({ email: "nadia@example.com", password: "x".repeat(PASSWORD_MAX_LENGTH + 1) }),
    );
    expect(errors).toEqual({ password: ["อีเมลหรือรหัสผ่านไม่ถูกต้อง"] });
  });

  it("ปฏิเสธอีเมลที่ไม่ถูกรูปแบบ", () => {
    const errors = fieldErrorsOf(signInSchema.safeParse({ email: "nadia", password: "correct-horse-9" }));
    expect(errors).toEqual({ email: ["รูปแบบอีเมลไม่ถูกต้อง"] });
  });
});
