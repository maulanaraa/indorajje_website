"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, clearStoredAuth, setStoredAuth, type AuthUser } from "@/lib/api-client";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: { theme?: string; size?: string; width?: number; text?: string; shape?: string }
          ) => void;
        };
      };
    };
  }
}

export function GoogleSignInButton() {
  const router = useRouter();
  const btnRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  useEffect(() => {
    if (!clientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          if (!credential) return;
          setError(null);
          setLoading(true);
          try {
            const res = await apiFetch<{
              user: AuthUser;
              accessToken: string;
              refreshToken: string;
            }>("/auth/google", {
              method: "POST",
              auth: false,
              body: JSON.stringify({ idToken: credential }),
            });
            if (res.user.role === "ADMIN") {
              clearStoredAuth();
              setError("Akun Admin harus masuk melalui halaman Admin Login.");
              return;
            }
            setStoredAuth({
              accessToken: res.accessToken,
              refreshToken: res.refreshToken,
              user: res.user,
            });
            router.push("/dashboard");
          } catch (err) {
            setError(err instanceof Error ? err.message : "Google Sign-In gagal.");
          } finally {
            setLoading(false);
          }
        },
      });
      btnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width: 360,
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [clientId, router]);

  if (clientId) {
    return (
      <div className="w-full flex flex-col items-center gap-2">
        <div ref={btnRef} className="flex justify-center" />
        {loading && <p className="text-xs text-slate-500">Memproses login Google...</p>}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <button
        type="button"
        onClick={() =>
          setError(
            "Google OAuth belum aktif: isi NEXT_PUBLIC_GOOGLE_CLIENT_ID & GOOGLE_CLIENT_ID di .env terlebih dahulu."
          )
        }
        className="w-full min-h-[50px] flex items-center justify-center gap-2.5 py-3 px-4 border border-[#ededed] rounded-full bg-transparent hover:bg-[#f5f5f5] text-[#111] text-sm sm:text-[15px] font-medium transition-colors duration-300 cursor-pointer"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#EA4335" d="M12 5.04c1.9 0 3.53.65 4.85 1.9l3.6-3.6C18.27 1.3 15.4 0 12 0 7.31 0 3.26 2.69 1.28 6.6l4.2 3.26C6.47 6.89 9.01 5.04 12 5.04z" />
          <path fill="#4285F4" d="M23.49 12.27c0-.85-.08-1.68-.22-2.47H12v4.68h6.44a5.51 5.51 0 0 1-2.39 3.62l3.87 3c2.26-2.09 3.57-5.17 3.57-8.83z" />
          <path fill="#FBBC05" d="M5.48 14.14A7.18 7.18 0 0 1 5.1 12c0-.74.13-1.46.38-2.14L1.28 6.6A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4.2-3.26z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.87-3c-1.08.72-2.46 1.15-4.08 1.15-2.99 0-5.53-1.85-6.52-4.51l-4.2 3.26C3.26 21.31 7.31 24 12 24z" />
        </svg>
        <span>Sign In with Google</span>
      </button>
      {error && <p className="text-center text-xs text-amber-700">{error}</p>}
    </div>
  );
}
