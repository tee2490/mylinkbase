import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// ลงทะเบียนโทเคนของ design system (app/globals.css) ให้ tailwind-merge รู้จัก
// ไม่อย่างนั้น `text-display-xl` จะถูกมองเป็นสีตัวอักษรและถูกรวมทิ้งเมื่ออยู่คู่ `text-forest`
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display-2xl",
        "display-xl",
        "display-lg",
        "display-md",
        "heading-lg",
        "heading-md",
        "title",
        "body-lg",
        "body",
        "body-sm",
        "label",
        "caption",
      ],
      shadow: ["xs", "card", "raised", "panel", "float", "focus"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
