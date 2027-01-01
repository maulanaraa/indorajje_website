"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AuthSplitShell } from "@/components/AuthSplitShell";
import { SERVICES } from "@/data/indoraajjeData";
import { apiFetch, clearStoredAuth, setStoredAuth, type AuthUser } from "@/lib/api-client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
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

      if (res.user.role !== "ADMIN" && res.user.role !== "SUPER_ADMIN") {
        clearStoredAuth();
        setError("Akun ini bukan staf Admin atau Super Admin.");
        return;
      }

      setStoredAuth({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login admin gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSplitShell
      accent="red"
      badgeLabel="Staff Portal"
      title="Admin Sign In"
      subtitle="Sign in with your IndoRaajje Admin or Super Admin credentials."
      bottomPrompt="Customer account?"
      bottomLinkLabel="Customer Sign In"
      bottomLinkHref="/login"
      imageSrc="/images/admin-login-warehouse.jpg"
      imageAlt="IndoRaajje warehouse admin portal"
      showSocialOptions={false}
      showInnerLogo={true}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="admin-email" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
            Staff Email*
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="superadmin@indoraajje.id"
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#E01A35] focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="admin-password" className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700">
            Password*
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter staff password"
              className="w-full h-10 px-3.5 pr-11 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-900 focus:bg-white focus:border-[#E01A35] focus:outline-none transition-colors"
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
          className="button-primary [--brand-accent:#e01a35] w-full min-h-[44px] inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#B91C1C] via-[#E01A35] to-[#EF4444] text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
        >
          <span>{loading ? "Signing In..." : "Sign In to Admin"}</span>
        </button>
      </form>
    </AuthSplitShell>
  );
}
