"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { WAREHOUSE_ADDRESS } from "@/data/marketplaces";
import {
  Clock,
  Copy,
  CreditCard,
  Edit,
  Mail,
  Phone,
  Plus,
  Trash2,
  X,
} from "lucide-react";

interface RackItem {
  id: string;
  label: string;
  color: string;
  count: number;
}

interface TariffBand {
  id: string;
  band: string;
  rate: string;
  flat?: boolean;
}

interface TariffRoute {
  id: string;
  title: string;
  active: boolean;
  bands: TariffBand[];
}

interface SuiteCharge {
  id: string;
  name: string;
  amountUsd: number;
}

interface SuiteUser {
  id: string;
  name: string;
  doc: string;
  email: string;
  phone: string;
  role: "SUITE MANAGER" | "ADMIN" | "WEBSITE";
  active: boolean;
}

const INITIAL_RACKS: RackItem[] = [
  { id: "r-1", label: "A-1", color: "#ef4444", count: 229 },
  { id: "r-2", label: "B-1", color: "var(--brand-accent)", count: 69 },
  { id: "r-3", label: "C-1", color: "#3b82f6", count: 104 },
  { id: "r-4", label: "D-1", color: "#f59e0b", count: 42 },
  { id: "r-5", label: "E-1", color: "var(--dark-main)", count: 18 },
  { id: "r-6", label: "F-1", color: "#64748b", count: 0 },
];

const INITIAL_TARIFFS: TariffRoute[] = [
  {
    id: "t-air",
    title: "Indonesia → Maldives By Air (IndoRaajje Express)",
    active: true,
    bands: [
      { id: "b-1", band: "0 to 1 kg", rate: "$14.50", flat: true },
      { id: "b-2", band: "1 to 2 kg", rate: "$14.50 / kg" },
      { id: "b-3", band: "2 to 10 kg", rate: "$13.50 / kg" },
      { id: "b-4", band: "10 to 20 kg", rate: "$12.00 / kg" },
      { id: "b-5", band: "20 to 45 kg", rate: "$11.00 / kg" },
      { id: "b-6", band: "45 kg and above", rate: "$10.00 / kg" },
    ],
  },
  {
    id: "t-redbox",
    title: "Indonesia → Maldives Redbox Batch (10, 20, 30)",
    active: true,
    bands: [
      { id: "b-7", band: "0 to 1 kg", rate: "$11.00", flat: true },
      { id: "b-8", band: "1 to 10 kg", rate: "$10.50 / kg" },
      { id: "b-9", band: "10 kg and above", rate: "$9.50 / kg" },
    ],
  },
];

const INITIAL_CHARGES: SuiteCharge[] = [
  { id: "ch-1", name: "Bubble Wrap & Protective Repack", amountUsd: 3 },
  { id: "ch-2", name: "Multi-Package Consolidation Handling", amountUsd: 2 },
];

const INITIAL_USERS: SuiteUser[] = [
  {
    id: "u-1",
    name: "Admin Indonesia",
    doc: "ID: 31740123991001",
    email: "admin@indoraajje.id",
    phone: "+62 811-1000-3339",
    role: "SUITE MANAGER",
    active: true,
  },
  {
    id: "u-2",
    name: "Cikupa Warehouse Staff",
    doc: "ID: 36031209881002",
    email: "warehouse@indoraajje.id",
    phone: "+62 812-8890-1122",
    role: "ADMIN",
    active: true,
  },
];

