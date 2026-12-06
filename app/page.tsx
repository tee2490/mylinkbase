import { CtaSection } from "@/components/landing/cta-section";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroSection } from "@/components/landing/hero-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhySection } from "@/components/landing/why-section";

export default function Home() {
  return (
    <>
      <main className="overflow-x-hidden">
        <HeroSection />
        <WhySection />
        <FaqSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
