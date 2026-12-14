import pricelist from "@/data/official-pricelist.json";
import { CURRENCY_RATES } from "@/data/mock-rates";
import { CourierCode } from "@/types/logistics";

export type PackageType = "PACKAGE" | "DOCUMENT";

export interface RateQuoteResult {
  available: boolean;
  idr: number;
  usd: number;
  mvr: number;
  billedKg: number;
  sla: string;
  note?: string;
}

export interface PricelistCountry {
  code: string;
  name: string;
}

type GoosendRateEntry = {
  brackets: Record<string, number>;
  over30PerKg: number | null;
};

const typedPricelist = pricelist as {
  countries: PricelistCountry[];
  expressZones: Record<string, number>;
  expressDocument: Record<string, number[]>;
  expressPackage: Record<string, number[]>;
  emsRates: Record<string, { firstKgIdr: number; addOnHalfKgIdr: number }>;
  goosendZoneCountries: Record<string, string>;
  goosendRates: Record<string, GoosendRateEntry>;
};

export const OFFICIAL_COUNTRIES: PricelistCountry[] = (() => {
  const priorityCodes = ["MV", "SG", "MY", "JP", "AU", "AE", "US", "GB"];
  const byCode = new Map(typedPricelist.countries.map((c) => [c.code, c]));
  const prioritized = priorityCodes
    .map((code) => byCode.get(code))
    .filter((c): c is PricelistCountry => Boolean(c));
  const rest = typedPricelist.countries.filter((c) => !priorityCodes.includes(c.code));
  return [...prioritized, ...rest];
})();

// Goorita Send difokuskan khusus untuk pengiriman ke Australia (AU)
const GOOSEND_COUNTRY_MAP: Record<string, string> = {
  AU: "AUSTRALIA",
};

export function roundHalfKg(kg: number): number {
  return Math.ceil(Math.max(0.5, kg) * 2) / 2;
}

/**
 * Actual weight rounding rule:
 * - <= 1 kg rounds to 1 kg (e.g. 0.1 -> 1, 0.5 -> 1)
 * - > 1 kg rounds up to nearest 0.5 kg (e.g. 1.2 -> 1.5, 1.75 -> 2)
 */
export function roundActualKg(kg: number): number {
  const safe = Math.max(0.1, kg);
  if (safe <= 1) return 1;
  return Math.ceil(safe * 2) / 2;
}

export function calculateChargeableWeight(
  actualKg: number,
  lengthCm: number,
  widthCm: number,
  heightCm: number
): { billedKg: number; volumetricKg: number; isVolumetric: boolean } {
  const safeActual = Math.max(0.1, actualKg);
  const volumetricKg = (Math.max(0, lengthCm) * Math.max(0, widthCm) * Math.max(0, heightCm)) / 6000;
  if (volumetricKg > safeActual) {
    return {
      billedKg: Number(volumetricKg.toFixed(2)),
      volumetricKg,
      isVolumetric: true,
    };
  }
  return {
    billedKg: roundActualKg(safeActual),
    volumetricKg,
    isVolumetric: false,
  };
}

function formatWeightKey(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : kg.toFixed(1);
}

function toResult(
  idr: number,
  billedKg: number,
  sla: string,
  note?: string,
  rates: { IDR: number; MVR: number } = CURRENCY_RATES
): RateQuoteResult {
  const roundedIdr = Math.round(idr);
  const usd = roundedIdr / rates.IDR;
  return {
    available: true,
    idr: roundedIdr,
    usd,
    mvr: usd * rates.MVR,
    billedKg,
    sla,
    note,
  };
}

function unavailable(billedKg: number, sla: string, note: string): RateQuoteResult {
  return { available: false, idr: 0, usd: 0, mvr: 0, billedKg, sla, note };
}

