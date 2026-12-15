"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SERVICES } from "@/data/indoraajjeData";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--dark-main)] text-[#f9f9ff]">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <span className="block text-sm uppercase tracking-widest text-[var(--brand-accent)] font-semibold mb-4">
              Contact &amp; Quotes
            </span>
            <h1 className="text-[2.5rem] sm:text-[3.5rem] font-medium leading-[108%] tracking-[-0.02em] mb-6">
              Request a Freight Quote
            </h1>
            <p className="text-base md:text-lg text-[#f9f9ff]/75 leading-relaxed mb-10">
              Tell us about your order, item links, or shipment details.
              Our team will respond via WhatsApp or email promptly.
            </p>

            <div className="space-y-4 text-base text-[#f9f9ff]/85">
              <div>
                <span className="block text-xs uppercase tracking-wider text-white/45 mb-1">
                  Phone
                </span>
                <a
                  href="tel:+6281110008637"
                  className="hover:text-[var(--brand-accent)] transition-colors"
                >
                  +62 811-1000-8637
                </a>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-wider text-white/45 mb-1">
                  Email
                </span>
                <a
                  href="mailto:ekspress.logistik@indoraajje.id"
                  className="hover:text-[var(--brand-accent)] transition-colors"
                >
                  ekspress.logistik@indoraajje.id
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl glass-surface p-8 md:p-10">
              {submitted ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-[var(--brand-accent)]/20 text-[var(--brand-accent)] flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                    ✓
                  </div>
                  <h2 className="text-2xl font-medium mb-2">
                    Quote Request Received
                  </h2>
                  <p className="text-white/75 mb-6">
                    Thank you. Our team will reach out via WhatsApp or email
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white px-6 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-5"
                >
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      className="w-full rounded-xl bg-white/5 border border-white/20 px-4 py-3 text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-2">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+62 812 3456 7890"
                      className="w-full rounded-xl bg-white/5 border border-white/20 px-4 py-3 text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-2">
                      Work Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="jane@company.com"
                      className="w-full rounded-xl bg-white/5 border border-white/20 px-4 py-3 text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-2">
                      Service Needed
                    </label>
                    <select className="w-full rounded-xl bg-[var(--deep-blue)] border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-[var(--brand-accent)]">
                      {SERVICES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-wider text-white/60 mb-2">
                      Shipment Details (Origin, Destination, Cargo)
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Item links, origin, destination, estimated weight..."
                      className="w-full rounded-xl bg-white/5 border border-white/20 px-4 py-3 text-white placeholder:text-white/35 focus:outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full sm:w-auto rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[#f9f9ff] px-8 py-3.5 text-base font-medium transition-colors cursor-pointer"
                    >
                      Submit Quote Request
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
