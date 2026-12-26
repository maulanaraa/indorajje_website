export interface MarketplaceItem {
  name: string;
  logo: string;
  url: string;
  isWordmark?: boolean;
  compact?: boolean;
}

export const OFFICIAL_MARKETPLACES: MarketplaceItem[] = [
  { name: "Shopee", logo: "/logos/shopee.svg", url: "https://shopee.co.id/", isWordmark: false },
  { name: "Tokopedia", logo: "/logos/tokopedia.png", url: "https://www.tokopedia.com", isWordmark: false },
  { name: "Lazada", logo: "/logos/lazada.png", url: "https://www.lazada.co.id/", isWordmark: false },
  { name: "TikTok Shop", logo: "/logos/tiktok.svg", url: "https://www.tiktok.com/shop", isWordmark: false },
  { name: "Blibli", logo: "/logos/blibli.png", url: "https://www.blibli.com/", isWordmark: false },
  { name: "Bukalapak", logo: "/logos/bukalapak.png", url: "https://www.bukalapak.com/", isWordmark: false },
  { name: "ZALORA", logo: "/logos/zalora.svg", url: "https://zalora.co.id", isWordmark: true, compact: true },
  { name: "OLX", logo: "/logos/olx.svg", url: "https://www.olx.co.id", isWordmark: true },
  { name: "UNIQLO", logo: "/logos/uniqlo.svg", url: "https://www.uniqlo.com/id/", isWordmark: true },
  { name: "H&M", logo: "/logos/hm.svg", url: "https://id.hm.com/", isWordmark: true },
  { name: "ZARA", logo: "/logos/zara.svg", url: "https://www.zara.com/id/", isWordmark: true, compact: true },
  { name: "MATAHARI", logo: "/logos/matahari.svg", url: "https://www.matahari.com/", isWordmark: true, compact: true },
  { name: "SOCIOLLA", logo: "/logos/sociolla.svg", url: "https://www.sociolla.com/", isWordmark: true, compact: true },
  { name: "IKEA", logo: "/logos/ikea.svg", url: "https://www.ikea.co.id/in", isWordmark: true },
  { name: "MONOTARO", logo: "/logos/monotaro.svg", url: "https://www.monotaro.id/", isWordmark: true },
  { name: "Marks & Spencer", logo: "/logos/marksandspencer.svg", url: "https://www.marksandspencer.com/my/l/women/", isWordmark: true },
];

export const ASSETS = {
  logoWhite:
    "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/68fb444edb8877e07db3481f_Mask%20group.avif",
  heroVideo:
    "https://dl.dropboxusercontent.com/scl/fi/eugzc6f1moa4yd4pi9hl4/hero-video.mp4?rlkey=ngw1q0cx9m5g22qy2erzlx98a&st=ori0k8p4&dl=0",
  worldMap:
    "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/69008f434dc44cbe822db098_Fist%20map.avif",
  usMap:
    "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/69008fd8fe5c87fd4d6d2c03_Second%20Map.avif",
  quickAccessLines:
    "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/69006e38a67b74b065c32f98_0e89fbadd3c5b280d4caa4acca24227c_lines.avif",
};

export const EXTERNAL_LINKS = {
  tracker: "https://www-azhprd.wisegrid.net/Portals/NEO/Desktop#/tracker",
  login: "https://www-azhprd.wisegrid.net/Portals/NEO/Desktop#/login",
};

export interface ServiceItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  highlights: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: "assisted-shopping",
    number: "01",
    slug: "/dashboard/assisted-shopping",
    title: "Assisted Shopping",
    shortDesc:
      "Send us product links from any Indonesian store and we handle the purchase for you.",
    fullDesc:
      "Order from Indonesian marketplaces or local sellers without needing a local payment method. Share your product links, review a transparent quote, and let our team buy and receive your items.",
    image: "/images/services/assisted-shopping.jpg",
    highlights: [
      "Purchase assistance across Indonesian marketplaces and retail stores",
      "Transparent item price, service fee, and local delivery breakdown",
      "Item verification and photo inspection upon warehouse arrival",
      "Seamless handover to consolidation and international dispatch",
    ],
  },
  {
    id: "self-shopping-suite",
    number: "02",
    slug: "/dashboard/self-shopping",
    title: "Self-Shopping & Suite",
    shortDesc:
      "Shop online yourself and ship to your personal Indonesia warehouse suite.",
    fullDesc:
      "Register to get your dedicated Suite ID and Indonesia warehouse address. Shop directly from your favorite stores, track incoming parcels, consolidate multiple orders, and choose when to ship.",
    image: "/images/services/self-shopping-suite.jpg",
    highlights: [
      "Personal Suite ID and copyable Indonesia warehouse address",
      "Package receiving, weight check, and photo logging in your portal",
      "Multi-order consolidation and protective repacking to save shipping",
      "Flexible dispatch scheduling whenever your orders are ready",
    ],
  },
  {
    id: "worldwide-air-freight",
    number: "03",
    slug: "/rates",
    title: "Worldwide Air Freight",
    shortDesc:
      "On-demand international air shipping with Express (1-6 days), Reguler (5-10 days), and Redbox.",
    fullDesc:
      "Dispatch your cargo any day of the week to Maldives and worldwide destinations, with flexible speed and rate tiers including Express (1-6 days), Reguler (5-10 days), and Redbox.",
    image: "/images/services/worldwide-air-freight.jpg",
    highlights: [
      "On-demand Express (1-6 days) and Reguler (5-10 days) air freight tiers",
      "Redbox service for predictable Maldives shipping rates",
      "Actual and volumetric weight calculation with multi-currency estimates",
      "Customs documentation support for smooth destination clearance",
    ],
  },
  {
    id: "real-time-tracking",
    number: "04",
    slug: "/track",
    title: "Real-Time Tracking",
    shortDesc:
      "Follow every milestone from warehouse intake to doorstep delivery.",
    fullDesc:
      "Track your parcel anytime using a shareable IndoRaajje tracking link with live updates across warehouse receiving, air transit, customs clearance, and final delivery.",
    image: "/images/services/real-time-tracking.jpg",
    highlights: [
      "Public tracking page with shareable IndoRaajje tracking codes",
      "Step-by-step milestones from warehouse intake to final delivery",
      "Privacy-safe shipment summary for recipients and senders",
      "Direct support link if customs clearance needs attention",
    ],
  },
];

export const PARTNER_LOGOS = [
  {
    name: "NCBFAA",
    src: "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/68ff176bab1eb345f3eb16e5_logo%201.avif",
  },
  {
    name: "NMFC",
    src: "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/68ff176bb3a7e414148beec8_logo%202.avif",
  },
  {
    name: "TIA",
    src: "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/68ff176b260755d019c42f53_logo%203.avif",
  },
  {
    name: "U.S. Department of Homeland Security",
    src: "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/68ff176b3b9a144013399a19_logo%204.avif",
  },
  {
    name: "Federal Maritime Commission",
    src: "https://cdn.prod.website-files.com/68f8953c8d5638591a984af7/68ff176ba2bce0e694d7e652_logo%205.avif",
  },
];

export const INDONESIAN_MARKETPLACES = [
  "Shopee",
  "Tokopedia",
  "Lazada",
  "Zalora",
  "Blibli",
  "Uniqlo Indonesia",
  "Zara Indonesia",
  "IKEA Indonesia",
  "Sociolla",
  "H&M Indonesia",
];

export const COMPANY_LINKS = [
  { label: "About IndoRaajje", href: "/about" },
  { label: "Track Shipment", href: "/track" },
  { label: "Shipping Rates", href: "/rates" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "https://wa.me/6281110003339" },
];
