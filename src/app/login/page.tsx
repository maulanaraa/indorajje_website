"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indoraajjeData";
import { ApiError, apiFetch, clearStoredAuth, getStoredAuth, setStoredAuth, type AuthUser } from "@/lib/api-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const { accessToken, user } = getStoredAuth();
    if (accessToken && user && (user.role === "CUSTOMER" || user.role === "SUPER_ADMIN")) {
      router.replace("/dashboard");
    }
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResendMsg(null);
    setNeedsVerify(false);
    setLoading(true);
    try {
      const res = await apiFetch<{
        user: AuthUser;
        accessToken: string;
        refreshToken: string;
      }>("/auth/login", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.user.role === "ADMIN") {
        clearStoredAuth();
        setError("Akun Admin tidak dapat masuk lewat portal Customer. Silakan gunakan halaman Admin Login.");
        return;
      }
      setStoredAuth(
        {
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
          user: res.user,
        },
        rememberMe
      );
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && err.data?.requiresVerification) {
        setNeedsVerify(true);
      }
      setError(err instanceof Error ? err.message : "Gagal masuk ke akun.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    setResendMsg(null);
    try {
      await apiFetch("/auth/resend-verification", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim() }),
      });
      setResendMsg("Email verifikasi baru telah dikirim. Cek inbox atau folder spam Anda.");
    } catch (err) {
      setResendMsg(err instanceof Error ? err.message : "Gagal mengirim ulang verifikasi.");
    }
  }

  return (
    <AuthSplitShell
      accent="blue"
      badgeLabel="Customer Portal"
      title="Welcome Back"
      subtitle="Sign in to access your IndoRaajje Suite ID, warehouse packages, and shipments."
      bottomPrompt="Don't have an account?"
      bottomLinkLabel="Sign Up"
      bottomLinkHref="/register"
      imageSrc="/images/customer-auth-plane.jpg"
      imageAlt="IndoRaajje freight forwarding portal"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 space-y-1.5">
            <p>{error}</p>
            {needsVerify && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="font-semibold text-slate-900 underline hover:text-[#0068A8] cursor-pointer"
                >
                  Kirim Ulang Email Verifikasi
                </button>
                <Link href="/verify-email" className="font-semibold text-[#0068A8] underline">
                  Masukkan Token
                </Link>
              </div>
            )}
          </div>
        )}
        {resendMsg && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-[#00528A]">
            {resendMsg}
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="login-email" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
            Email Address*
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#0068A8] focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="login-password" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
            Password*
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-10 px-3.5 pr-11 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#0068A8] focus:outline-none transition-colors"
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0068A8]"
            />
            <span>Remember me</span>
          </label>
          <Link
            href="/forgot-password"
            className="font-semibold text-slate-800 underline underline-offset-2 hover:text-[#0068A8]"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="button-primary [--brand-accent:#0068a8] w-full min-h-[44px] inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#00528A] via-[#0068A8] to-[#0077BE] text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
        >
          <span>{loading ? "Signing In..." : "Sign In"}</span>
        </button>
      </form>
    </AuthSplitShell>
  );
}
