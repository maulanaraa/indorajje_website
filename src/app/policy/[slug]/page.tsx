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
    <div className="min-h-screen flex flex-col bg-[var(--dark-main)] text-[#f9f9ff]">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <span className="block text-sm uppercase tracking-widest text-[var(--brand-accent)] font-semibold mb-3">
            Legal
          </span>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-tight mb-8">
            {title}
          </h1>
          <div className="space-y-6 text-[#f9f9ff]/75 leading-relaxed">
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
                href="mailto:info@indoraajje.id"
                className="text-[var(--brand-accent)] hover:underline"
              >
                info@indoraajje.id
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
