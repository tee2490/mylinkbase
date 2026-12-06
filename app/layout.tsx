import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Inter, Inter_Tight } from "next/font/google";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Linkbase",
  description:
    "รวม YouTube คอร์สออนไลน์ ร้านค้า และโซเชียลทั้งหมดไว้ในลิงก์เดียว แล้ววางใน bio ทุกแพลตฟอร์ม",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      data-theme="light"
      className={`${inter.variable} ${interTight.variable} ${plexThai.variable}`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
