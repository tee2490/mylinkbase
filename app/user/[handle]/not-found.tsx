import { JoinCta } from "@/components/profile/join-cta";
import { ProfileCard } from "@/components/profile/profile-card";

// handle ที่ไม่มีอยู่หรือรูปแบบผิด — กล่องเดียวกับหน้าโปรไฟล์ (Next.js ใส่ noindex ให้เอง)
export default function ProfileNotFound() {
  return (
    <ProfileCard>
      <div className="mt-12 flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-heading-lg text-ink">ไม่พบหน้านี้</h1>
        <p className="max-w-[36ch] text-body text-ink-muted">ยังไม่มีใครใช้ชื่อผู้ใช้นี้ — จองชื่อนี้ได้เลย</p>
      </div>
      <JoinCta />
    </ProfileCard>
  );
}
