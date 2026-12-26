import jsPDF from "jspdf";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";
import { loadIndoRaajjeLogoDataUrl } from "./freight-invoice-pdf";

export interface ShippingLabelData {
  courier: string;
  trackingNumber: string;
  destinationCountry: string;
  destinationCode?: string;
  weightKg: number;
  dimensionsCm?: string;
  declaredValueUsd: number;
  totalPieces: number;
  reference: string;
  fromAddressLines?: string[];
  toName: string;
  toAddressLines: string[];
  toPhone: string;
  categories: string[];
  timestamp?: string;
}

const DEFAULT_ORIGIN_LINES = [
  "BIZPOINT CITRA RAYA BLOK R3, NO. 33",
  "KEL. SUKA MULYA, KEC. CIKUPA",
  "KAB. TANGERANG, BANTEN 15710",
  "INDONESIA · +62 21 5964 7369",
];

/** Normalizes shipment reference to use the IDRJ prefix required by client. */
export function formatIdrjReference(rawRef: string): string {
  const clean = (rawRef || "").trim().toUpperCase();
  if (!clean) return "IDRJ-000";
  if (clean.startsWith("IDRJ")) return clean;
  if (clean.startsWith("SHP-")) return `IDRJ-${clean.slice(4)}`;
  if (/^S\d/.test(clean)) return `IDRJ${clean.slice(1)}`;
  return `IDRJ-${clean}`;
}

export function formatPieceRatio(pieceIndex: number, totalPieces: number): string {
  const total = Math.max(1, Math.floor(totalPieces || 1));
  const idx = Math.min(Math.max(1, Math.floor(pieceIndex || 1)), total);
  return `${idx}/${total}`;
}

/** Deduplicates categories for the label content box (categories only, no long item lines). */
export function extractLabelCategories(categories: string[]): string {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const raw of categories) {
    const clean = (raw || "").trim();
    if (!clean) continue;
    const key = clean.toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(clean);
    }
  }
  return unique.length > 0 ? unique.join(", ") : "General Cargo";
}

function renderBarcodeDataUrl(value: string): string {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, value || "INDORAAJJE", {
    format: "CODE128",
    displayValue: false,
    margin: 0,
    height: 52,
    width: 2,
  });
  return canvas.toDataURL("image/png");
}

async function renderQrDataUrl(value: string): Promise<string> {
  return QRCode.toDataURL(value || "https://indoraajje.id", {
    margin: 0,
    width: 160,
  });
}

function countryToShortCode(country: string, explicit?: string): string {
  if (explicit && explicit.trim()) return explicit.trim().toUpperCase().slice(0, 2);
  const c = (country || "").trim().toUpperCase();
  if (c.includes("MALDIVES") || c === "MV") return "MV";
  if (c.includes("AUSTRALIA") || c === "AU") return "AU";
  if (c.includes("SINGAPORE") || c === "SG") return "SG";
  if (c.includes("MALAYSIA") || c === "MY") return "MY";
  return c.slice(0, 2) || "INT";
}

function formatLabelCourierTier(rawCourier: string): string {
  const c = (rawCourier || "").trim().toUpperCase();
  if (c === "REDBOX") return "REDBOX";
  if (c === "EMS" || c === "INDORAAJJE_REGULAR" || c === "REGULAR") return "REGULAR";
  if (c === "GOORITA" || c === "INDORAAJJE_PRIORITY" || c === "PRIORITY") return "PRIORITY";
  return "EXPRESS";
}

