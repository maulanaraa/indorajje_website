import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutMarqueeSection from "@/components/AboutMarqueeSection";
import OperationalFootprintSection from "@/components/OperationalFootprintSection";
import CoreSolutionsSection from "@/components/CoreSolutionsSection";
import QuickAccessSection from "@/components/QuickAccessSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import { RateCalculator } from "@/components/RateCalculator";
import FaqSection from "@/components/FaqSection";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--dark-main)]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <AboutMarqueeSection />
        <OperationalFootprintSection />
        <CoreSolutionsSection />
        <QuickAccessSection />
        <HowItWorksSection />
        <RateCalculator />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
