import { describe, expect, it } from "vitest";
import {
  amountToWordsUSD,
  computeCommercialInvoiceTotals,
  type CommercialInvoiceData,
} from "../commercial-invoice-pdf";

describe("amountToWordsUSD", () => {
  it("converts template example 297.59 accurately", () => {
    expect(amountToWordsUSD(297.59)).toBe("Two hundred ninety seven dollar and cent fifty nine only");
  });

  it("handles whole dollar amounts without cents", () => {
    expect(amountToWordsUSD(120)).toBe("One hundred twenty dollar only");
  });

  it("handles zero safely", () => {
    expect(amountToWordsUSD(0)).toBe("Zero dollar only");
  });
});

describe("computeCommercialInvoiceTotals", () => {
  it("aggregates qty, unique package weights, subtotal, freight, and grand total", () => {
    const sample: CommercialInvoiceData = {
      date: "03- Desember -26",
      invoiceNo: "RBI/2026/XI/230",
      hawbNo: "RB11251612MIMHLF",
      freightUsd: 1,
      billTo: {
        name: "Aishath Zeena",
        addressLine: "M.hiyaafinige",
        cityZip: "20257 Male' City",
        phone: "+9609760557",
      },
      items: [
        {
          packageId: "p1",
          packageNo: "ID-1001",
          packageWeightKg: 17.5,
          name: "GRAPE FLOWER TULLE LACE FABRIC",
          detail: "BLACK, 1 M",
          brand: "GWELL TEXTILE",
          qty: 10,
          unit: "PCS",
          unitPriceUsd: 0.63,
          totalAmountUsd: 6.25,
        },
        {
          packageId: "p1",
          packageNo: "ID-1001",
          packageWeightKg: 17.5,
          name: "INSTANT SEASONING",
          detail: "BLACK PEPPER SAUCE",
          brand: "BAMBOE",
          qty: 5,
          unit: "PCS",
          unitPriceUsd: 0.67,
          totalAmountUsd: 3.37,
        },
      ],
    };

    const totals = computeCommercialInvoiceTotals(sample);
    expect(totals).toEqual({
      totalQty: 15,
      totalPackages: 1,
      totalWeightKg: 17.5,
      subtotalUsd: 9.62,
      freightUsd: 1,
      grandTotalUsd: 10.62,
    });
  });
});
