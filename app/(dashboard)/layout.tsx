import { Suspense } from "react";
import Link from "next/link";

import { AccountNav, AccountNavFallback } from "@/components/auth/account-nav";
import { Logo } from "@/components/ui/logo";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-muted">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-[clamp(20px,5vw,64px)] py-3">
        <Link
          href="/dashboard"
          aria-label="Linkbase แดชบอร์ด"
          className="inline-flex min-h-11 items-center rounded-md focus-visible:shadow-focus focus-visible:outline-none"
        >
          <Logo size={28} />
        </Link>
        <Suspense fallback={<AccountNavFallback />}>
          <AccountNav />
        </Suspense>
      </header>
      <main className="flex-1 px-[clamp(20px,5vw,64px)] py-10">{children}</main>
    </div>
  );
}
