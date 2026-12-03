"use client";

import { useState, useRef, ReactNode } from "react";
import { ASSETS } from "@/data/indoraajjeData";

interface SpotlightGridOverlayProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wraps a dark section with the cursor-following radial spotlight mask
 * revealing the background grid lines (`lines.avif`) on hover.
 */
export default function SpotlightGridOverlay({
  children,
  className = "",
}: SpotlightGridOverlayProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, active: true });
  };

  const maskValue = `radial-gradient(8rem at ${spotlight.x}% ${spotlight.y}%, black 0%, black 40%, transparent 100%)`;

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setSpotlight((prev) => ({ ...prev, active: true }))}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
      onMouseMove={handleMouseMove}
      className={className}
    >
      <img
        src={ASSETS.quickAccessLines}
        alt=""
        style={{
          opacity: spotlight.active ? 1 : 0,
          maskImage: maskValue,
          WebkitMaskImage: maskValue,
        }}
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none z-[2] transition-opacity duration-600 ease-out"
      />
      {children}
    </section>
  );
}
