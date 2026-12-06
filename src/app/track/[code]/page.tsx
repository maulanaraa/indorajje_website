import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { findMockTracking } from "@/data/mock-tracking";
import { TrackingTimeline } from "@/components/TrackingTimeline";
import { QuickTrackForm } from "@/components/QuickTrackForm";
import type { PublicTrackingResult } from "@/types/logistics";
import { ArrowLeft, SearchX } from "lucide-react";

type PageProps = {
  params: Promise<{ code: string }>;
};

async function fetchPublicTracking(code: string): Promise<PublicTrackingResult | null> {
  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
  ).replace(/\/+$/, "");
  try {
    const res = await fetch(`${apiBase}/track/${encodeURIComponent(code)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = (await res.json()) as Partial<PublicTrackingResult>;
      if (data.trackingCode) {
        return {
          trackingCode: data.trackingCode,
          courier: data.courier || "DHL",
          courierAwb: data.courierAwb || data.trackingCode,
          originCountry: data.originCountry || "Indonesia",
          destinationCountry: data.destinationCountry || "-",
          destinationCity: data.destinationCity || "-",
          recipientMasked: data.recipientMasked || "R***",
          weightKg: Number(data.weightKg) || 0,
          pieces: Number(data.pieces) || 1,
          currentStatus: data.currentStatus || "IN_TRANSIT",
          estimatedDelivery: data.estimatedDelivery || "-",
          lastSyncedAt: data.lastSyncedAt || new Date().toISOString(),
          checkpoints: Array.isArray(data.checkpoints) ? data.checkpoints : [],
        };
      }
    }
  } catch {
    // Fallback to mock demo data if API is unreachable
  }
  return findMockTracking(code) ?? null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const tracking = await fetchPublicTracking(decoded);

  if (!tracking) {
    return {
      title: `Tracking ${decoded} — IndoRaajje`,
      description: "Track your air freight shipment from Indonesia to anywhere in the world.",
    };
  }

  const title = `${tracking.trackingCode} — IndoRaajje Tracking`;
  const description = `Route: ${tracking.originCountry} → ${tracking.destinationCity}, ${tracking.destinationCountry}. Status: ${tracking.currentStatus}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

async function TrackDetailContent({ params }: PageProps) {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const tracking = await fetchPublicTracking(decoded);

  if (!tracking) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg">
        <div className="flex items-start gap-3.5">
          <SearchX className="mt-0.5 h-6 w-6 shrink-0 text-slate-400" />
          <div>
            <h2 className="text-xl font-semibold text-[var(--dark-main)]">
              Tracking code <span className="tabular-nums text-[var(--brand-accent)]">{decoded}</span> not found
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              If the package was just created (Label Created), tracking info may still be awaiting
              the first carrier scan. You can try one of the demo codes below:
            </p>
          </div>
        </div>

        <div className="mt-6">
          <QuickTrackForm initialCode={decoded} />
        </div>
      </div>
    );
  }

  return <TrackingTimeline data={tracking} />;
}

export default function TrackDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto max-w-4xl px-6">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-lg">
            Loading tracking data...
          </div>
        }
      >
        <TrackDetailContent params={params} />
      </Suspense>

      <div className="mt-6">
        <Link
          href="/track"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--dark-main)]"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--brand-accent)]" />
          Track Another Shipment
        </Link>
      </div>
    </div>
  );
}
