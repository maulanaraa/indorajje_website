import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface FreightInvoiceLineItem {
  item: string;
  description: string;
  amountUsd: number;
}

export interface FreightInvoiceData {
  invoiceNo: string;
  suiteNo: string;
  orderDate: string;
  invoiceDate: string;
  dueDate: string;
  hawbNo: string;
  fulfilledBy?: string;
  currency?: string;
  billTo: {
    name: string;
    addressLine: string;
    cityZip: string;
    phone: string;
  };
  shipTo?: {
    name: string;
    addressLine: string;
    cityZip: string;
    phone: string;
  };
  shipmentDetails: {
    boxesCount: number;
    packagesConsolidated: number;
    declaredValueUsd: number;
    chargeableWeightKg: number;
  };
  items: FreightInvoiceLineItem[];
  totalMvrOverride?: number;
}

const MVR_PER_USD = 15.42;

export function computeFreightInvoiceTotals(data: FreightInvoiceData) {
  const totalUsd =
    Math.round(data.items.reduce((sum, it) => sum + (it.amountUsd || 0), 0) * 100) / 100;
  const totalMvr =
    data.totalMvrOverride && data.totalMvrOverride > 0
      ? Math.round(data.totalMvrOverride * 100) / 100
      : Math.round(totalUsd * MVR_PER_USD * 100) / 100;
  return { totalUsd, totalMvr };
}

let cachedLogoDataUrl: string | null | undefined;

async function loadIndoRaajjeLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl !== undefined) return cachedLogoDataUrl;
  if (typeof window === "undefined" || typeof fetch === "undefined") {
    cachedLogoDataUrl = null;
    return null;
  }
  try {
    const res = await fetch("/indoraajje-icon-transparent.png");
    if (!res.ok) {
      cachedLogoDataUrl = null;
      return null;
    }
    const blob = await res.blob();
    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    cachedLogoDataUrl = dataUrl;
    return dataUrl;
  } catch {
    cachedLogoDataUrl = null;
    return null;
  }
}

