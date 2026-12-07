import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

import { LINK_TITLE_MAX_LENGTH, LINK_URL_MAX_LENGTH, LINK_URL_PATTERN } from "@/lib/validation/link-url";

const linkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: LINK_TITLE_MAX_LENGTH },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: LINK_URL_MAX_LENGTH,
      match: LINK_URL_PATTERN,
    },
    enabled: { type: Boolean, default: true },
  },
  { strict: true, timestamps: true },
);

// รายการลิงก์ของผู้ใช้เรียงใหม่สุดก่อน (Dashboard และหน้าโปรไฟล์) — prefix userId ใช้แทน index เดี่ยวบน userId
linkSchema.index({ userId: 1, createdAt: -1 });

export type Link = InferSchemaType<typeof linkSchema>;

export const LinkModel: Model<Link> = (models.Link as Model<Link> | undefined) ?? model<Link>("Link", linkSchema);
