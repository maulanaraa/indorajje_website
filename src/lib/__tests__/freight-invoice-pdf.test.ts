import { describe, expect, it } from "vitest";
import { computeFreightInvoiceTotals, type FreightInvoiceData } from "../freight-invoice-pdf";

describe("computeFreightInvoiceTotals", () => {
  const baseInvoice: FreightInvoiceData = {
    invoiceNo: "INV/ID/2026/455",
    suiteNo: "RB-1051",
    orderDate: "25-11-2026",
    invoiceDate: "26-11-2026",
    dueDate: "03-12-2026",
    hawbNo: "RB3603132464",
    billTo: {
      name: "Iyaad Abdulla Rasheed",
      addressLine: "Ma.Hinnavaru, 1B",
      cityZip: "20239 MV",
      phone: "7707095",
    },
    shipmentDetails: {
      boxesCount: 1,
      packagesConsolidated: 1,
      declaredValueUsd: 14.28,
      chargeableWeightKg: 1.5,
    },
    items: [
      { item: "Freight Charge", description: "INDORAAJJE from ID to MV 1.5 KG", amountUsd: 21.75 },
      { item: "Insurance", description: "Cargo coverage", amountUsd: 0.57 },
    ],
  };

  it("sums line items in USD and converts to MVR", () => {
    expect(computeFreightInvoiceTotals(baseInvoice)).toEqual({
      totalUsd: 22.32,
      totalMvr: 344.17,
    });
  });

  it("uses totalMvrOverride when backend locked MVR is provided", () => {
    expect(
      computeFreightInvoiceTotals({ ...baseInvoice, totalMvrOverride: 491.04 })
    ).toEqual({
      totalUsd: 22.32,
      totalMvr: 491.04,
    });
  });
});
