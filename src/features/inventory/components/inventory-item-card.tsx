"use client";

import { Check } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AvatarLayer } from "@/src/features/avatar/components/avatar-preview";
import type {
  AvatarCategory,
  AvatarCosmeticItem,
} from "@/src/features/avatar/types/avatar";

const CATEGORY_LABELS: Record<AvatarCategory, string> = {
  hair: "Saç",
  top: "Üst",
  bottom: "Alt",
  accessory: "Aksesuar",
};

interface InventoryItemCardProps {
  item: AvatarCosmeticItem;
  previewColor: string;
  isEquipped: boolean;
  onEquip: (item: AvatarCosmeticItem) => void;
}

export function InventoryItemCard({
  item,
  previewColor,
  isEquipped,
  onEquip,
}: InventoryItemCardProps) {
  return (
    <Card
      className={cn(
        "h-full border bg-card py-0 ring-0",
        isEquipped ? "border-primary" : "border-border"
      )}
    >
      <CardContent className="flex h-full flex-col justify-between gap-4 p-4">
        <div className="space-y-3">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-border bg-background p-4">
            {isEquipped && (
              <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
                <Check className="size-3" aria-hidden="true" />
                <span>Kullanılıyor</span>
              </span>
            )}

            <div className="relative size-20">
              {item.assetPath && (
                <AvatarLayer
                  assetPath={item.assetPath}
                  tintColor={item.colorable ? previewColor : undefined}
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
            <p className="text-xs text-muted-foreground">
              {item.source === "shop" ? "Mağaza eşyası" : "Ücretsiz başlangıç"}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant={isEquipped ? "secondary" : "default"}
          disabled={isEquipped}
          onClick={() => onEquip(item)}
          className="h-9 w-full text-xs font-medium"
        >
          {isEquipped ? "Kullanılıyor" : "Kullan"}
        </Button>
      </CardContent>
    </Card>
  );
}
