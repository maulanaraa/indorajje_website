"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowUpRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indorajjeData";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/admin");
  }

  return (
    <AuthSplitShell
      title="Staff Portal"
      subtitle="Internal access for Admin & Warehouse Operations"
      imageSrc={SERVICES[1].image}
      imageAlt="IndoRajje Warehouse and Operations"
      bottomPrompt="Looking for the customer portal?"
      bottomLinkLabel="Customer Login"
      bottomLinkHref="/login"
      showSocialOptions={false}
    >
      <div className="mb-6 flex items-center justify-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2cac66]/30 bg-[#2cac66]/10 px-3.5 py-1 text-xs font-semibold text-[#1c7c48]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2cac66]" />
          Admin &amp; Warehouse Access Only
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
          >
            Staff Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="staff@indoraajje.id"
            className="w-full min-h-[54px] rounded-[12px] bg-[#f6f5f8] px-4 text-sm font-medium text-[#333] placeholder:text-[#111]/40 focus:outline-none focus:ring-2 focus:ring-[#2cac66]/40"
          />
        </div>

        <div>
          <label
            htmlFor="admin-pass"
            className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-pass"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter staff password"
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
            <span>Sign In to Admin</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </form>
    </AuthSplitShell>
  );
}
