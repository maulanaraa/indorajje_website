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

export function sanitizeFreightDescription(desc: string): string {
  return desc
    .replace(/\bINDORAAJJE_EXPRESS\b/gi, "IndoRaajje Express")
    .replace(/\bINDORAAJJE_REGULAR\b/gi, "IndoRaajje Regular")
    .replace(/\bINDORAAJJE_PRIORITY\b/gi, "IndoRaajje Priority")
    .replace(/\bDHL\b/gi, "IndoRaajje Express")
    .replace(/\bEMS\b/gi, "IndoRaajje Regular")
    .replace(/\bGOORITA\b/gi, "IndoRaajje Priority")
    .replace(/\bREDBOX\b/gi, "Redbox");
}

export async function loadIndoRaajjeLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl !== undefined) return cachedLogoDataUrl;
  if (typeof window === "undefined" || typeof fetch === "undefined") {
    cachedLogoDataUrl = null;
    return null;
  }
  try {
    const res = await fetch("/indoraajje-logo-transparent.png");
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
  const brandBlue: [number, number, number] = [0, 104, 168];
  const brandRed: [number, number, number] = [208, 33, 38];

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
  doc.text("Redbox Indonesia, Bizpoint Citra Raya, Blok H72", textX, 21);
  doc.text("Sukamulya, Kec.Cikupa, Tangerang, Banten 15710", textX, 25);
  doc.text("Telp: +62 811-1000-8637 | Email: ekspress.logistik@indoraajje.id", textX, 29);

  // Right title box: INVOICE
  doc.setDrawColor(...brandRed);
  doc.setLineWidth(0.6);
  doc.rect(pageWidth - margin - 42, 14, 42, 12);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...brandRed);
  doc.text("INVOICE", pageWidth - margin - 21, 22.3, { align: "center" });

  // Helper to draw 2-column section cards
  const drawCard = (
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    lines: string[],
    color: [number, number, number]
  ) => {
    doc.setFillColor(...color);
    doc.rect(x, y, w, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(title, x + 3, y + 4.2);

    doc.setDrawColor(...color);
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
  drawCard(
    margin,
    r1Y,
    80,
    30,
    "Bill To",
    [data.billTo.name, data.billTo.addressLine, data.billTo.cityZip, data.billTo.phone || "-"],
    brandBlue
  );

  const invX = margin + 84;
  const invW = pageWidth - margin - invX;
  doc.setFillColor(...brandRed);
  doc.rect(invX, r1Y, invW, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("Invoice Details", invX + 3, r1Y + 4.2);
  doc.setDrawColor(...brandRed);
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
  drawCard(
    margin,
    r2Y,
    80,
    29,
    "Ship To",
    [shipTo.name, shipTo.addressLine, shipTo.cityZip, shipTo.phone || "-"],
    brandBlue
  );

  drawCard(
    invX,
    r2Y,
    invW,
    29,
    "Shipment Details",
    [
      `Shipped in # of box: ${data.shipmentDetails.boxesCount}`,
      `Packages Consolidated: ${data.shipmentDetails.packagesConsolidated}`,
      `Declared Value: USD ${data.shipmentDetails.declaredValueUsd.toFixed(2)}`,
      `Chargeable Weight: ${data.shipmentDetails.chargeableWeightKg} KG`,
    ],
    brandRed
  );

  // Row 3: Order Item Table
  const { totalUsd, totalMvr } = computeFreightInvoiceTotals(data);
  autoTable(doc, {
    startY: 108,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: {
      fillColor: brandBlue,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.2,
      textColor: [15, 23, 42],
      lineColor: brandBlue,
    },
    columnStyles: {
      0: { cellWidth: 42 },
      1: { cellWidth: 108 },
      2: { cellWidth: 36, halign: "right", fontStyle: "bold" },
    },
    head: [["Order Item", "Description", "Amount"]],
    body: [
      ...data.items.map((it) => [
        it.item,
        sanitizeFreightDescription(it.description),
        `USD ${it.amountUsd.toFixed(2)}`,
      ]),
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
  doc.text("Bank Name: BCA · Account Name: PT YAN TRADING AND LOGISTICS", margin, footY + 6);
  doc.text("Account Number: 8880888219", margin, footY + 11);

  doc.setDrawColor(...brandBlue);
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
