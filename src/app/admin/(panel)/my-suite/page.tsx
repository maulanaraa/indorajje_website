"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { WAREHOUSE_ADDRESS } from "@/data/marketplaces";
import {
  ChevronDown,
  ChevronRight,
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
  startKg?: number;
  endKg?: number | null;
  weightKg?: number;
}

function formatBandLabel(startKg?: number | null, endKg?: number | null, weightKg?: number): string {
  if (startKg != null) {
    return endKg != null ? `${startKg} - ${endKg} kg` : `${startKg} kg and above`;
  }
  return `${weightKg ?? 0} kg`;
}

interface TariffRoute {
  id: string;
  title: string;
  countryCode?: string;
  countryName?: string;
  courier?: string;
  packageType?: string;
  etaDays?: string;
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
  role: "ADMIN" | "SUPER_ADMIN";
  active: boolean;
}

const INITIAL_RACKS: RackItem[] = [
  { id: "r-1", label: "A-1", color: "#ef4444", count: 229 },
  { id: "r-2", label: "H-1", color: "#22c55e", count: 68 },
  { id: "r-3", label: "M-2", color: "#d946ef", count: 5 },
  { id: "r-4", label: "A-2", color: "#ef4444", count: 27 },
  { id: "r-5", label: "A-3", color: "#ef4444", count: 9 },
  { id: "r-6", label: "A-4", color: "#ef4444", count: 13 },
  { id: "r-7", label: "A-5", color: "#ef4444", count: 11 },
  { id: "r-8", label: "I-1", color: "#22c55e", count: 38 },
  { id: "r-9", label: "A-6", color: "#ef4444", count: 12 },
  { id: "r-10", label: "F-1", color: "#eab308", count: 21 },
  { id: "r-11", label: "M-1", color: "#d946ef", count: 6 },
  { id: "r-12", label: "M-3", color: "#d946ef", count: 20 },
  { id: "r-13", label: "M-4", color: "#d946ef", count: 31 },
  { id: "r-14", label: "M-5", color: "#d946ef", count: 20 },
  { id: "r-15", label: "N-1", color: "#f97316", count: 13 },
  { id: "r-16", label: "N-2", color: "#f97316", count: 2 },
  { id: "r-17", label: "S-1", color: "#3b82f6", count: 35 },
  { id: "r-18", label: "X-1", color: "#3b82f6", count: 29 },
  { id: "r-19", label: "X-2", color: "#3b82f6", count: 4 },
  { id: "r-20", label: "X-3", color: "#3b82f6", count: 1 },
  { id: "r-21", label: "Z-1", color: "#22c55e", count: 16 },
  { id: "r-22", label: "DEKET SPAREPART", color: "#111827", count: 91 },
  { id: "r-23", label: "KARDUSNYA", color: "#f59e0b", count: 2 },
  { id: "r-24", label: "BY SEA ITEM", color: "#4f46e5", count: 4 },
  { id: "r-25", label: "OFFICE", color: "#38bdf8", count: 4 },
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
    role: "SUPER_ADMIN",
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
  const tab: "racks" | "tariffs" | "currencies" | "users" =
    rawTab === "tariffs" || rawTab === "currencies" || rawTab === "users" ? rawTab : "racks";
  const setTab = (next: "racks" | "tariffs" | "currencies" | "users") =>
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
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<SuiteUser["role"]>("ADMIN");
  const [userError, setUserError] = useState<string | null>(null);
  const [userSubmitting, setUserSubmitting] = useState(false);
  const [tariffQuery, setTariffQuery] = useState("");
  const [tariffCourier, setTariffCourier] = useState("REDBOX");
  const [expandedTariffs, setExpandedTariffs] = useState<Record<string, boolean>>({});
  const [tariffPage, setTariffPage] = useState(1);
  const [newTariffModalOpen, setNewTariffModalOpen] = useState(false);
  const [ntCountryCode, setNtCountryCode] = useState("MV");
  const [ntCountryName, setNtCountryName] = useState("Maldives");
  const [ntCourier, setNtCourier] = useState("REDBOX");
  const [ntPkgType, setNtPkgType] = useState<"PACKAGE" | "DOCUMENT">("PACKAGE");
  const [ntWeightKg, setNtWeightKg] = useState("1");
  const [ntPriceIdr, setNtPriceIdr] = useState("11.00");
  const [ntEtaDays, setNtEtaDays] = useState("5-7 days");
  const [editingBand, setEditingBand] = useState<{
    tariffId: string;
    bandId: string;
    bandLabel: string;
    startKg: string;
    endKg: string;
    rateUsd: string;
    isFlat: boolean;
  } | null>(null);
  const [idrRate, setIdrRate] = useState("15800");
  const [mvrRate, setMvrRate] = useState("15.42");
  const [savingCurrency, setSavingCurrency] = useState(false);
  const [currencyMsg, setCurrencyMsg] = useState<string | null>(null);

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

  async function toggleTariffActive(id: string) {
    const target = tariffs.find((t) => t.id === id);
    const nextActive = target ? !target.active : true;
    setTariffs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: nextActive } : t))
    );
    if (hasAuthToken() && target) {
      await Promise.allSettled(
        target.bands.map((b) =>
          apiFetch(`/admin/tariffs/${b.id}`, {
            method: "PUT",
            body: JSON.stringify({ active: nextActive }),
          })
        )
      );
    }
  }

  async function handleAddBand(e: FormEvent) {
    e.preventDefault();
    if (!bandTargetTariffId || !newBandRange.trim() || !newBandRate.trim()) return;
    const target = tariffs.find((t) => t.id === bandTargetTariffId);
    let bandId = `b-${Date.now()}`;
    const weightKg = parseFloat(newBandRange) || 1;
    const priceUsd = Number(newBandRate.replace(/[^0-9.]/g, "")) || 0;
    const priceIdr = Math.round(priceUsd * (Number(idrRate) || 15800));

    if (hasAuthToken() && target?.countryCode && target.courier && priceIdr > 0) {
      try {
        const res = await apiFetch<{ id: string }>("/admin/tariffs", {
          method: "POST",
          body: JSON.stringify({
            countryCode: target.countryCode,
            countryName: target.countryName || target.countryCode,
            courier: target.courier,
            packageType: target.packageType || "PACKAGE",
            weightKg,
            priceIdr,
            etaDays: target.etaDays || "3-7 days",
          }),
        });
        bandId = res.id;
      } catch {
        return;
      }
    }

    setTariffs((prev) =>
      prev.map((t) =>
        t.id === bandTargetTariffId
          ? {
              ...t,
              bands: [
                ...t.bands,
                {
                  id: bandId,
                  band: `${weightKg} kg`,
                  rate: priceUsd > 0 ? `$${priceUsd.toFixed(2)} USD` : newBandRate.trim(),
                },
              ],
            }
          : t
      )
    );
    setNewBandRange("");
    setNewBandRate("");
    setBandTargetTariffId(null);
  }

  async function handleCreateTariff(e: FormEvent) {
    e.preventDefault();
    const countryCode = ntCountryCode.trim().toUpperCase();
    const countryName = ntCountryName.trim();
    const courier = ntCourier.trim().toUpperCase();
    const weightKg = Number(ntWeightKg) || 1;
    const priceUsd = Number(ntPriceIdr) || 0;
    const priceIdr = Math.round(priceUsd * (Number(idrRate) || 15800));
    const etaDays = ntEtaDays.trim() || "3-7 days";
    if (!countryCode || !countryName || !courier || priceUsd <= 0) return;

    let bandId = `b-${Date.now()}`;
    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{ id: string }>("/admin/tariffs", {
          method: "POST",
          body: JSON.stringify({
            countryCode,
            countryName,
            courier,
            packageType: ntPkgType,
            weightKg,
            priceIdr,
            etaDays,
          }),
        });
        bandId = res.id;
      } catch {
        return;
      }
    }

    const key = `${countryCode}-${courier}-${ntPkgType}`;
    const newBand: TariffBand = {
      id: bandId,
      band: `${weightKg} kg`,
      rate: `$${priceUsd.toFixed(2)} USD`,
    };
    setTariffs((prev) => {
      const exists = prev.some((t) => t.id === key);
      if (exists) {
        return prev.map((t) => (t.id === key ? { ...t, bands: [...t.bands, newBand] } : t));
      }
      return [
        {
          id: key,
          title: `${countryName} (${courier} · ${ntPkgType} · ${etaDays})`,
          countryCode,
          countryName,
          courier,
          packageType: ntPkgType,
          etaDays,
          active: true,
          bands: [newBand],
        },
        ...prev,
      ];
    });
    setTariffCourier(courier);
    setNewTariffModalOpen(false);
  }

  async function handleSaveBandEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingBand) return;
    const priceUsd = Number(editingBand.rateUsd.replace(/[^0-9.]/g, "")) || 0;
    const startKg = Number(editingBand.startKg);
    const hasEnd = editingBand.endKg.trim() !== "";
    const endKg = hasEnd ? Number(editingBand.endKg) : null;
    if (priceUsd <= 0 || Number.isNaN(startKg) || startKg < 0) return;
    if (hasEnd && (Number.isNaN(endKg!) || endKg! < startKg)) return;

    const priceIdr = Math.round(priceUsd * (Number(idrRate) || 15800));

    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/tariffs/${editingBand.bandId}`, {
          method: "PUT",
          body: JSON.stringify({
            priceIdr,
            bandStartKg: startKg,
            bandEndKg: endKg,
            clearBandEnd: !hasEnd,
            isFlat: editingBand.isFlat,
          }),
        });
      } catch {
        return;
      }
    }

    const nextLabel = formatBandLabel(startKg, endKg, endKg ?? startKg);
    setTariffs((prev) =>
      prev.map((t) =>
        t.id === editingBand.tariffId
          ? {
              ...t,
              bands: t.bands.map((b) =>
                b.id === editingBand.bandId
                  ? {
                      ...b,
                      band: nextLabel,
                      rate: `$${priceUsd.toFixed(2)} USD`,
                      flat: editingBand.isFlat,
                      startKg,
                      endKg,
                      weightKg: endKg ?? startKg,
                    }
                  : b
              ),
            }
          : t
      )
    );
    setEditingBand(null);
  }

  async function handleDeleteBand(tariffId: string, bandId: string) {
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/tariffs/${bandId}`, { method: "DELETE" });
      } catch {
        return;
      }
    }
    setTariffs((prev) =>
      prev.map((t) =>
        t.id === tariffId
          ? { ...t, bands: t.bands.filter((b) => b.id !== bandId) }
          : t
      )
    );
  }

  async function handleAddCharge(e: FormEvent) {
    e.preventDefault();
    if (!newChargeName.trim()) return;
    const name = newChargeName.trim();
    const amountUsd = Number(newChargeAmount) || 0;
    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{ id: string }>("/admin/charges", {
          method: "POST",
          body: JSON.stringify({ name, amountUsd, chargeType: "FIXED" }),
        });
        setCharges((prev) => [...prev, { id: res.id, name, amountUsd }]);
      } catch {
        return;
      }
    } else {
      setCharges((prev) => [...prev, { id: `ch-${Date.now()}`, name, amountUsd }]);
    }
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

    apiFetch<{ idrPerUsd?: number; mvrPerUsd?: number }>("/currencies", { auth: false })
      .then((res) => {
        if (res.idrPerUsd) setIdrRate(String(res.idrPerUsd));
        if (res.mvrPerUsd) setMvrRate(String(res.mvrPerUsd));
      })
      .catch(() => {});

    apiFetch<{ charges: Array<{ id: string; name: string; amountUsd: number }> }>("/admin/charges")
      .then((res) => {
        if (Array.isArray(res.charges) && res.charges.length > 0) {
          setCharges(res.charges);
        }
      })
      .catch(() => {});

    const stored = getStoredAuth();
    if (stored.user?.role === "SUPER_ADMIN" || stored.user?.role === "ADMIN") {
      apiFetch<{
        users?: Array<{ id: string; name: string; email: string; phone?: string; role: string; active?: boolean }>;
        items?: Array<{ id: string; name: string; email: string; phone?: string; role: string; active?: boolean }>;
      }>("/admin/users")
        .then((res) => {
          const list = res.users ?? res.items;
          if (Array.isArray(list)) {
            setUsers(
              list.map((u) => ({
                id: u.id,
                name: u.name,
                doc: u.role,
                email: u.email,
                phone: u.phone || "-",
                role: u.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN",
                active: u.active ?? true,
              }))
            );
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!hasAuthToken()) return;
    Promise.all([
      apiFetch<{ idrPerUsd?: number; mvrPerUsd?: number }>("/currencies", { auth: false }).catch(
        () => ({ idrPerUsd: 15800 })
      ),
      apiFetch<{
        tariffs: Array<{
          id: string;
          countryCode: string;
          country: string;
          courier: string;
          packageType: string;
          weightKg: number;
          bandStartKg?: number | null;
          bandEndKg?: number | null;
          rateIdr: number;
          isFlat?: boolean;
          etaDays: string;
          active: boolean;
        }>;
      }>("/admin/tariffs"),
    ])
      .then(([curr, res]) => {
        const activeIdrRate = curr?.idrPerUsd || 15800;
        if (!Array.isArray(res.tariffs) || res.tariffs.length === 0) return;
        const grouped = new Map<string, TariffRoute>();
        for (const t of res.tariffs) {
          const key = `${t.countryCode}-${t.courier}-${t.packageType}`;
          const existing = grouped.get(key);
          const usd = t.rateIdr / activeIdrRate;
          const band: TariffBand = {
            id: t.id,
            band: formatBandLabel(t.bandStartKg, t.bandEndKg, t.weightKg),
            rate: `$${usd.toFixed(2)} USD`,
            flat: Boolean(t.isFlat),
            startKg: t.bandStartKg ?? undefined,
            endKg: t.bandEndKg,
            weightKg: t.weightKg,
          };
          if (existing) {
            existing.bands.push(band);
          } else {
            grouped.set(key, {
              id: key,
              title: `${t.country} (${t.courier} · ${t.packageType} · ${t.etaDays})`,
              countryCode: t.countryCode,
              countryName: t.country,
              courier: t.courier,
              packageType: t.packageType,
              etaDays: t.etaDays,
              active: t.active,
              bands: [band],
            });
          }
        }
        setTariffs(Array.from(grouped.values()));
      })
      .catch(() => {});
  }, []);

  async function handleAddUser(e: FormEvent) {
    e.preventDefault();
    setUserError(null);
    if (!newUserName.trim() || !newUserEmail.trim() || newUserPassword.length < 8) {
      setUserError("Name, email, and password (min 8 chars) are required.");
      return;
    }
    if (!hasAuthToken()) {
      setUserError("Please sign in as SUPER_ADMIN first.");
      return;
    }
    const { user } = getStoredAuth();
    if (user?.role !== "SUPER_ADMIN") {
      setUserError("Only SUPER_ADMIN can create new staff accounts.");
      return;
    }

    setUserSubmitting(true);
    try {
      const res = await apiFetch<{
        id: string;
        staffNo: string;
        email: string;
        role: string;
      }>("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          phone: newUserPhone.trim(),
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      setUsers((prev) => [
        {
          id: res.id,
          name: newUserName.trim(),
          doc: res.staffNo || res.role,
          email: res.email,
          phone: newUserPhone.trim() || "-",
          role: res.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN",
          active: true,
        },
        ...prev,
      ]);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPhone("");
      setNewUserPassword("");
      setUserModalOpen(false);
    } catch (err) {
      setUserError(err instanceof Error ? err.message : "Failed to create staff user.");
    } finally {
      setUserSubmitting(false);
    }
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
            { id: "currencies" as const, label: "Currency Rates" },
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--dark-main)]">Tariffs (Official Pricelist)</h2>
                <p className="text-xs text-slate-500">
                  Pilih sub-tab ekspedisi (Redbox, DHL, EMS, Goorita) dan klik rute untuk melihat bracket berat
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={tariffQuery}
                  onChange={(e) => {
                    setTariffQuery(e.target.value);
                    setTariffPage(1);
                  }}
                  placeholder="Cari negara (mis. Maldives, Australia)..."
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setNewTariffModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Tariff / Courier
                </button>
              </div>
            </div>

            {/* Sub-Tab Ekspedisi (Redbox, DHL, EMS, Goorita + Kustom) */}
            {(() => {
              const coreOrder = ["REDBOX", "DHL", "EMS", "GOORITA"];
              const extraCouriers = Array.from(
                new Set(tariffs.map((t) => (t.courier || "").toUpperCase()).filter(Boolean))
              ).filter((c) => !coreOrder.includes(c));
              const subTabs = [...coreOrder, ...extraCouriers];
              const labels: Record<string, string> = {
                REDBOX: "Redbox",
                DHL: "DHL",
                EMS: "EMS",
                GOORITA: "Goorita",
              };

              return (
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                  {subTabs.map((code) => {
                    const count = tariffs.filter(
                      (t) =>
                        (t.courier || "").toUpperCase() === code ||
                        (!t.courier && t.title.toUpperCase().includes(code))
                    ).length;
                    const active = tariffCourier === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setTariffCourier(code);
                          setTariffPage(1);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--dark-main)] text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)] hover:text-[var(--dark-main)]"
                        }`}
                      >
                        <span>{labels[code] || code}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })()}

            {(() => {
              const filteredTariffs = tariffs.filter((t) => {
                const q = tariffQuery.trim().toLowerCase();
                const matchQ =
                  !q ||
                  t.title.toLowerCase().includes(q) ||
                  (t.countryCode || "").toLowerCase().includes(q);
                const matchC =
                  !tariffCourier || (t.courier || t.title).toUpperCase().includes(tariffCourier);
                return matchQ && matchC;
              });
              const pageSize = 15;
              const totalPages = Math.max(1, Math.ceil(filteredTariffs.length / pageSize));
              const safePage = Math.min(tariffPage, totalPages);
              const paged = filteredTariffs.slice((safePage - 1) * pageSize, safePage * pageSize);

              return (
                <>
                  {paged.map((tariff) => {
                    const isOpen = Boolean(expandedTariffs[tariff.id]);
                    return (
                      <div
                        key={tariff.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTariffs((prev) => ({
                                ...prev,
                                [tariff.id]: !prev[tariff.id],
                              }))
                            }
                            className="flex items-center gap-2.5 text-left cursor-pointer"
                          >
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 text-[var(--brand-accent)]" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-slate-400" />
                            )}
                            <p className="text-sm font-bold text-[var(--dark-main)]">{tariff.title}</p>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              {tariff.bands.length} bands
                            </span>
                          </button>

                          <div className="flex items-center gap-2">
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
                            <button
                              type="button"
                              onClick={() => setBandTargetTariffId(tariff.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                              Add New Band
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-2">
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
                                  <span className="tabular-nums font-bold text-[var(--dark-main)]">
                                    {b.rate}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingBand({
                                        tariffId: tariff.id,
                                        bandId: b.id,
                                        bandLabel: b.band,
                                        startKg: b.startKg != null ? String(b.startKg) : "0",
                                        endKg:
                                          b.endKg !== undefined
                                            ? b.endKg === null
                                              ? ""
                                              : String(b.endKg)
                                            : b.weightKg != null
                                            ? String(b.weightKg)
                                            : "",
                                        rateUsd: b.rate.replace(/[^0-9.]/g, ""),
                                        isFlat: Boolean(b.flat),
                                      })
                                    }
                                    title="Edit tariff band"
                                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[var(--dark-main)] cursor-pointer"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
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
                        )}
                      </div>
                    );
                  })}

                  {filteredTariffs.length > pageSize && (
                    <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                      <span>
                        Showing {(safePage - 1) * pageSize + 1}–
                        {Math.min(safePage * pageSize, filteredTariffs.length)} of{" "}
                        {filteredTariffs.length} routes
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setTariffPage(safePage - 1)}
                          className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-[var(--dark-main)] disabled:opacity-40 cursor-pointer"
                        >
                          Prev
                        </button>
                        <span className="font-semibold text-[var(--dark-main)]">
                          {safePage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setTariffPage(safePage + 1)}
                          className="rounded-full border border-slate-200 px-3 py-1 font-semibold text-[var(--dark-main)] disabled:opacity-40 cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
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

      {/* TAB 3: CURRENCY CONVERSION RATES */}
      {tab === "currencies" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--dark-main)]">Currency Conversion Rates</h2>
                <p className="text-xs text-slate-500">
                  Kurs acuan per 1 USD untuk kalkulator ongkir &amp; invoice (khusus Super Admin)
                </p>
              </div>
              <button
                type="button"
                disabled={savingCurrency}
                onClick={async () => {
                  setCurrencyMsg(null);
                  const idrPerUsd = Number(idrRate);
                  const mvrPerUsd = Number(mvrRate);
                  if (!(idrPerUsd > 0 && mvrPerUsd > 0)) {
                    setCurrencyMsg("Nilai kurs harus lebih besar dari 0.");
                    return;
                  }
                  setSavingCurrency(true);
                  try {
                    await apiFetch("/admin/currencies", {
                      method: "PUT",
                      body: JSON.stringify({ idrPerUsd, mvrPerUsd }),
                    });
                    setCurrencyMsg("Kurs konversi berhasil diperbarui.");
                  } catch (err) {
                    setCurrencyMsg(err instanceof Error ? err.message : "Gagal menyimpan kurs (Super Admin only).");
                  } finally {
                    setSavingCurrency(false);
                  }
                }}
                className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                {savingCurrency ? "Saving..." : "Save Rates"}
              </button>
            </div>
            {currencyMsg && (
              <p className="mt-2 text-xs font-medium text-[var(--dark-main)]">{currencyMsg}</p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-semibold text-slate-600">1 USD = IDR</span>
                <input
                  type="number"
                  step="1"
                  value={idrRate}
                  onChange={(e) => setIdrRate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </label>
              <label className="block text-xs">
                <span className="font-semibold text-slate-600">1 USD = MVR</span>
                <input
                  type="number"
                  step="0.01"
                  value={mvrRate}
                  onChange={(e) => setMvrRate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </label>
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
              {userError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {userError}
                </div>
              )}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Password (min 8 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={72}
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as SuiteUser["role"])}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setUserError(null);
                  setUserModalOpen(false);
                }}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={userSubmitting}
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {userSubmitting ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add New Tariff / Courier */}
      {newTariffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreateTariff}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Add New Tariff / Courier</h2>
              <button
                type="button"
                onClick={() => setNewTariffModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Country Code *</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={ntCountryCode}
                  onChange={(e) => setNtCountryCode(e.target.value)}
                  placeholder="MV"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Country Name *</label>
                <input
                  type="text"
                  required
                  value={ntCountryName}
                  onChange={(e) => setNtCountryName(e.target.value)}
                  placeholder="Maldives"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Courier / Ekspedisi *</label>
                <input
                  type="text"
                  required
                  value={ntCourier}
                  onChange={(e) => setNtCourier(e.target.value)}
                  placeholder="REDBOX / FEDEX / DHL"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Package Type</label>
                <select
                  value={ntPkgType}
                  onChange={(e) => setNtPkgType(e.target.value as "PACKAGE" | "DOCUMENT")}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  <option value="PACKAGE">PACKAGE</option>
                  <option value="DOCUMENT">DOCUMENT</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Weight (kg) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={ntWeightKg}
                  onChange={(e) => setNtWeightKg(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Price (USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={ntPriceIdr}
                  onChange={(e) => setNtPriceIdr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
            </div>
            <div className="text-xs">
              <label className="mb-1 block font-medium text-slate-600">ETA Days</label>
              <input
                type="text"
                value={ntEtaDays}
                onChange={(e) => setNtEtaDays(e.target.value)}
                placeholder="5-7 days"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewTariffModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Tariff
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Edit Tariff Band */}
      {editingBand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSaveBandEdit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">
                Edit Tariff ({editingBand.bandLabel})
              </h2>
              <button
                type="button"
                onClick={() => setEditingBand(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="relative">
                <label className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500">
                  Band Start KG *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={editingBand.startKg}
                  onChange={(e) => setEditingBand({ ...editingBand, startKg: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="relative">
                <label className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500">
                  Band End KG
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Optional (leave empty for above)"
                  value={editingBand.endKg}
                  onChange={(e) => setEditingBand({ ...editingBand, endKg: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <div className="relative">
                  <label className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500">
                    Rate *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editingBand.rateUsd}
                    onChange={(e) => setEditingBand({ ...editingBand, rateUsd: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <p className="mt-1 px-1 text-[11px] text-slate-500">
                  {editingBand.isFlat ? "Flat Rate (USD)" : "Rate per KG (USD)"}
                </p>
              </div>
              <div className="flex items-start pt-2.5">
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editingBand.isFlat}
                    onChange={(e) => setEditingBand({ ...editingBand, isFlat: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 accent-[var(--brand-accent)] cursor-pointer"
                  />
                  <span>Flat Rate?</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setEditingBand(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-accent-dark)] cursor-pointer"
              >
                Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
