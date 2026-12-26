import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { loadIndoRaajjeLogoDataUrl } from "./freight-invoice-pdf";

export interface CommercialInvoiceItem {
  packageId: string;
  packageNo: string;
  packageWeightKg: number;
  name: string;
  detail: string;
  brand: string;
  qty: number;
  unit: string;
  unitPriceUsd: number;
  totalAmountUsd: number;
}

export interface CommercialInvoiceData {
  date: string;
  invoiceNo: string;
  hawbNo: string;
  originOfGoods?: string;
  paymentTerm?: string;
  incoterm?: string;
  freightUsd: number;
  billTo: {
    company?: string;
    name: string;
    addressLine: string;
    cityZip: string;
    phone: string;
  };
  items: CommercialInvoiceItem[];
  comments?: string;
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function intToWords(n: number): string {
  if (n === 0) return "Zero";
  if (n < 20) return ONES[n];
  if (n < 100) {
    return TENS[Math.floor(n / 10)] + (n % 10 > 0 ? " " + ONES[n % 10] : "");
  }
  if (n < 1000) {
    return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 > 0 ? " " + intToWords(n % 100) : "");
  }
  if (n < 1_000_000) {
    return (
      intToWords(Math.floor(n / 1000)) +
      " thousand" +
      (n % 1000 > 0 ? " " + intToWords(n % 1000) : "")
    );
  }
  return (
    intToWords(Math.floor(n / 1_000_000)) +
    " million" +
    (n % 1_000_000 > 0 ? " " + intToWords(n % 1_000_000) : "")
  );
}

/** Converts a USD amount into English words matching the Invoice BONDED template. */
export function amountToWordsUSD(amount: number): string {
  const safe = Math.max(0, Math.round(amount * 100));
  const dollars = Math.floor(safe / 100);
  const cents = safe % 100;

  const rawDollars = intToWords(dollars).toLowerCase();
  const dollarPart = `${rawDollars.charAt(0).toUpperCase()}${rawDollars.slice(1)} dollar`;
  if (cents === 0) {
    return `${dollarPart} only`;
  }
  return `${dollarPart} and cent ${intToWords(cents).toLowerCase()} only`;
}

function fmtUsd(value: number): string {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function computeCommercialInvoiceTotals(data: CommercialInvoiceData) {
  const totalQty = data.items.reduce((sum, it) => sum + (it.qty || 0), 0);
  const pkgMap = new Map<string, number>();
  for (const it of data.items) {
    if (!pkgMap.has(it.packageNo)) {
      pkgMap.set(it.packageNo, it.packageWeightKg || 0);
    }
  }
  const totalPackages = Math.max(pkgMap.size, data.items.length > 0 ? 1 : 0);
  let totalWeightKg = 0;
  pkgMap.forEach((w) => {
    totalWeightKg += w;
  });

  const subtotalUsd = data.items.reduce((sum, it) => sum + (it.totalAmountUsd || 0), 0);
  const freightUsd = data.freightUsd || 0;
  const grandTotalUsd = subtotalUsd + freightUsd;

  return {
    totalQty,
    totalPackages,
    totalWeightKg: Math.round(totalWeightKg * 100) / 100,
    subtotalUsd: Math.round(subtotalUsd * 100) / 100,
    freightUsd: Math.round(freightUsd * 100) / 100,
    grandTotalUsd: Math.round(grandTotalUsd * 100) / 100,
  };
}

function drawBrandMark(doc: jsPDF, x: number, y: number, size = 10, logoDataUrl: string | null = null) {
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "PNG", x, y, size, size);
      return;
    } catch {
      // Fallback to vector mark if image decode fails
    }
  }
  doc.setFillColor(208, 33, 38);
  doc.roundedRect(x, y, size, size, 1.2, 1.2, "F");
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.7);
  doc.rect(x + size * 0.22, y + size * 0.22, size * 0.38, size * 0.38);
  doc.rect(x + size * 0.44, y + size * 0.44, size * 0.34, size * 0.34);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text("INDORAAJJE", x + size / 2, y + size + 3.5, { align: "center" });
}

