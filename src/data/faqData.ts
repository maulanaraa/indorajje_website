export type FaqSubCategory = "Account" | "Package" | "Shipment" | "Other";

export interface FaqItem {
  number: string;
  category: FaqSubCategory;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqSubCategory[] = ["Account", "Package", "Shipment", "Other"];

export const LANDING_FAQS: FaqItem[] = [
  {
    number: "1",
    category: "Account",
    question: "Can I start using IndoRaajje services immediately after I sign up?",
    answer:
      "Yes. Once you receive your membership confirmation, you are ready to start shopping. We will immediately begin accepting all of your purchases. Please ensure that all of your shipments include your IndoRaajje delivery address with your unique Suite ID.",
  },
  {
    number: "2",
    category: "Package",
    question: "What is an Actual Weight & a Dimensional Weight?",
    answer:
      "Actual weight is the true weight of the package as it says on the weighing scale. Volumetric weight is how much space the package occupies according to its dimensions (L x W x H / 6000), which is then converted to its equivalent weight.",
  },
  {
    number: "3",
    category: "Shipment",
    question: "How long does it take for a shipment to arrive once I settle the Shipping Charge?",
    answer:
      "Transit time depends on the destination, service tier (Express 1-6 days, Reguler 5-10 days, or Redbox), and flight availability. On-demand air freight typically arrives within 1 to 10 days.",
  },
  {
    number: "4",
    category: "Shipment",
    question: "Will I get real-time notifications of checkpoints through the entire journey of my shipment?",
    answer:
      "Yes, you will be provided with an IndoRaajje Tracking Number where you can track your shipment from warehouse intake to delivery.",
  },
];

// Items No. 4, 5, 7, and 9 removed per client feedback; grouped under Account, Package, Shipment, Dll.
export const ALL_FAQS: FaqItem[] = [
  {
    number: "1",
    category: "Account",
    question: "Can I start using IndoRaajje services immediately after I sign up?",
    answer:
      "Yes. Once you receive your membership confirmation, you are ready to start shopping. We will immediately begin accepting all of your purchases. Please ensure that all of your shipments include your IndoRaajje delivery address with your unique Suite ID.",
  },
  {
    number: "2",
    category: "Account",
    question: "What if I have not received a verification email after registering?",
    answer:
      "Please check your spam or junk inbox in case the verification email was filtered there. If it still does not appear, contact our support team for assistance.",
  },
  {
    number: "3",
    category: "Account",
    question: "What if I forgot my password?",
    answer:
      'You can reset your password anytime by clicking "Forgot your password?" on the Login page.',
  },
  {
    number: "4",
    category: "Package",
    question: "What is an Actual Weight & a Dimensional Weight?",
    answer:
      "Actual weight is the true weight of the package as it says on the weighing scale. Volumetric weight is how much space the package occupies according to its dimensions (L x W x H / 6000), which is then converted to its equivalent weight.",
  },
  {
    number: "5",
    category: "Package",
    question: "Do you provide consolidation services?",
    answer:
      "Yes, we provide Consolidation Services free of charge for up to 4 packages/locations. Any collections beyond four locations will incur a minimal inland transportation charge based on origin.",
  },
  {
    number: "6",
    category: "Package",
    question: "Is there any parcel restriction in terms of size and weight?",
    answer:
      "The size and weight restriction of a parcel varies from country to country. For overweight or oversized parcels, you may be required to pay an extra fee, your parcel may be charged by its volumetric weight, or our warehouse may refuse to ship the parcel. Please contact ekspress.logistik@indoraajje.id beforehand if unsure.",
  },
  {
    number: "7",
    category: "Package",
    question: "What are the prohibited items?",
    answer:
      "Religious materials, perishable goods, raw meat and uncooked seafood, prescription drugs and illegal drugs, bones, debris, fur and fossils, living plants, alcohols, cash and cash equivalents, pornography or objectionable material, corrosive substances, explosives, flammables, gas and compressed gas cylinders, radioactive materials, guns and related accessories, knives, daggers and bows, toxic and infectious substances, and any commodity restricted by the destination country or carrier.",
  },
  {
    number: "8",
    category: "Package",
    question: "Will I be charged for storage?",
    answer:
      "Members receive 30 days of free storage. Packages stored past the free storage period will incur storage fees of $0.50 per KG per day. Storage fees continue to accrue until your package is shipped, discarded, or returned to the sender, and will be itemized on your invoice.",
  },
  {
    number: "9",
    category: "Shipment",
    question: "How long does it take for a shipment to arrive once I settle the Shipping Charge?",
    answer:
      "It depends on the destination, selected service tier (Express 1-6 days, Reguler 5-10 days, or Redbox), and flight availability. Estimated lead time via air freight ranges from 1 to 10 days across our network.",
  },
  {
    number: "10",
    category: "Shipment",
    question: "Will I get real-time notifications of checkpoints through the entire journey of my shipment?",
    answer:
      "Yes, you will be provided with an IndoRaajje Tracking Number where you can track your shipment from the point of creating your order to final delivery.",
  },
  {
    number: "11",
    category: "Other",
    question: "Can I settle the payments in local currency?",
    answer:
      "Ideally the preferred currency is USD. For customers looking to settle payments in MVR or IDR, you will be required to settle within the proposed exchange rate provided by our Accounts Team.",
  },
  {
    number: "12",
    category: "Other",
    question: "What are your business days and working hours?",
    answer:
      "Our business days are Monday through Saturday (Sunday closed). Working hours: Monday to Friday 09:00 AM to 04:00 PM WIB, and Saturday 09:00 AM to 01:00 PM WIB.",
  },
];
