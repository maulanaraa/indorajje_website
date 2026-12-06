import { CourierCode } from "@/types/logistics";

export interface AdminPackageRow {
  id: string;
  packageNo: string;
  rack: string;
  trackingNo: string;
  courierLocal: string;
  customerName: string;
  suiteNo: string;
  receivedAt: string;
  weightKg: number;
  volWeightKg: number;
  invoiceReceived: boolean;
  status: "SHIP REQUESTED" | "READY TO SEND" | "ACTION REQUIRED" | "SHIPPED" | "DRAFT";
}

export interface AdminShipmentRow {
  id: string;
  shipmentNo: string;
  courier: CourierCode;
  trackingNo: string;
  customerName: string;
  suiteNo: string;
  toCountry: string;
  createdAt: string;
  status: "READY TO SHIP" | "PENDING PAYMENT" | "SHIP REQUEST" | "SHIPPED";
  packagesCount: number;
  payment: "PAID" | "UNPAID";
}

export interface AdminShoppingRow {
  id: string;
  orderNo: string;
  requestedAt: string;
  customerName: string;
  suiteNo: string;
  productName: string;
  qty: number;
  status: "SHOPPING REQUESTED" | "QUOTATION CONFIRMED" | "PAYMENT PENDING" | "PURCHASED";
  itemPriceUsd?: number;
  marginUsd?: number;
}

export interface AdminCustomerRow {
  id: string;
  suiteNo: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  verified: boolean;
  active: boolean;
}

export const ADMIN_DASHBOARD_METRICS = [
  { label: "Customers", group: "Total", value: 428, accent: "text-emerald-600", href: "/admin/customers" },
  { label: "Draft", group: "Packages", value: 6, accent: "text-pink-600", href: "/admin/packages" },
  { label: "Action Required", group: "Packages", value: 3, accent: "text-red-600", href: "/admin/packages" },
  { label: "Ship Request", group: "Shipment", value: 9, accent: "text-pink-600", href: "/admin/shipments" },
  { label: "Payment Pending", group: "Shipment", value: 4, accent: "text-red-600", href: "/admin/shipments" },
  { label: "Payment Approval", group: "Shipment", value: 2, accent: "text-blue-600", href: "/admin/shipments" },
  { label: "Ready to Ship", group: "Shipment", value: 11, accent: "text-emerald-600", href: "/admin/shipments" },
  { label: "Shipped", group: "Shipment", value: 184, accent: "text-slate-800", href: "/admin/shipments" },
  { label: "Pickup Requested", group: "Pickup", value: 5, accent: "text-pink-600", href: "/admin/shopping" },
  { label: "Shopping Requested", group: "Assist Purchase", value: 7, accent: "text-pink-600", href: "/admin/shopping" },
  { label: "Quotation Confirm", group: "Assist Purchase", value: 3, accent: "text-emerald-600", href: "/admin/shopping" },
  { label: "Payment Approval", group: "Assist Purchase", value: 2, accent: "text-blue-600", href: "/admin/shopping" },
];

export const ADMIN_PACKAGES: AdminPackageRow[] = [
  {
    id: "ap-1",
    packageNo: "PKG-2611-089",
    rack: "R-04",
    trackingNo: "TLP-99201841",
    courierLocal: "TOKOPEDIA",
    customerName: "Aishath Mohamed",
    suiteNo: "SUITE RB-1042",
    receivedAt: "26 Nov 2026, 09:10",
    weightKg: 2.1,
    volWeightKg: 2.38,
    invoiceReceived: false,
    status: "ACTION REQUIRED",
  },
  {
    id: "ap-2",
    packageNo: "PKG-2611-084",
    rack: "R-02",
    trackingNo: "SHOPEE-882104",
    courierLocal: "J&T",
    customerName: "Aishath Mohamed",
    suiteNo: "SUITE RB-1042",
    receivedAt: "25 Nov 2026, 16:45",
    weightKg: 0.8,
    volWeightKg: 0.6,
    invoiceReceived: true,
    status: "READY TO SEND",
  },
  {
    id: "ap-3",
    packageNo: "PKG-2611-081",
    rack: "R-01",
    trackingNo: "JP8821049120",
    courierLocal: "JNE",
    customerName: "Kenji Tanaka",
    suiteNo: "SUITE RB-0988",
    receivedAt: "25 Nov 2026, 14:20",
    weightKg: 1.4,
    volWeightKg: 1.54,
    invoiceReceived: true,
    status: "SHIP REQUESTED",
  },
];

