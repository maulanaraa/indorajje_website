"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indoraajjeData";
import { apiFetch } from "@/lib/api-client";

function ForgotPasswordInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlToken = searchParams.get("token") || "";

  const [mode, setMode] = useState<"request" | "reset">(urlToken ? "reset" : "request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(urlToken);
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRequest(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim() }),
      });
      setSuccess("Jika email terdaftar, instruksi reset password telah dikirim.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses permintaan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ token: token.trim(), newPassword }),
      });
      setSuccess("Password berhasil diperbarui. Mengalihkan ke login...");
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mereset password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      title={mode === "request" ? "Forgot Password" : "Reset Password"}
      subtitle="Masukkan email Anda untuk menerima link reset password, atau gunakan token reset."
      bottomPrompt="Ingat password Anda?"
      bottomLinkLabel="Sign In"
      bottomLinkHref="/login"
      imageSrc={SERVICES[0].image}
      imageAlt="IndoRaajje account recovery"
      showSocialOptions={false}
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-2xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-4 py-3 text-sm text-[var(--brand-accent-dark)]">
            {success}
          </div>
        )}

        {mode === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="fp-email" className="block text-sm font-semibold text-[#111]">
                Email Address*
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-[50px] px-4 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[50px] rounded-full bg-[var(--brand-accent)] text-white text-sm font-semibold hover:bg-[var(--brand-accent-dark)] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? "Mengirim..." : "Kirim Link Reset"}
            </button>
            <button
              type="button"
              onClick={() => setMode("reset")}
              className="w-full text-center text-xs font-medium text-slate-600 underline hover:text-[var(--brand-accent)] cursor-pointer"
            >
              Sudah punya token reset? Masukkan di sini
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="rp-token" className="block text-sm font-semibold text-[#111]">
                Reset Token*
              </label>
              <input
                id="rp-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Token reset password"
                className="w-full h-[50px] px-4 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="rp-pass" className="block text-sm font-semibold text-[#111]">
                Password Baru* (min 8 karakter)
              </label>
              <input
                id="rp-pass"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-[50px] px-4 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[50px] rounded-full bg-[var(--brand-accent)] text-white text-sm font-semibold hover:bg-[var(--brand-accent-dark)] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? "Menyimpan..." : "Simpan Password Baru"}
            </button>
          </form>
        )}
      </div>
    </AuthSplitShell>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f9f9ff]" />}>
      <ForgotPasswordInner />
    </Suspense>
  );
}
