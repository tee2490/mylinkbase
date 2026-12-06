import { Icon, type IconName } from "@/components/ui/icon";

const reasons: { icon: IconName; title: string; description: string }[] = [
  {
    icon: "link",
    title: "ลิงก์เดียว ใช้ได้ทุกที่",
    description: "วางใน bio ของ Instagram, TikTok, YouTube หรือพิมพ์เป็น QR code",
  },
  {
    icon: "design",
    title: "แต่งได้ในไม่กี่นาที",
    description: "เลือกธีม ลากเรียงลิงก์ เปลี่ยนรูปโปรไฟล์ ไม่ต้องเขียนโค้ด",
  },
  {
    icon: "chart",
    title: "รู้ว่าอะไรได้ผล",
    description: "ดูยอดคลิกของแต่ละลิงก์ แล้วย้ายลิงก์ที่ดีที่สุดขึ้นไว้บนสุด",
  },
];

export function WhySection() {
  return (
    <section
      aria-labelledby="why"
      className="bg-sage px-[clamp(20px,5vw,64px)] py-[clamp(40px,5vw,64px)] text-forest"
    >
      <h2 id="why" className="sr-only">
        ทำไมต้อง Linkbase
      </h2>
      <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-[clamp(24px,4vw,48px)]">
        {reasons.map((reason) => (
          <div key={reason.title} className="flex items-start gap-4">
            <span className="grid size-12 flex-none place-items-center rounded-full bg-forest text-lime">
              <Icon name={reason.icon} size={22} />
            </span>
            <div className="min-w-0">
              <h3 className="text-lg leading-[26px] font-bold text-forest">{reason.title}</h3>
              <p className="mt-1 text-[15px] leading-6 text-forest">{reason.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