export const ADMIN_SHIPMENTS: AdminShipmentRow[] = [
  {
    id: "as-1",
    shipmentNo: "SHP-2611-021",
    courier: "GOORITA",
    trackingNo: "GS-ID-20261126-02",
    customerName: "Nurul Hidayah",
    suiteNo: "SUITE RB-1015",
    toCountry: "Singapore",
    createdAt: "26 Nov 2026",
    status: "READY TO SHIP",
    packagesCount: 2,
    payment: "PAID",
  },
  {
    id: "as-2",
    shipmentNo: "SHP-2611-019",
    courier: "DHL",
    trackingNo: "7829104512",
    customerName: "Aishath Mohamed",
    suiteNo: "SUITE RB-1042",
    toCountry: "Maldives",
    createdAt: "23 Nov 2026",
    status: "SHIPPED",
    packagesCount: 2,
    payment: "PAID",
  },
  {
    id: "as-3",
    shipmentNo: "SHP-2611-018",
    courier: "EMS",
    trackingNo: "EE884120931ID",
    customerName: "Kenji Tanaka",
    suiteNo: "SUITE RB-0988",
    toCountry: "Japan",
    createdAt: "23 Nov 2026",
    status: "SHIPPED",
    packagesCount: 1,
    payment: "PAID",
  },
];

export const ADMIN_SHOPPING: AdminShoppingRow[] = [
  {
    id: "sr-1",
    orderNo: "AS-2026-015",
    requestedAt: "26 Nov 2026, 10:05",
    customerName: "Kenji Tanaka",
    suiteNo: "SUITE RB-0988",
    productName: "Indomie Goreng Special Edition Box (40 pcs)",
    qty: 3,
    status: "SHOPPING REQUESTED",
  },
  {
    id: "sr-2",
    orderNo: "AS-2026-014",
    requestedAt: "25 Nov 2026, 15:30",
    customerName: "Aishath Mohamed",
    suiteNo: "SUITE RB-1042",
    productName: "Batik Keris Kemeja Lengan Panjang (Size L)",
    qty: 2,
    status: "QUOTATION CONFIRMED",
    itemPriceUsd: 54,
    marginUsd: 8,
  },
];

export const ADMIN_CUSTOMERS: AdminCustomerRow[] = [
  {
    id: "c-1",
    suiteNo: "SUITE RB-1042",
    name: "Aishath Mohamed",
    email: "aishath@example.mv",
    phone: "+960 778-9012",
    country: "Maldives",
    verified: true,
    active: true,
  },
  {
    id: "c-2",
    suiteNo: "SUITE RB-0988",
    name: "Kenji Tanaka",
    email: "kenji@example.jp",
    phone: "+81 90-1234-5678",
    country: "Japan",
    verified: true,
    active: true,
  },
  {
    id: "c-3",
    suiteNo: "SUITE RB-1015",
    name: "Nurul Hidayah",
    email: "nurul@example.sg",
    phone: "+65 8123-4567",
    country: "Singapore",
    verified: false,
    active: true,
  },
];

export const ADMIN_RACKS = [
  { id: "rack-1", label: "A-1", packagesCount: 229 },
  { id: "rack-2", label: "H-1", packagesCount: 68 },
  { id: "rack-3", label: "M-2", packagesCount: 5 },
  { id: "rack-4", label: "A-2", packagesCount: 27 },
  { id: "rack-5", label: "A-3", packagesCount: 9 },
  { id: "rack-6", label: "A-4", packagesCount: 13 },
  { id: "rack-7", label: "A-5", packagesCount: 11 },
  { id: "rack-8", label: "I-1", packagesCount: 38 },
  { id: "rack-9", label: "A-6", packagesCount: 12 },
  { id: "rack-10", label: "F-1", packagesCount: 21 },
  { id: "rack-11", label: "M-1", packagesCount: 6 },
  { id: "rack-12", label: "M-3", packagesCount: 20 },
  { id: "rack-13", label: "M-4", packagesCount: 31 },
  { id: "rack-14", label: "M-5", packagesCount: 20 },
  { id: "rack-15", label: "N-1", packagesCount: 13 },
  { id: "rack-16", label: "N-2", packagesCount: 2 },
  { id: "rack-17", label: "S-1", packagesCount: 35 },
  { id: "rack-18", label: "X-1", packagesCount: 29 },
  { id: "rack-19", label: "X-2", packagesCount: 4 },
  { id: "rack-20", label: "X-3", packagesCount: 1 },
  { id: "rack-21", label: "Z-1", packagesCount: 16 },
  { id: "rack-22", label: "DEKET SPAREPART", packagesCount: 91 },
  { id: "rack-23", label: "KARDUSNYA", packagesCount: 2 },
  { id: "rack-24", label: "BY SEA ITEM", packagesCount: 4 },
  { id: "rack-25", label: "OFFICE", packagesCount: 4 },
];
