"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indoraajjeData";
import { apiFetch, type AuthUser } from "@/lib/api-client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState<{
    user: AuthUser;
    message: string;
  } | null>(null);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResendStatus(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        user: AuthUser;
        requiresVerification: boolean;
        message: string;
      }>("/auth/register", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          password,
        }),
      });
      setRegistered({ user: res.user, message: res.message });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pendaftaran gagal.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResendStatus(null);
    try {
      await apiFetch("/auth/resend-verification", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim() }),
      });
      setResendStatus("Email verifikasi baru telah dikirim.");
    } catch (err) {
      setResendStatus(err instanceof Error ? err.message : "Gagal mengirim ulang email.");
    }
  }

  return (
    <AuthSplitShell
      accent="blue"
      badgeLabel="Create Free Suite"
      title="Create Account"
      subtitle="Register to get your dedicated IndoRaajje Suite ID and start shipping worldwide."
      bottomPrompt="Already have an account?"
      bottomLinkLabel="Sign In"
      bottomLinkHref="/login"
      imageSrc="/images/customer-auth-plane.jpg"
      imageAlt="IndoRaajje customer registration"
    >
      {registered ? (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            Akun berhasil dibuat · Suite ID: {registered.user.suiteNo || "Pending"}
          </p>
          <p className="text-xs leading-5 text-slate-700">{registered.message}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/verify-email"
              className="button-primary [--brand-accent:#0068a8] rounded-full bg-gradient-to-r from-[#00528A] via-[#0068A8] to-[#0077BE] px-4 py-2 text-xs font-semibold text-white"
            >
              <span>Verifikasi Email</span>
            </Link>
            <button
              type="button"
              onClick={handleResend}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Kirim Ulang Email
            </button>
          </div>
          {resendStatus && <p className="text-xs text-[#00528A]">{resendStatus}</p>}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="reg-name" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
              Full Name*
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aishath Nihad"
              className="w-full h-9 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#0068A8] focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-email" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
              Email Address*
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-9 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#0068A8] focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-phone" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
              Phone / WhatsApp
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+960 777-1234"
              className="w-full h-9 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#0068A8] focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-password" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
              Password* (min 8 karakter)
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full h-9 px-3.5 pr-11 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#0068A8] focus:outline-none transition-colors"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="button-primary [--brand-accent:#0068a8] w-full min-h-[42px] inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#00528A] via-[#0068A8] to-[#0077BE] text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? "Creating Account..." : "Sign Up"}</span>
          </button>
        </form>
      )}
    </AuthSplitShell>
  );
}
