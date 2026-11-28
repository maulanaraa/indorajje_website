import Link from "next/link";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CtaSection from "@/components/CtaSection";
import { ServiceItem, SERVICES } from "@/data/indorajjeData";

export default function ServicePageTemplate({
  service,
}: {
  service: ServiceItem;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#05051e] text-[#f9f9ff]">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#05051e]/85 via-[#05051e]/75 to-[#05051e]" />
          </div>

          <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-[#2cac66] transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>

            <span className="block text-sm font-semibold uppercase tracking-widest text-[#2cac66] mb-3">
              Service {service.number}
            </span>
            <h1 className="text-[2.75rem] sm:text-[3.75rem] md:text-[4.5rem] font-medium leading-[105%] tracking-[-0.02em] max-w-3xl mb-6">
              {service.title}
            </h1>
            <p className="text-lg md:text-xl text-[#f9f9ff]/80 max-w-2xl leading-relaxed mb-8">
              {service.fullDesc}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-[#2cac66] hover:bg-[#259658] text-[#f9f9ff] px-6 py-3 text-base font-medium transition-colors"
              >
                Request a Quote
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-6 py-3 text-base font-medium"
              >
                Track a Shipment
              </Link>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="bg-[#f0f0f0] text-[#05051e] py-20">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <h2 className="text-3xl md:text-4xl font-semibold tracking-[-0.02em] mb-6">
                Key Capabilities
              </h2>
              <ul className="space-y-4">
                {service.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#2cac66] shrink-0 mt-1" />
                    <span className="text-lg text-[#05051e]/85">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-lg">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Other Services */}
        <section className="bg-[#05051e] py-16 border-b border-white/10">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12">
            <h3 className="text-xl font-medium mb-6 text-white/75">
              Explore Other Solutions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {SERVICES.filter((s) => s.id !== service.id).map((other) => (
                <Link
                  key={other.id}
                  href={other.slug}
                  className="p-5 rounded-xl glass-surface glass-surface-hover flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs text-[#2cac66] font-semibold block">
                      {other.number}
                    </span>
                    <span className="text-lg font-medium">{other.title}</span>
                  </div>
                  <span className="text-white/50">&rarr;</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
