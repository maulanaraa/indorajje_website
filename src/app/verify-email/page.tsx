"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indoraajjeData";
import { apiFetch, setStoredAuth, type AuthUser } from "@/lib/api-client";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialToken = searchParams.get("token") || "";

  const [token, setToken] = useState(initialToken);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">(
    initialToken ? "verifying" : "idle"
  );
  const [message, setMessage] = useState("");
  const [resendMsg, setResendMsg] = useState("");

  const submitVerification = useCallback(
    (value: string) =>
      apiFetch<{
        message: string;
        user?: AuthUser;
        accessToken?: string;
        refreshToken?: string;
      }>("/auth/verify-email", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ token: value.trim() }),
      })
        .then((res) => {
          if (res.accessToken && res.refreshToken && res.user) {
            setStoredAuth({
              accessToken: res.accessToken,
              refreshToken: res.refreshToken,
              user: res.user,
            });
          }
          setStatus("success");
          setMessage(res.message || "Email berhasil diverifikasi.");
          setTimeout(() => router.push("/dashboard"), 1200);
        })
        .catch((err) => {
          setStatus("error");
          setMessage(err instanceof Error ? err.message : "Token verifikasi tidak valid.");
        }),
    [router]
  );

  useEffect(() => {
    if (initialToken) {
      void submitVerification(initialToken);
    }
  }, [initialToken, submitVerification]);

  async function handleManualVerify(e: FormEvent) {
    e.preventDefault();
    if (!token.trim()) return;
    setStatus("verifying");
    setMessage("");
    await submitVerification(token);
  }

  async function handleResend(e: FormEvent) {
    e.preventDefault();
    setResendMsg("");
    try {
      await apiFetch("/auth/resend-verification", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim() }),
      });
      setResendMsg("Jika email terdaftar dan belum terverifikasi, link baru telah dikirim.");
    } catch (err) {
      setResendMsg(err instanceof Error ? err.message : "Gagal mengirim ulang email.");
    }
  }

  return (
    <AuthSplitShell
      title="Verify Email"
      subtitle="Selesaikan verifikasi email untuk mengaktifkan Suite ID IndoRaajje Anda."
      bottomPrompt="Sudah verifikasi?"
      bottomLinkLabel="Sign In"
      bottomLinkHref="/login"
      imageSrc={SERVICES[0].image}
      imageAlt="IndoRaajje freight verification"
      showSocialOptions={false}
    >
      <div className="space-y-6">
        {status === "verifying" && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            Memverifikasi token Anda...
          </div>
        )}
        {status === "success" && (
          <div className="rounded-2xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-4 py-3 text-sm font-medium text-[var(--brand-accent-dark)]">
            {message} Mengalihkan ke portal...
          </div>
        )}
        {status === "error" && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {message}
          </div>
        )}

        <form onSubmit={handleManualVerify} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="verify-token" className="block text-sm font-semibold text-[#111]">
              Token Verifikasi
            </label>
            <input
              id="verify-token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Tempel token dari email verifikasi"
              className="w-full h-[50px] px-4 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={status === "verifying"}
            className="w-full min-h-[50px] rounded-full bg-[var(--brand-accent)] text-white text-sm font-semibold hover:bg-[var(--brand-accent-dark)] transition-colors cursor-pointer disabled:opacity-60"
          >
            Verifikasi Email
          </button>
        </form>

        <form onSubmit={handleResend} className="border-t border-[#ededed] pt-5 space-y-3">
          <p className="text-xs font-medium text-[#111]/70">Belum menerima email verifikasi?</p>
          <div className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 h-[44px] px-3.5 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full border border-[var(--dark-main)] px-4 text-xs font-semibold text-[var(--dark-main)] hover:bg-[var(--dark-main)] hover:text-white transition-colors cursor-pointer"
            >
              Kirim Ulang
            </button>
          </div>
          {resendMsg && <p className="text-xs text-[var(--brand-accent-dark)]">{resendMsg}</p>}
        </form>

        <p className="text-center text-xs text-slate-500">
          <Link href="/login" className="underline hover:text-[var(--brand-accent)]">
            Kembali ke halaman login
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f9f9ff]" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
