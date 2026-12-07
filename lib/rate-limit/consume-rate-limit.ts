import "server-only";

import { connectDb } from "@/lib/db/connect-db";
import { RateLimitModel } from "@/lib/db/models/rate-limit";

type RateLimitRule = {
  // ชื่อกลุ่ม ใช้เป็น prefix ของ key
  name: string;
  limit: number;
  windowMs: number;
};

export const SIGN_IN_LIMIT: RateLimitRule = { name: "sign-in", limit: 5, windowMs: 15 * 60 * 1000 };
export const SIGN_UP_LIMIT: RateLimitRule = { name: "sign-up", limit: 5, windowMs: 60 * 60 * 1000 };
// ตรวจชื่อผู้ใช้ว่าง/ตั้งชื่อ ต่อ userId — กันการไล่เช็กว่ามีชื่อผู้ใช้ใดอยู่บ้าง
export const HANDLE_LIMIT: RateLimitRule = { name: "handle", limit: 60, windowMs: 60 * 1000 };
// การสร้างลิงก์ ต่อ userId (docs/security.md)
export const LINK_CREATE_LIMIT: RateLimitRule = { name: "link-create", limit: 30, windowMs: 10 * 60 * 1000 };

type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

const DUPLICATE_KEY_ERROR = 11000;

function isDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === DUPLICATE_KEY_ERROR;
}

async function incrementCounter(key: string, windowMs: number) {
  const now = new Date();
  // อัปเดตแบบ atomic: ถ้าหน้าต่างเวลาหมดแล้วเริ่มนับ 1 ใหม่ ไม่งั้นบวก 1
  return RateLimitModel.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          count: {
            $cond: [{ $gt: [{ $ifNull: ["$expiresAt", now] }, now] }, { $add: ["$count", 1] }, 1],
          },
          expiresAt: {
            $cond: [
              { $gt: [{ $ifNull: ["$expiresAt", now] }, now] },
              "$expiresAt",
              new Date(now.getTime() + windowMs),
            ],
          },
        },
      },
    ],
    { upsert: true, new: true, updatePipeline: true, lean: true },
  );
}

// นับครั้งที่เรียกและบอกว่ายังอยู่ในโควตาหรือไม่ — ตัวนับเก็บใน MongoDB จึงใช้ร่วมกันทุก instance
export async function consumeRateLimit(rule: RateLimitRule, identifier: string): Promise<RateLimitResult> {
  await connectDb();
  const key = `${rule.name}:${identifier}`;

  let doc;
  try {
    doc = await incrementCounter(key, rule.windowMs);
  } catch (error) {
    // สอง request สร้างเอกสารพร้อมกัน — อีกฝั่งสร้างไปแล้ว ลองใหม่หนึ่งครั้งจะเป็นการอัปเดต
    if (!isDuplicateKeyError(error)) throw error;
    doc = await incrementCounter(key, rule.windowMs);
  }

  if (!doc) throw new Error("consumeRateLimit: counter was not returned");

  const retryAfterSeconds = Math.max(0, Math.ceil((doc.expiresAt.getTime() - Date.now()) / 1000));
  return { allowed: doc.count <= rule.limit, retryAfterSeconds };
}

// ล้างตัวนับ เช่น หลังเข้าสู่ระบบสำเร็จ — ลิมิตจึงนับเฉพาะความพยายามที่ผิดติดกัน
export async function resetRateLimit(rule: RateLimitRule, identifier: string) {
  await connectDb();
  await RateLimitModel.deleteOne({ key: `${rule.name}:${identifier}` });
}
