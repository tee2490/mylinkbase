import { Logo } from "@/components/ui/logo";
import { SocialIcon } from "@/components/ui/social-icon";

// ยังไม่มีหน้าปลายทาง — ใส่ "#" ไว้ก่อน
const linkGroups = [
  { heading: "ผลิตภัณฑ์", links: ["ฟีเจอร์", "ราคา", "ธีม"] },
  { heading: "ช่วยเหลือ", links: ["ศูนย์ช่วยเหลือ", "ติดต่อเรา"] },
  { heading: "กฎหมาย", links: ["ข้อกำหนดการใช้งาน", "นโยบายความเป็นส่วนตัว"] },
];

export function SiteFooter() {
  return (
    <footer className="bg-surface px-[clamp(20px,5vw,64px)] pt-[clamp(40px,5vw,64px)] pb-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-[1_1_240px] flex-col gap-3">
            <Logo size={28} />
            <p className="max-w-[28ch] text-[15px] leading-6 text-ink-muted">ลิงก์เดียว รวมทุกอย่างที่คุณเป็น</p>
          </div>
          <nav
            aria-label="ลิงก์ท้ายหน้า"
            className="grid flex-[2_1_420px] grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-6"
          >
            {linkGroups.map((group) => (
              <div key={group.heading} className="flex flex-col">
                <h3 className="mb-1.5 text-sm font-bold text-ink">{group.heading}</h3>
                {group.links.map((label) => (
                  <a
                    key={label}
                    href="#"
                    className="flex min-h-11 items-center self-start rounded-xs text-sm text-ink-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
                  >
                    {label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <p className="text-[13px] text-ink-muted">© 2026 Linkbase</p>
          <div className="flex gap-1">
            <SocialIcon icon="camera" label="Instagram" />
            <SocialIcon icon="play" label="YouTube" />
            <SocialIcon icon="mail" label="อีเมล" />
          </div>
        </div>
      </div>
    </footer>
  );
}
