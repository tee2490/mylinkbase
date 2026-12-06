"use client";

import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Icon } from "./icon";

const tones = {
  plain: "bg-surface-muted text-ink",
  maroon: "bg-maroon-deep text-orchid",
} as const;

export type AccordionItem = {
  question: string;
  answer: ReactNode;
};

type AccordionProps = {
  items: AccordionItem[];
  tone?: keyof typeof tones;
  // index ของข้อที่เปิดไว้ตอนเริ่ม (-1 = ปิดทั้งหมด)
  defaultOpen?: number;
  className?: string;
};

export function Accordion({ items, tone = "plain", defaultOpen = -1, className }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState(defaultOpen);
  const baseId = useId();

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-q-${index}`;
        const panelId = `${baseId}-a-${index}`;
        return (
          <div key={item.question} className={cn("overflow-hidden rounded-lg", tones[tone])}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-[17px] leading-6 font-semibold focus-visible:shadow-[inset_0_0_0_2px_var(--focus)] focus-visible:outline-none"
              >
                <span>{item.question}</span>
                <Icon
                  name="chevron-down"
                  size={20}
                  className={cn("transition-transform duration-200 ease-[ease]", isOpen && "rotate-180")}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-6 pb-5 text-[15px] leading-6"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