function buildFreightInvoiceDoc(data: FreightInvoiceData, logoDataUrl: string | null): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;
  const accent: [number, number, number] = [208, 33, 38];

  // Header Logo + Company Info
  const textX = logoDataUrl ? margin + 19 : margin;
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "PNG", margin, 12, 16, 16);
    } catch {
      // Ignore logo decode error in headless environments
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("INDORAAJJE EXPRESS", textX, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text("Bizpoint Citra Raya Blok R3. No. 33", textX, 21);
  doc.text("Kel. Suka Mulya, Kec. Cikupa, Kab. Tangerang 15710", textX, 25);
  doc.text("Telp: +62 21 5964 7369 | Email: Info@indoraajje.id", textX, 29);

  // Right title box: INVOICE
  doc.setDrawColor(...accent);
  doc.setLineWidth(0.6);
  doc.rect(pageWidth - margin - 42, 14, 42, 12);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...accent);
  doc.text("INVOICE", pageWidth - margin - 21, 22.3, { align: "center" });

  // Helper to draw 2-column section cards
  const drawCard = (
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    lines: string[]
  ) => {
    doc.setFillColor(...accent);
    doc.rect(x, y, w, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(title, x + 3, y + 4.2);

    doc.setDrawColor(...accent);
    doc.setLineWidth(0.3);
    doc.rect(x, y + 6, w, h - 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(15, 23, 42);
    lines.forEach((line, idx) => {
      doc.text(String(line || "-").slice(0, 56), x + 3, y + 11 + idx * 4.5);
    });
  };

  // Row 1: Bill To & Invoice Details
  const r1Y = 35;
  drawCard(margin, r1Y, 80, 30, "Bill To", [
    data.billTo.name,
    data.billTo.addressLine,
    data.billTo.cityZip,
    data.billTo.phone || "-",
  ]);

  const invX = margin + 84;
  const invW = pageWidth - margin - invX;
  doc.setFillColor(...accent);
  doc.rect(invX, r1Y, invW, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("Invoice Details", invX + 3, r1Y + 4.2);
  doc.setDrawColor(...accent);
  doc.rect(invX, r1Y + 6, invW, 24);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(15, 23, 42);
  const leftMeta = [
    `Suite ID: ${data.suiteNo || "-"}`,
    `Order Date: ${data.orderDate}`,
    `HAWB: ${data.hawbNo || "-"}`,
    `Fulfilled by: ${data.fulfilledBy || "IndoRaajje Team"}`,
  ];
  const rightMeta = [
    `Invoice Number: ${data.invoiceNo}`,
    `Invoice Date: ${data.invoiceDate}`,
    `Due Date: ${data.dueDate}`,
    `Currency: ${data.currency || "USD"}`,
  ];
  leftMeta.forEach((t, i) => doc.text(t, invX + 3, r1Y + 11 + i * 4.5));
  rightMeta.forEach((t, i) => doc.text(t, invX + 50, r1Y + 11 + i * 4.5));

  // Row 2: Ship To & Shipment Details
  const r2Y = 70;
  const shipTo = data.shipTo || data.billTo;
  drawCard(margin, r2Y, 80, 29, "Ship To", [
    shipTo.name,
    shipTo.addressLine,
    shipTo.cityZip,
    shipTo.phone || "-",
  ]);

  drawCard(invX, r2Y, invW, 29, "Shipment Details", [
    `Shipped in # of box: ${data.shipmentDetails.boxesCount}`,
    `Packages Consolidated: ${data.shipmentDetails.packagesConsolidated}`,
    `Declared Value: USD ${data.shipmentDetails.declaredValueUsd.toFixed(2)}`,
    `Chargeable Weight: ${data.shipmentDetails.chargeableWeightKg} KG`,
  ]);

  // Row 3: Order Item Table
  const { totalUsd, totalMvr } = computeFreightInvoiceTotals(data);
  autoTable(doc, {
    startY: 108,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: {
      fillColor: accent,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.2,
      textColor: [15, 23, 42],
      lineColor: accent,
    },
    columnStyles: {
      0: { cellWidth: 42 },
      1: { cellWidth: 108 },
      2: { cellWidth: 36, halign: "right", fontStyle: "bold" },
    },
    head: [["Order Item", "Description", "Amount"]],
    body: [
      ...data.items.map((it) => [it.item, it.description, `USD ${it.amountUsd.toFixed(2)}`]),
      [
        { content: "Total in USD", colSpan: 2, styles: { halign: "right", fontStyle: "bold" } },
        `USD ${totalUsd.toFixed(2)}`,
      ],
      [
        { content: "Total in MVR", colSpan: 2, styles: { halign: "right", fontStyle: "bold" } },
        `MVR ${totalMvr.toFixed(2)}`,
      ],
    ],
  });

  // Footer Bank Account & Terms
  const footY = 252;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text("Please settle the due amount to the following bank account:", margin, footY);
  doc.text("Account Number: MVR 7770000061523 | USD 7770000061528", margin, footY + 6);
  doc.text("Bank Name: BANK OF MALDIVES PLC · SWIFT Code: MALBMVMV", margin, footY + 11);

  doc.setDrawColor(...accent);
  doc.line(margin, footY + 18, pageWidth - margin, footY + 18);
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("© INDORAAJJE EXPRESS", margin, footY + 23);
  doc.text("Payment terms & conditions are applied by INDORAAJJE EXPRESS", pageWidth - margin, footY + 23, {
    align: "right",
  });

  return doc;
}

export async function createFreightInvoicePreviewUrl(data: FreightInvoiceData): Promise<string> {
  const logo = await loadIndoRaajjeLogoDataUrl();
  const doc = buildFreightInvoiceDoc(data, logo);
  return URL.createObjectURL(doc.output("blob"));
}

export async function generateFreightInvoicePdf(
  data: FreightInvoiceData,
  fileName?: string
): Promise<void> {
  const logo = await loadIndoRaajjeLogoDataUrl();
  const doc = buildFreightInvoiceDoc(data, logo);
  const safeName = (fileName || `Freight_Invoice_${data.invoiceNo || "INDORAAJJE"}`)
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  doc.save(`${safeName}.pdf`);
}
