import pricelist from "@/data/official-pricelist.json";
import { CURRENCY_RATES, DESTINATION_RATES } from "@/data/mock-rates";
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

const GOOSEND_COUNTRY_MAP: Record<string, string> = {
  US: "USA",
  AU: "AUSTRALIA",
  GB: "UK",
  SA: "SAUDI",
  MY: "WEST MALAYSIA",
  SG: "SINGAPORE",
  PH: "PHILIPHONE",
  TH: "THAILAND",
  VN: "VIETNAM",
  JP: "JAPAN",
  KR: "SOUTH  KOREA",
  HK: "HONGKONG",
  CN: "CHINA",
  IN: "INDIA",
  // ZONA GOOSEND Europe country codes
  NL: "ZONE 1",
  BE: "ZONE 1",
  LU: "ZONE 1",
  DE: "ZONE 1",
  FR: "ZONE 2",
  DK: "ZONE 2",
  IT: "ZONE 2",
  MC: "ZONE 2",
  FI: "ZONE 3",
  IE: "ZONE 3",
  AT: "ZONE 3",
  PT: "ZONE 3",
  ES: "ZONE 3",
  SE: "ZONE 3",
  PL: "ZONE 3",
  CZ: "ZONE 3",
  BG: "ZONE 4",
  EE: "ZONE 4",
  GR: "ZONE 4",
  HU: "ZONE 4",
  HR: "ZONE 4",
  LV: "ZONE 4",
  LT: "ZONE 4",
  RO: "ZONE 4",
  SI: "ZONE 4",
  SK: "ZONE 4",
};

export function roundHalfKg(kg: number): number {
  return Math.ceil(Math.max(0.5, kg) * 2) / 2;
}

function formatWeightKey(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : kg.toFixed(1);
}

function toResult(idr: number, billedKg: number, sla: string, note?: string): RateQuoteResult {
  const roundedIdr = Math.round(idr);
  const usd = roundedIdr / CURRENCY_RATES.IDR;
  return {
    available: true,
    idr: roundedIdr,
    usd,
    mvr: usd * CURRENCY_RATES.MVR,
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
}: {
  countryCode: string;
  courier: CourierCode;
  weightKg: number;
  packageType?: PackageType;
}): RateQuoteResult {
  const code = countryCode.toUpperCase();
  const roundedKg = roundHalfKg(weightKg);

  if (courier === "DHL") {
    const zone = typedPricelist.expressZones[code];
    if (!zone) {
      return unavailable(roundedKg, "4–6 days", "Destination not in Express zone table");
    }

    if (packageType === "DOCUMENT" && roundedKg <= 2) {
      const row = typedPricelist.expressDocument[formatWeightKey(roundedKg)];
      if (row && row[zone - 1]) {
        return toResult(row[zone - 1], roundedKg, "4–6 days", `Zone ${zone} · Document`);
      }
    }

    if (roundedKg <= 50) {
      const row = typedPricelist.expressPackage[formatWeightKey(roundedKg)];
      if (row && row[zone - 1]) {
        return toResult(row[zone - 1], roundedKg, "4–6 days", `Zone ${zone}`);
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
        "4–6 days",
        `Zone ${zone} · >50kg est.`
      );
    }

    return unavailable(roundedKg, "4–6 days", "Contact team for >50 kg quote");
  }

  if (courier === "EMS") {
    const entry = typedPricelist.emsRates[code];
    const billedKg = Math.max(1, roundedKg);
    if (!entry) {
      return unavailable(billedKg, "6–10 days", "Not available for this destination");
    }
    const extraHalfSteps = (billedKg - 1) / 0.5;
    const totalIdr = entry.firstKgIdr + extraHalfSteps * entry.addOnHalfKgIdr;
    return toResult(totalIdr, billedKg, "6–10 days", "Min. 1 kg");
  }

  if (courier === "GOORITA") {
    const colKey = GOOSEND_COUNTRY_MAP[code];
    const entry = colKey ? typedPricelist.goosendRates[colKey] : undefined;
    if (!entry) {
      return unavailable(roundedKg, "6–10 days", "Route not covered by Goosend");
    }

    if (roundedKg <= 30) {
      const price = entry.brackets[formatWeightKey(roundedKg)];
      if (!price) {
        return unavailable(roundedKg, "6–10 days", "Weight limit exceeded for this route");
      }
      return toResult(price, roundedKg, "6–10 days");
    }

    if (!entry.over30PerKg) {
      return unavailable(roundedKg, "6–10 days", "Max 30 kg for this route");
    }
    return toResult(entry.over30PerKg * roundedKg, roundedKg, "6–10 days", "30+ kg rate");
  }

  // REDBOX (10, 20, 30) scheduled batch estimate
  const mockDest = DESTINATION_RATES.find((d) => d.countryCode === code);
  const usdPerKg = mockDest?.ratesPerKgUsd.REDBOX ?? 12.5;
  const estIdr = usdPerKg * roundedKg * CURRENCY_RATES.IDR;
  return toResult(estIdr, roundedKg, "10th, 20th, 30th", "Scheduled batch est.");
}
