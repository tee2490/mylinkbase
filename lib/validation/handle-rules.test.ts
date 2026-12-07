import { describe, expect, it } from "vitest";

import {
  buildHandleCandidates,
  getHandleFormatError,
  HANDLE_MAX_LENGTH,
  HANDLE_MIN_LENGTH,
  HANDLE_RULES_TEXT,
  normalizeHandleInput,
} from "./handle-rules";

describe("normalizeHandleInput", () => {
  it("แปลงเป็นตัวพิมพ์เล็ก", () => {
    expect(normalizeHandleInput("Nadia_Makes")).toBe("nadia_makes");
  });

  it("ตัดช่องว่างทุกชนิดออกทั้งหัวท้ายและตรงกลาง", () => {
    expect(normalizeHandleInput(" na dia\tmakes\n")).toBe("nadiamakes");
  });

  it("ตัดให้เหลือไม่เกิน 30 ตัวอักษร", () => {
    expect(normalizeHandleInput("a".repeat(40))).toHaveLength(HANDLE_MAX_LENGTH);
  });

  it("ไม่ลบอักขระที่ไม่อยู่ในกฎ — ปล่อยให้ getHandleFormatError แจ้ง error", () => {
    expect(normalizeHandleInput("nadia.makes")).toBe("nadia.makes");
  });
});

describe("getHandleFormatError", () => {
  it.each(["nadia_makes", "nadia-makes", "abc", "a1_", "-ab", "123", "a".repeat(HANDLE_MAX_LENGTH)])(
    "รับชื่อ %s",
    (handle) => {
      expect(getHandleFormatError(handle)).toBeNull();
    },
  );

  it("ค่าว่างได้ข้อความให้กรอกชื่อผู้ใช้", () => {
    expect(getHandleFormatError("")).toBe("กรุณากรอกชื่อผู้ใช้");
  });

  it("ปฏิเสธชื่อที่สั้นกว่า 3 ตัวอักษร", () => {
    expect(getHandleFormatError("a".repeat(HANDLE_MIN_LENGTH - 1))).toBe("ต้องมีอย่างน้อย 3 ตัวอักษร");
  });

  it("ปฏิเสธชื่อที่ยาวกว่า 30 ตัวอักษร", () => {
    expect(getHandleFormatError("a".repeat(HANDLE_MAX_LENGTH + 1))).toBe("ต้องไม่เกิน 30 ตัวอักษร");
  });

  it.each(["nadia.makes", "Nadia", "a b", "นาเดีย", "nadia@shop", "ab."])(
    "ปฏิเสธอักขระที่ไม่อยู่ในกฎใน %s",
    (handle) => {
      expect(getHandleFormatError(handle)).toBe(HANDLE_RULES_TEXT);
    },
  );

  it("ข้อความกฎอักขระระบุอักขระที่ใช้ได้เป็นภาษาไทย", () => {
    expect(HANDLE_RULES_TEXT).toBe("ใช้ได้เฉพาะ a–z, 0–9, ขีดกลาง (-) และขีดล่าง (_)");
  });

  it("ตรวจอักขระก่อนความยาว — ชื่อสั้นที่มีจุดได้ error เรื่องอักขระ", () => {
    expect(getHandleFormatError("a.")).toBe(HANDLE_RULES_TEXT);
  });
});

describe("buildHandleCandidates", () => {
  it("ต่อท้ายชื่อเดิมด้วยคำแนะนำตามลำดับ", () => {
    expect(buildHandleCandidates("nadia_makes")).toEqual([
      "nadia_makes-th",
      "nadia_makes_official",
      "nadia_makes-page",
      "nadia_makes_1",
      "nadia_makes-2",
    ]);
  });

  it("ทุกชื่อที่แนะนำผ่านกฎชื่อผู้ใช้ แม้ชื่อเดิมยาว 30 ตัวอักษร", () => {
    const candidates = buildHandleCandidates("a".repeat(HANDLE_MAX_LENGTH));
    expect(candidates.length).toBeGreaterThan(0);
    for (const candidate of candidates) {
      expect(getHandleFormatError(candidate)).toBeNull();
    }
  });

  it("ตัดอักขระที่ใช้ไม่ได้ออกจากฐานของชื่อแนะนำ", () => {
    expect(buildHandleCandidates("nadia.makes")[0]).toBe("nadiamakes-th");
  });

  it("ไม่แนะนำชื่อที่ตรงกับชื่อเดิม", () => {
    const handle = `${"a".repeat(21)}-th`;
    expect(buildHandleCandidates(handle)).not.toContain(handle);
  });

  it("คืนรายการว่างเมื่อไม่มีอักขระที่ใช้ได้เลย", () => {
    expect(buildHandleCandidates("....")).toEqual([]);
    expect(buildHandleCandidates("")).toEqual([]);
  });
});
