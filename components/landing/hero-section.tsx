import Link from "next/link";

import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Logo } from "@/components/ui/logo";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { ProfileHeader } from "@/components/ui/profile-header";

import { HandleSignupForm } from "./handle-signup-form";

const previewLinks = ["ร้านค้าออนไลน์", "คลาสปั้นดินวันเสาร์", "ช่อง YouTube", "ติดต่องานสั่งทำ"];

export function HeroSection() {
  return (
    <section className="bg-lime px-[clamp(20px,5vw,64px)] pb-[clamp(56px,8vw,112px)] text-forest">
      <div className="mx-auto max-w-[1200px]">
        <header className="flex flex-wrap items-center justify-between gap-4 pt-5 pb-[clamp(32px,6vw,72px)]">
          <Link
            href="/"
            aria-label="Linkbase หน้าแรก"
            className="inline-flex min-h-11 items-center rounded-md focus-visible:shadow-focus focus-visible:outline-none"
          >
            <Logo size={32} />
          </Link>
          <nav aria-label="บัญชี" className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className="inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold text-forest focus-visible:shadow-focus focus-visible:outline-none"
            >
              เข้าสู่ระบบ
            </Link>
            <Button href="/sign-in" variant="brand" size="md">
              สมัครฟรี
            </Button>
          </nav>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-[clamp(40px,6vw,80px)]">
          <div className="flex max-w-[640px] min-w-0 flex-[1_1_460px] flex-col gap-6">
            <h1 className="font-display text-[clamp(44px,6.4vw,84px)] leading-[1.04] font-extrabold tracking-[-0.02em] text-forest">
              ลิงก์เดียว รวมทุกอย่างที่คุณเป็น
            </h1>
            <p className="max-w-[34em] text-[clamp(17px,1.6vw,20px)] leading-[1.65] text-forest">
              รวม YouTube คอร์สออนไลน์ ร้านค้า และโซเชียลทั้งหมดไว้ในหน้าเดียว แล้ววางลิงก์นั้นใน bio
              ทุกแพลตฟอร์ม ตั้งค่าเสร็จในไม่กี่นาที ใช้ฟรี
            </p>
            <HandleSignupForm buttonLabel="รับลิงก์ของคุณ" buttonVariant="brand" />
            <p className="text-sm leading-5 text-forest">
              ไม่ต้องใช้บัตรเครดิต · เปลี่ยนชื่อผู้ใช้ภายหลังได้เสมอ
            </p>
          </div>

          <div className="mx-auto flex flex-[0_1_300px] justify-center">
            <PhoneFrame width={280} footer={false}>
              <ProfileHeader
                name="nadia.makes"
                bio="งานปั้นเซรามิกทำมือ · กรุงเทพฯ"
                avatarSize="md"
                headingLevel="p"
                socials={[
                  { icon: "camera", label: "Instagram" },
                  { icon: "play", label: "YouTube" },
                ]}
              />
              <div className="h-1" />
              {previewLinks.map((title) => (
                <LinkButton key={title} title={title} onMore={false} />
              ))}
            </PhoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}
