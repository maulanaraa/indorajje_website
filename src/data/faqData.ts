export interface FaqItem {
  number: string;
  category: string;
  question: string;
  answer: string;
}

export const LANDING_FAQS: FaqItem[] = [
  {
    number: "1",
    category: "Getting Started",
    question: "Can I start using IndoRajje services immediately after I sign up?",
    answer:
      "Yes. Once you receive your membership confirmation, you are ready to start shopping. We will immediately begin accepting all of your purchases. Please ensure that all of your shipments include your IndoRajje delivery address with your unique Suite ID.",
  },
  {
    number: "2",
    category: "Rates & Weight",
    question: "What is an Actual Weight & a Dimensional Weight?",
    answer:
      "Actual weight is the true weight of the package as it says on the weighing scale. Volumetric weight is how much space the package occupies according to its dimensions (L x W x H / 5000), which is then converted to its equivalent weight.",
  },
  {
    number: "3",
    category: "Shipping & Lead Time",
    question: "How long does it take for a shipment to arrive once I settle the Shipping Charge?",
    answer:
      "Transit time depends on the destination, service tier (IndoRajje Express, Regular, Priority, or scheduled Redbox 10, 20, 30), and flight availability. On-demand air freight typically arrives within 3 to 10 days.",
  },
  {
    number: "4",
    category: "Tracking",
    question: "Will I get real-time notifications of checkpoints through the entire journey of my shipment?",
    answer:
      "Yes, you will be provided with an IndoRajje Tracking Number where you can track your shipment from warehouse intake to delivery.",
  },
];

export const ALL_FAQS: FaqItem[] = [
  {
    number: "1",
    category: "Payments & Currency",
    question: "Can I settle the payments in local currency?",
    answer:
      "Ideally the preferred currency is USD. For customers looking to settle payments in MVR or IDR, you will be required to settle within the proposed exchange rate provided by our Accounts Team.",
  },
  {
    number: "2",
    category: "Shipping & Lead Time",
    question: "How long does it take for a shipment to arrive once I settle the Shipping Charge?",
    answer:
      "It depends on the destination, selected service tier (IndoRajje Express, Regular, Priority, or scheduled Redbox 10, 20, 30), and flight availability. Estimated lead time via air freight ranges from 3 to 10 days across our network.",
  },
  {
    number: "3",
    category: "Rates & Weight",
    question: "What is an Actual Weight & a Dimensional Weight?",
    answer:
      "Actual weight is the true weight of the package as it says on the weighing scale. Volumetric weight is how much space the package occupies according to its dimensions (L x W x H / 5000), which is then converted to its equivalent weight.",
  },
  {
    number: "4",
    category: "Insurance & Claims",
    question: "Is my shipment insured, or do you provide Insurance?",
    answer:
      "Shipments are not automatically insured, but you can request to apply insurance to your package before confirming dispatch so it can be included in your shipping charges accordingly.",
  },
  {
    number: "5",
    category: "Insurance & Claims",
    question: "What does Insurance cover?",
    answer:
      "Insurance covers loss or damage to the items in your shipment. Claims can be filed for the declared value plus international shipping costs, if applicable. Insurance does NOT cover import duties and taxes, domestic shipping costs, or damage to the outer box/packaging.",
  },
  {
    number: "6",
    category: "Warehouse & Consolidation",
    question: "Do you provide consolidation services?",
    answer:
      "Yes, we provide Consolidation Services free of charge for up to 4 packages/locations. Any collections beyond four locations will incur a minimal inland transportation charge based on origin.",
  },
  {
    number: "7",
    category: "Warehouse & Storage",
    question: "Do you provide temperature-controlled facilities?",
    answer:
      "Yes, we provide temperature-controlled or humidity-controlled storage facilities upon request for sensitive items.",
  },
  {
    number: "8",
    category: "Tracking",
    question: "Will I get real-time notifications of checkpoints through the entire journey of my shipment?",
    answer:
      "Yes, you will be provided with an IndoRajje Tracking Number where you can track your shipment from the point of creating your order to final delivery.",
  },
  {
    number: "9",
    category: "Insurance & Claims",
    question: "How do I file a claim for missing and damaged items?",
    answer:
      "You will be required to send an email to info@indoraajje.id for any missing or damaged items within 30 days from the delivery date proposed by IndoRajje, along with supporting documents. Claims submitted after 30 days cannot be processed.",
  },
  {
    number: "10",
    category: "Getting Started",
    question: "Can I start using IndoRajje services immediately after I sign up?",
    answer:
      "Yes. Once you receive your membership confirmation, you are ready to start shopping. We will immediately begin accepting all of your purchases. Please ensure that all of your shipments include your IndoRajje delivery address with your unique Suite ID.",
  },
  {
    number: "11",
    category: "Account & Support",
    question: "What if I have not received a verification email after registering?",
    answer:
      "Please check your spam or junk inbox in case the verification email was filtered there. If it still does not appear, contact our support team for assistance.",
  },
  {
    number: "12",
    category: "Account & Support",
    question: "What are your business days and working hours?",
    answer:
      "Our business days are Saturday through Thursday (Friday closed). Working hours: Saturday 10:00 AM to 4:00 PM, and Sunday to Thursday 9:00 AM to 5:00 PM.",
  },
  {
    number: "13",
    category: "Account & Support",
    question: "What if I forgot my password?",
    answer:
      "You can reset your password anytime by clicking \"Forgot your password?\" on the Login page.",
  },
  {
    number: "14",
    category: "Restrictions & Policies",
    question: "Is there any parcel restriction in terms of size and weight?",
    answer:
      "The size and weight restriction of a parcel varies from country to country. For overweight or oversized parcels, you may be required to pay an extra fee, your parcel may be charged by its volumetric weight, or our warehouse may refuse to ship the parcel. Please contact info@indoraajje.id beforehand if unsure.",
  },
  {
    number: "15",
    category: "Restrictions & Policies",
    question: "What are the prohibited items?",
    answer:
      "Religious materials, perishable goods, raw meat and uncooked seafood, prescription drugs and illegal drugs, bones, debris, fur and fossils, living plants, alcohols, cash and cash equivalents, pornography or objectionable material, corrosive substances, explosives, flammables, gas and compressed gas cylinders, radioactive materials, guns and related accessories, knives, daggers and bows, toxic and infectious substances, and any commodity restricted by the destination country or carrier.",
  },
  {
    number: "16",
    category: "Warehouse & Storage",
    question: "Will I be charged for storage?",
    answer:
      "Members receive 30 days of free storage. Packages stored past the free storage period will incur storage fees of $0.50 per KG per day. Storage fees continue to accrue until your package is shipped, discarded, or returned to the sender, and will be itemized on your invoice.",
  },
];
