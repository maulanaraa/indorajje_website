import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  apiFetch,
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth,
  uploadPdfToPresignedUrl,
} from "@/lib/api-client";

describe("api-client", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("rejects non-PDF file before calling presign API", async () => {
    const jpg = new File(["img"], "receipt.jpg", { type: "image/jpeg" });
    await expect(uploadPdfToPresignedUrl("INVOICE", jpg)).rejects.toThrow(/PDF/i);
  });

  it("refreshes access token on 401 and retries once", async () => {
    setStoredAuth({ accessToken: "expired-jwt", refreshToken: "valid-refresh" });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "token expired" }), { status: 401 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ accessToken: "fresh-jwt" }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), { status: 200 })
      );

    vi.stubGlobal("fetch", fetchMock);

    const res = await apiFetch<{ ok: boolean }>("/auth/me");
    expect(res.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    clearStoredAuth();
  });

  it("keeps customer and admin auth sessions isolated", () => {
    setStoredAuth({ accessToken: "cust-jwt", refreshToken: "cust-ref" }, true, "customer");
    setStoredAuth({ accessToken: "adm-jwt", refreshToken: "adm-ref" }, true, "admin");

    expect(getStoredAuth("customer").accessToken).toBe("cust-jwt");
    expect(getStoredAuth("admin").accessToken).toBe("adm-jwt");

    clearStoredAuth("admin");
    expect(getStoredAuth("customer").accessToken).toBe("cust-jwt");
    expect(getStoredAuth("admin").accessToken).toBeNull();
    clearStoredAuth("customer");
  });
});
