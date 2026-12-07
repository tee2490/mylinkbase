import { describe, expect, it } from "vitest";

import { publicProfileHandleTag, publicProfileTag } from "./cache-tags";

describe("cache tags ของโปรไฟล์สาธารณะ", () => {
  it("สร้าง tag ตาม userId", () => {
    expect(publicProfileTag("665f1c2a9b1e8a0012345678")).toBe("public-profile:user:665f1c2a9b1e8a0012345678");
  });

  it("สร้าง tag ตาม handle", () => {
    expect(publicProfileHandleTag("nadia_makes")).toBe("public-profile:handle:nadia_makes");
  });

  it("tag ตาม userId และตาม handle ไม่ชนกันแม้ค่าเดียวกัน", () => {
    expect(publicProfileTag("nadia")).not.toBe(publicProfileHandleTag("nadia"));
  });
});
