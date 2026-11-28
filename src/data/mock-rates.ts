import { DestinationRate } from "@/types/logistics";

export const CURRENCY_RATES = {
  USD: 1,
  IDR: 15800,
  MVR: 15.42,
} as const;

export const DESTINATION_RATES: DestinationRate[] = [
  {
    countryCode: "MV",
    countryName: "Maldives",
    region: "South Asia",
    ratesPerKgUsd: { DHL: 12.5, EMS: 9.5, GOORITA: 10.5, REDBOX: 8.5 },
    etaDays: { DHL: "3-5 days", EMS: "7-10 days", GOORITA: "5-7 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "SG",
    countryName: "Singapore",
    region: "ASEAN",
    ratesPerKgUsd: { DHL: 8.5, EMS: 6.5, GOORITA: 7.0, REDBOX: 6.0 },
    etaDays: { DHL: "1-3 days", EMS: "4-6 days", GOORITA: "2-4 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "MY",
    countryName: "Malaysia",
    region: "ASEAN",
    ratesPerKgUsd: { DHL: 9.0, EMS: 7.0, GOORITA: 7.5, REDBOX: 6.5 },
    etaDays: { DHL: "2-3 days", EMS: "4-7 days", GOORITA: "3-5 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "JP",
    countryName: "Japan",
    region: "East Asia",
    ratesPerKgUsd: { DHL: 15.0, EMS: 11.5, GOORITA: 13.0, REDBOX: 10.5 },
    etaDays: { DHL: "3-5 days", EMS: "6-9 days", GOORITA: "4-6 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "AU",
    countryName: "Australia",
    region: "Oceania",
    ratesPerKgUsd: { DHL: 16.0, EMS: 12.0, GOORITA: 14.0, REDBOX: 11.0 },
    etaDays: { DHL: "3-5 days", EMS: "7-10 days", GOORITA: "5-7 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "AE",
    countryName: "United Arab Emirates",
    region: "Middle East",
    ratesPerKgUsd: { DHL: 17.5, EMS: 13.5, GOORITA: 15.5, REDBOX: 12.5 },
    etaDays: { DHL: "3-5 days", EMS: "7-12 days", GOORITA: "5-8 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "US",
    countryName: "United States",
    region: "North America",
    ratesPerKgUsd: { DHL: 21.0, EMS: 15.5, GOORITA: 18.0, REDBOX: 14.5 },
    etaDays: { DHL: "4-6 days", EMS: "8-14 days", GOORITA: "6-9 days", REDBOX: "10th, 20th, 30th" },
  },
  {
    countryCode: "GB",
    countryName: "United Kingdom",
    region: "Europe",
    ratesPerKgUsd: { DHL: 19.5, EMS: 14.5, GOORITA: 17.0, REDBOX: 13.5 },
    etaDays: { DHL: "4-6 days", EMS: "8-12 days", GOORITA: "6-8 days", REDBOX: "10th, 20th, 30th" },
  },
];
