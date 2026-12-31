import { CourierCode, StandardTrackingStatus } from "./logistics";

export type AssistedStatus =
  | "PENDING_QUOTE"
  | "QUOTED"
  | "APPROVED"
  | "PAID"
  | "PURCHASED"
  | "IN_WAREHOUSE"
  | "REJECTED";

export interface AssistedRequestItem {
  id?: string;
  productName: string;
  productUrl: string;
  qty: number;
  notes?: string;
  brand?: string;
  color?: string;
  size?: string;
  unitPriceUsd?: number;
  available?: boolean;
}

export interface AssistedRequest {
  id: string;
  orderNo: string;
  productName: string;
  productUrl: string;
  qty: number;
  notes: string;
  createdAt: string;
  status: AssistedStatus;
  itemPriceUsd?: number;
  marginUsd?: number;
  totalQuoteUsd?: number;
  items?: AssistedRequestItem[];
}

export type InvoiceVerifyStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export interface SelfShoppingAlert {
  id: string;
  localTrackingNo: string;
  vendorName: string;
  description: string;
  declaredValueUsd: number;
  invoiceFileName: string;
  verifyStatus: InvoiceVerifyStatus;
  rejectReason?: string;
  createdAt: string;
}

export interface WarehousePackage {
  id: string;
  packageNo: string;
  source: "ASSISTED" | "SELF";
  description: string;
  actualWeightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  volumetricWeightKg: number;
  receivedAt: string;
  invoiceVerified: boolean;
  missingDocsRemarks?: string;
  items?: { id: string; name: string; qty: number; amount: number }[];
  // "READY_TO_SHIP" and "IN_REVIEW" are legacy mock values kept for demo mode.
  status:
    | "DRAFT"
    | "ACTION_REQUIRED"
    | "READY_TO_SEND"
    | "SHIP_REQUESTED"
    | "SHIPPED"
    | "DISCARDED"
    | "READY_TO_SHIP"
    | "IN_REVIEW";
}

export interface CustomerShipment {
  id: string;
  shipmentNo: string;
  trackingCode: string;
  courier: CourierCode;
  courierAwb: string;
  destination: string;
  packageCount: number;
  totalWeightKg: number;
  shippingFeeUsd: number;
  status: StandardTrackingStatus;
  createdAt: string;
}

export interface CustomerInvoice {
  id: string;
  invoiceNo: string;
  type: "ASSISTED_PURCHASE" | "SHIPPING_FREIGHT";
  referenceNo: string;
  amountUsd: number;
  status: "UNPAID" | "PENDING_APPROVAL" | "PAID";
  createdAt: string;
}
