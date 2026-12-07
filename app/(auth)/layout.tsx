import Link from "next/link";

import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-surface px-[clamp(20px,5vw,64px)] py-6">
      <header>
        <Link
          href="/"
          aria-label="Linkbase หน้าแรก"
          className="inline-flex min-h-11 items-center rounded-md focus-visible:shadow-focus focus-visible:outline-none"
        >
          <Logo size={32} />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center py-12">
        <div className="flex w-full max-w-[520px] min-w-0 flex-col gap-8">{children}</div>
      </main>
    </div>
  );
}
