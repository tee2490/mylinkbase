// เครื่องมือของ skill run-qa-suite (docs/testing.md) — ห้ามพิมพ์ค่า URI ออกมาไม่ว่ากรณีใด
//   npm run qa:server    เปิด next dev ที่ localhost:3000 โดยให้แอปต่อฐานข้อมูลทดสอบ
//   npm run qa:reset-db  ล้างข้อมูลในฐานข้อมูลทดสอบ (ใช้ก่อนแต่ละ QA scenario)
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

import mongoose from "mongoose";

function readEnvFile(path: string): Record<string, string | undefined> {
  return existsSync(path) ? parseEnv(readFileSync(path, "utf8")) : {};
}

// อ่าน MONGODB_URI_TEST และยืนยันว่าไม่ใช่ฐานข้อมูลของ Development
function getTestDatabaseUri() {
  const testUri = readEnvFile(".env.test").MONGODB_URI_TEST?.trim();
  if (!testUri) {
    throw new Error("MONGODB_URI_TEST is not set in .env.test — refusing to run QA without a dedicated test database");
  }

  const devUri = readEnvFile(".env.local").MONGODB_URI?.trim();
  if (devUri && devUri === testUri) {
    throw new Error("MONGODB_URI_TEST is the same as MONGODB_URI in .env.local — refusing to touch the development database");
  }

  return testUri;
}

// Next.js ไม่เขียนทับค่าที่มีอยู่แล้วใน process.env ด้วยค่าจาก .env.local
// จึงตั้ง MONGODB_URI = MONGODB_URI_TEST ก่อนเปิด next dev (ค่าอื่น เช่น AUTH_SECRET ยังมาจาก .env.local)
function startServer(testUri: string) {
  console.log("QA server: starting next dev on http://localhost:3000 with MONGODB_URI_TEST (from .env.test)");

  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--port", "3000"], {
    stdio: "inherit",
    env: { ...process.env, MONGODB_URI: testUri },
  });

  child.on("exit", (code) => process.exit(code ?? 0));
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => child.kill(signal));
  }
}

// ใช้ deleteMany แทน dropDatabase เพื่อคง index (unique email, TTL ของ ratelimits) ที่แอปที่รันอยู่สร้างไว้แล้ว
async function resetDatabase(testUri: string) {
  await mongoose.connect(testUri, { bufferCommands: false, serverSelectionTimeoutMS: 5000 });
  try {
    const db = mongoose.connection.db;
    if (!db) throw new Error("No database handle after connect");

    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    for (const { name } of collections) {
      if (name.startsWith("system.")) continue;
      await db.collection(name).deleteMany({});
    }
    console.log(`Test database reset: ${mongoose.connection.name} (${collections.length} collections cleared)`);
  } finally {
    await mongoose.disconnect();
  }
}

async function main() {
  const command = process.argv[2];
  const testUri = getTestDatabaseUri();

  if (command === "server") return startServer(testUri);
  if (command === "reset-db") return resetDatabase(testUri);
  throw new Error(`Unknown command "${command ?? ""}" — use "server" or "reset-db"`);
}

try {
  await main();
} catch (error) {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error";
  console.error(`QA: ${message}`);
  process.exitCode = 1;
}
