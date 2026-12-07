import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JoinCta } from "@/components/profile/join-cta";
import { ProfileCard } from "@/components/profile/profile-card";
import { ProfileLinkList, ProfileShareButton, ProfileToastProvider } from "@/components/profile/profile-share";
import { ProfileHeader } from "@/components/ui/profile-header";
import { getPublicProfile } from "@/lib/data/public-profile";
import { getHandleFormatError } from "@/lib/validation/handle-rules";
import { toSafeHref } from "@/lib/validation/link-url";

const NOT_FOUND_TITLE = "ไม่พบหน้านี้ — Linkbase";

// รูปแบบไม่ถูกต้องไม่มีทางมีอยู่ — ไม่ต้องแตะฐานข้อมูลหรือสร้าง cache entry
async function findProfile(handle: string) {
  if (getHandleFormatError(handle) !== null) return null;
  return getPublicProfile(handle);
}

// อ่าน params จึงถูกเลื่อนไป request time และ stream มากับเนื้อหา (Cache Components)
export async function generateMetadata({ params }: PageProps<"/user/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const profile = await findProfile(handle);
  return { title: profile ? `@${profile.handle} — Linkbase` : NOT_FOUND_TITLE };
}

type ProfileProps = {
  params: PageProps<"/user/[handle]">["params"];
};

// params เป็นข้อมูลตอน request — อ่านหลัง <Suspense> (Cache Components)
// notFound() หลังส่ง shell แล้วได้ HTTP 200 + noindex + UI จาก not-found.tsx (docs/routing.md)
async function Profile({ params }: ProfileProps) {
  const { handle } = await params;
  const profile = await findProfile(handle);
  if (!profile) notFound();

  // ตรวจ protocol ซ้ำก่อน render href — ลิงก์ที่ไม่ผ่านไม่แสดงเลย (docs/security.md)
  const links = profile.links.flatMap((link) => {
    const href = toSafeHref(link.url);
    return href ? [{ id: link.id, title: link.title, href }] : [];
  });

  return (
    <ProfileToastProvider>
      <ProfileCard action={<ProfileShareButton handle={profile.handle} />}>
        <ProfileHeader name={`@${profile.handle}`} avatarSize="lg" className="mt-2" />
        {links.length > 0 ? <ProfileLinkList handle={profile.handle} links={links} /> : null}
        <JoinCta />
      </ProfileCard>
    </ProfileToastProvider>
  );
}

export default function PublicProfilePage({ params }: PageProps<"/user/[handle]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <Profile params={params} />
    </Suspense>
  );
}
