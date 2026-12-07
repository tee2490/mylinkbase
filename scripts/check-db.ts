// ตรวจการเชื่อมต่อ MongoDB ด้วยมือ: npm run db:check (อ่าน MONGODB_URI จาก .env.local)
// ไม่ import lib/db/connect-db.ts เพราะแพ็กเกจ server-only ใช้ได้เฉพาะใน Next.js
import mongoose from "mongoose";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set (add it to .env.local)");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 5000 });
    await mongoose.connection.db?.admin().ping();
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    // พิมพ์เฉพาะชื่อและข้อความของ error — ไม่พิมพ์ URI ซึ่งอาจมีรหัสผ่าน
    const message = error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error";
    console.error(`MongoDB connection failed — ${message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await main();
