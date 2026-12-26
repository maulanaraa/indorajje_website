export type UserRole = "CUSTOMER" | "ADMIN" | "SUPER_ADMIN";

export interface AuthUser {
  id: string;
  suiteNo?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  verified: boolean;
}

export type AuthScope = "customer" | "admin";

function resolveAuthScope(explicit?: AuthScope, apiPath?: string): AuthScope {
  if (explicit) return explicit;
  if (apiPath && apiPath.startsWith("/admin")) return "admin";
  if (typeof window !== "undefined" && window.location?.pathname?.startsWith("/admin")) {
    return "admin";
  }
  return "customer";
}

function getScopeKeys(scope: AuthScope) {
  if (scope === "admin") {
    return {
      access: "indoraajje_admin_access_token",
      refresh: "indoraajje_admin_refresh_token",
      user: "indoraajje_admin_user",
      remember: "indoraajje_admin_remember_me",
    };
  }
  return {
    access: "indoraajje_access_token",
    refresh: "indoraajje_refresh_token",
    user: "indoraajje_user",
    remember: "indoraajje_remember_me",
  };
}

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  data?: Record<string, unknown>;

  constructor(status: number, message: string, data?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export function getStoredAuth(scope?: AuthScope): {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
} {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null, user: null };
  }
  const keys = getScopeKeys(resolveAuthScope(scope));
  const sess = typeof sessionStorage !== "undefined" ? sessionStorage : null;
  const accessToken = sess?.getItem(keys.access) ?? localStorage.getItem(keys.access);
  const refreshToken = sess?.getItem(keys.refresh) ?? localStorage.getItem(keys.refresh);
  const rawUser = sess?.getItem(keys.user) ?? localStorage.getItem(keys.user);
  let user: AuthUser | null = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as AuthUser;
    } catch {
      user = null;
    }
  }
  return { accessToken, refreshToken, user };
}

export function setStoredAuth(
  payload: {
    accessToken?: string | null;
    refreshToken?: string | null;
    user?: AuthUser | null;
  },
  remember?: boolean,
  scope?: AuthScope
) {
  if (typeof window === "undefined") return;
  const keys = getScopeKeys(resolveAuthScope(scope));
  const sess = typeof sessionStorage !== "undefined" ? sessionStorage : null;
  const usePersistent =
    remember !== undefined ? remember : localStorage.getItem(keys.remember) !== "0";

  if (remember !== undefined) {
    localStorage.setItem(keys.remember, remember ? "1" : "0");
    if (remember) {
      sess?.removeItem(keys.access);
      sess?.removeItem(keys.refresh);
      sess?.removeItem(keys.user);
    } else {
      localStorage.removeItem(keys.access);
      localStorage.removeItem(keys.refresh);
      localStorage.removeItem(keys.user);
    }
  }

  const target = !usePersistent && sess ? sess : localStorage;
  if (payload.accessToken) {
    target.setItem(keys.access, payload.accessToken);
  }
  if (payload.refreshToken) {
    target.setItem(keys.refresh, payload.refreshToken);
  }
  if (payload.user) {
    target.setItem(keys.user, JSON.stringify(payload.user));
  }
}

export function clearStoredAuth(scope?: AuthScope) {
  if (typeof window === "undefined") return;
  const keys = getScopeKeys(resolveAuthScope(scope));
  const sess = typeof sessionStorage !== "undefined" ? sessionStorage : null;
  localStorage.removeItem(keys.access);
  localStorage.removeItem(keys.refresh);
  localStorage.removeItem(keys.user);
  localStorage.removeItem(keys.remember);
  sess?.removeItem(keys.access);
  sess?.removeItem(keys.refresh);
  sess?.removeItem(keys.user);
}

export function hasAuthToken(scope?: AuthScope): boolean {
  return Boolean(getStoredAuth(scope).accessToken);
}

const inflightRefresh: Partial<Record<AuthScope, Promise<string | null>>> = {};

