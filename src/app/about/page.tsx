import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AboutMarqueeSection from "@/components/AboutMarqueeSection";
import OperationalFootprintSection from "@/components/OperationalFootprintSection";
import CtaSection from "@/components/CtaSection";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#05051e] text-[#f9f9ff]">
      <Navbar />
      <main className="flex-1 pt-20">
        <AboutMarqueeSection showMoreLink={false} />
        <OperationalFootprintSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
