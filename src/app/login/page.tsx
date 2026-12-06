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
      title="Welcome Back"
      subtitle="Sign in to access your IndoRaajje Suite ID, warehouse packages, and shipments."
      bottomPrompt="Don't have an account?"
      bottomLinkLabel="Sign Up"
      bottomLinkHref="/register"
      imageSrc={SERVICES[0].image}
      imageAlt="IndoRaajje freight forwarding portal"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 space-y-2">
            <p>{error}</p>
            {needsVerify && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="font-semibold text-[var(--dark-main)] underline hover:text-[var(--brand-accent)] cursor-pointer"
                >
                  Kirim Ulang Email Verifikasi
                </button>
                <Link href="/verify-email" className="font-semibold text-[var(--brand-accent)] underline">
                  Masukkan Token
                </Link>
              </div>
            )}
          </div>
        )}
        {resendMsg && (
          <div className="rounded-2xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-4 py-3 text-xs text-[var(--brand-accent-dark)]">
            {resendMsg}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="login-email" className="block text-sm font-semibold text-[#111]">
            Email Address*
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-[50px] px-4 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="login-password" className="block text-sm font-semibold text-[#111]">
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
              className="w-full h-[50px] px-4 pr-12 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#111]/45 hover:text-[#111] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm">
          <label className="flex items-center gap-2 text-[#111]/75 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#ededed] accent-[var(--brand-accent)]"
            />
            <span>Remember me</span>
          </label>
          <Link
            href="/forgot-password"
            className="font-semibold text-[#111] underline underline-offset-2 hover:text-[var(--brand-accent)]"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="button-primary w-full min-h-[50px] inline-flex items-center justify-center rounded-full bg-[var(--brand-accent)] text-white text-sm sm:text-[15px] font-semibold cursor-pointer disabled:opacity-60"
        >
          <span>{loading ? "Signing In..." : "Sign In"}</span>
        </button>
      </form>
    </AuthSplitShell>
  );
}
