import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuickAccessSection from "@/components/QuickAccessSection";
import CtaSection from "@/components/CtaSection";

export default function TechnologyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#05051e] text-[#f9f9ff]">
      <Navbar />
      <main className="flex-1 pt-32">
        <section className="max-w-[1440px] mx-auto px-6 md:px-12 pb-20">
          <span className="block text-sm uppercase tracking-widest text-[#2cac66] font-semibold mb-4">
            Technology
          </span>
          <h1 className="text-[2.75rem] sm:text-[3.75rem] md:text-[4.5rem] font-medium leading-[105%] tracking-[-0.02em] max-w-4xl mb-8">
            Real-Time Visibility Across Every Mile
          </h1>
          <p className="text-lg md:text-xl text-[#f9f9ff]/80 max-w-3xl leading-relaxed mb-10">
            Our integrated IndoRajje portal gives shoppers instant shipment
            tracking, warehouse package updates, automated milestone
            notifications, and streamlined invoicing.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/track"
              className="rounded-full bg-[#2cac66] hover:bg-[#259658] text-[#f9f9ff] px-6 py-3 text-base font-medium transition-colors"
            >
              Launch Shipment Tracker
            </Link>
            <Link
              href="/login"
              className="rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-6 py-3 text-base font-medium"
            >
              Client Portal Login
            </Link>
          </div>
        </section>

        <QuickAccessSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
