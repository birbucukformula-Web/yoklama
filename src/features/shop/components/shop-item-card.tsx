"use client";

import { Check, Coins, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarLayer } from "@/src/features/avatar/components/avatar-preview";
import type { AvatarCategory } from "@/src/features/avatar/types/avatar";
import type { ShopCosmeticItem } from "@/src/features/shop/types/shop";

const CATEGORY_LABELS: Record<AvatarCategory, string> = {
  hair: "Saç",
  top: "Üst",
  bottom: "Alt",
  accessory: "Aksesuar",
};

interface ShopItemCardProps {
  item: ShopCosmeticItem;
  isOwned: boolean;
  canAfford: boolean;
  onPreviewItem: (item: ShopCosmeticItem) => void;
  onRequestPurchase: (item: ShopCosmeticItem) => void;
}

export function ShopItemCard({
  item,
  isOwned,
  canAfford,
  onPreviewItem,
  onRequestPurchase,
}: ShopItemCardProps) {
  return (
    <Card className="h-full border border-border bg-card py-0 ring-0">
      <CardContent className="flex h-full flex-col justify-between gap-4 p-4">
        <div className="space-y-3">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-border bg-background p-4">
            {isOwned && (
              <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-600/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/15 dark:text-emerald-300">
                <Check className="size-3" aria-hidden="true" />
                <span>Sahipsin</span>
              </span>
            )}

            <div className="relative size-20">
              {item.assetPath && (
                <AvatarLayer
                  assetPath={item.assetPath}
                  tintColor={item.colorable ? item.previewColor : undefined}
                />
              )}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="truncate text-sm font-semibold text-foreground">
                {item.name}
              </h2>
              <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {CATEGORY_LABELS[item.category]}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
              <Coins className="size-4 text-primary" aria-hidden="true" />
              <span>{item.price} coin</span>
            </span>
            {!isOwned && !canAfford && (
              <span className="text-[11px] font-medium text-destructive">
                Yetersiz bakiye
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onPreviewItem(item)}
              aria-label={`${item.name} eşyasını üzerinde dene`}
              className="h-9 w-full gap-1.5 px-2 text-[11px] font-medium min-[375px]:text-xs"
            >
              <Eye className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Üzerimde Dene</span>
            </Button>

            {isOwned ? (
              <Button
                type="button"
                variant="outline"
                disabled
                className="h-9 w-full px-2 text-[11px] font-medium min-[375px]:text-xs"
              >
                Envanterinde
              </Button>
            ) : (
              <Button
                type="button"
                variant={canAfford ? "default" : "outline"}
                onClick={() => onRequestPurchase(item)}
                className="h-9 w-full px-2 text-[11px] font-medium min-[375px]:text-xs"
              >
                Satın Al
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
