"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Backpack, Coins, ShoppingBag } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMemberAvatar } from "@/src/features/avatar/providers/member-avatar-provider";
import { PurchaseConfirmation } from "@/src/features/shop/components/purchase-confirmation";
import { PurchaseResult } from "@/src/features/shop/components/purchase-result";
import { ShopCategoryFilter } from "@/src/features/shop/components/shop-category-filter";
import { ShopItemCard } from "@/src/features/shop/components/shop-item-card";
import { ShopItemPreviewModal } from "@/src/features/shop/components/shop-item-preview-modal";
import { MOCK_SHOP_ITEMS } from "@/src/features/shop/data/mock-shop-items";
import type {
  ShopCategoryFilterValue,
  ShopCosmeticItem,
} from "@/src/features/shop/types/shop";

export function ShopView() {
  const { savedAvatar, coinBalance, ownedItemIds, purchaseItem, equipItem } =
    useMemberAvatar();
  const [activeCategory, setActiveCategory] =
    useState<ShopCategoryFilterValue>("all");
  const [previewItem, setPreviewItem] = useState<ShopCosmeticItem | null>(null);
  const [pendingItem, setPendingItem] = useState<ShopCosmeticItem | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [completedPurchase, setCompletedPurchase] = useState<{
    item: ShopCosmeticItem;
    remainingBalance: number;
    equipped: boolean;
  } | null>(null);
  const isConfirmingRef = useRef(false);

  const filteredItems =
    activeCategory === "all"
      ? MOCK_SHOP_ITEMS
      : MOCK_SHOP_ITEMS.filter((item) => item.category === activeCategory);

  function handlePreviewItem(item: ShopCosmeticItem) {
    setPreviewItem(item);
  }

  function handleRequestPurchase(item: ShopCosmeticItem) {
    isConfirmingRef.current = false;
    setPurchaseError(null);
    setPendingItem(item);
  }

  function handleConfirmPurchase() {
    if (!pendingItem || isConfirmingRef.current) {
      return;
    }

    isConfirmingRef.current = true;
    const outcome = purchaseItem(pendingItem.id);
    if (!outcome.ok) {
      isConfirmingRef.current = false;
      if (outcome.reason === "already_owned") {
        setPurchaseError("Bu eşyaya zaten sahipsin.");
      } else if (outcome.reason === "insufficient_balance") {
        setPurchaseError("Yetersiz coin bakiyesi.");
      } else {
        setPurchaseError("Eşya bilgisi doğrulanamadı.");
      }
      return;
    }

    setPendingItem(null);
    setPurchaseError(null);
    setCompletedPurchase({
      item: outcome.item,
      remainingBalance: outcome.remainingBalance,
      equipped: false,
    });
    isConfirmingRef.current = false;
  }

  function handleEquipPurchasedItem() {
    if (!completedPurchase || completedPurchase.equipped) {
      return;
    }

    const equipped = equipItem(
      completedPurchase.item.category,
      completedPurchase.item.id
    );
    if (equipped) {
      setCompletedPurchase((previous) =>
        previous ? { ...previous, equipped: true } : null
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Mağaza
          </h1>
          <p className="text-sm text-muted-foreground">
            Avatarın için kozmetik eşyaları üzerinde dene ve satın al.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            aria-label={`Mağaza coin bakiyesi: ${coinBalance}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground"
          >
            <Coins className="size-4 text-primary" aria-hidden="true" />
            <span>{coinBalance} coin</span>
          </div>

          <Link
            href="/inventory"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-2 px-3 text-xs font-medium"
            )}
          >
            <Backpack className="size-4" aria-hidden="true" />
            <span>Envanterim</span>
          </Link>
        </div>
      </div>

      <ShopCategoryFilter
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        ariaLabel="Mağaza kategori filtresi"
      />

      {filteredItems.length === 0 ? (
        <Card className="border border-border bg-card ring-0">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ShoppingBag className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              Bu kategoride henüz ürün bulunmuyor.
            </p>
            <p className="text-xs text-muted-foreground">
              Diğer kategorilerdeki kozmetik eşyaları inceleyebilirsin.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const isOwned = ownedItemIds.includes(item.id);
            const canAfford = coinBalance >= item.price;

            return (
              <ShopItemCard
                key={item.id}
                item={item}
                isOwned={isOwned}
                canAfford={canAfford}
                onPreviewItem={handlePreviewItem}
                onRequestPurchase={handleRequestPurchase}
              />
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Not: Ürün fiyatları ve satın alma işlemleri geçici frontend
        önizlemesidir; sayfa yenilendiğinde başlangıç durumuna döner.
      </p>

      <ShopItemPreviewModal
        item={previewItem}
        savedAvatar={savedAvatar}
        coinBalance={coinBalance}
        isOwned={previewItem ? ownedItemIds.includes(previewItem.id) : false}
        onRequestPurchase={handleRequestPurchase}
        onClose={() => setPreviewItem(null)}
      />

      <PurchaseConfirmation
        item={pendingItem}
        savedAvatar={savedAvatar}
        coinBalance={coinBalance}
        isAlreadyOwned={
          pendingItem ? ownedItemIds.includes(pendingItem.id) : false
        }
        errorMessage={purchaseError}
        onConfirm={handleConfirmPurchase}
        onCancel={() => {
          isConfirmingRef.current = false;
          setPendingItem(null);
          setPurchaseError(null);
        }}
      />

      <PurchaseResult
        item={completedPurchase?.item ?? null}
        savedAvatar={savedAvatar}
        remainingBalance={completedPurchase?.remainingBalance ?? coinBalance}
        isEquippedNow={
          Boolean(completedPurchase?.equipped) ||
          (completedPurchase
            ? savedAvatar.items[completedPurchase.item.category] ===
              completedPurchase.item.id
            : false)
        }
        onEquipNow={handleEquipPurchasedItem}
        onClose={() => setCompletedPurchase(null)}
      />
    </div>
  );
}
