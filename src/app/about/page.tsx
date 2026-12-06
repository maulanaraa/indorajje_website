import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AboutMarqueeSection from "@/components/AboutMarqueeSection";
import OperationalFootprintSection from "@/components/OperationalFootprintSection";
import CtaSection from "@/components/CtaSection";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about IndoRaajje — your Indonesia personal shopper, warehouse consolidation hub in Tangerang, and worldwide air freight partner.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--dark-main)] text-[#f9f9ff]">
      <Navbar />
      <main id="main-content" className="flex-1 pt-20">
        <AboutMarqueeSection showMoreLink={false} />
        <OperationalFootprintSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
