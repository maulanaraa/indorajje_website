"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calculator, Search } from "lucide-react";
import { ASSETS, SERVICES } from "@/data/indoraajjeData";

export default function HeroSection({ opsi3Hero = false }: { opsi3Hero?: boolean }) {
  const router = useRouter();
  const [trackingCode, setTrackingCode] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleSelectSlide = (index: number) => {
    setActiveIndex(index);
    if (sliderRef.current) {
      sliderRef.current.scrollTo({
        left: index * 366,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % SERVICES.length;
        if (sliderRef.current) {
          sliderRef.current.scrollTo({
            left: next * 366,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const progressPercent = ((activeIndex + 1) / SERVICES.length) * 100;

  return (
    <section className="relative min-h-screen w-full bg-[var(--dark-main)] text-[#f9f9ff] overflow-hidden flex flex-col justify-between pt-28 pb-10 md:pb-12">
      {/* Full-bleed Hero Video + dark gradient overlay */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          muted
          playsInline
          onLoadedMetadata={(e) => {
            e.currentTarget.playbackRate = 0.5;
            if (e.currentTarget.currentTime < 5) {
              e.currentTarget.currentTime = 5;
            }
          }}
          onPlay={(e) => {
            e.currentTarget.playbackRate = 0.5;
          }}
          onEnded={(e) => {
            e.currentTarget.currentTime = 5;
            e.currentTarget.playbackRate = 0.5;
            e.currentTarget.play().catch(() => {});
          }}
          poster={SERVICES[0].image}
          className="w-full h-full object-cover object-center opacity-55"
        >
          <source src={ASSETS.heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--dark-main)]/80 via-[var(--dark-main)]/45 to-[var(--dark-main)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--dark-main)]/85 via-[var(--dark-main)]/45 to-transparent" />
      </div>

      {/* Main Hero Copy (Top-Left) */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-12 pt-8 md:pt-14">
        <div className="max-w-6xl">
          {!opsi3Hero && (
            <p className="animate-hero-1 text-base md:text-lg font-normal tracking-[-0.02em] text-[#f9f9ff]/85 mb-5">
              Licensed. Trusted. Transparent.
            </p>
          )}

          {opsi3Hero ? (
            <>
              <h1 className="animate-hero-2 text-[2.5rem] sm:text-[3.75rem] md:text-[4.5rem] lg:text-[5.25rem] font-medium leading-[102%] tracking-[-0.025em] text-[#f9f9ff]">
                Your World.
                <br />
                <span className="sm:whitespace-nowrap">Our Connection.</span>
              </h1>
              <p className="animate-hero-1 mt-5 max-w-3xl text-base md:text-xl font-normal leading-relaxed text-[#f9f9ff]/85">
                Global shipping made simple. Send packages, documents, and more
                <br className="hidden md:block" />{" "}
                from Indonesia to destinations around the world.
              </p>

              <div className="animate-hero-3 mt-7 flex flex-col gap-3 w-full sm:w-[490px] xl:w-[540px] max-w-full">
                <div className="inline-flex w-fit items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 p-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0068A8] px-4 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-sm">
                    <Search className="h-3.5 w-3.5" />
                    <span>Tracking</span>
                  </span>
                  <Link
                    href="/rates"
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    <span>Calculate Rate</span>
                  </Link>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = trackingCode.trim();
                    router.push(code ? `/track/${encodeURIComponent(code)}` : "/track");
                  }}
                  className="flex items-center rounded-full bg-white p-1.5 shadow-xl"
                >
                  <Search className="ml-4 h-4 w-4 shrink-0 text-[#0068A8]" />
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="Enter your tracking number (e.g. IDRJ-261-001)"
                    aria-label="Tracking code"
                    className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 !outline-none focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    className="button-brand-red px-7 py-3 text-sm sm:text-base font-bold cursor-pointer shrink-0"
                  >
                    <span>Track</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <h1 className="animate-hero-2 text-[2.75rem] sm:text-[4rem] md:text-[5rem] lg:text-[5.5rem] font-medium leading-[98%] tracking-[-0.025em] text-[#f9f9ff]">
              Global Freight Forwarding &amp; Customs Brokerage
            </h1>
          )}
        </div>
      </div>

      {/* Bottom Split: Left CTAs + Right-Half Carousel */}
      <div
        className="animate-hero-4 relative z-10 w-full mt-auto pt-12"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          {/* Bottom-Left CTAs */}
          {opsi3Hero ? (
            <div className="hidden lg:block" />
          ) : (
            <div className="animate-hero-3 flex flex-wrap items-center gap-4 shrink-0 lg:pb-2">
              <a
                href="https://wa.me/6281110008637"
                target="_blank"
                rel="noopener noreferrer"
                className="button-primary rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] inline-flex items-center justify-center px-6 py-3 text-base md:text-lg font-normal tracking-[-0.02em]"
              >
                <span>Request a Quote</span>
              </a>
              <Link
                href="/track"
                className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-6 py-3 text-base md:text-lg font-normal tracking-[-0.02em]"
              >
                Track a Shipment
              </Link>
            </div>
          )}

          {/* Bottom-Right Half (~48% width): Progress Bar + 6-card Slider */}
          <div className="w-full lg:w-[49%] lg:-mr-12">
            <div className="mb-4 pr-0 lg:pr-12 flex items-center gap-4">
              <span className="text-sm font-medium text-[#f9f9ff]/90 tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <div className="flex-1 h-[2px] bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#f9f9ff] transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-sm font-medium text-[#f9f9ff]/50 tabular-nums">
                {String(SERVICES.length).padStart(2, "0")}
              </span>
            </div>

            <div
              ref={sliderRef}
              className="flex gap-4 overflow-x-auto no-scrollbar pr-6 lg:pr-12 scroll-smooth py-1"
            >
              {SERVICES.map((service, index) => {
                const isPast = index < activeIndex;
                const isActive = index === activeIndex;
                return (
                  <div
                    key={service.id}
                    onClick={() => handleSelectSlide(index)}
                    className={`group shrink-0 w-[300px] sm:w-[350px] h-[175px] rounded-2xl p-2.5 glass-surface cursor-pointer transition-all duration-600 flex items-center gap-4 ${
                      isPast
                        ? "opacity-20 hover:opacity-80"
                        : isActive
                        ? "opacity-100 border-white/45 bg-white/10"
                        : "opacity-90 hover:opacity-100 hover:bg-white/10"
                    }`}
                  >
                    <div className="w-[115px] h-full rounded-xl overflow-hidden shrink-0">
                      <img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-col justify-between h-full py-1 pr-1">
                      <div>
                        <h2 className="text-lg font-semibold leading-tight text-[#f9f9ff] mb-1.5">
                          {service.title}
                        </h2>
                        <p className="text-xs leading-relaxed text-[#f9f9ff]/75 line-clamp-3">
                          {service.shortDesc}
                        </p>
                      </div>
                      <Link
                        href={service.slug}
                        onClick={(e) => e.stopPropagation()}
                        className={`text-[11px] uppercase tracking-wider hover:underline font-semibold w-fit ${
                          opsi3Hero ? "text-white" : "text-[var(--brand-accent)]"
                        }`}
                      >
                        Explore &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
