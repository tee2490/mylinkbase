import { z } from "zod";

import { LINK_TITLE_MAX_LENGTH, LINK_URL_MAX_LENGTH } from "./link-url";

export const INVALID_URL_MESSAGE = "URL ไม่ถูกต้อง ต้องขึ้นต้นด้วย http:// หรือ https:// เช่น https://youtube.com/@you";

export const linkInputSchema = z.object({
  title: z
    .string({ error: "กรุณากรอกชื่อลิงก์" })
    .trim()
    .min(1, "กรุณากรอกชื่อลิงก์")
    .max(LINK_TITLE_MAX_LENGTH, `ชื่อลิงก์ยาวเกิน ${LINK_TITLE_MAX_LENGTH} ตัวอักษร`),
  url: z
    .string({ error: "กรุณากรอก URL" })
    .trim()
    .min(1, "กรุณากรอก URL")
    .max(LINK_URL_MAX_LENGTH, `URL ยาวเกิน ${LINK_URL_MAX_LENGTH} ตัวอักษร`)
    // http/https และ hostname ที่เป็นโดเมนเท่านั้น (docs/security.md)
    .pipe(z.httpUrl({ error: INVALID_URL_MESSAGE })),
});

// ObjectId 24 ตัว hex — ค่าผิดรูปแบบจะทำให้ Mongoose throw CastError (docs/data-mutations.md)
export const linkIdSchema = z.string({ error: "ไม่พบลิงก์นี้" }).regex(/^[a-f0-9]{24}$/i, "ไม่พบลิงก์นี้");

export const updateLinkSchema = linkInputSchema.extend({ linkId: linkIdSchema });

export const toggleLinkSchema = z.object({ linkId: linkIdSchema, enabled: z.boolean() });

export type LinkInput = z.infer<typeof linkInputSchema>;
export type LinkField = keyof LinkInput;
