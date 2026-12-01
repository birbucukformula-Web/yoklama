import type {
  AvatarBaseAsset,
  AvatarCategory,
  AvatarCategoryDefinition,
  AvatarColorOption,
  AvatarConfiguration,
  AvatarCosmeticItem,
} from "@/src/features/avatar/types/avatar";

/**
 * Temporary development placeholder assets live under /assets/avatar/placeholders/.
 * Replace assetPath values with approved final pixel-art sprites later without
 * rewriting the layered AvatarPreview renderer.
 */
export const AVATAR_BASE_ASSET: AvatarBaseAsset = {
  id: "base-default",
  name: "Temel Karakter",
  assetPath: "/assets/avatar/placeholders/base/base-character.svg",
  isPlaceholder: true,
};

export const AVATAR_CATEGORIES: AvatarCategoryDefinition[] = [
  { id: "hair", label: "Saç" },
  { id: "top", label: "Üst" },
  { id: "bottom", label: "Alt" },
  { id: "accessory", label: "Aksesuar" },
];

export const STARTER_ITEMS: Record<AvatarCategory, AvatarCosmeticItem[]> = {
  hair: [
    {
      id: "hair-short",
      category: "hair",
      name: "Kısa",
      assetPath: "/assets/avatar/placeholders/hair/hair-short.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "hair-medium",
      category: "hair",
      name: "Orta",
      assetPath: "/assets/avatar/placeholders/hair/hair-medium.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "hair-curly",
      category: "hair",
      name: "Kıvırcık",
      assetPath: "/assets/avatar/placeholders/hair/hair-curly.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "hair-bob",
      category: "hair",
      name: "Küt",
      assetPath: "/assets/avatar/placeholders/hair/hair-bob.svg",
      isPlaceholder: true,
      colorable: true,
    },
  ],
  top: [
    {
      id: "top-tshirt",
      category: "top",
      name: "Tişört",
      assetPath: "/assets/avatar/placeholders/top/top-tshirt.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "top-hoodie",
      category: "top",
      name: "Kapüşonlu",
      assetPath: "/assets/avatar/placeholders/top/top-hoodie.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "top-sweater",
      category: "top",
      name: "Kazak",
      assetPath: "/assets/avatar/placeholders/top/top-sweater.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "top-jacket",
      category: "top",
      name: "Ceket",
      assetPath: "/assets/avatar/placeholders/top/top-jacket.svg",
      isPlaceholder: true,
      colorable: true,
    },
  ],
  bottom: [
    {
      id: "bottom-pants",
      category: "bottom",
      name: "Pantolon",
      assetPath: "/assets/avatar/placeholders/bottom/bottom-pants.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "bottom-cargo",
      category: "bottom",
      name: "Kargo",
      assetPath: "/assets/avatar/placeholders/bottom/bottom-cargo.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "bottom-shorts",
      category: "bottom",
      name: "Şort",
      assetPath: "/assets/avatar/placeholders/bottom/bottom-shorts.svg",
      isPlaceholder: true,
      colorable: true,
    },
  ],
  accessory: [
    {
      id: "accessory-none",
      category: "accessory",
      name: "Yok",
      assetPath: null,
      isPlaceholder: true,
      colorable: false,
    },
    {
      id: "accessory-glasses",
      category: "accessory",
      name: "Gözlük",
      assetPath: "/assets/avatar/placeholders/accessory/accessory-glasses.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "accessory-beanie",
      category: "accessory",
      name: "Bere",
      assetPath: "/assets/avatar/placeholders/accessory/accessory-beanie.svg",
      isPlaceholder: true,
      colorable: true,
    },
    {
      id: "accessory-headphones",
      category: "accessory",
      name: "Kulaklık",
      assetPath:
        "/assets/avatar/placeholders/accessory/accessory-headphones.svg",
      isPlaceholder: true,
      colorable: true,
    },
  ],
};

export const CATEGORY_COLOR_OPTIONS: Record<
  AvatarCategory,
  AvatarColorOption[]
> = {
  hair: [
    { id: "dark-brown", label: "Koyu Kahve", hex: "#4A3222" },
    { id: "black", label: "Siyah", hex: "#27272A" },
    { id: "light-brown", label: "Açık Kahve", hex: "#8B5E3C" },
    { id: "blonde", label: "Sarı", hex: "#D4A359" },
    { id: "auburn", label: "Kızıl", hex: "#A63A2B" },
  ],
  top: [
    { id: "red", label: "Kırmızı", hex: "#DC2626" },
    { id: "charcoal", label: "Koyu Gri", hex: "#3F3F46" },
    { id: "navy", label: "Lacivert", hex: "#2563EB" },
    { id: "green", label: "Yeşil", hex: "#15803D" },
    { id: "light", label: "Açık Gri", hex: "#E4E4E7" },
  ],
  bottom: [
    { id: "denim", label: "Koyu Lacivert", hex: "#1E3A5F" },
    { id: "anthracite", label: "Antrasit", hex: "#27272A" },
    { id: "beige", label: "Bej", hex: "#A89F91" },
    { id: "slate", label: "Gri", hex: "#52525B" },
  ],
  accessory: [
    { id: "black", label: "Siyah", hex: "#27272A" },
    { id: "red", label: "Kırmızı", hex: "#DC2626" },
    { id: "gray", label: "Gri", hex: "#71717A" },
    { id: "blue", label: "Lacivert", hex: "#1D4ED8" },
  ],
};

export const DEFAULT_AVATAR_CONFIG: AvatarConfiguration = {
  baseId: AVATAR_BASE_ASSET.id,
  items: {
    hair: "hair-short",
    top: "top-tshirt",
    bottom: "bottom-pants",
    accessory: "accessory-none",
  },
  colors: {
    hair: "#4A3222",
    top: "#DC2626",
    bottom: "#1E3A5F",
    accessory: "#27272A",
  },
};

export function getStarterItemById(
  category: AvatarCategory,
  itemId: string
): AvatarCosmeticItem | undefined {
  return STARTER_ITEMS[category].find((item) => item.id === itemId);
}
