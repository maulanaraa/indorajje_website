import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { findMockTracking } from "@/data/mock-tracking";
import { TrackingTimeline } from "@/components/TrackingTimeline";
import { QuickTrackForm } from "@/components/QuickTrackForm";
import { ArrowLeft, SearchX } from "lucide-react";

type PageProps = {
  params: Promise<{ code: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const tracking = findMockTracking(decoded);

  if (!tracking) {
    return {
      title: `Tracking ${decoded} — IndoRajje`,
      description: "Track your air freight shipment from Indonesia to anywhere in the world.",
    };
  }

  const title = `${tracking.trackingCode} — IndoRajje Tracking`;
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
  const tracking = findMockTracking(decoded);

  if (!tracking) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg">
        <div className="flex items-start gap-3.5">
          <SearchX className="mt-0.5 h-6 w-6 shrink-0 text-slate-400" />
          <div>
            <h2 className="text-xl font-semibold text-[#05051e]">
              Tracking code <span className="tabular-nums text-[#2cac66]">{decoded}</span> not found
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
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#05051e]"
        >
          <ArrowLeft className="h-4 w-4 text-[#2cac66]" />
          Track Another Shipment
        </Link>
      </div>
    </div>
  );
}
