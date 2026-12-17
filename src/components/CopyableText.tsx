"use client";

import { useState, type ReactNode } from "react";
import { Copy, Check } from "lucide-react";

type CopyableTextProps = {
  value: string;
  label?: string;
  display?: ReactNode;
  onCopied?: (label: string | undefined, value: string) => void;
  className?: string;
  showIcon?: boolean;
};

export function CopyableText({
  value,
  label,
  display,
  onCopied,
  className = "",
  showIcon = false,
}: CopyableTextProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {}
    setCopied(true);
    onCopied?.(label, value);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copy ${label || value}`}
      className={`group relative inline-flex items-center gap-1.5 text-left transition-colors cursor-pointer ${className}`}
    >
      <span>{display ?? value}</span>
      {showIcon &&
        (copied ? (
          <Check className="h-3 w-3 shrink-0 text-emerald-600" />
        ) : (
          <Copy className="h-3 w-3 shrink-0 text-slate-400 transition-colors group-hover:text-slate-600" />
        ))}
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 z-40 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-1 text-[10px] font-medium text-white shadow-md transition-opacity duration-150 ${
          copied
            ? "bg-slate-900 opacity-100"
            : "bg-slate-900 opacity-0 group-hover:opacity-100"
        }`}
      >
        {copied ? "Copied!" : "Click to copy"}
      </span>
    </button>
  );
}
