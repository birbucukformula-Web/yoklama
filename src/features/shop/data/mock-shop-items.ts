import type {
  ShopCategoryFilterValue,
  ShopCosmeticItem,
} from "@/src/features/shop/types/shop";

/**
 * Temporary mock cosmetic shop catalog using existing 32x32 placeholder SVG layers.
 * Item IDs align with the AvatarCosmeticItem ownership model.
 * Prices are temporary development placeholders and not final economy decisions.
 */
export const MOCK_SHOP_ITEMS: ShopCosmeticItem[] = [
  {
    id: "shop-top-team-jacket",
    category: "top",
    name: "Ekip Ceketi",
    description: "Atölye çalışmaları için günlük ceket kozmetiği.",
    assetPath: "/assets/avatar/placeholders/top/top-jacket.svg",
    isPlaceholder: true,
    colorable: true,
    source: "shop",
    price: 150,
    previewColor: "#DC2626",
  },
  {
    id: "shop-accessory-knit-beanie",
    category: "accessory",
    name: "Örgü Bere",
    description: "Avatarın için sade örgü bere aksesuarı.",
    assetPath: "/assets/avatar/placeholders/accessory/accessory-beanie.svg",
    isPlaceholder: true,
    colorable: true,
    source: "shop",
    price: 90,
    previewColor: "#DC2626",
  },
  {
    id: "shop-hair-layered",
    category: "hair",
    name: "Katlı Stil",
    description: "Katlı kesim saç kozmetik seçeneği.",
    assetPath: "/assets/avatar/placeholders/hair/hair-bob.svg",
    isPlaceholder: true,
    colorable: true,
    source: "shop",
    price: 80,
    previewColor: "#4A3222",
  },
  {
    id: "shop-bottom-work-cargo",
    category: "bottom",
    name: "Atölye Kargo",
    description: "Cepli kargo pantolon kozmetiği.",
    assetPath: "/assets/avatar/placeholders/bottom/bottom-cargo.svg",
    isPlaceholder: true,
    colorable: true,
    source: "shop",
    price: 260,
    previewColor: "#1E3A5F",
  },
  {
    id: "shop-top-workshop-hoodie",
    category: "top",
    name: "Atölye Kapüşonlu",
    description: "Rahat günlük kapüşonlu üst kozmetiği.",
    assetPath: "/assets/avatar/placeholders/top/top-hoodie.svg",
    isPlaceholder: true,
    colorable: true,
    source: "shop",
    price: 150,
    previewColor: "#3F3F46",
  },
  {
    id: "shop-accessory-studio-headphones",
    category: "accessory",
    name: "Stüdyo Kulaklığı",
    description: "Çalışma masasında kullanılabilen kulaklık aksesuarı.",
    assetPath:
      "/assets/avatar/placeholders/accessory/accessory-headphones.svg",
    isPlaceholder: true,
    colorable: true,
    source: "shop",
    price: 120,
    previewColor: "#27272A",
  },
];

export const SHOP_CATEGORY_FILTERS: {
  id: ShopCategoryFilterValue;
  label: string;
}[] = [
  { id: "all", label: "Tümü" },
  { id: "hair", label: "Saç" },
  { id: "top", label: "Üst" },
  { id: "bottom", label: "Alt" },
  { id: "accessory", label: "Aksesuar" },
];

export function getShopItemById(itemId: string): ShopCosmeticItem | undefined {
  return MOCK_SHOP_ITEMS.find((item) => item.id === itemId);
}
