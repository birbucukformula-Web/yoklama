import { STARTER_ITEMS } from "@/src/features/avatar/data/starter-items";
import type {
  AvatarCategory,
  AvatarConfiguration,
  AvatarCosmeticItem,
  AvatarOwnershipStatus,
  OwnedCosmeticItem,
} from "@/src/features/avatar/types/avatar";
import { MOCK_SHOP_ITEMS } from "@/src/features/shop/data/mock-shop-items";

/**
 * Shop catalog items grouped by avatar category (derived from MOCK_SHOP_ITEMS
 * so Shop, Inventory, and Avatar Editor share a single item catalog).
 */
export const MOCK_SHOP_COSMETIC_ITEMS: Record<
  AvatarCategory,
  AvatarCosmeticItem[]
> = {
  hair: MOCK_SHOP_ITEMS.filter((item) => item.category === "hair"),
  top: MOCK_SHOP_ITEMS.filter((item) => item.category === "top"),
  bottom: MOCK_SHOP_ITEMS.filter((item) => item.category === "bottom"),
  accessory: MOCK_SHOP_ITEMS.filter((item) => item.category === "accessory"),
};

/**
 * Clearly identified initial mock ownership list for the current member.
 * Real ownership validation will be enforced server-side in a future phase.
 */
export const MOCK_OWNED_COSMETIC_ITEMS: OwnedCosmeticItem[] = [
  {
    itemId: "shop-top-workshop-hoodie",
    category: "top",
    source: "shop",
  },
  {
    itemId: "shop-accessory-studio-headphones",
    category: "accessory",
    source: "shop",
  },
];

export const INITIAL_OWNED_SHOP_ITEM_IDS: string[] =
  MOCK_OWNED_COSMETIC_ITEMS.map((entry) => entry.itemId);

export function getEditorItemsByCategory(
  category: AvatarCategory
): AvatarCosmeticItem[] {
  const starters = STARTER_ITEMS[category].map((item) => ({
    ...item,
    source: "starter" as const,
  }));

  return [...starters, ...MOCK_SHOP_COSMETIC_ITEMS[category]];
}

export function getAllAvailableInventoryItems(
  ownedItemIds: readonly string[]
): AvatarCosmeticItem[] {
  const categories: AvatarCategory[] = ["hair", "top", "bottom", "accessory"];
  const ownedSet = new Set(ownedItemIds);

  const ownedShopItems = MOCK_SHOP_ITEMS.filter((item) =>
    ownedSet.has(item.id)
  );
  const starterItems = categories.flatMap((category) =>
    STARTER_ITEMS[category]
      .filter((item) => item.assetPath !== null)
      .map((item) => ({
        ...item,
        source: "starter" as const,
      }))
  );

  return [...ownedShopItems, ...starterItems];
}

export function getAvatarItemById(
  category: AvatarCategory,
  itemId: string
): AvatarCosmeticItem | undefined {
  return (
    STARTER_ITEMS[category].find((item) => item.id === itemId) ??
    MOCK_SHOP_COSMETIC_ITEMS[category].find((item) => item.id === itemId)
  );
}

export function getItemOwnershipStatus(
  item: AvatarCosmeticItem,
  ownedItemIds: readonly string[] = INITIAL_OWNED_SHOP_ITEM_IDS
): AvatarOwnershipStatus {
  if (item.source !== "shop") {
    return "starter";
  }

  return ownedItemIds.includes(item.id) ? "owned" : "unowned";
}

export function canEquipItem(
  item: AvatarCosmeticItem,
  ownedItemIds: readonly string[] = INITIAL_OWNED_SHOP_ITEM_IDS
): boolean {
  return getItemOwnershipStatus(item, ownedItemIds) !== "unowned";
}

export function areAvatarConfigsEqual(
  a: AvatarConfiguration,
  b: AvatarConfiguration
): boolean {
  return (
    a.baseId === b.baseId &&
    a.items.hair === b.items.hair &&
    a.items.top === b.items.top &&
    a.items.bottom === b.items.bottom &&
    a.items.accessory === b.items.accessory &&
    a.colors.hair.toLowerCase() === b.colors.hair.toLowerCase() &&
    a.colors.top.toLowerCase() === b.colors.top.toLowerCase() &&
    a.colors.bottom.toLowerCase() === b.colors.bottom.toLowerCase() &&
    a.colors.accessory.toLowerCase() === b.colors.accessory.toLowerCase()
  );
}
