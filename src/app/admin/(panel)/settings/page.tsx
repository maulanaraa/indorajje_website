"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { KeyRound, Save, Sheet } from "lucide-react";

type SettingsResponse = {
  geminiApiKeySet: boolean;
  geminiApiKeyMasked: string;
  googleSheetWebhookSet: boolean;
  googleSheetWebhookUrl: string;
};

export default function AdminSettingsPage() {
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [geminiMasked, setGeminiMasked] = useState("");
  const [geminiSet, setGeminiSet] = useState(false);

  const [sheetUrl, setSheetUrl] = useState("");
  const [sheetSet, setSheetSet] = useState(false);

  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  const isSuperAdmin = getStoredAuth().user?.role === "SUPER_ADMIN";
  const [loading, setLoading] = useState<boolean>(() => hasAuthToken() && isSuperAdmin);

  useEffect(() => {
    if (!hasAuthToken() || !isSuperAdmin) {
      setLoading(false);
      return;
    }
    apiFetch<SettingsResponse>("/admin/settings")
      .then((res) => {
        setGeminiSet(res.geminiApiKeySet);
        setGeminiMasked(res.geminiApiKeyMasked || "");
        setSheetSet(res.googleSheetWebhookSet);
        setSheetUrl(res.googleSheetWebhookUrl || "");
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isSuperAdmin]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!geminiApiKey.trim() && !sheetUrl.trim()) {
      showToast("Masukkan minimal satu pengaturan untuk disimpan.", "warning");
      return;
    }
    if (!hasAuthToken()) {
      showToast("Silakan login sebagai admin terlebih dahulu.", "error");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/admin/settings", {
        method: "POST",
        body: JSON.stringify({
          geminiApiKey: geminiApiKey.trim(),
          googleSheetWebhookUrl: sheetUrl.trim(),
        }),
      });
      if (geminiApiKey.trim()) {
        setGeminiSet(true);
        const k = geminiApiKey.trim();
        setGeminiMasked(k.length > 10 ? `${k.slice(0, 6)}...${k.slice(-4)}` : "****");
        setGeminiApiKey("");
      }
      if (sheetUrl.trim()) {
        setSheetSet(true);
      }
      showToast("Settings berhasil disimpan dan langsung aktif.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menyimpan settings.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (!isSuperAdmin) {
    return (
      <div className="max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-xs text-amber-900">
        <p className="font-bold">Akses Dibatasi</p>
        <p className="mt-1">Halaman Settings hanya dapat diakses oleh akun dengan role Super Admin.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-5">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />

      <div>
        <h1 className="text-lg font-bold text-[var(--dark-main)]">API Keys &amp; Integrations</h1>
        <p className="mt-1 text-xs text-slate-500">
          Kelola API Key untuk OCR Invoice (Gemini) dan Webhook Google Sheets tanpa perlu restart server.
        </p>
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 animate-pulse">
          <div className="h-4 w-44 rounded bg-slate-200/80" />
          <div className="h-9 w-full rounded-xl bg-slate-200/70" />
          <div className="h-4 w-48 rounded bg-slate-200/80" />
          <div className="h-9 w-full rounded-xl bg-slate-200/70" />
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="settings-gemini-key" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dark-main)]">
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              <span>Gemini API Key (OCR Generate Items)</span>
            </label>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                geminiSet
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {geminiSet ? `Configured (${geminiMasked})` : "Not Set"}
            </span>
          </div>
          <input
            id="settings-gemini-key"
            type="password"
            autoComplete="new-password"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
            placeholder={
              geminiSet
                ? "Masukkan key baru jika ingin mengganti..."
                : "AQ.Ab8R... / AIza..."
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
          />
          <p className="text-[11px] text-slate-400">
            Kosongkan jika tidak ingin mengubah key yang sudah tersimpan.
          </p>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <label htmlFor="settings-sheet-url" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dark-main)]">
              <Sheet className="h-3.5 w-3.5 text-slate-500" />
              <span>Google Sheet Webhook URL (Assisted Shopping Sync)</span>
            </label>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                sheetSet
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-500 border border-slate-200"
              }`}
            >
              {sheetSet ? "Configured" : "Not Set"}
            </span>
          </div>
          <input
            id="settings-sheet-url"
            type="url"
            value={sheetUrl}
            onChange={(e) => setSheetUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
