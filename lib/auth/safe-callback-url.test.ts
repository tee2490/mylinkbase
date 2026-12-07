import { describe, expect, it } from "vitest";

import { DEFAULT_SIGNED_IN_PATH, safeCallbackUrl } from "./safe-callback-url";

describe("safeCallbackUrl", () => {
  it("ค่าเริ่มต้นคือ /dashboard", () => {
    expect(DEFAULT_SIGNED_IN_PATH).toBe("/dashboard");
  });

  it.each(["/", "/dashboard", "/dashboard?tab=links", "/user/nadia#top", "/dashboard/settings/profile"])(
    "คืน path ภายในแอปตามเดิม: %s",
    (path) => {
      expect(safeCallbackUrl(path)).toBe(path);
    },
  );

  it.each([
    "https://evil.example",
    "http://evil.example/dashboard",
    "//evil.example",
    "//evil.example/dashboard",
    "/\\evil.example",
    "javascript:alert(1)",
    "dashboard",
    "",
  ])("ปฏิเสธปลายทางที่ไม่ใช่ path ภายในแล้วคืน /dashboard: %s", (value) => {
    expect(safeCallbackUrl(value)).toBe("/dashboard");
  });

  it.each([null, undefined, 42, { href: "/dashboard" }])(
    "คืน /dashboard เมื่อค่าไม่ใช่ข้อความ (เช่น null จาก formData.get): %s",
    (value) => {
      expect(safeCallbackUrl(value)).toBe("/dashboard");
    },
  );
});
