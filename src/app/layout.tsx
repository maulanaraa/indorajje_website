import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import LenisProvider from "@/components/LenisProvider";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://indoraajje.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IndoRaajje | Global Freight Forwarding & Air Cargo",
    template: "%s | IndoRaajje",
  },
  description:
    "Licensed. Trusted. Transparent. Global freight forwarding, air freight, assisted shopping, self shopping, and real-time shipment tracking from Indonesia to Worldwide.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.png",
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "IndoRaajje",
    title: "IndoRaajje | Global Freight Forwarding & Air Cargo",
    description:
      "Indonesia Personal Shopper, Warehouse Consolidation & Worldwide Air Freight.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "IndoRaajje | Global Freight Forwarding & Air Cargo",
    description:
      "Indonesia Personal Shopper, Warehouse Consolidation & Worldwide Air Freight.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "IndoRaajje",
    url: SITE_URL,
    email: "ekspress.logistik@indoraajje.id",
    telephone: "+62-811-1000-8637",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tangerang",
      addressCountry: "ID",
    },
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[var(--dark-main)] text-[#f9f9ff]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[var(--brand-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LenisProvider>{children}</LenisProvider>
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
