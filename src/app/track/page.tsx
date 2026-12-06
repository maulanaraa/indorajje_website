import { QuickTrackForm } from "@/components/QuickTrackForm";
import { Globe2, ShieldCheck, Timer } from "lucide-react";

const HIGHLIGHTS = [
  { icon: Globe2, label: "Indonesia → Worldwide" },
  { icon: Timer, label: "On-Demand Air Freight" },
  { icon: ShieldCheck, label: "Express (1-6 days) · Reguler (5-10 days) · Redbox" },
];

export default function TrackIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-6">
      {/* White Box Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg">
        <h2 className="text-lg font-semibold text-[var(--dark-main)]">Enter Tracking Number / AWB</h2>
        <p className="mt-1 text-sm text-slate-600">
          Use your internal Tracking ID (e.g.{" "}
          <code className="tabular-nums font-semibold text-[var(--brand-accent)]">RB-98210</code>) or carrier
          AWB number — no login required.
        </p>

        <div className="mt-5">
          <QuickTrackForm />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <span key={item.label} className="inline-flex items-center gap-2">
              <Icon className="h-4 w-4 text-[var(--brand-accent)]" />
              {item.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
