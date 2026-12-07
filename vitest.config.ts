import { defineConfig } from "vitest/config";

// Unit test เฉพาะ Pure functions และ Zod schemas (docs/testing.md)
export default defineConfig({
  resolve: {
    // ใช้ alias @/* จาก tsconfig.json
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
