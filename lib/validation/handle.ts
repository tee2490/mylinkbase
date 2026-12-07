import { z } from "zod";

import { getHandleFormatError } from "./handle-rules";

export const handleSchema = z
  .string({ error: "กรุณากรอกชื่อผู้ใช้" })
  .trim()
  .toLowerCase()
  .superRefine((value, ctx) => {
    const message = getHandleFormatError(value);
    if (message) ctx.addIssue({ code: "custom", message, input: value });
  });

export const setHandleSchema = z.object({
  handle: handleSchema,
  // checkbox ที่ไม่ได้ติ๊กไม่ถูกส่งมา (formData.get คืน null)
  marketingOptIn: z
    .literal("on")
    .nullish()
    .transform((value) => value === "on"),
});

export type SetHandleField = keyof z.infer<typeof setHandleSchema>;