function buildCommercialInvoiceDoc(data: CommercialInvoiceData, logoDataUrl: string | null): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;

  // 1. Header Logo + Company Address + Title
  drawBrandMark(doc, margin + 2, 11, 14, logoDataUrl);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  const centerX = 76;
  doc.text("Bizpoint Citra Raya Blok R3. No. 33", centerX, 15, { align: "center" });
  doc.text("Kel. Suka Mulya, Kec. Cikupa, Kab. Tangerang 15710", centerX, 18.5, { align: "center" });
  doc.text("Telp : +62 21 5964 7369", centerX, 22, { align: "center" });
  doc.text("Email : Info@indoraajje.id | web.indoraajje.id", centerX, 25.5, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(208, 33, 38);
  doc.text("COMMERCIAL INVOICE / PACKING LIST", pageWidth - margin, 17, { align: "right" });

  // Metadata Box Top-Right
  autoTable(doc, {
    startY: 20,
    margin: { left: 132, right: margin },
    theme: "grid",
    styles: { fontSize: 7.2, cellPadding: 1.2, textColor: [15, 23, 42], lineColor: [100, 116, 139] },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: "normal" },
      1: { cellWidth: 40, halign: "center", fontStyle: "bold" },
    },
    body: [
      ["Date", data.date],
      ["Invoice #", data.invoiceNo],
      ["Origin of Goods", data.originOfGoods || "INDONESIA"],
      ["HAWB NO", data.hawbNo || "-"],
    ],
  });

  // 2. Bill To Banner
  const billToY = 40;
  doc.setFillColor(0, 104, 168);
  doc.rect(margin, billToY, pageWidth - margin * 2, 5.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("Bill To", margin + 2, billToY + 3.9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  const infoY = billToY + 9;
  const rowsBill = [
    ["Company", data.billTo.company || "-"],
    ["Name", data.billTo.name],
    ["Address", data.billTo.addressLine],
    ["City,ZIP", data.billTo.cityZip],
    ["Phone", data.billTo.phone || "-"],
  ];
  rowsBill.forEach(([label, val], idx) => {
    const y = infoY + idx * 4;
    doc.text(label, margin + 2, y);
    doc.text(":", margin + 28, y);
    doc.text(String(val || "-").slice(0, 65), margin + 32, y);
  });

  doc.text("Payment term", 132, infoY);
  doc.text(data.paymentTerm || "30 DAYS", 160, infoY);
  doc.text("Incoterm", 132, infoY + 4);
  doc.text(data.incoterm || "FOB", 160, infoY + 4);

  // 3. Main Items Table
  const totals = computeCommercialInvoiceTotals(data);
  const pkgIndexMap = new Map<string, number>();
  let pkgCounter = 0;
  for (const it of data.items) {
    if (!pkgIndexMap.has(it.packageNo)) {
      pkgCounter += 1;
      pkgIndexMap.set(it.packageNo, pkgCounter);
    }
  }

  const seenPkg = new Set<string>();
  const bodyRows = data.items.map((it, idx) => {
    const isFirstForPkg = !seenPkg.has(it.packageNo);
    seenPkg.add(it.packageNo);
    return [
      String(idx + 1),
      it.name.toUpperCase(),
      (it.detail || "-").toUpperCase(),
      (it.brand || "-").toUpperCase(),
      String(it.qty),
      (it.unit || "PCS").toUpperCase(),
      isFirstForPkg ? String(pkgIndexMap.get(it.packageNo) ?? 1) : "",
      isFirstForPkg ? String(it.packageWeightKg || 0) : "",
      `USD  ${fmtUsd(it.unitPriceUsd)}`,
      `USD  ${fmtUsd(it.totalAmountUsd)}`,
    ];
  });

  autoTable(doc, {
    startY: billToY + 30,
    margin: { left: margin, right: margin },
    theme: "grid",
    headStyles: {
      fillColor: [208, 33, 38],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 6.8,
      halign: "center",
      valign: "middle",
    },
    styles: {
      fontSize: 6.8,
      cellPadding: 1.3,
      textColor: [15, 23, 42],
      lineColor: [148, 163, 184],
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 7, halign: "center" },
      1: { cellWidth: 40 },
      2: { cellWidth: 32 },
      3: { cellWidth: 26, halign: "center" },
      4: { cellWidth: 9, halign: "center" },
      5: { cellWidth: 10, halign: "center" },
      6: { cellWidth: 12, halign: "center" },
      7: { cellWidth: 14, halign: "center" },
      8: { cellWidth: 18, halign: "right" },
      9: { cellWidth: 18, halign: "right" },
    },
    head: [
      [
        "No.",
        "ITEM",
        "DETAIL",
        "BRAND",
        "QTY",
        "UNIT",
        "PKG. NO",
        "WEIGHT (KG)",
        "UNIT PRICE (USD)",
        "TOTAL AMOUNT",
      ],
    ],
    body: bodyRows,
  });

  const afterTableY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  // Totals & Summary Block
  autoTable(doc, {
    startY: afterTableY,
    margin: { left: margin, right: margin },
    theme: "grid",
    styles: { fontSize: 7.2, cellPadding: 1.3, textColor: [15, 23, 42], lineColor: [148, 163, 184] },
    columnStyles: {
      0: { cellWidth: 105 },
      1: { cellWidth: 9, halign: "center", fontStyle: "bold" },
      2: { cellWidth: 10, halign: "center", fontStyle: "bold" },
      3: { cellWidth: 12, halign: "center", fontStyle: "bold" },
      4: { cellWidth: 14, halign: "center", fontStyle: "bold" },
      5: { cellWidth: 18, halign: "left", fontStyle: "bold" },
      6: { cellWidth: 18, halign: "right", fontStyle: "bold" },
    },
    body: [
      [
        "",
        String(totals.totalQty),
        "PCS",
        String(totals.totalPackages),
        String(totals.totalWeightKg),
        "Subtotal",
        `USD  ${fmtUsd(totals.subtotalUsd)}`,
      ],
      ["", "", "", "", "", "Freight", `USD  ${fmtUsd(totals.freightUsd)}`],
      ["", "", "", "", "", "TOTAL", `USD  ${fmtUsd(totals.grandTotalUsd)}`],
    ],
  });

  const afterSummaryY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

  // 4. In Word box
  doc.setFillColor(0, 104, 168);
  doc.rect(margin, afterSummaryY, 32, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text("In Word", margin + 16, afterSummaryY + 5.2, { align: "center" });

  doc.setDrawColor(100, 116, 139);
  doc.rect(margin + 32, afterSummaryY, 100, 8);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(amountToWordsUSD(totals.grandTotalUsd), margin + 35, afterSummaryY + 5);

  // 5. Terms & Signature
  const termsY = afterSummaryY + 14;
  doc.setFillColor(0, 104, 168);
  doc.rect(margin, termsY, 120, 5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text("TERMS OF SALE AND OTHER COMMENTS", margin + 2, termsY + 3.5);

  if (data.comments) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(51, 65, 85);
    doc.text(data.comments, margin + 2, termsY + 9);
  }

  // Signature block right
  const sigX = pageWidth - margin - 24;
  drawBrandMark(doc, sigX + 5, termsY - 3, 12, logoDataUrl);
  doc.setDrawColor(15, 23, 42);
  doc.line(sigX - 6, termsY + 17, sigX + 28, termsY + 17);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Yaseen Siraj", sigX + 11, termsY + 21, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text("Managing Director", sigX + 11, termsY + 24.5, { align: "center" });

  return doc;
}

export async function createCommercialInvoicePreviewUrl(data: CommercialInvoiceData): Promise<string> {
  const logo = await loadIndoRaajjeLogoDataUrl();
  const doc = buildCommercialInvoiceDoc(data, logo);
  const blob = doc.output("blob");
  return URL.createObjectURL(blob);
}

export async function generateCommercialInvoicePdf(
  data: CommercialInvoiceData,
  fileName?: string
): Promise<void> {
  const logo = await loadIndoRaajjeLogoDataUrl();
  const doc = buildCommercialInvoiceDoc(data, logo);
  const safeName = (fileName || `Commercial_Invoice_${data.invoiceNo || "INDORAAJJE"}`)
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  doc.save(`${safeName}.pdf`);
}
