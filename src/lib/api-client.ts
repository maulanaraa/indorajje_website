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

const ACCESS_TOKEN_KEY = "indoraajje_access_token";
const REFRESH_TOKEN_KEY = "indoraajje_refresh_token";
const USER_KEY = "indoraajje_user";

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

const REMEMBER_ME_KEY = "indoraajje_remember_me";

export function getStoredAuth(): {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
} {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null, user: null };
  }
  const sess = typeof sessionStorage !== "undefined" ? sessionStorage : null;
  const accessToken =
    sess?.getItem(ACCESS_TOKEN_KEY) ?? localStorage.getItem(ACCESS_TOKEN_KEY);
  const refreshToken =
    sess?.getItem(REFRESH_TOKEN_KEY) ?? localStorage.getItem(REFRESH_TOKEN_KEY);
  const rawUser = sess?.getItem(USER_KEY) ?? localStorage.getItem(USER_KEY);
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
  remember?: boolean
) {
  if (typeof window === "undefined") return;
  const sess = typeof sessionStorage !== "undefined" ? sessionStorage : null;
  const usePersistent =
    remember !== undefined ? remember : localStorage.getItem(REMEMBER_ME_KEY) !== "0";

  if (remember !== undefined) {
    localStorage.setItem(REMEMBER_ME_KEY, remember ? "1" : "0");
    if (remember) {
      sess?.removeItem(ACCESS_TOKEN_KEY);
      sess?.removeItem(REFRESH_TOKEN_KEY);
      sess?.removeItem(USER_KEY);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  const target = !usePersistent && sess ? sess : localStorage;
  if (payload.accessToken) {
    target.setItem(ACCESS_TOKEN_KEY, payload.accessToken);
  }
  if (payload.refreshToken) {
    target.setItem(REFRESH_TOKEN_KEY, payload.refreshToken);
  }
  if (payload.user) {
    target.setItem(USER_KEY, JSON.stringify(payload.user));
  }
}

export function clearStoredAuth() {
  if (typeof window === "undefined") return;
  const sess = typeof sessionStorage !== "undefined" ? sessionStorage : null;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(REMEMBER_ME_KEY);
  sess?.removeItem(ACCESS_TOKEN_KEY);
  sess?.removeItem(REFRESH_TOKEN_KEY);
  sess?.removeItem(USER_KEY);
}

export function hasAuthToken(): boolean {
  return Boolean(getStoredAuth().accessToken);
}

let inflightRefresh: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (inflightRefresh) return inflightRefresh;
  const { refreshToken } = getStoredAuth();
  if (!refreshToken) return null;

  inflightRefresh = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearStoredAuth();
        return null;
      }
      const data = (await res.json()) as { accessToken?: string; user?: AuthUser };
      if (!data.accessToken) {
        clearStoredAuth();
        return null;
      }
      setStoredAuth({ accessToken: data.accessToken, user: data.user });
      return data.accessToken;
    } catch {
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();

  return inflightRefresh;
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

  if (auth) {
    const { accessToken } = getStoredAuth();
    if (accessToken) {
      mergedHeaders.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: mergedHeaders,
  });

  if (res.status === 401 && auth && !skipRefresh) {
    const nextToken = await refreshAccessToken();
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

export async function logoutSession() {
  const { refreshToken } = getStoredAuth();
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
  clearStoredAuth();
}
