"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollRevealTextProps {
  text: string;
  variant?: "white" | "black";
  as?: "h2" | "h3" | "p";
  className?: string;
}

/**
 * Exact 1:1 replica of Webflow's .reveal-text-white / .reveal-text-black:
 * Splits text character-by-character; as scroll progresses, characters reveal
 * from opacity 0.1 -> 1 with a brief var(--brand-accent-glow) / var(--brand-accent-glow) neon green color flash.
 */
export default function ScrollRevealText({
  text,
  variant = "white",
  as = "h2",
  className = "",
}: ScrollRevealTextProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.9;
      const end = vh * 0.32;
      const raw = (start - rect.top) / (start - end);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const words = text.split(" ");
  const totalChars = text.replace(/ /g, "").length;
  let runningCharIdx = 0;

  const Tag = as;
  const animClass =
    variant === "white" ? "animate-color-white" : "animate-color-black";

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap mr-[0.26em]">
          {word.split("").map((char, cIdx) => {
            const idx = runningCharIdx++;
            const threshold = idx / Math.max(1, totalChars);
            const isRevealed = progress >= threshold;

            return (
              <span
                key={`${char}-${cIdx}`}
                className={`inline-block ${
                  isRevealed ? `opacity-100 ${animClass}` : "opacity-10"
                }`}
              >
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
