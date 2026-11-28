export interface MarketplaceBrand {
  name: string;
  category: string;
  url: string;
}

export const INDONESIAN_MARKETPLACES: MarketplaceBrand[] = [
  { name: "Shopee", category: "Marketplace", url: "https://shopee.co.id" },
  { name: "Tokopedia", category: "Marketplace", url: "https://www.tokopedia.com" },
  { name: "Lazada", category: "Marketplace", url: "https://www.lazada.co.id" },
  { name: "Blibli", category: "Marketplace", url: "https://www.blibli.com" },
  { name: "Zalora", category: "Fashion", url: "https://www.zalora.co.id" },
  { name: "Uniqlo ID", category: "Apparel", url: "https://www.uniqlo.com/id" },
  { name: "Sociolla", category: "Beauty", url: "https://www.sociolla.com" },
  { name: "IKEA Indonesia", category: "Home & Living", url: "https://www.ikea.co.id" },
  { name: "Bukalapak", category: "Marketplace", url: "https://www.bukalapak.com" },
  { name: "H&M Indonesia", category: "Apparel", url: "https://id.hm.com" },
];

export const WAREHOUSE_ADDRESS = {
  hubName: "RedBox Indonesia Warehouse (Jakarta / Tangerang)",
  addressLine: "Kawasan Bizpoint Citra Raya, Jl. Pemda Tigaraksa",
  suiteExample: "SUITE RB-1042",
  district: "Kec. Cikupa",
  city: "Kabupaten Tangerang",
  province: "Banten",
  postalCode: "15710",
  country: "Indonesia",
  phone: "+62-821-3340-7926",
  hours: "Senin - Jumat 09:00 - 16:00 WIB | Sabtu 09:00 - 13:00 WIB",
};
