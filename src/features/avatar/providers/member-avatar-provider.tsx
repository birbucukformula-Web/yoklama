"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  INITIAL_OWNED_SHOP_ITEM_IDS,
  canEquipItem,
  getAvatarItemById,
} from "@/src/features/avatar/data/mock-ownership";
import type {
  AvatarCategory,
  AvatarConfiguration,
} from "@/src/features/avatar/types/avatar";
import { getShopItemById } from "@/src/features/shop/data/mock-shop-items";
import type { PurchaseOutcome } from "@/src/features/shop/types/shop";
import { MOCK_CURRENT_MEMBER } from "@/src/features/workshop/data/mock-workshop";

interface MemberCosmeticState {
  savedAvatar: AvatarConfiguration;
  coinBalance: number;
  ownedItemIds: string[];
}

interface MemberAvatarContextValue {
  savedAvatar: AvatarConfiguration;
  coinBalance: number;
  ownedItemIds: string[];
  saveAvatar: (nextConfig: AvatarConfiguration) => void;
  equipItem: (category: AvatarCategory, itemId: string) => boolean;
  purchaseItem: (itemId: string) => PurchaseOutcome;
}

const INITIAL_STATE: MemberCosmeticState = {
  savedAvatar: MOCK_CURRENT_MEMBER.avatar,
  coinBalance: MOCK_CURRENT_MEMBER.coinBalance,
  ownedItemIds: INITIAL_OWNED_SHOP_ITEM_IDS,
};

const MemberAvatarContext = createContext<MemberAvatarContextValue | null>(
  null
);

/**
 * In-memory shared frontend state for the current mock member:
 * - saved avatar configuration
 * - mock coin balance (starts at 240)
 * - owned cosmetic item IDs
 *
 * Uses React state only (no localStorage). Resets on full page reload and is
 * structured to be replaced with backend data in Phases 04–10.
 */
export function MemberAvatarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MemberCosmeticState>(INITIAL_STATE);

  function saveAvatar(nextConfig: AvatarConfiguration) {
    setState((previous) => {
      const categories: AvatarCategory[] = [
        "hair",
        "top",
        "bottom",
        "accessory",
      ];

      const allItemsAllowed = categories.every((category) => {
        const item = getAvatarItemById(category, nextConfig.items[category]);
        return item ? canEquipItem(item, previous.ownedItemIds) : false;
      });

      if (!allItemsAllowed) {
        return previous;
      }

      return {
        ...previous,
        savedAvatar: {
          baseId: nextConfig.baseId,
          items: { ...nextConfig.items },
          colors: { ...nextConfig.colors },
        },
      };
    });
  }

  function equipItem(category: AvatarCategory, itemId: string): boolean {
    const item = getAvatarItemById(category, itemId);
    if (!item || !canEquipItem(item, state.ownedItemIds)) {
      return false;
    }

    setState((previous) => {
      if (!canEquipItem(item, previous.ownedItemIds)) {
        return previous;
      }

      return {
        ...previous,
        savedAvatar: {
          ...previous.savedAvatar,
          items: {
            ...previous.savedAvatar.items,
            [category]: itemId,
          },
        },
      };
    });

    return true;
  }

  function purchaseItem(itemId: string): PurchaseOutcome {
    const item = getShopItemById(itemId);
    if (!item || !Number.isFinite(item.price) || item.price < 0) {
      return { ok: false, reason: "invalid_item" };
    }

    if (state.ownedItemIds.includes(item.id)) {
      return { ok: false, reason: "already_owned" };
    }

    if (state.coinBalance < item.price) {
      return { ok: false, reason: "insufficient_balance" };
    }

    const nextBalance = state.coinBalance - item.price;

    setState((previous) => {
      if (
        previous.ownedItemIds.includes(item.id) ||
        previous.coinBalance < item.price
      ) {
        return previous;
      }

      return {
        ...previous,
        coinBalance: previous.coinBalance - item.price,
        ownedItemIds: [...previous.ownedItemIds, item.id],
      };
    });

    return {
      ok: true,
      item,
      remainingBalance: nextBalance,
    };
  }

  return (
    <MemberAvatarContext.Provider
      value={{
        savedAvatar: state.savedAvatar,
        coinBalance: state.coinBalance,
        ownedItemIds: state.ownedItemIds,
        saveAvatar,
        equipItem,
        purchaseItem,
      }}
    >
      {children}
    </MemberAvatarContext.Provider>
  );
}

export function useMemberAvatar(): MemberAvatarContextValue {
  const context = useContext(MemberAvatarContext);

  if (!context) {
    return {
      savedAvatar: INITIAL_STATE.savedAvatar,
      coinBalance: INITIAL_STATE.coinBalance,
      ownedItemIds: INITIAL_STATE.ownedItemIds,
      saveAvatar: () => {},
      equipItem: () => false,
      purchaseItem: () => ({ ok: false, reason: "invalid_item" }),
    };
  }

  return context;
}
