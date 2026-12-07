import { Suspense } from "react";
import Link from "next/link";

import { AccountNav, AccountNavFallback } from "@/components/auth/account-nav";
import { HeaderUrlPill } from "@/components/dashboard/header-url-pill";
import { Logo } from "@/components/ui/logo";

// แถบบนตามดีไซน์ Dashboard (docs/ui.md → หน้า Dashboard): Logo · UrlPill (กลาง) · เมนูบัญชี
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-muted text-ink">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-[clamp(16px,3vw,32px)] py-2">
        <Link
          href="/dashboard"
          aria-label="Linkbase แดชบอร์ด"
          className="inline-grid size-11 flex-none place-items-center rounded-full focus-visible:shadow-focus focus-visible:outline-none"
        >
          <Logo markOnly size={36} />
        </Link>
        <div className="flex min-w-0 flex-1 justify-center">
          <Suspense fallback={null}>
            <HeaderUrlPill />
          </Suspense>
        </div>
        <Suspense fallback={<AccountNavFallback />}>
          <AccountNav />
        </Suspense>
      </header>
      {children}
    </div>
  );
}