async function refreshAccessToken(scope: AuthScope): Promise<string | null> {
  if (inflightRefresh[scope]) return inflightRefresh[scope]!;
  const { refreshToken } = getStoredAuth(scope);
  if (!refreshToken) return null;

  inflightRefresh[scope] = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearStoredAuth(scope);
        return null;
      }
      const data = (await res.json()) as {
        accessToken?: string;
        refreshToken?: string;
        user?: AuthUser;
      };
      if (!data.accessToken) {
        clearStoredAuth(scope);
        return null;
      }
      setStoredAuth(
        {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          user: data.user,
        },
        undefined,
        scope
      );
      return data.accessToken;
    } catch {
      return null;
    } finally {
      inflightRefresh[scope] = undefined;
    }
  })();

  return inflightRefresh[scope]!;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean; skipRefresh?: boolean } = {}
): Promise<T> {
  const { auth = true, skipRefresh = false, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);
  if (typeof rest.body === "string" && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  const scope = resolveAuthScope(undefined, path);

  if (auth) {
    const { accessToken } = getStoredAuth(scope);
    if (accessToken) {
      mergedHeaders.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: mergedHeaders,
  });

  if (res.status === 401 && auth && !skipRefresh) {
    const nextToken = await refreshAccessToken(scope);
    if (nextToken) {
      return apiFetch<T>(path, { ...options, skipRefresh: true });
    }
  }

  const text = await res.text();
  let data: Record<string, unknown> | undefined;
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = undefined;
    }
  }

  if (!res.ok) {
    const msg =
      (typeof data?.error === "string" && data.error) ||
      (typeof data?.message === "string" && data.message) ||
      res.statusText ||
      "Request failed";
    throw new ApiError(res.status, msg, data);
  }

  return (data ?? {}) as T;
}

async function presignAndPut(
  purpose: "INVOICE" | "PAYMENT_PROOF" | "PACKAGE_PHOTO",
  file: File,
  contentType: string
): Promise<string> {
  const presign = await apiFetch<{
    objectKey: string;
    uploadUrl: string;
    mockMode?: boolean;
  }>("/storage/presign-upload", {
    method: "POST",
    body: JSON.stringify({
      purpose,
      fileName: file.name,
      contentType,
      sizeBytes: file.size,
    }),
  });

  if (!presign.mockMode && presign.uploadUrl) {
    const putRes = await fetch(presign.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: file,
    });
    if (!putRes.ok) {
      throw new Error("Gagal mengunggah file ke penyimpanan.");
    }
  }

  return presign.objectKey;
}

export async function uploadPdfToPresignedUrl(
  purpose: "INVOICE" | "PAYMENT_PROOF",
  file: File
): Promise<string> {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    throw new Error("Hanya file PDF (.pdf) yang diperbolehkan.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran file PDF maksimal 5 MB.");
  }
  return presignAndPut(purpose, file, "application/pdf");
}

export async function uploadPackagePhotoToPresignedUrl(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  const isJpg = file.type === "image/jpeg" || lower.endsWith(".jpg") || lower.endsWith(".jpeg");
  const isPng = file.type === "image/png" || lower.endsWith(".png");
  if (!isJpg && !isPng) {
    throw new Error("Hanya foto JPG atau PNG yang diperbolehkan.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }
  return presignAndPut("PACKAGE_PHOTO", file, isPng ? "image/png" : "image/jpeg");
}

export async function getPresignedViewUrl(objectKey: string): Promise<string> {
  const res = await apiFetch<{ viewUrl?: string; mockMode?: boolean }>(
    `/storage/presign-view?key=${encodeURIComponent(objectKey)}`
  );
  return res.viewUrl || "";
}

export async function logoutSession(scope?: AuthScope) {
  const activeScope = resolveAuthScope(scope);
  const { refreshToken } = getStoredAuth(activeScope);
  if (refreshToken) {
    try {
      await apiFetch("/auth/logout", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Tetap bersihkan sesi lokal meski backend sedang tidak terjangkau
    }
  }
  clearStoredAuth(activeScope);
}
