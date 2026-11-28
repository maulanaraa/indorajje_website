"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowUpRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indorajjeData";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [generatedSuite, setGeneratedSuite] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const randomNum = 1000 + ((name.length * 137 + email.length * 53) % 8999);
    setGeneratedSuite(`SUITE RB-${randomNum}`);
  }

  return (
    <AuthSplitShell
      title="Create Account"
      subtitle="Enter your details to get your Indonesia warehouse Suite ID"
      imageSrc={SERVICES[2].image}
      imageAlt="IndoRajje Worldwide Air Freight"
      bottomPrompt="Already have an account?"
      bottomLinkLabel="Login"
      bottomLinkHref="/login"
      showSocialOptions={!generatedSuite}
    >
      {generatedSuite ? (
        <div className="space-y-5 rounded-[16px] border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex items-start gap-3 text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2cac66]" />
            <div>
              <p className="text-base font-semibold">Account &amp; Suite ID Created</p>
              <p className="mt-1 text-sm text-emerald-800">
                Hello {name}, use your personal Suite ID below when sending packages to our Indonesia warehouse:
              </p>
              <p className="mt-3 inline-block rounded-lg bg-white px-3.5 py-1.5 tabular-nums text-sm font-bold text-[#05051e] border border-emerald-200">
                {generatedSuite}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard"
            className="group button-primary w-full min-h-[54px] rounded-full text-white text-base font-medium inline-flex items-center justify-center gap-1.5"
          >
            <span>Go to Customer Portal</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
            >
              Your Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full min-h-[54px] rounded-[12px] bg-[#f6f5f8] px-4 text-sm font-medium text-[#333] placeholder:text-[#111]/40 focus:outline-none focus:ring-2 focus:ring-[#2cac66]/40"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
            >
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full min-h-[54px] rounded-[12px] bg-[#f6f5f8] px-4 text-sm font-medium text-[#333] placeholder:text-[#111]/40 focus:outline-none focus:ring-2 focus:ring-[#2cac66]/40"
            />
          </div>

          <div>
            <label
              htmlFor="reg-pass"
              className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="reg-pass"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full min-h-[54px] rounded-[12px] bg-[#f6f5f8] pl-4 pr-12 text-sm font-medium text-[#333] placeholder:text-[#111]/40 focus:outline-none focus:ring-2 focus:ring-[#2cac66]/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#111]/55 hover:text-[#111] p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="group button-primary w-full min-h-[54px] rounded-full text-white text-base font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Create Account</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </form>
      )}
    </AuthSplitShell>
  );
}
