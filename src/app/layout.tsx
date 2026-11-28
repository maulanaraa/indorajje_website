import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import LenisProvider from "@/components/LenisProvider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IndoRajje | Global Freight Forwarding & Air Cargo",
  description:
    "Licensed. Trusted. Transparent. Global freight forwarding, air freight, assisted shopping, self shopping, and real-time shipment tracking from Indonesia to Worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#05051e] text-[#f9f9ff]"
      >
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
