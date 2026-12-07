import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export const emailSchema = z
  .string({ error: "กรุณากรอกอีเมล" })
  .trim()
  .toLowerCase()
  .min(1, "กรุณากรอกอีเมล")
  .max(254, "อีเมลยาวเกินไป")
  .pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง"));

export const passwordSchema = z
  .string({ error: "กรุณากรอกรหัสผ่าน" })
  .min(PASSWORD_MIN_LENGTH, `รหัสผ่านต้องมีอย่างน้อย ${PASSWORD_MIN_LENGTH} ตัวอักษร`)
  .max(PASSWORD_MAX_LENGTH, `รหัสผ่านต้องไม่เกิน ${PASSWORD_MAX_LENGTH} ตัวอักษร`);

export const signUpSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string({ error: "กรุณายืนยันรหัสผ่าน" }).min(1, "กรุณายืนยันรหัสผ่าน"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "รหัสผ่านไม่ตรงกัน",
  });

// ตอนเข้าสู่ระบบไม่ตรวจความยาวขั้นต่ำ — บอกแค่ว่าข้อมูลไม่ถูกต้อง ไม่บอกกฎของรหัสผ่าน
export const signInSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: "กรุณากรอกรหัสผ่าน" })
    .min(1, "กรุณากรอกรหัสผ่าน")
    .max(PASSWORD_MAX_LENGTH, "อีเมลหรือรหัสผ่านไม่ถูกต้อง"),
});

export type SignUpField = keyof z.input<typeof signUpSchema>;
export type SignInField = keyof z.input<typeof signInSchema>;
