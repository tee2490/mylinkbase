import { Button, type ButtonVariant } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

type HandleSignupFormProps = {
  buttonLabel: string;
  buttonVariant: ButtonVariant;
};

// ฟอร์ม HTML ธรรมดา: ส่ง handle ไปหน้า /sign-up ด้วย GET — หน้าปลายทางต้องตรวจค่าด้วย Zod อีกครั้ง
export function HandleSignupForm({ buttonLabel, buttonVariant }: HandleSignupFormProps) {
  return (
    <form
      action="/sign-up"
      method="get"
      aria-label="สมัครสมาชิก"
      className="mt-2 flex w-full max-w-[560px] flex-wrap gap-3 text-left"
    >
      <TextField
        name="handle"
        prefix="linkbase.ee/"
        placeholder="ชื่อของคุณ"
        aria-label="ชื่อผู้ใช้ที่ต้องการ"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        required
        maxLength={30}
        className="min-w-0 flex-[3_1_240px]"
      />
      <div className="flex flex-[1_0_auto]">
        <Button type="submit" variant={buttonVariant} size="lg" block>
          {buttonLabel}
        </Button>
      </div>
    </form>
  );
}
