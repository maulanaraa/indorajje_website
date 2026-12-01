import { describe, expect, it } from "vitest";
import { CURRENCY_RATES, DESTINATION_RATES } from "../mock-rates";
import { MOCK_TRACKINGS } from "../mock-tracking";
import { SERVICE_TIER_LABELS } from "@/types/logistics";
import { calculateOfficialRate, roundHalfKg } from "@/lib/calculate-rate";

describe("IndoRajje Rate & Tracking Data Integrity", () => {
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
    expect(SERVICE_TIER_LABELS.DHL).toBe("IndoRajje Express");
    expect(SERVICE_TIER_LABELS.EMS).toBe("IndoRajje Reguler");
    expect(SERVICE_TIER_LABELS.GOORITA).toBe("IndoRajje Priority");
    expect(SERVICE_TIER_LABELS.REDBOX).toBe("Redbox (10, 20, 30)");
  });

  it("calculates official Excel rates accurately for Express, EMS, and Goosend", () => {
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

    const mvGoosend = calculateOfficialRate({
      countryCode: "MV",
      courier: "GOORITA",
      weightKg: 2,
    });
    expect(mvGoosend.available).toBe(false);

    const sgGoosend = calculateOfficialRate({
      countryCode: "SG",
      courier: "GOORITA",
      weightKg: 2,
    });
    expect(sgGoosend.available).toBe(true);
    expect(sgGoosend.idr).toBe(137700);
  });
});
