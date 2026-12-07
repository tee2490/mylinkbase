import { Suspense } from "react";
import { notFound } from "next/navigation";

import { LinkButton } from "@/components/ui/link-button";
import { ProfileHeader } from "@/components/ui/profile-header";
import { getPublicProfile } from "@/lib/data/public-profile";
import { getHandleFormatError } from "@/lib/validation/handle-rules";
import { toSafeHref } from "@/lib/validation/link-url";

type ProfileProps = {
  params: PageProps<"/user/[handle]">["params"];
};

// params เป็นข้อมูลตอน request — อ่านหลัง <Suspense> (Cache Components)
async function Profile({ params }: ProfileProps) {
  const { handle } = await params;
  // รูปแบบไม่ถูกต้องไม่มีทางมีอยู่ — ไม่ต้องแตะฐานข้อมูลหรือสร้าง cache entry
  if (getHandleFormatError(handle) !== null) notFound();

  const profile = await getPublicProfile(handle);
  if (!profile) notFound();

  // ตรวจ protocol ซ้ำก่อน render href — ลิงก์ที่ไม่ผ่านไม่แสดงเลย (docs/security.md)
  const links = profile.links.flatMap((link) => {
    const href = toSafeHref(link.url);
    return href ? [{ ...link, href }] : [];
  });

  return (
    <div className="flex flex-col gap-8">
      <ProfileHeader name={`@${profile.handle}`} />
      {links.length > 0 ? (
        <nav aria-label="ลิงก์">
          <ul className="flex flex-col gap-3">
            {links.map((link) => (
              <li key={link.id}>
                <LinkButton title={link.title} href={link.href} onMore={false} />
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

export default function PublicProfilePage({ params }: PageProps<"/user/[handle]">) {
  return (
    <main className="flex min-h-screen justify-center bg-surface-canvas px-4 py-16">
      <div className="w-full max-w-profile min-w-0">
        <Suspense fallback={null}>
          <Profile params={params} />
        </Suspense>
      </div>
    </main>
  );
}
