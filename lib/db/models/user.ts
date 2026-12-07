import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

import { HANDLE_MAX_LENGTH, HANDLE_MIN_LENGTH, HANDLE_PATTERN } from "@/lib/validation/handle-rules";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    // ไม่ถูกเลือกโดยค่าเริ่มต้น — ต้องขอด้วย .select("+passwordHash") เท่านั้น
    passwordHash: { type: String, required: true, select: false },
    // ชื่อผู้ใช้ใน /user/[handle] — ตั้งที่หน้า /welcome หลังสมัคร (ไม่มีฟิลด์นี้จนกว่าจะตั้ง)
    handle: {
      type: String,
      lowercase: true,
      trim: true,
      minlength: HANDLE_MIN_LENGTH,
      maxlength: HANDLE_MAX_LENGTH,
      match: HANDLE_PATTERN,
    },
    // ยินยอมรับข่าวสารทางอีเมล (ติ๊กเองที่หน้า /welcome — ค่าเริ่มต้นไม่ยินยอม)
    marketingOptIn: { type: Boolean, default: false },
    marketingOptInAt: { type: Date },
  },
  { strict: true, timestamps: true },
);

// handle ต้องไม่ซ้ำ แต่ผู้ใช้ที่ยังไม่ได้ตั้งค่าไม่มีฟิลด์นี้ จึงใช้ partial unique index
// index เดียวกันใช้ค้นหาโปรไฟล์ตาม handle ด้วย — query ต้องใส่ $type: "string" ให้ตรงกับ filter
userSchema.index(
  { handle: 1 },
  { unique: true, partialFilterExpression: { handle: { $type: "string" } } },
);

export type User = InferSchemaType<typeof userSchema>;

export const UserModel: Model<User> = (models.User as Model<User> | undefined) ?? model<User>("User", userSchema);
