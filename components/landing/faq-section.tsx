import { Accordion } from "@/components/ui/accordion";

import { faqItems } from "./faq-items";

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq"
      className="bg-maroon px-[clamp(20px,5vw,64px)] py-[clamp(56px,8vw,112px)] text-orchid"
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-[clamp(32px,5vw,72px)]">
        <div className="min-w-0 flex-[1_1_280px]">
          <h2
            id="faq"
            className="font-display text-[clamp(36px,4.4vw,56px)] leading-[1.08] font-extrabold tracking-[-0.02em] text-orchid"
          >
            คำถามที่พบบ่อย
          </h2>
          <p className="mt-4 text-base leading-[26px] text-orchid">
            ไม่เจอคำตอบที่ต้องการ?{" "}
            <a
              href="#"
              className="rounded-xs font-semibold text-paper underline focus-visible:shadow-focus focus-visible:outline-none"
            >
              ติดต่อทีมงาน
            </a>
          </p>
        </div>
        <div className="min-w-0 flex-[2_1_480px]">
          <Accordion tone="maroon" defaultOpen={0} items={faqItems} />
        </div>
      </div>
    </section>
  );
}
