import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/link-button";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { ProfileHeader } from "@/components/ui/profile-header";
import type { LinkItem } from "@/lib/data/links";

type LivePreviewProps = {
  handle: string;
  links: LinkItem[];
};

// ตัวอย่างหน้าโปรไฟล์ฝั่งขวา — แสดงเฉพาะลิงก์ที่เปิดอยู่ (ปุ่มไม่นำทาง)
export function LivePreview({ handle, links }: LivePreviewProps) {
  const visible = links.filter((link) => link.enabled);

  return (
    <aside
      id="preview"
      aria-label="ตัวอย่างหน้าโปรไฟล์แบบสด"
      className="flex min-w-0 scroll-mt-6 flex-col items-center gap-4 min-[700px]:sticky min-[700px]:top-6 min-[700px]:flex-[0_0_300px] min-[1180px]:flex-[0_0_360px]"
    >
      <p className="flex items-center gap-2 text-sm leading-5 font-semibold text-ink">
        <span aria-hidden="true" className="size-2 rounded-full bg-success" />
        ตัวอย่างสด · อัปเดตทันทีที่คุณแก้ไข
      </p>
      <div className="w-full max-w-80">
        <PhoneFrame width="100%" footer={false}>
          <ProfileHeader name={handle} avatarSize="md" headingLevel="p" />
          <div className="h-1" />
          {visible.length > 0 ? (
            visible.map((link) => <LinkButton key={link.id} title={link.title} onMore={false} />)
          ) : (
            <p className="my-4 text-center text-sm leading-5 text-ink-muted">ยังไม่มีลิงก์ที่แสดงอยู่</p>
          )}
        </PhoneFrame>
      </div>
      <Button href={`/user/${handle}`} variant="secondary" target="_blank">
        <Icon name="external" />
        เปิดหน้าจริง
      </Button>
    </aside>
  );
}
