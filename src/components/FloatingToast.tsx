"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, Copy, X } from "lucide-react";

export type FloatingToastVariant = "success" | "error" | "warning" | "neutral";

type FloatingToastProps = {
  message: string | null;
  variant?: FloatingToastVariant;
  onClose?: () => void;
};

const VARIANT_CLASSES: Record<FloatingToastVariant, string> = {
  neutral:
    "border-slate-200 bg-white text-slate-900 shadow-[0_12px_32px_rgba(15,23,42,0.16)]",
  success:
    "border-emerald-700 bg-emerald-600 text-white shadow-[0_12px_32px_rgba(5,150,105,0.35)]",
  error:
    "border-red-700 bg-red-600 text-white shadow-[0_12px_32px_rgba(220,38,38,0.35)]",
  warning:
    "border-amber-600 bg-amber-500 text-slate-950 shadow-[0_12px_32px_rgba(245,158,11,0.35)]",
};

export function FloatingToast({
  message,
  variant = "success",
  onClose,
}: FloatingToastProps) {
  if (!message) return null;

  const isNeutral = variant === "neutral";
  const isWarning = variant === "warning";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[70] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold transition-all ${VARIANT_CLASSES[variant]}`}
    >
      {variant === "error" ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-white" />
      ) : variant === "warning" ? (
        <AlertTriangle className="h-4 w-4 shrink-0 text-slate-950" />
      ) : variant === "neutral" ? (
        <Copy className="h-4 w-4 shrink-0 text-slate-600" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
      )}
      <span className="leading-snug">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className={`ml-1 rounded p-0.5 cursor-pointer ${
            isNeutral
              ? "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              : isWarning
              ? "text-slate-800 hover:bg-black/10"
              : "text-white/80 hover:bg-white/15 hover:text-white"
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
