import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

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
    // ชื่อผู้ใช้ใน /user/[handle] — ตั้งภายหลังสมัคร (ฟีเจอร์ถัดไป)
    handle: { type: String, lowercase: true, trim: true, minlength: 3, maxlength: 30 },
  },
  { strict: true, timestamps: true },
);

// handle ต้องไม่ซ้ำ แต่ผู้ใช้ที่ยังไม่ได้ตั้งค่าไม่มีฟิลด์นี้ จึงใช้ partial unique index
userSchema.index(
  { handle: 1 },
  { unique: true, partialFilterExpression: { handle: { $type: "string" } } },
);

export type User = InferSchemaType<typeof userSchema>;

export const UserModel: Model<User> = (models.User as Model<User> | undefined) ?? model<User>("User", userSchema);
