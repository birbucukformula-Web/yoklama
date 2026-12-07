import type { AvatarConfiguration } from "@/src/features/avatar/types/avatar";
import type { ShopCosmeticItem } from "@/src/features/shop/types/shop";

/**
 * Pure helper that composes a temporary try-on avatar configuration by applying
 * a candidate shop item strictly to its matching cosmetic layer while preserving
 * all unrelated equipped items and existing avatar colors untouched.
 *
 * Never mutates savedAvatar, coin balance, ownership, or other accounts.
 */
export function composeTryOnAvatar(
  savedAvatar: AvatarConfiguration,
  candidateItem: ShopCosmeticItem
): AvatarConfiguration {
  return {
    baseId: savedAvatar.baseId,
    items: {
      ...savedAvatar.items,
      [candidateItem.category]: candidateItem.id,
    },
    colors: {
      ...savedAvatar.colors,
    },
  };
}
