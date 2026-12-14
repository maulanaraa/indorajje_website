import { describe, expect, it } from "vitest";
import { CURRENCY_RATES, DESTINATION_RATES } from "../mock-rates";
import { MOCK_TRACKINGS } from "../mock-tracking";
import { SERVICE_TIER_LABELS } from "@/types/logistics";
import { calculateChargeableWeight, calculateOfficialRate, roundActualKg, roundHalfKg } from "@/lib/calculate-rate";

describe("IndoRaajje Rate & Tracking Data Integrity", () => {
  it("has valid positive currency conversion rates", () => {
    expect(CURRENCY_RATES.USD).toBe(1);
    expect(CURRENCY_RATES.IDR).toBeGreaterThan(1000);
    expect(CURRENCY_RATES.MVR).toBeGreaterThan(10);
  });

  it("includes Maldives (MV) with all 4 courier tiers", () => {
    const mv = DESTINATION_RATES.find((d) => d.countryCode === "MV");
    expect(mv).toBeDefined();
    expect(mv?.ratesPerKgUsd.DHL).toBeGreaterThan(0);
    expect(mv?.ratesPerKgUsd.EMS).toBeGreaterThan(0);
    expect(mv?.ratesPerKgUsd.GOORITA).toBeGreaterThan(0);
    expect(mv?.ratesPerKgUsd.REDBOX).toBeGreaterThan(0);
  });

  it("masks recipient names in public tracking records", () => {
    for (const item of MOCK_TRACKINGS) {
      expect(item.recipientMasked).toContain("*");
      expect(item.checkpoints.length).toBeGreaterThan(0);
    }
  });

  it("defines white-label tier labels for every courier code", () => {
    expect(SERVICE_TIER_LABELS.DHL).toBe("Express (1-6 days)");
    expect(SERVICE_TIER_LABELS.EMS).toBe("Reguler (5-10 days)");
    expect(SERVICE_TIER_LABELS.GOORITA).toBe("Reguler (5-10 days)");
    expect(SERVICE_TIER_LABELS.REDBOX).toBe("Redbox");
  });

  it("calculates official Excel rates accurately for Express, EMS, and Goorita (Australia only)", () => {
    expect(roundHalfKg(1.2)).toBe(1.5);

    const mvExpress = calculateOfficialRate({
      countryCode: "MV",
      courier: "DHL",
      weightKg: 2,
      packageType: "PACKAGE",
    });
    expect(mvExpress.available).toBe(true);
    expect(mvExpress.idr).toBe(1572600);

    const mvEms = calculateOfficialRate({
      countryCode: "MV",
      courier: "EMS",
      weightKg: 2,
    });
    expect(mvEms.available).toBe(true);
    expect(mvEms.idr).toBe(472642 + 2 * 14154);

    const sgGoosend = calculateOfficialRate({
      countryCode: "SG",
      courier: "GOORITA",
      weightKg: 2,
    });
    expect(sgGoosend.available).toBe(false);

    const auGoosend = calculateOfficialRate({
      countryCode: "AU",
      courier: "GOORITA",
      weightKg: 2,
    });
    expect(auGoosend.available).toBe(true);
    expect(auGoosend.idr).toBeGreaterThan(0);

    // Client rounding & volumetric (/6000) rules
    expect(roundActualKg(0.1)).toBe(1);
    expect(roundActualKg(0.5)).toBe(1);
    expect(roundActualKg(1.2)).toBe(1.5);
    expect(roundActualKg(1.75)).toBe(2);

    const volWin = calculateChargeableWeight(1, 30, 30, 20); // 18000 / 6000 = 3
    expect(volWin.isVolumetric).toBe(true);
    expect(volWin.billedKg).toBe(3);

    const redboxMv = calculateOfficialRate({
      countryCode: "MV",
      courier: "REDBOX",
      weightKg: 2,
    });
    expect(redboxMv.available).toBe(true);
    expect(redboxMv.idr).toBe(Math.round((13 + 1.5) * 2 * CURRENCY_RATES.IDR));

    const redboxSg = calculateOfficialRate({
      countryCode: "SG",
      courier: "REDBOX",
      weightKg: 2,
    });
    expect(redboxSg.available).toBe(false);
  });
});
