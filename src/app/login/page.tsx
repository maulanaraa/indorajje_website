"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indorajjeData";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    router.push("/dashboard");
  }

  return (
    <AuthSplitShell
      title="Welcome Back"
      subtitle="Enter your email and password to access your account"
      imageSrc={SERVICES[0].image}
      imageAlt="IndoRajje Assisted Shopping and Delivery"
      bottomPrompt="Don’t have an account?"
      bottomLinkLabel="Create Account"
      bottomLinkHref="/register"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
          >
            Email or Suite ID
          </label>
          <input
            id="login-email"
            type="text"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email or Suite ID"
            className="w-full min-h-[54px] rounded-[12px] bg-[#f6f5f8] px-4 text-sm font-medium text-[#333] placeholder:text-[#111]/40 focus:outline-none focus:ring-2 focus:ring-[#2cac66]/40"
          />
        </div>

        <div>
          <label
            htmlFor="login-pass"
            className="block text-[15px] font-semibold leading-6 text-[#111] mb-1"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-pass"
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

        <div className="flex items-center justify-between pt-1 pb-2">
          <label className="inline-flex items-center gap-2 text-[15px] text-[#111] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded-[4px] border border-[#ccc] accent-[#2cac66]"
            />
            <span>Remember me</span>
          </label>

          <Link
            href="/contact"
            className="text-[15px] font-medium text-[#111] hover:text-[#2cac66] transition-colors duration-300"
          >
            Forgot Password
          </Link>
        </div>

        <button
          type="submit"
          className="group button-primary w-full min-h-[54px] rounded-full text-white text-base font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Login</span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </form>
    </AuthSplitShell>
  );
}