export default function AdminMySuitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: "racks" | "tariffs" | "users" =
    rawTab === "tariffs" || rawTab === "users" ? rawTab : "racks";
  const setTab = (next: "racks" | "tariffs" | "users") =>
    router.replace(next === "racks" ? "/admin/my-suite" : `/admin/my-suite?tab=${next}`);

  const [suiteInfo, setSuiteInfo] = useState({
    name: "INDORAAJJE HUB",
    addressLine: WAREHOUSE_ADDRESS.addressLine,
    location: `${WAREHOUSE_ADDRESS.district}, ${WAREHOUSE_ADDRESS.city}, ${WAREHOUSE_ADDRESS.province} ${WAREHOUSE_ADDRESS.postalCode}`,
    phone: WAREHOUSE_ADDRESS.phone,
    email: "info@indoraajje.id",
    hours: WAREHOUSE_ADDRESS.hours,
  });
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  const [racks, setRacks] = useState<RackItem[]>(INITIAL_RACKS);
  const [rackModalOpen, setRackModalOpen] = useState(false);
  const [editingRack, setEditingRack] = useState<RackItem | null>(null);
  const [rackLabel, setRackLabel] = useState("");
  const [rackColor, setRackColor] = useState("var(--brand-accent)");

  const [tariffs, setTariffs] = useState<TariffRoute[]>(INITIAL_TARIFFS);
  const [charges, setCharges] = useState<SuiteCharge[]>(INITIAL_CHARGES);
  const [bandTargetTariffId, setBandTargetTariffId] = useState<string | null>(null);
  const [newBandRange, setNewBandRange] = useState("");
  const [newBandRate, setNewBandRate] = useState("");
  const [chargeModalOpen, setChargeModalOpen] = useState(false);
  const [newChargeName, setNewChargeName] = useState("");
  const [newChargeAmount, setNewChargeAmount] = useState("5");

  const [users, setUsers] = useState<SuiteUser[]>(INITIAL_USERS);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newUserRole, setNewUserRole] = useState<SuiteUser["role"]>("ADMIN");

  function openAddRack() {
    setEditingRack(null);
    setRackLabel("");
    setRackColor("var(--brand-accent)");
    setRackModalOpen(true);
  }

  function openEditRack(rack: RackItem) {
    setEditingRack(rack);
    setRackLabel(rack.label);
    setRackColor(rack.color);
    setRackModalOpen(true);
  }

  async function handleSaveRack(e: FormEvent) {
    e.preventDefault();
    if (!rackLabel.trim()) return;
    if (editingRack) {
      setRacks((prev) =>
        prev.map((r) =>
          r.id === editingRack.id ? { ...r, label: rackLabel.trim(), color: rackColor } : r
        )
      );
    } else {
      if (hasAuthToken()) {
        try {
          const res = await apiFetch<{ item: RackItem }>("/admin/racks", {
            method: "POST",
            body: JSON.stringify({ label: rackLabel.trim(), color: rackColor }),
          });
          if (res.item) {
            setRacks((prev) => [...prev, res.item]);
            setRackModalOpen(false);
            return;
          }
        } catch {
          // Fallback to local state
        }
      }
      setRacks((prev) => [
        ...prev,
        { id: `r-${Date.now()}`, label: rackLabel.trim(), color: rackColor, count: 0 },
      ]);
    }
    setRackModalOpen(false);
  }

  function handleCloneRack(rack: RackItem) {
    setRacks((prev) => [
      ...prev,
      { id: `r-${Date.now()}`, label: `${rack.label}-COPY`, color: rack.color, count: 0 },
    ]);
  }

  function handleDeleteRack(id: string) {
    setRacks((prev) => prev.filter((r) => r.id !== id));
  }

  function toggleTariffActive(id: string) {
    setTariffs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
    );
  }

  function handleAddBand(e: FormEvent) {
    e.preventDefault();
    if (!bandTargetTariffId || !newBandRange.trim() || !newBandRate.trim()) return;
    setTariffs((prev) =>
      prev.map((t) =>
        t.id === bandTargetTariffId
          ? {
              ...t,
              bands: [
                ...t.bands,
                { id: `b-${Date.now()}`, band: newBandRange.trim(), rate: newBandRate.trim() },
              ],
            }
          : t
      )
    );
    setNewBandRange("");
    setNewBandRate("");
    setBandTargetTariffId(null);
  }

  function handleDeleteBand(tariffId: string, bandId: string) {
    setTariffs((prev) =>
      prev.map((t) =>
        t.id === tariffId
          ? { ...t, bands: t.bands.filter((b) => b.id !== bandId) }
          : t
      )
    );
  }

  function handleAddCharge(e: FormEvent) {
    e.preventDefault();
    if (!newChargeName.trim()) return;
    setCharges((prev) => [
      ...prev,
      { id: `ch-${Date.now()}`, name: newChargeName.trim(), amountUsd: Number(newChargeAmount) || 0 },
    ]);
    setNewChargeName("");
    setNewChargeAmount("5");
    setChargeModalOpen(false);
  }

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ items: RackItem[] }>("/admin/racks")
      .then((res) => {
        if (Array.isArray(res.items) && res.items.length > 0) {
          setRacks(res.items);
        }
      })
      .catch(() => {});

    const stored = getStoredAuth();
    if (stored.user?.role === "SUPER_ADMIN" || stored.user?.role === "ADMIN") {
      apiFetch<{
        items: Array<{ id: string; name: string; email: string; phone?: string; role: string }>;
      }>("/admin/users")
        .then((res) => {
          if (Array.isArray(res.items)) {
            setUsers(
              res.items.map((u) => ({
                id: u.id,
                name: u.name,
                doc: u.role,
                email: u.email,
                phone: u.phone || "-",
                role: u.role === "SUPER_ADMIN" ? "SUITE MANAGER" : "ADMIN",
                active: true,
              }))
            );
          }
        })
        .catch(() => {});
    }
  }, []);

  async function handleAddUser(e: FormEvent) {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    if (hasAuthToken()) {
      const { user } = getStoredAuth();
      if (user?.role === "SUPER_ADMIN") {
        try {
          const res = await apiFetch<{
            user: { id: string; name: string; email: string; phone?: string; role: string };
          }>("/admin/users", {
            method: "POST",
            body: JSON.stringify({
              name: newUserName.trim(),
              email: newUserEmail.trim(),
              phone: newUserPhone.trim(),
              password: "ChangeMeAdmin123!",
              role: "ADMIN",
            }),
          });
          if (res.user) {
            setUsers((prev) => [
              ...prev,
              {
                id: res.user.id,
                name: res.user.name,
                doc: res.user.role,
                email: res.user.email,
                phone: res.user.phone || "-",
                role: "ADMIN",
                active: true,
              },
            ]);
            setNewUserName("");
            setNewUserEmail("");
            setNewUserPhone("");
            setUserModalOpen(false);
            return;
          }
        } catch {
          // Keep fallback if error
        }
      }
    }
    setUsers((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        name: newUserName.trim(),
        doc: `ID: ${Math.floor(31740000000000 + Math.random() * 9999999999)}`,
        email: newUserEmail.trim(),
        phone: newUserPhone.trim() || "+62 811-0000-0000",
        role: newUserRole,
        active: true,
      },
    ]);
    setNewUserName("");
    setNewUserEmail("");
    setNewUserPhone("");
    setUserModalOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Warehouse Info Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold uppercase tracking-wide text-[var(--dark-main)]">
              {suiteInfo.name}
            </h1>
            <span className="rounded-full bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-accent-dark)]">
              Active Hub
            </span>
          </div>
          <p className="text-sm font-semibold text-[var(--dark-main)]">{suiteInfo.addressLine}</p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <CreditCard className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            {suiteInfo.location}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-slate-400" /> {suiteInfo.phone}
            </span>
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-slate-400" /> {suiteInfo.email}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" /> {suiteInfo.hours}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setInfoModalOpen(true)}
          className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          Update Information
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-6 text-sm font-medium">
          {[
            { id: "racks" as const, label: "Racks" },
            { id: "tariffs" as const, label: "Tariffs & Charges" },
            { id: "users" as const, label: "Users" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`border-b-2 pb-3 transition-colors cursor-pointer ${
                tab === t.id
                  ? "border-[var(--brand-accent)] font-semibold text-[var(--dark-main)]"
                  : "border-transparent text-slate-500 hover:text-[var(--dark-main)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: RACKS */}
      {tab === "racks" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--dark-main)]">{racks.length} Racks</p>
            <button
              type="button"
              onClick={openAddRack}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New Rack
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {racks.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[var(--brand-accent)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: r.color }} />
                  <div>
                    <p className="text-sm font-bold text-[var(--dark-main)]">{r.label}</p>
                    <p className="text-xs text-slate-500">{r.count} packages</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <button
                    type="button"
                    title="Clone Rack"
                    onClick={() => handleCloneRack(r)}
                    className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-[var(--dark-main)] cursor-pointer"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Edit Rack"
                    onClick={() => openEditRack(r)}
                    className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-[var(--brand-accent)] cursor-pointer"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Delete Rack"
                    onClick={() => handleDeleteRack(r.id)}
                    className="rounded-lg p-1.5 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TARIFFS & CHARGES */}
      {tab === "tariffs" && (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--dark-main)]">Tariffs</h2>
            </div>

            {tariffs.map((tariff) => (
              <div
                key={tariff.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-bold text-[var(--dark-main)]">{tariff.title}</p>
                    <button
                      type="button"
                      onClick={() => toggleTariffActive(tariff.id)}
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase cursor-pointer ${
                        tariff.active
                          ? "bg-[var(--brand-accent)]/15 text-[var(--brand-accent-dark)]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tariff.active ? "Active" : "Inactive"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBandTargetTariffId(tariff.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                    Add New Band
                  </button>
                </div>

                <div className="mt-4 divide-y divide-slate-100">
                  {tariff.bands.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <span className="font-medium text-slate-700">{b.band}</span>
                      <div className="flex items-center gap-3">
                        {b.flat && (
                          <span className="rounded-full bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-[10px] font-bold text-[var(--brand-accent-dark)]">
                            FLAT RATE
                          </span>
                        )}
                        <span className="tabular-nums font-bold text-[var(--dark-main)]">{b.rate}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteBand(tariff.id, b.id)}
                          title="Delete band"
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Suite Charges */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[var(--dark-main)]">Charges</h2>
                <p className="text-xs text-slate-500">
                  Options for customers to choose when requesting a shipment
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChargeModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {charges.map((ch) => (
                <div key={ch.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="font-medium text-slate-700">{ch.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums font-bold text-[var(--dark-main)]">
                      ${ch.amountUsd.toFixed(2)} USD
                    </span>
                    <button
                      type="button"
                      onClick={() => setCharges((prev) => prev.filter((item) => item.id !== ch.id))}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: USERS */}
      {tab === "users" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setUserModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create User
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name / ID or Passport</th>
                  <th className="px-4 py-3">Email / Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Active</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#f9f9ff]">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[var(--dark-main)]">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.doc}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{u.email}</p>
                      <p className="text-[11px] text-slate-400">{u.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">{u.role}</td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setUsers((prev) =>
                            prev.map((item) =>
                              item.id === u.id ? { ...item, active: !item.active } : item
                            )
                          )
                        }
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase cursor-pointer ${
                          u.active
                            ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {u.active ? "YES" : "NO"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        title="Remove user"
                        onClick={() => setUsers((prev) => prev.filter((item) => item.id !== u.id))}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Update Suite Information */}
      {infoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setInfoModalOpen(false);
            }}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Update Suite Information</h2>
              <button
                type="button"
                onClick={() => setInfoModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Hub Name</label>
                <input
                  type="text"
                  value={suiteInfo.name}
                  onChange={(e) => setSuiteInfo({ ...suiteInfo, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Address Line</label>
                <input
                  type="text"
                  value={suiteInfo.addressLine}
                  onChange={(e) => setSuiteInfo({ ...suiteInfo, addressLine: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Phone</label>
                  <input
                    type="text"
                    value={suiteInfo.phone}
                    onChange={(e) => setSuiteInfo({ ...suiteInfo, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Email</label>
                  <input
                    type="email"
                    value={suiteInfo.email}
                    onChange={(e) => setSuiteInfo({ ...suiteInfo, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInfoModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add / Edit Rack */}
      {rackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSaveRack}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">
                {editingRack ? "Edit Rack" : "Add New Rack"}
              </h2>
              <button
                type="button"
                onClick={() => setRackModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Rack Label *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. G-1"
                  value={rackLabel}
                  onChange={(e) => setRackLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Color Tag</label>
                <input
                  type="color"
                  value={rackColor}
                  onChange={(e) => setRackColor(e.target.value)}
                  className="h-10 w-20 rounded-lg border border-slate-200 p-1 cursor-pointer"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRackModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Rack
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add Weight Band */}
      {bandTargetTariffId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleAddBand}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Add New Weight Band</h2>
              <button
                type="button"
                onClick={() => setBandTargetTariffId(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Weight Range *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 50 to 100 kg"
                  value={newBandRange}
                  onChange={(e) => setNewBandRange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Rate *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. $9.00 / kg"
                  value={newBandRate}
                  onChange={(e) => setNewBandRate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBandTargetTariffId(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Add Band
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add Suite Charge */}
      {chargeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleAddCharge}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Add Suite Charge</h2>
              <button
                type="button"
                onClick={() => setChargeModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Charge Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wooden Crating"
                  value={newChargeName}
                  onChange={(e) => setNewChargeName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Amount (USD) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={newChargeAmount}
                  onChange={(e) => setNewChargeAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setChargeModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Charge
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Create Staff User */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleAddUser}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Create Staff User</h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Email *</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Phone</label>
                  <input
                    type="text"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as SuiteUser["role"])}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  <option value="SUITE MANAGER">SUITE MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="WEBSITE">WEBSITE</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Create User
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
