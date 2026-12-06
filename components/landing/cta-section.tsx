import { HandleSignupForm } from "./handle-signup-form";

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta"
      className="bg-plum px-[clamp(20px,5vw,64px)] py-[clamp(56px,8vw,112px)] text-center text-paper"
    >
      <div className="mx-auto flex max-w-[880px] flex-col items-center gap-5">
        <h2
          id="cta"
          className="font-display text-[clamp(36px,5vw,64px)] leading-[1.08] font-extrabold tracking-[-0.02em] text-lime"
        >
          เริ่มสร้าง Linkbase ของคุณวันนี้
        </h2>
        <p className="text-lg leading-7 text-paper">จองชื่อผู้ใช้ก่อนคนอื่น ใช้เวลาไม่ถึงนาที</p>
        <HandleSignupForm buttonLabel="เริ่มใช้ฟรี" buttonVariant="lime" />
      </div>
    </section>
  );
}
