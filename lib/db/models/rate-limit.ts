import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// ตัวนับ rate limit ที่ใช้ร่วมกันทุก instance ของแอป (docs/security.md)
// TTL index ลบเอกสารเมื่อเลย expiresAt (MongoDB ทำงานทุก ~60 วินาที)
const rateLimitSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { strict: true, timestamps: false },
);

export type RateLimit = InferSchemaType<typeof rateLimitSchema>;

export const RateLimitModel: Model<RateLimit> =
  (models.RateLimit as Model<RateLimit> | undefined) ?? model<RateLimit>("RateLimit", rateLimitSchema);
