"use client";

import { FormEvent, useEffect, useState } from "react";
import { DEMO_CUSTOMER } from "@/data/mock-dashboard";
import { apiFetch, getStoredAuth, hasAuthToken, setStoredAuth, type AuthUser } from "@/lib/api-client";
import { DESTINATION_RATES } from "@/data/mock-rates";
import { OFFICIAL_COUNTRIES } from "@/lib/calculate-rate";
import { CheckCircle2, Mail, Phone, ShieldCheck, Trash2 } from "lucide-react";

export default function AccountInformationPage() {
  const [fullName, setFullName] = useState(DEMO_CUSTOMER.name);
  const [suiteId, setSuiteId] = useState(DEMO_CUSTOMER.suiteId);
  const [email, setEmail] = useState(DEMO_CUSTOMER.email);
  const [phone, setPhone] = useState("+960 778 4412");
  const [countryCode, setCountryCode] = useState("MV");
  const [city, setCity] = useState("Malé");
  const [defaultAddress, setDefaultAddress] = useState(
    "H. Orchid Magu, Malé 20094, Maldives"
  );
  const [profileSaved, setProfileSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<
    Array<{
      id?: string;
      label: string;
      country: string;
      city: string;
      addressLine: string;
      isDefault: boolean;
    }>
  >([]);
  const [newAddrLabel, setNewAddrLabel] = useState("Home");
  const [customAddrLabel, setCustomAddrLabel] = useState("");
  const [newAddrCountryCode, setNewAddrCountryCode] = useState("MV");
  const [newAddrCity, setNewAddrCity] = useState("");
  const [newAddrLine, setNewAddrLine] = useState("");
  const [addingAddr, setAddingAddr] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addrMsg, setAddrMsg] = useState<string | null>(null);

  const [emailVerified, setEmailVerified] = useState(true);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpBusy, setEmailOtpBusy] = useState(false);
  const [emailOtpErr, setEmailOtpErr] = useState<string | null>(null);

  const isFullyVerified = emailVerified;

  useEffect(() => {
    if (!hasAuthToken()) {
      try {
        const raw = localStorage.getItem("demo_customer_addresses");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedAddresses(parsed);
        }
      } catch {}
      return;
    }
    apiFetch<{ user: AuthUser }>("/auth/me")
      .then((res) => {
        if (res.user) {
          setFullName(res.user.name || DEMO_CUSTOMER.name);
          if (res.user.suiteNo) setSuiteId(res.user.suiteNo);
          setEmail(res.user.email || DEMO_CUSTOMER.email);
          if (res.user.phone) setPhone(res.user.phone);
          setEmailVerified(Boolean(res.user.verified));
        }
      })
      .catch(() => {});

    apiFetch<{
      addresses?: Array<{
        id?: string;
        label: string;
        country: string;
        city: string;
        addressLine: string;
        postalCode?: string;
        isDefault: boolean;
      }>;
      items?: Array<{
        id?: string;
        label: string;
        country: string;
        city: string;
        addressLine: string;
        postalCode?: string;
        isDefault: boolean;
      }>;
    }>("/customer/addresses")
      .then((res) => {
        const list = res.addresses ?? res.items ?? [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (!def) return;
        const key = def.country.trim().toLowerCase();
        const dest = DESTINATION_RATES.find(
          (d) => d.countryCode.toLowerCase() === key || d.countryName.toLowerCase() === key
        );
        if (dest) setCountryCode(dest.countryCode);
        setCity(def.city || "");
        setDefaultAddress(def.addressLine || "");
      })
      .catch(() => {});
  }, []);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSaveError(null);
    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{ user: AuthUser }>("/customer/profile", {
          method: "PATCH",
          body: JSON.stringify({ name: fullName.trim(), phone: phone.trim() }),
        });
        const stored = getStoredAuth();
        if (stored && res.user) {
          setStoredAuth({
            accessToken: stored.accessToken,
            refreshToken: stored.refreshToken,
            user: res.user,
          });
        }
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : "Failed to save profile");
        return;
      }
    }
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  }

  async function handleSendEmailCode() {
    setEmailOtpErr(null);
    if (!hasAuthToken()) {
      setEmailOtpSent(true);
      return;
    }
    setEmailOtpBusy(true);
    try {
      await apiFetch("/customer/verify-email/send", { method: "POST" });
      setEmailOtpSent(true);
    } catch (err) {
      setEmailOtpErr(err instanceof Error ? err.message : "Failed to send verification code");
    } finally {
      setEmailOtpBusy(false);
    }
  }

  async function handleVerifyEmail(e: FormEvent) {
    e.preventDefault();
    setEmailOtpErr(null);
    const code = emailOtp.trim();
    if (code.length !== 6) {
      setEmailOtpErr("Please enter the 6-digit verification code.");
      return;
    }
    if (hasAuthToken()) {
      setEmailOtpBusy(true);
      try {
        await apiFetch("/customer/verify-email/confirm", {
          method: "POST",
          body: JSON.stringify({ code }),
        });
        const stored = getStoredAuth();
        if (stored && stored.user) {
          setStoredAuth({
            accessToken: stored.accessToken,
            refreshToken: stored.refreshToken,
            user: {
              ...stored.user,
              verified: true,
            },
          });
        }
      } catch (err) {
        setEmailOtpErr(err instanceof Error ? err.message : "Invalid or expired verification code");
        setEmailOtpBusy(false);
        return;
      }
      setEmailOtpBusy(false);
    }
    setEmailVerified(true);
    setEmailOtpSent(false);
    setEmailOtp("");
  }

  return (
    <div className="space-y-6">
      {/* Account Verification Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-lg font-semibold text-[var(--dark-main)]">Account Verification</h1>
            <p className="mt-1 text-sm text-slate-600">
              Verify your email and WhatsApp/phone number to receive shipping updates and unlock
              seamless checkout.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${
              isFullyVerified
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {isFullyVerified ? "Fully Verified" : "Action Needed"}
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {/* Email Verification */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-[var(--dark-main)]">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--dark-main)]">Email Address</p>
                  <p className="text-xs text-slate-500">{email}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  emailVerified
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {emailVerified ? "Verified" : "Unverified"}
              </span>
            </div>

            {!emailVerified && (
              <div className="mt-4 space-y-2">
                {emailOtpErr && (
                  <p className="text-xs font-medium text-rose-600">{emailOtpErr}</p>
                )}
                {!emailOtpSent ? (
                  <button
                    type="button"
                    disabled={emailOtpBusy}
                    onClick={handleSendEmailCode}
                    className="rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    {emailOtpBusy ? "Sending..." : "Send Verification Code"}
                  </button>
                ) : (
                  <form onSubmit={handleVerifyEmail} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={emailOtp}
                      onChange={(e) => setEmailOtp(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={emailOtpBusy}
                      className="shrink-0 rounded-full bg-[var(--brand-accent)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                    >
                      {emailOtpBusy ? "Verifying..." : "Verify"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Phone / WhatsApp Contact Info */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-[var(--dark-main)]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--dark-main)]">WhatsApp / Phone</p>
                  <p className="tabular-nums text-xs text-slate-500">{phone || "Not set"}</p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                Contact Number
              </span>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Used by our operations team for courier delivery &amp; WhatsApp updates. Update below and click Save Changes.
            </p>
          </div>
        </div>
      </div>

      {/* Account Information & Default Shipping Address */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--dark-main)]">Account Information</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Keep your profile and default destination address up to date.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3.5 py-1 tabular-nums text-xs font-semibold text-[var(--dark-main)]">
            {suiteId}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="acc-name" className="block text-xs font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="acc-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="acc-email" className="block text-xs font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="acc-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailVerified(false);
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="acc-phone" className="block text-xs font-medium text-slate-700">
              WhatsApp / Phone Number
            </label>
            <input
              id="acc-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-[var(--brand-accent)] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Save Changes
            </button>
            {profileSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-accent)]">
                <CheckCircle2 className="h-4 w-4" />
                Account information saved.
              </span>
            )}
            {saveError && (
              <span role="alert" className="text-xs font-medium text-red-700">
                {saveError}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Address Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--dark-main)]">
              Address Information
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Add multiple delivery addresses to choose from when shipping in Warehouse &amp; Ship.
            </p>
          </div>
          {savedAddresses.length > 0 && !showAddForm && (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              + Add New Address
            </button>
          )}
        </div>

        {savedAddresses.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {savedAddresses.map((addr, idx) => (
              <div
                key={addr.id || `${addr.label}-${idx}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--dark-main)]">{addr.label}</span>
                  <div className="flex items-center gap-1.5">
                    {addr.isDefault && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Default
                      </span>
                    )}
                    <button
                      type="button"
                      title="Delete address"
                      onClick={async () => {
                        if (hasAuthToken() && addr.id) {
                          try {
                            await apiFetch(`/customer/addresses/${addr.id}`, {
                              method: "DELETE",
                            });
                          } catch (err) {
                            setAddrMsg(
                              err instanceof Error ? err.message : "Failed to delete address."
                            );
                            return;
                          }
                        }
                        const nextList = savedAddresses.filter((_, i) => i !== idx);
                        setSavedAddresses(nextList);
                        if (!hasAuthToken()) {
                          try {
                            localStorage.setItem(
                              "demo_customer_addresses",
                              JSON.stringify(nextList)
                            );
                          } catch {}
                        }
                        setAddrMsg("Address deleted.");
                        setTimeout(() => setAddrMsg(null), 2500);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-slate-700">{addr.addressLine}</p>
                <p className="mt-0.5 text-slate-500">
                  {addr.city}, {addr.country}
                </p>
              </div>
            ))}
          </div>
        )}

        {(savedAddresses.length === 0 || showAddForm) && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newAddrCity.trim() || !newAddrLine.trim()) return;
            const country =
              OFFICIAL_COUNTRIES.find((d) => d.code === newAddrCountryCode)?.name ??
              newAddrCountryCode;
            const isFirst = savedAddresses.length === 0;
            const resolvedLabel =
              newAddrLabel === "Other" ? customAddrLabel.trim() || "Other" : newAddrLabel;
            setAddingAddr(true);
            setAddrMsg(null);
            try {
              if (hasAuthToken()) {
                await apiFetch("/customer/addresses", {
                  method: "POST",
                  body: JSON.stringify({
                    label: resolvedLabel,
                    country,
                    city: newAddrCity.trim(),
                    addressLine: newAddrLine.trim(),
                    isDefault: isFirst,
                  }),
                });
              }
              const nextList = [
                ...savedAddresses,
                {
                  id: `addr-${Date.now()}`,
                  label: resolvedLabel,
                  country,
                  city: newAddrCity.trim(),
                  addressLine: newAddrLine.trim(),
                  isDefault: isFirst,
                },
              ];
              setSavedAddresses(nextList);
              if (!hasAuthToken()) {
                try {
                  localStorage.setItem("demo_customer_addresses", JSON.stringify(nextList));
                } catch {}
              }
              setNewAddrCity("");
              setNewAddrLine("");
              setCustomAddrLabel("");
              setShowAddForm(false);
              setAddrMsg(isFirst ? "Address saved." : "New address added successfully.");
              setTimeout(() => setAddrMsg(null), 3000);
            } catch (err) {
              setAddrMsg(err instanceof Error ? err.message : "Failed to save address.");
            } finally {
              setAddingAddr(false);
            }
          }}
          className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Address Label</label>
            <select
              value={newAddrLabel}
              onChange={(e) => setNewAddrLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            >
              <option value="Home">Home</option>
              <option value="Office">Office</option>
              <option value="Warehouse">Warehouse</option>
              <option value="Other">Other</option>
            </select>
            {newAddrLabel === "Other" && (
              <input
                type="text"
                required
                value={customAddrLabel}
                onChange={(e) => setCustomAddrLabel(e.target.value)}
                placeholder="Enter custom label (e.g. Store, Parents)"
                className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Destination Country</label>
            <select
              value={newAddrCountryCode}
              onChange={(e) => setNewAddrCountryCode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            >
              {OFFICIAL_COUNTRIES.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">City</label>
            <input
              type="text"
              required
              value={newAddrCity}
              onChange={(e) => setNewAddrCity(e.target.value)}
              placeholder="City"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Address Line</label>
            <input
              type="text"
              required
              value={newAddrLine}
              onChange={(e) => setNewAddrLine(e.target.value)}
              placeholder="Street, building, postal code..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={addingAddr}
              className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {addingAddr ? "Saving..." : "Save Address"}
            </button>
            {savedAddresses.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        )}
        {addrMsg && <p className="text-xs font-medium text-emerald-700">{addrMsg}</p>}
      </div>
    </div>
  );
}
