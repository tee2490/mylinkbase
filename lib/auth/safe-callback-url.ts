export const DEFAULT_SIGNED_IN_PATH = "/dashboard";

// รับเฉพาะ path ภายในแอป — กัน open redirect เช่น "https://evil.example", "//evil.example", "/\evil.example"
export function safeCallbackUrl(value: unknown) {
  if (typeof value !== "string") return DEFAULT_SIGNED_IN_PATH;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return DEFAULT_SIGNED_IN_PATH;
  }
  return value;
}
