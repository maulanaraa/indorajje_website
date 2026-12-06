import {
  PublicTrackingResult,
  SERVICE_TIER_LABELS,
  StandardTrackingStatus,
} from "@/types/logistics";
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Plane,
  ShieldCheck,
  Truck,
} from "lucide-react";

const STEPS: { key: StandardTrackingStatus; label: string }[] = [
  { key: "WAREHOUSE_RECEIVED", label: "Indonesia Warehouse" },
  { key: "IN_TRANSIT", label: "In Flight" },
  { key: "CUSTOMS_CLEARANCE", label: "Customs" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

const STATUS_BADGE: Record<StandardTrackingStatus, { label: string; className: string }> = {
  WAREHOUSE_RECEIVED: {
    label: "Received at Warehouse",
    className: "border-slate-200 bg-slate-100 text-slate-800",
  },
  IN_TRANSIT: {
    label: "In Transit",
    className: "border-sky-200 bg-sky-50 text-sky-700",
  },
  CUSTOMS_CLEARANCE: {
    label: "Customs Clearance",
    className: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  DELIVERED: {
    label: "Delivered",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  EXCEPTION_HOLD: {
    label: "On Hold / Action Required",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function getStepIndex(status: StandardTrackingStatus): number {
  if (status === "EXCEPTION_HOLD") return 2;
  return STEPS.findIndex((s) => s.key === status);
}

function formatUtc(iso: string): string {
  const date = new Date(iso);
  return (
    date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  );
}

export function TrackingTimeline({ data }: { data: PublicTrackingResult }) {
  const activeStep = getStepIndex(data.currentStatus);
  const badge = STATUS_BADGE[data.currentStatus];

  return (
    <div className="space-y-6">
      {/* Main White Box Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="tabular-nums text-2xl font-bold tracking-tight text-[var(--dark-main)]">
                {data.trackingCode}
              </h2>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
              >
                {badge.label}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {data.originCountry} &rarr; {data.destinationCity}, {data.destinationCountry} · Service:{" "}
              <span className="font-semibold text-[var(--dark-main)]">
                {SERVICE_TIER_LABELS[data.courier]}
              </span>
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs uppercase tracking-wider text-slate-400">Est. Arrival</p>
            <p className="mt-0.5 text-base font-semibold text-[var(--brand-accent)]">
              {data.estimatedDelivery}
            </p>
          </div>
        </div>

        {/* 5-Step Progress Stepper */}
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {STEPS.map((step, idx) => {
            const done = idx <= activeStep && data.currentStatus !== "EXCEPTION_HOLD";
            const isHoldHere = data.currentStatus === "EXCEPTION_HOLD" && idx === 2;
            return (
              <div key={step.key} className="flex items-center gap-2.5 sm:flex-col sm:items-start">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${isHoldHere
                    ? "border-red-600 bg-red-50 text-red-600"
                    : done
                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                      : "border-slate-300 bg-white text-slate-400"
                    }`}
                >
                  {isHoldHere ? "!" : done ? "✓" : idx + 1}
                </div>
                <span
                  className={`text-xs font-medium ${isHoldHere ? "text-red-700" : done ? "text-[var(--dark-main)]" : "text-slate-400"
                    }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Masked PII & Metadata Strip */}
        <div className="mt-7 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
          <div>
            <p className="text-slate-500">Penerima (Disamarkan)</p>
            <p className="mt-1 font-semibold text-[var(--dark-main)]">{data.recipientMasked}</p>
          </div>
          <div>
            <p className="text-slate-500">Berat / Koli</p>
            <p className="mt-1 font-semibold text-[var(--dark-main)]">
              {data.weightKg} kg · {data.pieces} koli
            </p>
          </div>
          <div>
            <p className="text-slate-500">Layanan</p>
            <p className="mt-1 font-semibold text-[var(--dark-main)]">Air Freight (On-Demand)</p>
          </div>
          <div>
            <p className="text-slate-500">Last Synced</p>
            <p className="mt-1 font-semibold text-[var(--dark-main)]">{formatUtc(data.lastSyncedAt)}</p>
          </div>
        </div>

        {/* Hold Alert + WhatsApp CS */}
        {data.currentStatus === "EXCEPTION_HOLD" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">Package requires additional verification</p>
                <p className="text-xs text-red-700">
                  Please contact our CS team and quote tracking code {data.trackingCode}.
                </p>
              </div>
            </div>
            <a
              href={`https://wa.me/6281110003339?text=${encodeURIComponent(
                `Hello IndoRaajje, I'd like to check the status of my shipment ${data.trackingCode}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Contact CS via WhatsApp
            </a>
          </div>
        )}
      </div>

      {/* Vertical Checkpoint Timeline White Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-base font-semibold text-[var(--dark-main)]">Shipment History</h3>
        <ol className="mt-6 space-y-6 border-l-2 border-slate-200 pl-6">
          {data.checkpoints.map((cp, index) => {
            const Icon =
              cp.status === "DELIVERED"
                ? CheckCircle2
                : cp.status === "OUT_FOR_DELIVERY"
                  ? Truck
                  : cp.status === "CUSTOMS_CLEARANCE"
                    ? ShieldCheck
                    : cp.status === "IN_TRANSIT"
                      ? Plane
                      : cp.status === "EXCEPTION_HOLD"
                        ? AlertTriangle
                        : PackageCheck;
            const isLatest = index === 0;
            return (
              <li key={cp.id} className="relative">
                <span
                  className={`absolute -left-[37px] flex h-7 w-7 items-center justify-center rounded-full border ${isLatest
                    ? "border-[var(--brand-accent)] bg-[var(--brand-accent)] text-white"
                    : "border-slate-300 bg-white text-slate-500"
                    }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--dark-main)]">{cp.description}</p>
                  <span className="tabular-nums text-xs text-slate-500">
                    {formatUtc(cp.timestampUtc)}
                  </span>
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                  {cp.location}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