async function buildShippingLabelDoc(
  data: ShippingLabelData,
  singlePieceIndex?: number
): Promise<jsPDF> {
  const totalPieces = Math.max(1, Math.floor(data.totalPieces || 1));
  const pieceIndices = singlePieceIndex
    ? [Math.min(Math.max(1, singlePieceIndex), totalPieces)]
    : Array.from({ length: totalPieces }, (_, i) => i + 1);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [100, 150] });
  const tracking = (data.trackingNumber || "INDORAAJJE").trim();
  const shortDest = countryToShortCode(data.destinationCountry, data.destinationCode);
  const tail4 = tracking.slice(-4).toUpperCase().padStart(4, "0");
  const refCode = formatIdrjReference(data.reference);
  const categoriesText = extractLabelCategories(data.categories);
  const mainBarcode = renderBarcodeDataUrl(tracking);
  const [qrImg, logoDataUrl] = await Promise.all([
    renderQrDataUrl(`https://indoraajje.id/track/${encodeURIComponent(tracking)}`),
    loadIndoRaajjeLogoDataUrl(),
  ]);
  const brandBlue: [number, number, number] = [0, 104, 168];
  const brandRed: [number, number, number] = [208, 33, 38];
  const tierLabel = formatLabelCourierTier(data.courier);

  pieceIndices.forEach((pieceIdx, pageIdx) => {
    if (pageIdx > 0) doc.addPage([100, 150], "portrait");

    const ratio = formatPieceRatio(pieceIdx, totalPieces);
    const pieceBarcode = renderBarcodeDataUrl(`${tracking}-${ratio}`);

    // Outer border
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.45);
    doc.roundedRect(3, 3, 94, 144, 2, 2);

    // 1. Header row: Brand / Courier + Route ID->MV + 4-digit code
    let drewLogo = false;
    if (logoDataUrl) {
      try {
        doc.addImage(logoDataUrl, "PNG", 5.2, 5.2, 7.5, 7.5);
        drewLogo = true;
      } catch {
        // fallback below
      }
    }
    if (!drewLogo) {
      doc.setFillColor(...brandRed);
      doc.roundedRect(5.5, 5.5, 6.5, 6.5, 1, 1, "F");
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.5);
      doc.rect(7, 7, 2.4, 2.4);
      doc.rect(8.5, 8.5, 2.2, 2.2);
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...brandBlue);
    doc.text("INDORAAJJE", 13.8, 9.8);
    doc.setFontSize(6);
    doc.setTextColor(...brandRed);
    doc.text(tierLabel, 13.8, 12.4);

    // Route box ID -> MV
    doc.setFillColor(...brandBlue);
    doc.roundedRect(50, 5.5, 10, 7, 0.8, 0.8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text("ID", 55, 10.3, { align: "center" });

    doc.setDrawColor(...brandBlue);
    doc.setLineWidth(0.35);
    doc.roundedRect(60, 5.5, 11, 7, 0.8, 0.8);
    doc.setTextColor(...brandBlue);
    doc.text(shortDest, 65.5, 10.3, { align: "center" });

    // 4-digit box
    doc.setDrawColor(...brandRed);
    doc.roundedRect(72.5, 5.5, 22, 7, 0.8, 0.8);
    doc.setTextColor(...brandRed);
    doc.setFontSize(12);
    doc.text(tail4, 83.5, 10.5, { align: "center" });
    doc.setDrawColor(15, 23, 42);

    // 2. Metrics Grid + QR Code
    doc.setLineWidth(0.3);
    doc.rect(5.5, 14.5, 70, 17);
    doc.line(5.5, 23, 75.5, 23);
    doc.line(26, 14.5, 26, 31.5);
    doc.line(53, 14.5, 53, 31.5);

    const drawCell = (x: number, y: number, label: string, val: string) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.5);
      doc.setTextColor(100, 116, 139);
      doc.text(label, x + 1.5, y + 3);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(15, 23, 42);
      doc.text(val, x + 1.5, y + 6.8);
    };

    drawCell(5.5, 14.5, "ORIGIN", "INDONESIA");
    drawCell(26, 14.5, "WEIGHT (KG)", `${data.weightKg || 0} KG`);
    drawCell(53, 14.5, "NO. OF PIECES", ratio);
    drawCell(5.5, 23, "DESTINATION", (data.destinationCountry || shortDest).toUpperCase().slice(0, 13));
    drawCell(26, 23, "DIMENSION (CM)", data.dimensionsCm || "-");
    drawCell(53, 23, "VALUE ($)", (data.declaredValueUsd || 0).toFixed(2));

    doc.addImage(qrImg, "PNG", 77.5, 14.5, 17, 17);

    // 3. Main Tracking Barcode
    doc.setFillColor(...brandBlue);
    doc.rect(3, 33.5, 94, 2.2, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(71, 85, 105);
    doc.text("TRACKING NUMBER", 50, 38.5, { align: "center" });

    doc.addImage(mainBarcode, "PNG", 17, 40, 66, 12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(tracking, 50, 56, { align: "center" });

    // 4. FROM (no shopme logo, per client revision)
    doc.setFillColor(...brandBlue);
    doc.rect(3, 58, 94, 5.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text("FROM", 14, 61.8, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    const originLines = data.fromAddressLines?.length ? data.fromAddressLines : DEFAULT_ORIGIN_LINES;
    originLines.slice(0, 4).forEach((line, idx) => {
      doc.setFont("helvetica", idx === 0 ? "bold" : "normal");
      doc.text(line.toUpperCase(), 8, 67.5 + idx * 3.8);
    });

    // 5. TO
    doc.setFillColor(15, 23, 42);
    doc.rect(3, 83, 94, 5.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text("TO", 14, 86.8, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text((data.toName || "-").toUpperCase(), 8, 92.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    data.toAddressLines.slice(0, 3).forEach((line, idx) => {
      doc.text(line.toUpperCase(), 8, 96.5 + idx * 3.7);
    });
    doc.setFont("helvetica", "bold");
    doc.text(`CONTACT: ${data.toPhone || "-"}`, 8, 108.5);

    // 6. REFERENCE (IDRJ) & PIECE ID (1/N)
    doc.setDrawColor(15, 23, 42);
    doc.line(3, 111.5, 97, 111.5);
    doc.line(34, 111.5, 34, 125.5);
    doc.line(3, 125.5, 97, 125.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.8);
    doc.setTextColor(100, 116, 139);
    doc.text("REFERENCE", 6, 115);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(refCode, 6, 120.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.8);
    doc.setTextColor(100, 116, 139);
    doc.text("PIECE ID", 37, 115);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(ratio, 37, 121.5);
    doc.addImage(pieceBarcode, "PNG", 56, 113.5, 38, 10);

    // 7. Content box: Categories ONLY (per client revision)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.8);
    doc.setTextColor(100, 116, 139);
    doc.text("CATEGORIES", 6, 129);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(categoriesText.toUpperCase(), 88);
    doc.text(wrapped.slice(0, 3), 6, 133.5);
  });

  return doc;
}

export async function createShippingLabelPreviewUrl(
  data: ShippingLabelData,
  singlePieceIndex?: number
): Promise<string> {
  const doc = await buildShippingLabelDoc(data, singlePieceIndex);
  const blob = doc.output("blob");
  return URL.createObjectURL(blob);
}

export async function generateShippingLabelPdf(
  data: ShippingLabelData,
  fileName?: string,
  singlePieceIndex?: number
): Promise<void> {
  const doc = await buildShippingLabelDoc(data, singlePieceIndex);
  const safeName = (fileName || `Shipping_Label_${formatIdrjReference(data.reference)}`)
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  doc.save(`${safeName}.pdf`);
}
