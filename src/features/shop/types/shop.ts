import type {
  AvatarCategory,
  AvatarCosmeticItem,
} from "@/src/features/avatar/types/avatar";

export type ShopCategoryFilterValue = "all" | AvatarCategory;

export interface ShopCosmeticItem extends AvatarCosmeticItem {
  source: "shop";
  /** Temporary mock coin price for frontend preview only (not final economy pricing). */
  price: number;
  previewColor: string;
  description: string;
}

export type PurchaseFailureReason =
  | "invalid_item"
  | "already_owned"
  | "insufficient_balance";

export type PurchaseOutcome =
  | {
      ok: true;
      item: ShopCosmeticItem;
      remainingBalance: number;
    }
  | {
      ok: false;
      reason: PurchaseFailureReason;
    };
