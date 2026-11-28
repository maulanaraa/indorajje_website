export type CourierCode = "DHL" | "EMS" | "GOORITA" | "REDBOX";

/** White-label service tier names shown on public & customer-facing UI. */
export const SERVICE_TIER_LABELS: Record<CourierCode, string> = {
  DHL: "IndoRajje Express",
  EMS: "IndoRajje Reguler",
  GOORITA: "IndoRajje Priority",
  REDBOX: "Redbox (10, 20, 30)",
};

export type StandardTrackingStatus =
  | "WAREHOUSE_RECEIVED"
  | "IN_TRANSIT"
  | "CUSTOMS_CLEARANCE"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "EXCEPTION_HOLD";

export interface TrackingCheckpoint {
  id: string;
  timestampUtc: string;
  location: string;
  status: StandardTrackingStatus;
  description: string;
}

export interface PublicTrackingResult {
  trackingCode: string;
  courier: CourierCode;
  courierAwb: string;
  originCountry: string;
  destinationCountry: string;
  destinationCity: string;
  recipientMasked: string;
  weightKg: number;
  pieces: number;
  currentStatus: StandardTrackingStatus;
  estimatedDelivery: string;
  lastSyncedAt: string;
  checkpoints: TrackingCheckpoint[];
}

export interface DestinationRate {
  countryCode: string;
  countryName: string;
  region: string;
  ratesPerKgUsd: Record<CourierCode, number>;
  etaDays: Record<CourierCode, string>;
}
