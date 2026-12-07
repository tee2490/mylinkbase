import { Suspense } from "react";
import { notFound } from "next/navigation";

import { ProfileHeader } from "@/components/ui/profile-header";
import { getPublicProfile } from "@/lib/data/public-profile";
import { getHandleFormatError } from "@/lib/validation/handle-rules";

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

  return <ProfileHeader name={`@${profile.handle}`} />;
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
