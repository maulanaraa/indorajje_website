"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { AdminTableSkeletonRows } from "@/components/AdminSkeleton";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_CUSTOMERS, AdminCustomerRow } from "@/data/mock-admin";
import { DESTINATION_RATES } from "@/data/mock-rates";
import {
  CheckCircle2,
  Eye,
  Filter,
  Mail,
  MapPin,
  MoreVertical,
  Package,
  Phone,
  Plus,
  Send,
  Ship,
  X,
  XCircle,
} from "lucide-react";

interface ExtendedCustomer extends AdminCustomerRow {
  idCardNo?: string;
  gender?: string;
  dob?: string;
  addresses?: string[];
  packagesCount?: number;
  shipmentsCount?: number;
  totalWeightKg?: number;
}

const INITIAL_EXTENDED: ExtendedCustomer[] = ADMIN_CUSTOMERS.map((c) => ({
  ...c,
  idCardNo: "A-1920481",
  gender: "Female",
  dob: "1995-04-12",
  addresses: [`H. Orchid Magu, ${c.country}`],
}));

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<ExtendedCustomer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [verifyFilter, setVerifyFilter] = useState("ALL");
  const [emailVerifiedFilter, setEmailVerifiedFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [viewCustomer, setViewCustomer] = useState<ExtendedCustomer | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  const [newName, setNewName] = useState("");
  const [newIdCard, setNewIdCard] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newGender, setNewGender] = useState("Female");
  const [newDob, setNewDob] = useState("");
  const [newCountry, setNewCountry] = useState("Maldives");
  const [newVerified, setNewVerified] = useState(true);
  const [newActive, setNewActive] = useState(true);

  const [newAddressInput, setNewAddressInput] = useState("");

  useEffect(() => {
    if (!hasAuthToken()) {
      setCustomers(INITIAL_EXTENDED);
      setLoading(false);
      return;
    }
    apiFetch<{ customers?: ExtendedCustomer[]; items?: ExtendedCustomer[] }>("/admin/customers")
      .then((res) => {
        const list = res.customers ?? res.items;
        if (Array.isArray(list)) {
          setCustomers(
            list.map((c) => ({
              ...c,
              country: c.country || "Maldives",
              addresses: c.addresses && c.addresses.length > 0 ? c.addresses : [`${c.country || "Maldives"}`],
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    function onSearch(ev: Event) {
      const custom = ev as CustomEvent<string>;
      setSearchQuery(typeof custom.detail === "string" ? custom.detail.toLowerCase() : "");
    }
    window.addEventListener("admin:search", onSearch);
    return () => window.removeEventListener("admin:search", onSearch);
  }, []);

  const hasFilter =
    statusFilter !== "ALL" ||
    verifyFilter !== "ALL" ||
    emailVerifiedFilter !== "ALL" ||
    searchQuery !== "";

  const [page, setPage] = useState(1);
  const filtered = customers.filter((c) => {
    if (statusFilter === "ACTIVE" && !c.active) return false;
    if (statusFilter === "INACTIVE" && c.active) return false;
    if (verifyFilter === "YES" && !c.verified) return false;
    if (verifyFilter === "NO" && c.verified) return false;
    if (emailVerifiedFilter === "YES" && !c.verified) return false;
    if (emailVerifiedFilter === "NO" && c.verified) return false;
    if (searchQuery) {
      const hay = `${c.name} ${c.email} ${c.suiteNo} ${c.phone}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }

  function clearFilters() {
    setStatusFilter("ALL");
    setVerifyFilter("ALL");
    setEmailVerifiedFilter("ALL");
  }

  async function handleCreateCustomer(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    if (!hasAuthToken()) {
      showToast("Please sign in as admin first.", "error");
      return;
    }
    try {
      const res = await apiFetch<{ customer: ExtendedCustomer }>("/admin/customers", {
        method: "POST",
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim(),
          phone: newPhone.trim(),
          country: newCountry,
          verified: newVerified,
          active: newActive,
        }),
      });
      const created: ExtendedCustomer = {
        ...res.customer,
        idCardNo: newIdCard.trim() || "-",
        gender: newGender,
        dob: newDob || "-",
      };
      setCustomers((prev) => [created, ...prev]);
      setCreateOpen(false);
      setNewName("");
      setNewIdCard("");
      setNewEmail("");
      setNewPhone("");
      showToast(`Customer ${created.name} (${created.suiteNo}) saved to database.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create customer.", "error");
    }
  }

  async function handleAddAddress(e: FormEvent) {
    e.preventDefault();
    if (!viewCustomer || !newAddressInput.trim()) return;
    if (!hasAuthToken()) {
      showToast("Please sign in as admin first.", "error");
      return;
    }
    try {
      const res = await apiFetch<{ address: string }>(
        `/admin/customers/${viewCustomer.id}/addresses`,
        {
          method: "POST",
          body: JSON.stringify({
            addressLine: newAddressInput.trim(),
            country: viewCustomer.country || "Maldives",
          }),
        }
      );
      const updatedList = [...(viewCustomer.addresses ?? []), res.address];
      setCustomers((prev) =>
        prev.map((c) => (c.id === viewCustomer.id ? { ...c, addresses: updatedList } : c))
      );
      setViewCustomer({ ...viewCustomer, addresses: updatedList });
      setNewAddressInput("");
      showToast("Address saved to database.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save address.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />

      {/* Filter & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Filter className="h-4 w-4 text-slate-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
          >
            <option value="ALL">Status: All</option>
            <option value="ACTIVE">Status: Active</option>
            <option value="INACTIVE">Status: Inactive</option>
          </select>
          <select
            value={verifyFilter}
            onChange={(e) => setVerifyFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
          >
            <option value="ALL">Verify: All</option>
            <option value="YES">Verify: Yes</option>
            <option value="NO">Verify: No</option>
          </select>
          <select
            value={emailVerifiedFilter}
            onChange={(e) => setEmailVerifiedFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
          >
            <option value="ALL">Email Verified: All</option>
            <option value="YES">Email Verified: Yes</option>
          </select>
          {hasFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-slate-500 hover:text-[var(--dark-main)] cursor-pointer"
              aria-label="Clear filter"
            >
              <XCircle className="h-5 w-5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Customer
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Suite No.</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Active</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <AdminTableSkeletonRows cols={8} rows={6} />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filtered
                .slice(
                  (Math.min(page, Math.max(1, Math.ceil(filtered.length / 15))) - 1) * 15,
                  Math.min(page, Math.max(1, Math.ceil(filtered.length / 15))) * 15
                )
                .map((c) => (
                <tr key={c.id} className="hover:bg-[#f9f9ff]">
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[var(--dark-main)]">
                    <CopyableText
                      value={c.suiteNo}
                      label="Suite ID"
                      onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <CopyableText
                      value={c.name}
                      label="Customer"
                      className="font-semibold text-[var(--dark-main)]"
                      onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                    />
                    <p className="text-[11px] text-slate-400">{c.country}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <CopyableText
                      value={c.email}
                      label="Email"
                      className="font-medium text-slate-800"
                      onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                    />
                    <p className="text-[11px] text-slate-400">
                      {c.verified ? "Email verified" : "Email unverified"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    <CopyableText
                      value={c.phone}
                      label="Phone"
                      onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                    />
                  </td>
                  <td className="px-4 py-3.5 text-slate-500">Google</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        c.verified
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {c.verified ? "YES" : "NO"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        c.active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      {c.active ? "YES" : "NO"}
                    </span>
                  </td>
                  <td className="relative px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        title="View customer"
                        onClick={() => setViewCustomer(c)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuOpenId((prev) => (prev === c.id ? null : c.id))}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>

                    {menuOpenId === c.id && (
                      <div className="absolute right-4 top-12 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-lg">
                        <button
                          type="button"
                          onClick={async () => {
                            setMenuOpenId(null);
                            if (hasAuthToken()) {
                              try {
                                const res = await apiFetch<{ verified: boolean }>(
                                  `/admin/customers/${c.id}/toggle-verified`,
                                  { method: "POST" }
                                );
                                setCustomers((prev) =>
                                  prev.map((item) =>
                                    item.id === c.id ? { ...item, verified: res.verified } : item
                                  )
                                );
                                showToast(`Updated verification status for ${c.name}.`);
                              } catch (err) {
                                showToast(
                                  err instanceof Error ? err.message : "Failed to update verification",
                                  "error"
                                );
                              }
                              return;
                            }
                            setCustomers((prev) =>
                              prev.map((item) =>
                                item.id === c.id ? { ...item, verified: !item.verified } : item
                              )
                            );
                            showToast(`Updated verification status for ${c.name}.`);
                          }}
                          className="block w-full rounded-lg px-3 py-2 text-xs text-slate-700 hover:bg-[#f9f9ff] cursor-pointer"
                        >
                          Toggle Verified
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            setMenuOpenId(null);
                            if (hasAuthToken()) {
                              try {
                                await apiFetch(`/admin/customers/${c.id}/resend-verify`, {
                                  method: "POST",
                                });
                                showToast(`Verification link resent to ${c.email}.`);
                              } catch (err) {
                                showToast(
                                  err instanceof Error ? err.message : "Failed to resend verification email",
                                  "error"
                                );
                              }
                              return;
                            }
                            showToast(`Verification link resent to ${c.email}.`);
                          }}
                          className="flex w-full items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-[var(--brand-accent)] hover:bg-[#f9f9ff] cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Resend Verify Link
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
        <AdminPaginator
          total={filtered.length}
          page={Math.min(page, Math.max(1, Math.ceil(filtered.length / 15)))}
          pageSize={15}
          onPageChange={setPage}
        />
      </div>

      {/* Modal: Create Customer */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreateCustomer}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Add Customer</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div>
                <label htmlFor="cust-name" className="mb-1 block font-medium text-slate-600">Name *</label>
                <input
                  id="cust-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cust-id-card" className="mb-1 block font-medium text-slate-600">
                  ID Card / Passport No.
                </label>
                <input
                  id="cust-id-card"
                  type="text"
                  value={newIdCard}
                  onChange={(e) => setNewIdCard(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cust-email" className="mb-1 block font-medium text-slate-600">Email *</label>
                <input
                  id="cust-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cust-phone" className="mb-1 block font-medium text-slate-600">Contact Number</label>
                <input
                  id="cust-phone"
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cust-gender" className="mb-1 block font-medium text-slate-600">Gender</label>
                <select
                  id="cust-gender"
                  value={newGender}
                  onChange={(e) => setNewGender(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Date of Birth</label>
                <input
                  type="date"
                  value={newDob}
                  onChange={(e) => setNewDob(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-medium text-slate-600">Select Country</label>
                <select
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  {DESTINATION_RATES.map((d) => (
                    <option key={d.countryCode} value={d.countryName}>
                      {d.countryName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs text-slate-700 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newVerified}
                  onChange={(e) => setNewVerified(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-accent)]"
                />
                <span>Verified</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newActive}
                  onChange={(e) => setNewActive(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-accent)]"
                />
                <span>Active</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Create Customer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Customer View */}
      {viewCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-full bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand-accent-dark)] tabular-nums">
                  {viewCustomer.suiteNo}
                </span>
                <h2 className="mt-2 text-lg font-bold text-[var(--dark-main)]">{viewCustomer.name}</h2>
                <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {viewCustomer.email}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {viewCustomer.phone}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewCustomer(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-[#f9f9ff] p-3.5">
                <p className="text-slate-500 inline-flex items-center gap-1">
                  <Package className="h-3.5 w-3.5 text-[var(--brand-accent)]" /> Package Total
                </p>
                <p className="mt-1 text-xl font-bold text-[var(--dark-main)] tabular-nums">
                  {viewCustomer.packagesCount ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#f9f9ff] p-3.5">
                <p className="text-slate-500 inline-flex items-center gap-1">
                  <Ship className="h-3.5 w-3.5 text-[var(--brand-accent)]" /> Shipment Total
                </p>
                <p className="mt-1 text-xl font-bold text-[var(--dark-main)] tabular-nums">
                  {viewCustomer.shipmentsCount ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#f9f9ff] p-3.5">
                <p className="text-slate-500">Total Weight</p>
                <p className="mt-1 text-xl font-bold text-[var(--dark-main)] tabular-nums">
                  {(viewCustomer.totalWeightKg ?? 0).toFixed(2)} kg
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-4">
              <div>
                <p className="text-slate-400">ID / Passport</p>
                <p className="font-semibold text-[var(--dark-main)]">{viewCustomer.idCardNo ?? "-"}</p>
              </div>
              <div>
                <p className="text-slate-400">Country</p>
                <p className="font-semibold text-[var(--dark-main)]">{viewCustomer.country}</p>
              </div>
              <div>
                <p className="text-slate-400">Gender</p>
                <p className="font-semibold text-[var(--dark-main)]">{viewCustomer.gender ?? "-"}</p>
              </div>
              <div>
                <p className="text-slate-400">Date of Birth</p>
                <p className="font-semibold text-[var(--dark-main)]">{viewCustomer.dob ?? "-"}</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-[var(--dark-main)] mb-2">Shipping Addresses</p>
              <ul className="space-y-2 text-xs">
                {(viewCustomer.addresses ?? []).map((addr, i) => (
                  <li
                    key={`${addr}-${i}`}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#f9f9ff] px-3 py-2 text-slate-700"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[var(--brand-accent)] shrink-0" />
                    <span>{addr}</span>
                  </li>
                ))}
              </ul>
              <form onSubmit={handleAddAddress} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newAddressInput}
                  onChange={(e) => setNewAddressInput(e.target.value)}
                  placeholder="Add new shipping address..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[var(--dark-main)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Add Address
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
