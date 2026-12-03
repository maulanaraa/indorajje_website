"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Globe2, Package, Ship } from "lucide-react";
import { ASSETS } from "@/data/indoraajjeData";
import ScrollReveal from "@/components/ScrollReveal";

const FOOTPRINT_STATS = [
  {
    icon: Package,
    target: 90,
    suffix: "+",
    label: "Containers / Month",
    desc: "Averaging monthly shipments",
  },
  {
    icon: Ship,
    target: 800,
    suffix: "+",
    label: "Containers / Year",
    desc: "Shipped across global routes",
  },
  {
    icon: Building2,
    target: 9,
    suffix: "",
    label: "Companies",
    desc: "Diversified portfolio",
  },
  {
    icon: Globe2,
    target: 8,
    suffix: "",
    label: "Markets Served",
    desc: "Maldives, China, Vietnam & more",
  },
];

function CountUpStat({
  target,
  suffix = "",
  started,
}: {
  target: number;
  suffix?: string;
  started: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const duration = prefersReduced ? 0 : 5000;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = duration === 0 ? 1 : Math.min(1, elapsed / duration);
      setCount(Math.round(progress * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, target]);

  return (
    <>
      {count}
      {suffix}
    </>
  );
}

const GLOBAL_MARKETS = [
  { name: "Indonesia (Hub)", top: "64%", left: "78%" },
  { name: "Malé, Maldives", top: "59%", left: "68%" },
  { name: "Singapore", top: "61%", left: "76%" },
  { name: "Vietnam", top: "53%", left: "77%" },
  { name: "China", top: "42%", left: "79%" },
  { name: "Dubai, UAE", top: "46%", left: "62%" },
  { name: "London, UK", top: "29%", left: "48%" },
  { name: "Los Angeles, US", top: "41%", left: "16%" },
];

export default function OperationalFootprintSection() {
  const statsRef = useRef<HTMLDivElement>(null);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.35,
        rootMargin: "0px 0px -15% 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative w-full bg-[#05051e] text-[#f9f9ff] py-20 md:py-28">
      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Heading + 4 Operational Stats */}
          <div className="lg:col-span-5">
            <ScrollReveal>
              <h2 className="text-[2rem] sm:text-[2.75rem] md:text-[3.25rem] font-semibold leading-[108%] tracking-[-0.02em] mb-2.5">
                Global Reach &amp; Scale
              </h2>
              <p className="text-sm md:text-base text-[#f9f9ff]/75 tracking-[-0.02em] mb-7">
                Connecting Indonesia to Maldives and key international markets
              </p>

              <div ref={statsRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {FOOTPRINT_STATS.map(({ icon: Icon, target, suffix, label, desc }) => (
                  <div
                    key={label}
                    className="rounded-2xl glass-surface p-5 flex flex-col justify-between"
                  >
                    <Icon className="h-5 w-5 text-[#f9f9ff]/60 mb-3" />
                    <div>
                      <p className="text-3xl font-bold tracking-tight tabular-nums text-[#2cac66]">
                        <CountUpStat target={target} suffix={suffix} started={hasStarted} />
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-[#f9f9ff]">
                        {label}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#f9f9ff]/65 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Right: Single World Map Visual */}
          <div className="lg:col-span-7 relative">
            <div className="relative w-full aspect-[16/10] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ASSETS.worldMap}
                alt="IndoRaajje Global Footprint Map"
                className="w-full h-full object-contain"
              />

              {/* Pulsing Market Pins */}
              {GLOBAL_MARKETS.map((hub) => (
                <div
                  key={hub.name}
                  style={{ top: hub.top, left: hub.left }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group z-10 cursor-pointer"
                >
                  <span className="absolute -inset-1.5 rounded-full bg-[#2cac66]/45 map-pin-pulse" />
                  <span className="absolute -inset-1 rounded-full bg-[#2cac66]/40" />
                  <span className="relative block w-2.5 h-2.5 rounded-full bg-[#f9f9ff] shadow-[0_0_10px_#2cac66] transition-transform duration-200 group-hover:scale-125" />
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-200 absolute left-1/2 -translate-x-1/2 bottom-5 whitespace-nowrap px-2.5 py-1 rounded-md bg-[#05051e] border border-white/20 text-xs font-medium text-white shadow-lg">
                    {hub.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
