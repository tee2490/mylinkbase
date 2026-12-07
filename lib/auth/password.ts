import "server-only";

import { hash, verify } from "@node-rs/argon2";

// argon2id (ค่าเริ่มต้นของ @node-rs/argon2) ด้วยพารามิเตอร์ขั้นต่ำที่ OWASP แนะนำ: m=19 MiB, t=2, p=1
const ARGON2_OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export async function hashPassword(password: string) {
  return hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string) {
  try {
    return await verify(passwordHash, password);
  } catch (error) {
    // hash ในฐานข้อมูลเสียหาย — บันทึกไว้แต่ถือว่ารหัสผ่านไม่ถูกต้อง
    console.error("verifyPassword: invalid stored hash", { name: error instanceof Error ? error.name : "Unknown" });
    return false;
  }
}

// ใช้เมื่อไม่พบผู้ใช้ เพื่อให้เวลาตอบสนองใกล้เคียงกรณีรหัสผิด (กันการเดาว่าอีเมลมีบัญชีหรือไม่จากเวลา)
let dummyHashPromise: Promise<string> | null = null;

export async function verifyAgainstDummyHash(password: string) {
  dummyHashPromise ??= hash("linkbase-dummy-password", ARGON2_OPTIONS);
  await verifyPassword(await dummyHashPromise, password);
  return false;
}
