import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const POLICY_TITLES: Record<string, string> = {
  "terms-conditions-of-service": "Terms & Conditions of Service",
  "privacy-policy": "Privacy Policy",
  "cookies-policy": "Cookies Policy",
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = POLICY_TITLES[slug] ?? "Legal Policy";

  return (
    <div
      style={
        {
          "--brand-accent": "#E01A35",
          "--brand-accent-hover": "#b8142b",
          "--dark-main": "#070a0f",
          "--accent-red": "#E01A35",
        } as React.CSSProperties
      }
      className="min-h-screen flex flex-col bg-white text-[#070a0f]"
    >
      <Navbar logoVariant="opsi1" />

      <section className="relative flex min-h-[38vh] w-full items-center bg-[#0068A8] pt-28 pb-16 text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0068A8] via-[#0077BE] to-[#0082CC]"
        />
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">
          <span className="inline-block rounded-full bg-gradient-to-r from-[#E01A35] to-[#fb7185] px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm">
            Legal
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-medium tracking-tight text-white">
            {title}
          </h1>
        </div>
      </section>

      <main data-theme="light" className="flex-1 bg-white py-14 sm:py-20">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6 text-slate-600 leading-relaxed">
            <p>
              IndoRaajje operates as a personal shopping, Indonesia warehouse
              consolidation, and international air freight service based in
              Tangerang, Indonesia. All shipments and assisted purchases are
              subject to applicable customs regulations, carrier terms, and
              standard trading conditions.
            </p>
            <p>
              For full documentation or compliance inquiries, please contact our
              team at{" "}
              <a
                href="mailto:ekspress.logistik@indoraajje.id"
                className="font-medium text-[#0068A8] underline underline-offset-4 hover:text-[#E01A35]"
              >
                ekspress.logistik@indoraajje.id
              </a>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer hidePortalLinks variant="light" logoVariant="opsi1" />
    </div>
  );
}
