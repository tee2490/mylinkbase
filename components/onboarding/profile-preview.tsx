import { LinkButton } from "@/components/ui/link-button";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { ProfileHeader } from "@/components/ui/profile-header";
import { UrlPill } from "@/components/ui/url-pill";

const PLACEHOLDER = "ชื่อของคุณ";
const SAMPLE_LINKS = ["ลิงก์แรกของคุณ", "ร้านค้าหรือผลงาน", "ช่องทางติดต่อ"];

type ProfilePreviewProps = {
  handle: string;
};

// แผงขวาของหน้า Welcome — ซ่อนเมื่อจอแคบกว่า 900px (docs/ui.md → หน้า Welcome)
export function ProfilePreview({ handle }: ProfilePreviewProps) {
  return (
    <aside
      aria-label="ตัวอย่างหน้าโปรไฟล์ของคุณ"
      className="hidden min-w-0 flex-[1_1_520px] flex-col items-center justify-center gap-6 bg-mustard p-12 min-[900px]:flex"
    >
      <p className="text-[15px] leading-[22px] font-semibold text-ink">หน้าของคุณจะหน้าตาประมาณนี้</p>
      <UrlPill url={`linkbase.ee/${handle || PLACEHOLDER}`} />
      <PhoneFrame width={300} footer={false}>
        <ProfileHeader name={handle ? `@${handle}` : PLACEHOLDER} avatarSize="md" headingLevel="p" />
        <div className="h-1" />
        {SAMPLE_LINKS.map((title) => (
          <LinkButton key={title} title={title} onMore={false} />
        ))}
      </PhoneFrame>
    </aside>
  );
}
