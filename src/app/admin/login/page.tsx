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
      title="Staff Portal"
      subtitle="Sign in with your IndoRaajje Admin or Super Admin credentials."
      bottomPrompt="Customer account?"
      bottomLinkLabel="Customer Sign In"
      bottomLinkHref="/login"
      imageSrc={SERVICES[0].image}
      imageAlt="IndoRaajje warehouse admin portal"
      showSocialOptions={false}
      showInnerLogo={true}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="admin-email" className="block text-sm font-semibold text-[#111]">
            Staff Email*
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="superadmin@indoraajje.id"
            className="w-full h-[50px] px-4 rounded-xl border border-[#ededed] text-sm text-[#111] focus:border-[var(--brand-accent)] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="admin-password" className="block text-sm font-semibold text-[#111]">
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

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[50px] rounded-full bg-[var(--dark-main)] text-white text-sm sm:text-[15px] font-semibold hover:bg-[#15153a] transition-colors cursor-pointer disabled:opacity-60"
        >
          {loading ? "Signing In..." : "Sign In to Admin"}
        </button>
      </form>
    </AuthSplitShell>
  );
}
