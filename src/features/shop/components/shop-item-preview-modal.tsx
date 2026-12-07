"use client";

import { useEffect } from "react";
import { Check, Coins, Eye, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AvatarPreview } from "@/src/features/avatar/components/avatar-preview";
import type {
  AvatarCategory,
  AvatarConfiguration,
} from "@/src/features/avatar/types/avatar";
import type { ShopCosmeticItem } from "@/src/features/shop/types/shop";
import { composeTryOnAvatar } from "@/src/features/shop/utils/avatar-try-on";

const CATEGORY_LABELS: Record<AvatarCategory, string> = {
  hair: "Saç",
  top: "Üst",
  bottom: "Alt",
  accessory: "Aksesuar",
};

interface ShopItemPreviewModalProps {
  item: ShopCosmeticItem | null;
  savedAvatar: AvatarConfiguration;
  coinBalance: number;
  isOwned: boolean;
  onRequestPurchase: (item: ShopCosmeticItem) => void;
  onClose: () => void;
}

/**
 * Temporary try-on modal that renders the active user's full current avatar
 * wearing the candidate cosmetic item via the canonical AvatarPreview component.
 * Never mutates savedAvatar, coinBalance, or ownedItemIds.
 */
export function ShopItemPreviewModal({
  item,
  savedAvatar,
  coinBalance,
  isOwned,
  onRequestPurchase,
  onClose,
}: ShopItemPreviewModalProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  const composedAvatar = composeTryOnAvatar(savedAvatar, item);
  const canAfford = coinBalance >= item.price;
  const missingCoins = Math.max(0, item.price - coinBalance);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Önizleme penceresini kapat"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/45"
      />

      <div className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2
              id="shop-preview-title"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Üzerinde Dene
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[11px] font-medium text-primary">
              <Eye className="size-3" aria-hidden="true" />
              <span>Önizleme</span>
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Kapat"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Composed full avatar preview using canonical AvatarPreview */}
        <div className="mx-auto mt-4 w-44 sm:w-48">
          <AvatarPreview config={composedAvatar} />
        </div>

        <div className="mt-4 space-y-2 rounded-xl border border-border bg-background p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {item.name}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.description}
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {CATEGORY_LABELS[item.category]}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <Coins className="size-3.5 text-primary" aria-hidden="true" />
              <span>{item.price} coin</span>
            </span>
            <span className="text-muted-foreground">
              Mevcut bakiye:{" "}
              <strong className="font-semibold text-foreground">
                {coinBalance} coin
              </strong>
            </span>
          </div>
        </div>

        {!isOwned && !canAfford && (
          <p
            role="status"
            className="mt-3 rounded-lg border border-destructive/25 bg-accent px-3 py-2 text-xs text-destructive"
          >
            Yetersiz bakiye: satın almak için {missingCoins} coin daha gerekiyor,
            ancak eşyayı avatarında önizleyebilirsin.
          </p>
        )}

        <p className="mt-3 text-[11px] text-muted-foreground">
          Bu yalnızca geçici önizlemedir; kayıtlı avatarın, coin bakiyen ve
          envanterin değişmez.
        </p>

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-9 w-full sm:w-auto sm:min-w-24"
          >
            Kapat
          </Button>

          {isOwned ? (
            <Button
              type="button"
              variant="outline"
              disabled
              className="h-9 w-full gap-1.5 sm:w-auto"
            >
              <Check className="size-3.5" aria-hidden="true" />
              <span>Envanterinde</span>
            </Button>
          ) : (
            <Button
              type="button"
              disabled={!canAfford}
              onClick={() => {
                onClose();
                onRequestPurchase(item);
              }}
              className="h-9 w-full gap-1.5 sm:w-auto"
            >
              <ShoppingBag className="size-3.5" aria-hidden="true" />
              <span>{canAfford ? "Satın Almaya Geç" : "Yetersiz Bakiye"}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
