export type AvatarCategory = "hair" | "top" | "bottom" | "accessory";

export type AvatarLayerType = "base" | AvatarCategory;

export type AvatarItemSource = "starter" | "shop";

export type AvatarOwnershipStatus = "starter" | "owned" | "unowned";

export interface AvatarCategoryDefinition {
  id: AvatarCategory;
  label: string;
}

export interface AvatarColorOption {
  id: string;
  label: string;
  hex: string;
}

export interface AvatarBaseAsset {
  id: string;
  name: string;
  assetPath: string;
  isPlaceholder: boolean;
}

export interface AvatarCosmeticItem {
  id: string;
  category: AvatarCategory;
  name: string;
  assetPath: string | null;
  isPlaceholder: boolean;
  colorable: boolean;
  source?: AvatarItemSource;
}

export interface OwnedCosmeticItem {
  itemId: string;
  category: AvatarCategory;
  source: AvatarItemSource;
}

export interface AvatarConfiguration {
  baseId: string;
  items: Record<AvatarCategory, string>;
  colors: Record<AvatarCategory, string>;
}