export function calculateOfficialRate({
  countryCode,
  courier,
  weightKg,
  packageType = "PACKAGE",
  currencyRates = CURRENCY_RATES,
}: {
  countryCode: string;
  courier: CourierCode;
  weightKg: number;
  packageType?: PackageType;
  currencyRates?: { IDR: number; MVR: number };
}): RateQuoteResult {
  const code = countryCode.toUpperCase();
  const roundedKg = roundHalfKg(weightKg);

  if (courier === "DHL") {
    const zone = typedPricelist.expressZones[code];
    if (!zone) {
      return unavailable(roundedKg, "1-6 days", "Destination not in Express zone table");
    }

    if (packageType === "DOCUMENT" && roundedKg <= 2) {
      const row = typedPricelist.expressDocument[formatWeightKey(roundedKg)];
      if (row && row[zone - 1]) {
        return toResult(row[zone - 1], roundedKg, "1-6 days", `Zone ${zone} · Document`, currencyRates);
      }
    }

    if (roundedKg <= 50) {
      const row = typedPricelist.expressPackage[formatWeightKey(roundedKg)];
      if (row && row[zone - 1]) {
        return toResult(row[zone - 1], roundedKg, "1-6 days", `Zone ${zone}`, currencyRates);
      }
    }

    // Above 50 kg: extrapolate linearly from 49.5 -> 50 kg half-kg increment
    const row50 = typedPricelist.expressPackage["50"];
    const row495 = typedPricelist.expressPackage["49.5"];
    if (row50 && row495) {
      const stepHalfKg = row50[zone - 1] - row495[zone - 1];
      const extraHalfSteps = (roundedKg - 50) * 2;
      return toResult(
        row50[zone - 1] + extraHalfSteps * stepHalfKg,
        roundedKg,
        "1-6 days",
        `Zone ${zone} · >50kg est.`,
        currencyRates
      );
    }

    return unavailable(roundedKg, "1-6 days", "Contact team for >50 kg quote");
  }

  if (courier === "EMS") {
    const entry = typedPricelist.emsRates[code];
    const billedKg = Math.max(1, roundedKg);
    if (!entry) {
      return unavailable(billedKg, "5-10 days", "Not available for this destination");
    }
    const extraHalfSteps = (billedKg - 1) / 0.5;
    const totalIdr = entry.firstKgIdr + extraHalfSteps * entry.addOnHalfKgIdr;
    return toResult(totalIdr, billedKg, "5-10 days", "Min. 1 kg", currencyRates);
  }

  if (courier === "GOORITA") {
    const colKey = GOOSEND_COUNTRY_MAP[code];
    const entry = colKey ? typedPricelist.goosendRates[colKey] : undefined;
    if (!entry) {
      return unavailable(roundedKg, "5-10 days", "Goorita Send hanya tersedia untuk tujuan Australia");
    }

    if (roundedKg <= 30) {
      const price = entry.brackets[formatWeightKey(roundedKg)];
      if (!price) {
        return unavailable(roundedKg, "5-10 days", "Weight limit exceeded for this route");
      }
      return toResult(price, roundedKg, "5-10 days", undefined, currencyRates);
    }

    if (!entry.over30PerKg) {
      return unavailable(roundedKg, "5-10 days", "Max 30 kg for this route");
    }
    return toResult(entry.over30PerKg * roundedKg, roundedKg, "5-10 days", "30+ kg rate", currencyRates);
  }

  // REDBOX Door Step Delivery (Maldives MV only) + Fuel Surcharge $1.50/kg
  if (code !== "MV") {
    return unavailable(weightKg, "Redbox Batch", "Redbox only serves Maldives (MV)");
  }
  let ratePerKgUsd = 13.0;
  if (weightKg > 45) {
    ratePerKgUsd = 8.5;
  } else if (weightKg > 20) {
    ratePerKgUsd = 9.5;
  } else if (weightKg > 10) {
    ratePerKgUsd = 10.5;
  } else if (weightKg > 2) {
    ratePerKgUsd = 11.0;
  }
  const fuelSurchargePerKgUsd = 1.5;
  const totalUsd = (ratePerKgUsd + fuelSurchargePerKgUsd) * weightKg;
  const estIdr = totalUsd * currencyRates.IDR;
  return toResult(
    estIdr,
    weightKg,
    "Redbox Batch",
    `$${ratePerKgUsd.toFixed(2)}/kg + $1.50 fuel`,
    currencyRates
  );
}
